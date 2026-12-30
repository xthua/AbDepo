'use strict';
(()=>{
 const el=id=>document.getElementById(id), records=new Map(),conflicts=new Set();
 const sorted=()=>[...records.values()].sort((a,b)=>a.m.seq.localeCompare(b.m.seq));
 function save(name,blob){
   const url=URL.createObjectURL(blob),a=document.createElement('a');
   a.download=name;a.href=url;a.click();setTimeout(()=>URL.revokeObjectURL(url),45000);
 }
 function status(extra=''){
   el('status').textContent='已核验 '+records.size+' / '+window.ABDEPO_AFS.models.length+extra;
 }
 function rows(){
   el('records').hidden=!records.size;
   el('rows').replaceChildren();
   for(const r of sorted()){
     const row=document.createElement('div'),name=r.m.seq+'.cif';
     row.id=r.m.seq;
     for(const [tag,text,fn] of [
       ['strong',r.m.seq],['span',r.m.aa+' aa · '+r.atomCount+' 原子 · pTM '+r.m.ptm+' · '+(r.matched?'输入已比对':'未附输入记录')],
       ['button','查看 mmCIF',()=>{
         el('code').hidden=false;el('fileTitle').textContent=name;
         el('checksum').textContent='SHA-256  '+r.hash;el('cif').value=r.output;
         el('code').scrollIntoView({block:'center'});
       }],['button','下载 '+name,()=>save(name,new Blob([r.output],{type:'chemical/x-mmcif'}))]
     ]){
       const e=document.createElement(tag);e.textContent=text;
       if(fn)e.addEventListener('click',fn);row.append(e);
     }
     el('rows').append(row);
   }
 }
 function busy(state){
   for(const id of ['archives','folder'])el(id).disabled=state;
   el('bundle').disabled=state||!records.size;
 }
 async function add(ev){
   const files=Array.from(ev.target.files).filter(f=>/\.zip$/i.test(f.name));
   ev.target.value='';
   if(!files.length)return;
   busy(true);el('issues').replaceChildren();el('code').hidden=true;el('cif').value='';
   const issue=s=>{const line=document.createElement('div');line.textContent=s;el('issues').append(line)};
   let skipped=0,verified=0;
   try{
     for(const [i,file] of files.entries()){
       const m=await afArchive.match(file.name);
       if(!m){skipped++;continue}
       status(' · 正在核验 '+m.seq);
       try{
         const item=await afArchive.read(file,m);
         if(conflicts.has(m.seq)||(records.has(m.seq)&&records.get(m.seq).hash!==item.hash)){
           records.delete(m.seq);conflicts.add(m.seq);throw Error('同编号文件不同，已排除。请核对后刷新页面。');
         }
         if(records.has(m.seq)){skipped++;continue}
         records.set(m.seq,item);verified++;
       }catch(err){issue(m.seq+' · '+(err instanceof SyntaxError?'JSON 无法识别':err.message))}
     }
   }finally{
     rows();busy(false);status(' · 新增 '+verified+' · 跳过 '+skipped);
   }
 }
 el('archives').onchange=el('folder').onchange=add;
 el('bundle').onclick=async()=>{
   busy(true);
   try{save('AbDepo_rank1_'+records.size+'.zip',await afArchive.bundle(sorted()))}finally{busy(false)}
 };
})();
