'use strict';
// Read the selected ZIP in memory. Inflate only the rank-one CIF, score and input check.
const afArchive = (() => {
 const {check}=afCif, decode=b=>new TextDecoder('utf-8',{fatal:true}).decode(b);
 const table=Uint32Array.from({length:256},(_,i)=>{
   let c=i; for(let j=0;j<8;j++)c=(c&1)?0xedb88320^(c>>>1):c>>>1;
   return c;
 });
 function crc(data){
   let c=-1; for(const b of data)c=(c>>>8)^table[(c^b)&255];
   return (c^(-1))>>>0;
 }
 const digest=async x=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(x))),b=>b.toString(16).padStart(2,'0')).join('');
 const stem=name=>name.toLowerCase().replace(/^fold_/,'');
 const key=m=>[m.seq,...(m.partial?['PARTIAL']:[]),...m.ids].join('_').toLowerCase();
 const alias='b67b798e98f1bd7292b513ed5c3f1434505b8624d722495df678dd257915de58';
 async function match(name){
   // Chrome may suffix the outer ZIP after a second download. Member names,
   // job metadata, scores and the chain are still checked without renaming.
   const base=stem(name.replace(/(?:\s*\(\d+\))?\.zip$/i,''));
   if(!/\.zip$/i.test(name))return;
   const known=window.ABDEPO_AFS.models;
   return known.find(m=>key(m)===base)||((await digest(base))===alias&&known.find(m=>m.reused&&m.seq==='SEQ006'))||null;
 }
 async function read(file,m){
   check(file.size>22&&file.size<160*1024*1024,'ZIP size');
   const buf=await file.arrayBuffer(),u=new DataView(buf),word=i=>u.getUint16(i,true),long=i=>u.getUint32(i,true);
   let end=buf.byteLength-22;
   while(end>=0&&end>=buf.byteLength-65557&&long(end)!==0x06054b50)end--;
   check(end>=0&&long(end)===0x06054b50&&end+22+word(end+20)===buf.byteLength,'Invalid ZIP');
   const count=word(end+10);
   check(count>0&&count<=160&&word(end+4)===0&&word(end+6)===0,'Unsupported ZIP');
   const entries=[];
   let off=long(end+16);
   for(let j=0;j<count;j++){
     check(off<end&&long(off)===0x02014b50,'Invalid ZIP directory');
     const n=word(off+28),raw=decode(new Uint8Array(buf,off+46,n)),name=raw.split('/').pop().toLowerCase();
     if(name&&!raw.startsWith('__MACOSX/'))entries.push({name,raw,off});
     off+=46+n+word(off+30)+word(off+32);
   }
   check(off===end,'Incomplete directory');
   async function entry(suffix,required=true){
     const hits=entries.filter(e=>e.name.endsWith(suffix));
     if(!required&&!hits.length)return;
     check(hits.length===1,'Missing or ambiguous '+suffix);
     const {off:o,raw,name}=hits[0], base=stem(name.slice(0,-suffix.length));
     check(m.reused?(await digest(base))===alias:base===key(m),'Source name mismatch');
     const start=long(o+42),size=long(o+24),packed=long(o+20),method=word(o+10);
     check(!(word(o+8)&1)&&long(start)===0x04034b50&&method===word(start+8)&&[0,8].includes(method),'Unsupported compression');
     const len=word(start+26),pos=start+30+len+word(start+28);
     check(raw===decode(new Uint8Array(buf,start+30,len))&&pos+packed<=end&&size>0&&size<4000000,'Invalid ZIP member');
     const stream=file.slice(pos,pos+packed).stream();
     const reader=(method===8?stream.pipeThrough(new DecompressionStream('deflate-raw')):stream).getReader();
     const out=new Uint8Array(size);
     let total=0;
     while(true){
       const {done,value}=await reader.read();
       if(done)break;
       if(total+value.length>size){await reader.cancel();throw Error('Expanded size exceeds limit')}
       out.set(value,total); total+=value.length;
     }
     check(total===size&&crc(out)===long(o+16),'ZIP CRC mismatch');
     return decode(out);
   }
   const summary=JSON.parse(await entry('_summary_confidences_0.json'));
   check(Number.isFinite(summary.ptm)&&summary.ptm>=0&&summary.ptm<=1&&(m.ptm===null||Math.abs(Number(m.ptm)-summary.ptm)<=.005001),'pTM mismatch');
   const request=await entry('_job_request.json',false);
   let sequence='';
   if(request){
     const obj=JSON.parse(request), job=Array.isArray(obj)?obj[0]:obj;
     check(!Array.isArray(obj)||obj.length===1,'Ambiguous request');
     const name=job.name.toLowerCase();
     check(m.reused?(await digest(name))===alias:name===key(m),'Request name mismatch');
     const chain=job.sequences?.[0]?.proteinChain;
     check(job.sequences.length===1&&chain&&Number(chain.count??1)===1,'Expected one protein chain');
     sequence=chain.sequence.replace(/\s+/g,'').toUpperCase();
     check(sequence.length===m.aa,'Request length mismatch');
   }
   const result=afCif.parse(await entry('_model_0.cif'),m,sequence);
   return {...result,ptm:summary.ptm,matched:!!sequence,hash:await digest(result.output)};
 }
 // A portable ZIP containing only reviewed public files and the required notice.
 async function bundle(items){
   const body=[],dir=[],encode=s=>new TextEncoder().encode(s),dv=n=>new DataView(new ArrayBuffer(n));
   let offset=0,length=0;
   for(const [name,str] of [['Legally Binding Terms of Use.txt',afCif.notice],...items.map(x=>['models/'+x.m.seq+'.cif',x.output])]){
     const data=encode(str),n=encode(name),h=dv(30),d=dv(46);
     let packed=data;
     try{packed=new Uint8Array(await new Response(new Blob([data]).stream().pipeThrough(new CompressionStream('deflate-raw'))).arrayBuffer())}catch{}
     h.setUint32(0,0x04034b50,true);h.setUint16(4,20,true);h.setUint16(8,data===packed?0:8,true);
     h.setUint16(12,33,true);h.setUint32(14,crc(data),true);h.setUint32(18,packed.length,true);
     h.setUint32(22,data.length,true);h.setUint16(26,n.length,true);
     d.setUint32(0,0x02014b50,true);d.setUint16(4,20,true);
     new Uint8Array(d.buffer).set(new Uint8Array(h.buffer,4),6);d.setUint32(42,offset,true);
     body.push(h,n,packed);dir.push(d,n);
     offset+=30+n.length+packed.length;length+=46+n.length;
   }
   const e=dv(22);e.setUint32(0,0x06054b50,true);e.setUint16(8,dir.length/2,true);e.setUint16(10,dir.length/2,true);
   e.setUint32(12,length,true);e.setUint32(16,offset,true);
   return new Blob([...body,...dir,e],{type:'application/zip'});
 }
 return {read,match,bundle,digest,key};
})();
