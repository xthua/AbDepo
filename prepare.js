'use strict';
(()=>{
 const el=id=>document.getElementById(id), records=new Map(),conflicts=new Set();
 const batch=new URLSearchParams(location.search).get('batch');
 const allModels=window.ABDEPO_AFS.models;
 const selected=batch==='20261231'?allModels.filter(m=>m.reviewed==='2026-12-31'):allModels;
 const allow=new Set(selected.map(m=>m.seq));
 const initial=selected!==allModels;
 if(initial)el('scope').textContent='本页只核验和导出 2026 年 12 月 31 日的 '+selected.length+' 项预测（SEQ060–SEQ079）。';
 const refreshMissing=()=>{
   if(!initial)return;
   const left=selected.filter(m=>!records.has(m.seq)).map(m=>m.seq);
   el('missing').hidden=false;
   el('missing').textContent=left.length?'待核验（'+left.length+'） '+left.join('、'):'本批次已全部核验，可导出结构包。';
 };
 const sorted=()=>[...records.values()].sort((a,b)=>a.m.seq.localeCompare(b.m.seq));
 function save(name,blob){
   const url=URL.createObjectURL(blob),a=document.createElement('a');
   a.download=name;a.href=url;a.click();setTimeout(()=>URL.revokeObjectURL(url),45000);
 }
 function status(extra=''){
   el('status').textContent='已核验 '+records.size+' / '+selected.length+extra;
 }
 let viewer,release;
 function resetView(){
   viewer?.destroy();release?.();viewer=release=undefined;
   el('display').hidden=true;
 }
 function view(r,focus=false){
   resetView();
   if(!r)return;
   const m=r.m,key='AFS-'+m.seq+'-preview';
   el('picker').value=m.seq;
   el('facts').textContent=m.seq+(m.partial?' · 部分序列':'')+' · '+m.aa+' aa · pTM '+(m.ptm??r.ptm)+' · '+r.atomCount+' 个原子';
   el('display').hidden=false;
   release=protein.registerTrace(key,r.res.map(a=>[...a.atoms.CA,0,0,0,0,a.confidence]));
   viewer=protein.viewer(el('frame'),key,{roll:0,turn:0,zoom:.91});
   for(const row of el('rows').children)row.setAttribute('aria-current',String(row.id===m.seq));
   if(focus)el('display').scrollIntoView({block:'center'});
 }
 el('picker').onchange=()=>view(records.get(el('picker').value));
 for(const b of document.querySelectorAll('[data-view]'))b.onclick=()=>viewer?.(b.dataset.view);
 function rows(){
   const before=el('picker').value;
   el('picker').replaceChildren();
   el('records').hidden=!records.size;
   el('rows').replaceChildren();
   for(const r of sorted()){
     const row=document.createElement('div'),name=r.m.seq+'.cif';
     row.id=r.m.seq;
     el('picker').add(new Option(r.m.seq+' · '+r.m.ids.join(' / '),r.m.seq));
     for(const [tag,text,fn] of [
       ['strong',r.m.seq],['span',r.m.aa+' aa · '+r.atomCount+' 原子 · pTM '+(r.m.ptm??r.ptm)+' · '+(r.matched?'输入已比对':'未附输入记录')],
       ['button','查看 3D',()=>view(r,true)],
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
   view(records.get(before)||sorted()[0]);
 }
 function busy(state){
   for(const id of ['archives','folder'])el(id).disabled=state;
   el('bundle').disabled=state||!records.size;
 }
 async function add(ev){
   const files=Array.from(ev.target.files).filter(f=>/\.zip$/i.test(f.name));
   ev.target.value='';
   if(!files.length)return;
   busy(true);resetView();el('records').hidden=true;el('issues').replaceChildren();el('code').hidden=true;el('cif').value='';
   const issue=s=>{const line=document.createElement('div');line.textContent=s;el('issues').append(line)};
   let skipped=0,verified=0;
   try{
     for(const [i,file] of files.entries()){
       const m=await afArchive.match(file.name);
       if(!m||!allow.has(m.seq)){skipped++;continue}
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
     rows();refreshMissing();busy(false);status(' · 新增 '+verified+' · 跳过 '+skipped);
   }
 }
 status();refreshMissing();
 el('archives').onchange=el('folder').onchange=add;
 el('bundle').onclick=async()=>{
   busy(true);
   try{save('AbDepo_rank1_'+records.size+'.zip',await afArchive.bundle(sorted()))}finally{busy(false)}
 };
})();
