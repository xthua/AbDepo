'use strict';
// One active 3D view at a time. Projection and depth sorting use the catalogue renderer.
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
 function links(m){
   const label=published(m)?tr('查看 3D','View 3D'):tr('本机查看','Local view');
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
 function view(){
   const seq=new URLSearchParams(location.hash.split('?')[1]||'').get('seq');
   const m=seq?entry(seq):records.find(published);
   if(seq&&!m)return '<p role="status">'+tr('未找到此模型。','Unknown model.')+'</p>';
   if(!m)return '';
   return '<section class="af-stage" id="af-stage" data-structure="'+m.seq+'" aria-label="'+rank+'">'+
     '<div class="af-bar">'+selectors(m)+'<a href="#afserver">'+tr('返回列表','Index')+'</a></div>'+
     '<div class="af-facts"><strong>'+m.seq+'</strong><span>'+m.aa+' aa</span><span>pTM '+m.ptm+'</span><span>'+rank+'</span>'+
      (m.reused?'<span>'+tr('复用同一单体','Reused monomer')+'</span>':'')+'</div>'+
     '<div class="af-related">'+m.ids.map(id=>'<a href="#catalog?id='+id+'">'+esc(id+' · '+get(id).name)+'</a>').join('')+'</div>'+
     (published(m)?'':'<div class="af-local"><label>'+tr('打开对应的 AlphaFold Server ZIP 或已导出的 '+m.seq+'.cif','Open the matching AlphaFold Server ZIP or exported '+m.seq+'.cif')+'<input type="file" id="af-file" accept=".zip,.cif,.mmcif"></label>'+
     '<small>'+tr('只在本机读取。未发布的结构仅在本次查看期间可用。','Processed locally. Private structures are only available during this view.')+'</small></div>')+
     '<div id="af-msg" role="status"></div>'+
     '<div id="af-render" hidden><div class="af-canvas"><canvas tabindex="0" id="af-model" width="1350" height="850" aria-label="'+esc(m.seq+' '+tr('可旋转三维主链。用方向键旋转，正负号缩放，0 复位。','3D backbone. Arrow keys rotate, plus and minus zoom, 0 resets.'))+'"></canvas></div>'+
     '<div class="af-scale" aria-label="pLDDT"><b>Cα pLDDT</b><span>≥ 90</span><span>70–&lt;90</span><span>50–&lt;70</span><span>&lt; 50</span></div>'+
     '<div class="af-bar"><div class="af-buttons">'+controls.map(([action,label,zh,en])=>'<button type="button" aria-label="'+tr(zh,en)+'" title="'+tr(zh,en)+'" data-af-control="'+action+'">'+(label||tr(zh,en))+'</button>').join('')+'</div>'+
     '<span id="af-export">'+(published(m)?direct(m):'')+'</span></div>'+
     '<small>'+tr('拖动或使用方向键旋转。用 + / − 缩放，0 复位。颜色表示 Cα 位置的局部置信度。下载文件保留全部模型原子。','Drag or use arrow keys to rotate. Press + / − to zoom or 0 to reset. Colour shows local confidence at Cα. The download retains all model atoms.')+'</small></div></section>';
 }
 let dispose=null;
 function clear(){dispose?.();dispose=null}
 function mount(){
   clear();
   const host=document.querySelector('#af-stage');
   if(!host)return;
   const m=entry(host.dataset.structure);
   const elem=s=>host.querySelector(s);
   const select=elem('#af-pick'),input=elem('#af-file'),notice=elem('#af-msg'),area=elem('#af-render'),canvas=elem('#af-model');
   const abort=new AbortController();
   let display,forget,link='',revision=0;
   function close(){
     display?.destroy();forget?.();display=forget=null;
     if(link)URL.revokeObjectURL(link);
     link='';area.hidden=true;
   }
   dispose=()=>{revision++;abort.abort();close()};
   select.onchange=()=>{const next=entry(select.value);if(next)location.hash=reference(next)};
   for(const b of host.querySelectorAll('[data-af-control]'))b.onclick=()=>display?.(b.dataset.afControl);
   async function load(file){
     const revisionAtStart=++revision;
     close();
     notice.textContent=tr('正在核对模型…','Checking coordinates…');
     try{
       let item;
       if(published(m)){
         const response=await fetch(url(m),{signal:abort.signal,credentials:'omit',referrerPolicy:'no-referrer'});
         if(!response.ok)throw Error('HTTP '+response.status);
         const text=await response.text();
         if(await afArchive.digest(text)!==m.sha256||!text.startsWith('data_'+m.seq+'\n'))throw Error('File verification failed');
         item=afCif.parse(text,m);
       }else if(/\.zip$/i.test(file.name)){
         if(await afArchive.match(file.name)!==m)throw Error('Wrong ZIP name');
         item=await afArchive.read(file,m);
       }else{
         if(file.size>4000000)throw Error('File size');
         const text=await file.text();
         if(!text.startsWith('data_'+m.seq+'\n'))throw Error('Model ID mismatch');
         item=afCif.parse(text,m);
         if(item.output!==text)throw Error('Unrecognised export');
       }
       if(revisionAtStart!==revision||!host.isConnected)return;
       const key='AFS-'+m.seq;
       // An interpolated C-alpha trace, with no inferred secondary structure assignments.
       const points=item.res.map(r=>[...r.atoms.CA,0,0,0,0,r.confidence]);
       forget=protein.registerTrace(key,points);
       if(file){
         link=URL.createObjectURL(new Blob([item.output],{type:'chemical/x-mmcif'}));
         const a=document.createElement('a');a.href=link;a.download=m.seq+'.cif';a.className='af-save';
         a.textContent=tr('下载 mmCIF','Download mmCIF');elem('#af-export').replaceChildren(a);
       }
       notice.textContent=(file?tr('本地预览','Local preview'):tr('已核验','Verified'))+' · '+tr('1 条链','1 chain')+' · '+item.atomCount+tr(' 个原子',' atoms');
       area.hidden=false;
       display=protein.viewer(canvas,key,{roll:0,turn:0,zoom:.91});
     }catch(err){
       if(revisionAtStart!==revision)return;
       close();
       notice.textContent=(file?tr('无法确认文件与此模型匹配。请选择对应的原始 ZIP 或本网站导出的 mmCIF。','Use the matching original ZIP or an mmCIF exported here.'):tr('结构文件暂时无法核验，请稍后重试。','The model file could not be verified. Try again later.'))+' ('+(err instanceof SyntaxError?'Format error':err.message)+')';
     }
   }
   if(input)input.onchange=()=>{const f=input.files[0];if(f)load(f);input.value=''};
   else load();
 }
 return {links,view,summary,mount,clear,published,filename};
})();
