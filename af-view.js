'use strict';
// Shared by the monomer page, the record dialog and the catalogue preview.
const afView=(()=>{
 const records=window.ABDEPO_AFS.models;
 const entry=seq=>records.find(m=>m.seq===seq);
 const published=m=>/^[a-f0-9]{64}$/.test(m?.sha256||'');
 const reference=m=>'#afserver?seq='+m.seq;
 const filename=m=>'models/'+m.seq+'.cif';
 const url=m=>filename(m)+'?v='+m.sha256.slice(0,12);
 const title=m=>m.seq+' · '+m.ids.map(id=>get(id).name).join(' / ');
 const rank=tr('排名第一的单体模型','Top-ranked monomer');
 const direct=m=>'<a class="af-save" download="'+m.seq+'.cif" href="'+url(m)+'" aria-label="'+esc(tr('下载 ','Download ')+m.seq+' mmCIF')+'">'+icon('download',16)+' mmCIF</a>';
 // Only the verified export lives in this page's memory. Never persist an input ZIP,
 // result link, request, or a model in browser storage.
 const local=new Map();
 const available=m=>!!m&&(published(m)||local.has(m.seq));
 const stateLabel=m=>published(m)?tr('查看 3D','View 3D'):local.has(m.seq)?
   tr('本机 3D','Local 3D'):tr('仅摘要 · 坐标未发布','Summary · coordinates pending');
 function localPicker(m){
   const expected=m.reused?tr('原始复用单体 ZIP','original reused monomer ZIP'):'fold_'+afArchive.key(m)+'.zip';
   return '<div class="af-local"><div class="af-drop"><strong>'+tr('尚无公开坐标','Coordinates not yet published')+'</strong>'+
     '<label>'+tr('拖入或选择 ','Drop or select ')+esc(expected)+tr(' 或 ',' or ')+m.seq+'.cif'+
     '<input type="file" class="af-file" accept=".zip,.cif,.mmcif"></label></div>'+
     '<small>'+tr('文件仅在本机打开，刷新即清除。','Files stay in this tab until you reload. ')+
     '<a href="prepare.html" target="_blank" rel="noopener">'+tr('批量整理 ZIP','Prepare multiple ZIPs')+' ↗</a></small></div>';
 }
 function links(m){
   const label=published(m)?tr('查看 3D','View 3D'):local.has(m.seq)?tr('本机 3D','Local 3D'):tr('仅摘要','Summary');
   return '<span class="af-actions"><a class="af-go" href="'+reference(m)+'" aria-label="'+esc(label+' · '+m.seq)+'">'+label+'</a>'+
     (published(m)?direct(m):'')+'</span>';
 }
 const summary=()=>{
   const n=records.filter(published).length;
   return '<div class="af-status">'+tr('公开结构 ','Published structures ')+n+' / '+records.length+' · '+
   (n?tr('选择“查看 3D”旋转模型，或下载全原子 mmCIF。','Rotate a structure in 3D or download its full atomic coordinates in mmCIF.'):
     tr('模型坐标尚未发布。可在浏览器中打开相应的本机结果，文件不会上传。','Coordinates are pending. You can open the corresponding local results in your browser without uploading them.'))+'</div>';
 };
 const selectors=m=>'<label class="af-pick"><span>'+tr('切换模型','Model')+'</span><select id="af-pick">'+records.map(x=>'<option value="'+x.seq+'"'+(m===x?' selected':'')+'>'+esc(title(x))+'</option>').join('')+'</select></label>';
 const controls=[['left','←','向左旋转','Rotate left'],['right','→','向右旋转','Rotate right'],['up','↑','向上旋转','Rotate up'],['down','↓','向下旋转','Rotate down'],['out','−','缩小','Zoom out'],['in','+','放大','Zoom in'],['reset','','复位','Reset']];
 function view(record){
   const seq=new URLSearchParams(location.hash.split('?')[1]||'').get('seq');
   const m=record||(seq?entry(seq):records.find(available));
   if(seq&&!m)return '<p role="status">'+tr('未找到此模型。','Unknown model.')+'</p>';
   if(!m)return '';
   return '<section class="af-stage" data-native data-structure="'+m.seq+'" aria-label="'+rank+'">'+
      (record?'<div class="af-bar"><strong>'+rank+'</strong><a href="'+reference(m)+'">'+tr('独立查看','Open viewer')+' ↗</a></div>':
     '<div class="af-bar">'+selectors(m)+'<a href="#afserver">'+tr('返回列表','Index')+'</a></div>'+
     '<div class="af-facts"><strong>'+m.seq+'</strong><span>'+m.aa+' aa</span><span>pTM '+(m.ptm??tr('待核对','pending'))+'</span><span>'+rank+'</span>'+
      (m.reused?'<span>'+tr('复用同一单体','Reused monomer')+'</span>':'')+'</div>'+
     '<div class="af-related">'+m.ids.map(id=>'<a href="#catalog?id='+id+'">'+esc(id+' · '+get(id).name)+'</a>').join('')+'</div>')+
     (published(m)?'':localPicker(m))+
     '<div class="af-msg" role="status"></div>'+
     '<div class="af-render" hidden><div class="af-canvas"><canvas tabindex="0" class="af-model" width="1350" height="850" aria-label="'+esc(m.seq+' '+tr('可旋转三维主链。用方向键旋转，正负号缩放，0 复位。','3D backbone. Arrow keys rotate, plus and minus zoom, 0 resets.'))+'"></canvas></div>'+
     '<div class="af-scale" aria-label="pLDDT"><b>Cα pLDDT</b><span>≥ 90</span><span>70–&lt;90</span><span>50–&lt;70</span><span>&lt; 50</span></div>'+
     '<div class="af-bar"><div class="af-buttons">'+controls.map(([action,label,zh,en])=>'<button type="button" aria-label="'+tr(zh,en)+'" title="'+tr(zh,en)+'" data-af-control="'+action+'">'+(label||tr(zh,en))+'</button>').join('')+'</div>'+
     '<span class="af-export">'+(published(m)?direct(m):'')+'</span></div>'+
     '<small>'+tr('拖动或使用方向键旋转。用 + / − 缩放，0 复位。颜色表示 Cα 位置的局部置信度。下载文件保留全部模型原子。','Drag or use arrow keys to rotate. Press + / − to zoom or 0 to reset. Colour shows local confidence at Cα. The download retains all model atoms.')+'</small></div></section>';
 }
 async function coordinates(m,signal){
   if(!published(m)){
     const text=local.get(m.seq);
     if(!text)throw Error('No local model');
     return afCif.parse(text,m);
   }
   const response=await fetch(url(m),{signal,credentials:'omit',referrerPolicy:'no-referrer'});
   if(!response.ok)throw Error('HTTP '+response.status);
   const text=await response.text();
   if(await afArchive.digest(text)!==m.sha256||!text.startsWith('data_'+m.seq+'\n'))throw Error('File verification failed');
   return afCif.parse(text,m);
 }
 async function localFile(m,file){
   if(/\.zip$/i.test(file.name)){
     if(await afArchive.match(file.name)!==m)throw Error('Wrong ZIP name');
     return afArchive.read(file,m);
   }
   if(file.size>4000000)throw Error('File size');
   const text=await file.text();
   if(!text.startsWith('data_'+m.seq+'\n'))throw Error('Model ID mismatch');
   const item=afCif.parse(text,m);
   if(item.output!==text)throw Error('Unrecognised export');
   return item;
 }
 // Keep the small catalogue preview independent of the full viewer.
 function trace(item,canvas,suffix=''){
   const key='AFS-'+item.m.seq+suffix;
   const forget=protein.registerTrace(key,item.res.map(r=>[...r.atoms.CA,0,0,0,0,r.confidence]));
   try{
     const control=protein.viewer(canvas,key,{roll:0,turn:0,zoom:.91});
     return {control,destroy(){control.destroy();forget()}};
   }catch(error){forget();throw error}
 }
 function preview(m){
   if(!available(m))return '';
   return '<figure class="af-thumb" data-native><div class="figure" hidden><canvas width="960" height="555" tabindex="0" aria-label="'+
    esc(m.seq+tr(' 可旋转主链',' rotatable backbone'))+'"></canvas></div><figcaption><a href="'+reference(m)+'">'+m.seq+
    ' · '+tr('单体预测','Monomer')+' ↗</a><span role="status">'+tr('正在核验…','Checking…')+'</span></figcaption></figure>';
 }
 function mountPreview(box,m){
   const thumb=box.querySelector('.af-thumb');
   if(!thumb)return null;
   const abort=new AbortController(),status=thumb.querySelector('[role="status"]');
   let display;
   coordinates(m,abort.signal).then(item=>{
     if(abort.signal.aborted||!thumb.isConnected)return;
     thumb.querySelector('.figure').hidden=false;
     display=trace(item,thumb.querySelector('canvas'),'-preview');
     status.textContent='Cα pLDDT · pTM '+(m.ptm??tr('待核对','pending'));
   }).catch(()=>{
     if(abort.signal.aborted)return;
     thumb.querySelector('.figure').hidden=true;
     status.textContent=tr('坐标加载失败','Coordinates unavailable');
   });
   return {destroy(){abort.abort();display?.destroy()}};
 }
 const mounted=new Map();
 function clear(root){
   if(root){mounted.get(root)?.();mounted.delete(root);return}
   for(const dispose of mounted.values())dispose();
   mounted.clear();
 }
 function mount(root=main){
   clear(root);
   const host=root.querySelector('.af-stage');
   if(!host)return;
   const m=entry(host.dataset.structure);
   const elem=s=>host.querySelector(s);
   const select=elem('#af-pick'),input=elem('.af-file'),notice=elem('.af-msg'),area=elem('.af-render'),canvas=elem('.af-model');
   const abort=new AbortController();
   let display,link='',revision=0;
   function close(){
     display?.destroy();display=null;
     if(link)URL.revokeObjectURL(link);
     link='';area.hidden=true;
   }
   mounted.set(root,()=>{revision++;abort.abort();close()});
   if(select)select.onchange=()=>{const next=entry(select.value);if(next)location.hash=reference(next)};
   for(const b of host.querySelectorAll('[data-af-control]'))b.onclick=()=>display?.control(b.dataset.afControl);
   async function load(file){
     const current=++revision;
     close();
     notice.textContent=tr('正在核对模型…','Checking coordinates…');
     try{
       const item=file?await localFile(m,file):await coordinates(m,abort.signal);
       if(current!==revision||!host.isConnected)return;
       area.hidden=false;
       display=trace(item,canvas);
       if(!published(m)){
         local.set(m.seq,item.output);
         elem('.af-drop').hidden=true;
         link=URL.createObjectURL(new Blob([item.output],{type:'chemical/x-mmcif'}));
         const a=document.createElement('a');a.href=link;a.download=m.seq+'.cif';a.className='af-save';
         a.textContent=tr('下载 mmCIF','Download mmCIF');elem('.af-export').replaceChildren(a);
         if(file){
           for(const el of document.querySelectorAll('[data-af-state="'+m.seq+'"]'))el.textContent=stateLabel(m);
           const row=document.querySelector('.afs-row[data-seq="'+m.seq+'"] .af-go');
           if(row){row.textContent=tr('本机 3D','Local 3D');row.setAttribute('aria-label',row.textContent+' · '+m.seq)}
           if(tab==='catalog'&&get(chosen)&&afServer.lookup(get(chosen))===m)showEntry(chosen);
         }
       }
       notice.textContent=(published(m)?tr('已核验','Verified'):tr('本机预览','Local preview'))+' · '+tr('1 条链','1 chain')+' · '+item.atomCount+tr(' 个原子',' atoms');
     }catch(err){
       if(current!==revision)return;
       close();
       if(input)elem('.af-drop').hidden=false;
       notice.textContent=(input?tr('未能匹配 '+m.seq+'。请选择对应的原始 ZIP 或本站导出的 mmCIF。','Select the matching original ZIP or a site-exported mmCIF for '+m.seq+'.'):tr('未能核验结构文件，请稍后重试。','The model file could not be verified. Try again later.'))+' ('+(err instanceof SyntaxError?'Format error':err.message)+')';
     }
   }
   if(input){
     input.onchange=()=>{const f=input.files[0];input.value='';if(f)load(f)};
     const drop=elem('.af-drop');
     drop.ondragover=ev=>{ev.preventDefault();drop.classList.add('af-over')};
     drop.ondragleave=()=>drop.classList.remove('af-over');
     drop.ondrop=ev=>{
       ev.preventDefault();drop.classList.remove('af-over');
       const files=ev.dataTransfer.files;
       if(files.length===1)load(files[0]);
       else notice.textContent=tr('一次拖入一个文件。多个 ZIP 请用“批量整理 ZIP”。','Drop one file here. For a batch use “Prepare multiple ZIPs”.');
     };
   }
   if(available(m))load();
 }
 return {links,view,summary,mount,clear,published,filename,stateLabel,preview,mountPreview};
})();
