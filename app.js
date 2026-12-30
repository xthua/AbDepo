
'use strict';
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
const paths={
help:'M22 12A10 10 0 1 1 2 12a10 10 0 1 1 20 0 M9 9a3 3 0 1 1 4.8 2.4C12.8 12 12 12.5 12 14 M12 17h.01',
download:'M12 3v12m-5-5 5 5 5-5M4 15v4q0 2 2 2h12q2 0 2-2v-4',
cube:'m12 2 9 5v10l-9 5-9-5V7zM3 7l9 5 9-5m-9 5v10M7.5 4.5l9 5',
expand:'M4 9V4h5m6 0h5v5m0 6v5h-5m-6 0H4v-5',
search:'M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0Zm-2 5 6 6',
helix:'M4 3c0 10 16 8 16 18M20 3c0 10-16 8-16 18M5 6h14M5 18h14M9 10h6m-6 4h6',
caps:'M6 6a6 6 0 1 1 8.5 8.5l-3 3A6 6 0 0 1 3 9zM6 7l8 8M6 5l1-1M3 10l-1-1M12 4l2-2M17 9l2-1M15 17l2 1M9 20v2M4 18l-1 1',
locus:'M4 3v18M20 3v18M4 6h6l3 4h7M4 12h5m6 0h5M4 18h6l3-4h7',
book:'M12 6C9 4 6 4 2 5v14c4-1 7-1 10 1 3-2 6-2 10-1V5c-4-1-7-1-10 1Zm0 0v14',
flask:'M9 3h6m-5 0v7l-6 9q-1 2 2 2h12q3 0 2-2l-6-9V3M7 15h10',
down:'m6 9 6 6 6-6',right:'m9 6 6 6-6 6',left:'m15 6-6 6 6 6',close:'m6 6 12 12M6 18 18 6',
sort:'m8 3-3 4m3-4 3 4m-3-4v17m8 1 3-4m-3 4-3-4m3 4V4',
table:'M4 4h16q1 0 1 1v14q0 1-1 1H4q-1 0-1-1V5q0-1 1-1ZM3 9h18M3 14h18M9 9v11',
grid:'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
badge:'m12 2 3 1 3 .5 1.5 3 2 2.5-.5 3 .5 3-2 2.5-1.5 3-3 .5-3 1-3-1-3-.5-1.5-3-2-2.5.5-3-.5-3 2-2.5 1.5-3L9 3zM8 12l3 3 5-6',
reset:'M3 4v6h6M3.7 10a8.6 8.6 0 1 1 .9 7', plus:'M5 12h14M12 5v14',minus:'M5 12h14',
layers:'M2 7 12 2l10 5-10 5zM2 12l10 5 10-5M2 17l10 5 10-5',
file:'M5 2h9l5 5v15H5zM13 2v6h6M9 12h6m-6 4h6',
export:'M3 5h9M3 10h7M3 15h6M3 20h8M17 8v12m-4-4 4 4 4-4'
};
const icon=(id,w=18)=>'<svg class="ico" aria-hidden="true" width="'+w+'" height="'+w+'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.8"><path d="'+paths[id]+'"/></svg>';
const esc=v=>String(v??'').replace(/[&<>"']/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
const uniq=a=>[...new Set(a.filter(Boolean))];
const compare=(a,b)=>String(a).localeCompare(String(b),'en',{numeric:true,sensitivity:'base'});
const {entries:all,papers}=DB,main=$('#content'),panel=$('#panel'),sheet=$('.sheet');
const isPred=e=>e.status==='文献预测';
const experiments=all.filter(e=>!isPred(e)),predictions=all.filter(isPred);
// Association labels exist only in this view. They never enter the experimental target array.
function evidenceRows(e){
 const p=e.prediction;
 return p?p.phageK.split('/').map(k=>({k,kl:p.hostKL,strain:'',ref:p.ref,evidence:p.evidence})):e.targets;
}
const statusBadge=e=>'<span class="status '+(isPred(e)?'pred':'')+'">'+e.status+'</span>';
const get=id=>all.find(e=>e.id===id),types=(list,key)=>uniq(list.flatMap(e=>evidenceRows(e).map(t=>t[key]))).sort(compare);
const ks=types(all,'k'),kls=types(all,'kl'),levels=types(all,'evidence');
const folds=uniq(all.map(e=>e.fold)),methods=uniq(all.map(e=>e.structure)),forms=uniq(all.map(e=>e.form));
const cite=k=>esc(papers[k].author)+(papers[k].url&&!english?' 等 (':' et al. (')+papers[k].year+')';
const doi=(k,txt)=>'<a target="_blank" rel="noopener" href="'+esc(papers[k].url||'https://doi.org/'+papers[k].doi)+'">'+(txt||esc(papers[k].doi))+'</a>';
const badge=t=>'<span class="pill '+(t.startsWith('KL')?'kl':'')+'">'+esc(t)+'</span>';
const labels=arr=>'<span class="pills">'+(arr.length?arr.map(badge).join(''):'<span class="dash" aria-label="未核实">—</span>')+'</span>';
const shown=(e,k)=>labels(uniq(evidenceRows(e).map(t=>t[k])));
const empty=()=>({q:'',scope:'',cap:'',fold:'',level:'',sort:'',dir:1,page:1,view:'list'});
let state=empty(),tab='',result=[],matches=[],control=null,activeEntry=null,timeout;
const titles={topics:'证据专题',catalog:'解聚酶库',capsules:'荚膜索引',structures:'结构图谱',papers:'文献库',review:'核查记录'};
const descriptions={topics:'按结构、分型或文献查阅原始证据。',review:'下列版本变更统计以 v1.1 为基线。身份、编号与出处差异逐项列出，不额外计入主库。',capsules:'按证据来源浏览 K 与 KL。文献预测组仅展示噬菌体相关 K 型和宿主 KL，不能直接认定为酶的底物。',structures:'晶体结构按蛋白列出，文献预测模型单列。',papers:'查找解聚酶研究、荚膜分型与结构文献，点击酶名可查看对应记录。'};
$$('[data-icon]').forEach(el=>el.outerHTML=icon(el.dataset.icon));


const filterKeys={cap:['K / KL 分型','layers'],fold:['结构分类','cube'],level:['证据类型','flask']};
function searchbox(){
 const hint={topics:'搜索名称、ID、关键词或 DOI',review:'搜索核查问题、酶名、菌株、DOI 或 PDB 编号',catalog:'酶名、菌株、K / KL 型、PMID 或编号',capsules:'搜索 K 型或 KL 位点，如 KL130',papers:'搜索标题、作者、年份、DOI 或酶名',structures:'搜索酶名、结构特征或 PDB ID'}[tab];
 return '<div class="searchbox">'+icon('search',21)+'<input id="query" aria-label="检索" type="search" autocomplete="off" placeholder="'+hint+'" value="'+esc(state.q)+'"><kbd>/</kbd><button class="iconbtn" data-action="clearq" aria-label="清空搜索" hidden>'+icon('close')+'</button></div>';
}
function filter(key){
 const [word,i]=filterKeys[key];
 return '<div class="filter" data-key="'+key+'"><button data-filter="'+key+'" aria-expanded="false" aria-label="'+word+'"><span>'+word+'</span>'+icon('down',16)+'</button><div class="menu '+(key==='cap'?'capmenu':'')+'" hidden></div></div>';
}
function filterMenu(k){
 const choose=(v,txt,count='')=>'<button data-choose="'+k+'" data-val="'+esc(v)+'" class="opt '+(state[k]===v?'current':'')+'">'+txt+'<small>'+count+'</small></button>';
 const opts=(values,field)=>values.map(v=>choose(v,v==='β-螺旋'?'β-螺旋（未细分）':v,all.filter(e=>field==='evidence'?evidenceRows(e).some(t=>t.evidence===v):e[field]===v).length)).join('');
 const top=choose('','全部'+filterKeys[k][0]);
 if(k==='level')return top+'<div class="scroller"><h3>实验验证</h3>'+opts(types(experiments,'evidence'),'evidence')+'<h3>文献预测</h3>'+opts(types(predictions,'evidence'),'evidence')+'</div>';
 if(k==='fold')return top+'<div class="scroller"><h3>结构依据</h3>'+opts(methods,'structure')+'<h3>结构域组合</h3>'+choose('含 β-螺旋','含 β-螺旋',all.filter(e=>e.fold.includes('β-螺旋')).length)+opts(folds,'fold')+'<h3>蛋白结构域注释</h3>'+['PLD','PTMD','Ig 样结构域','GH28 样'].map(k=>choose(k,k,all.filter(e=>e.domain.includes(k)).length)).join('')+'<h3>蛋白形态注释</h3>'+opts(forms,'form')+'</div>';
 const block=(title,items)=>'<section><h3>'+title+'</h3><div class="capbuttons">'+items.map(t=>'<button class="'+(state.cap===t?'current':'')+'" data-choose="cap" data-val="'+t+'">'+t+'</button>').join('')+'</div></section>';
 return '<input id="capsearch" placeholder="输入编号，如 KL3" aria-label="查找分型">'+top+'<div class="scroller">'+block('KL 基因座',kls)+block('荚膜 K 型',ks)+'<p id="nocap" class="note" hidden>未收录这个编号</p></div>';
}
function closeMenus(){
 $$('.menu:not([hidden])').forEach(el=>{el.hidden=true;el.previousElementSibling.setAttribute('aria-expanded','false')});
}
function drawPage(){
 afView.clear();
 endOverview();
 closeNavigation();
 document.body.dataset.section=tab;
 if(miniControls?.destroy)miniControls.destroy();
 miniControls=null;
 const info = Object.hasOwn(libraryPages,tab);
 document.querySelectorAll('header .tools a').forEach(a=>a.toggleAttribute('data-active',a.hash==='#'+tab||(a.hash==='#about'&&info&&tab!=='downloads')));
 main.classList.toggle('library',info);
 main.classList.toggle('topicArea',tab==='topics');
 $('#hero').hidden=tab!=='catalog';
 $$('nav a').forEach(a=>{const on=a.dataset.tab===tab;a.classList.toggle('active',on);if(on)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current')});
 if(tab==='overview'){drawOverview();return}
 if(info){drawLibrary(tab);return}
 document.title='AbDepo · '+(english?(tab==='catalog'?dbTitle:translateText(titles[tab])):(tab==='catalog'?'鲍曼不动杆菌荚膜解聚酶数据库':titles[tab]));
 main.dataset.page=tab;main.innerHTML=(tab==='catalog'?'':'<div class="other"><h1>'+titles[tab]+'</h1><p>'+descriptions[tab]+'</p></div>')+(tab==='topics'?topicMenu():'')+'<div class="filterrow '+(tab!=='catalog'?'single':'')+'">'+searchbox()+(tab==='catalog'?Object.keys(filterKeys).map(filter).join(''):'')+'</div><div id="results"></div>';
 refresh();
}
function route(){
 const [page,qs='']=location.hash.slice(1).split('?');
 const next=page==='overview'||(!page&&!qs)?'overview':Object.hasOwn(titles,page)||Object.hasOwn(libraryPages,page)?page:'catalog';
 tab=next;state=empty();
 const params=new URLSearchParams(qs);
 state.topic=sectionById(params.get('s')).id;state.tag=params.get('tag')||'';
 if(['实验验证','文献预测'].includes(params.get('group')))state.scope=params.get('group');
 if(params.get('q'))state.q=params.get('q');
 if(ks.includes(params.get('cap'))||kls.includes(params.get('cap')))state.cap=params.get('cap');
 restoreOptions(params);
 if(panel.open)panel.close();
 drawPage();window.scrollTo(0,0);
 if(!Object.hasOwn(libraryPages,tab)&&params.has('id')&&get(params.get('id')))detail(params.get('id'));
}
const simplify=v=>String(v).toLowerCase().normalize('NFKC').replace(/φ/g,'phi').replace(/[\s_.\-·]/g,'');
function findRows(){
 const af=afNumber(state.q),terms=af?[]:normalizeQuery(state.q).split(/\s+/).filter(Boolean);
 const hits=[];
 for(const e of all){
  if(tab==='structures'&&!e.pdb.length)continue; if(af&&!afMatch(modelMap.get(e.id),af)&&!(af==='3'&&afServer.lookup(e)))continue;
  if(state.fold&&![e.fold,e.structure,e.form,...e.domain].includes(state.fold)&&!(state.fold==='含 β-螺旋'&&e.fold.includes('β-螺旋')))continue;
  const text=simplify([...translatedTerms(e),afServer.lookup(e)?.seq,afServer.lookup(e)?'AlphaFold Server|AF3|AlphaFold 3':'',e.name,e.aliases,e.id,e.phage,...e.pdb,e.status,e.mechanismReview?.source,e.structureCheck?.method,e.structureCheck?.location,e.prediction?.testStatus,e.fold,e.form,e.structure,e.kind,...e.domain,'本版'+e.revision,e.identity,...e.refs.flatMap(k=>[papers[k].doi,papers[k].pmid])].join('|'));
  const targets=evidenceRows(e).filter(t=>{
   if(state.cap&&t.k!==state.cap&&t.kl!==state.cap)return false;
   if(state.level&&state.level!==t.evidence)return false;
   return terms.every(term=>{
     if(/^SEQ\d{3}$/i.test(term))return afServer.lookup(e)?.seq===term.toUpperCase();
     if(/^AB[DP]\d{4}$/i.test(term))return e.id===term.toUpperCase();
     if(/^kl?\d+(?:-?v\d*)?$/i.test(term))return [t.k,t.kl].some(v=>canonicalType(v)===canonicalType(term));
     return text.includes(simplify(term))||simplify(t.strain+'|'+t.evidence+'|'+(words[t.evidence]||'')).includes(simplify(term));
   });
  });
  if(targets.length)hits.push(isPred(e)?e:{...e,targets});
 }
 if(state.sort)hits.sort((a,b)=>{
   const val=e=>state.sort==='year'?papers[evidenceRows(e)[0].ref].year:state.sort==='k'||state.sort==='kl'?evidenceRows(e)[0][state.sort]:e[state.sort];
   return !val(a)&&!val(b)?0:!val(a)?1:!val(b)?-1:state.dir*compare(val(a),val(b));
 });
 return hits;
}
function updateControls(){
 $('.searchbox kbd').hidden=!!state.q;$('.searchbox button').hidden=!state.q;
 $$('.filter').forEach(f=>{
   const k=f.dataset.key,v=state[k];f.classList.toggle('active',!!v);
   f.querySelector('button span').textContent=v||filterKeys[k][0];
   f.firstElementChild.setAttribute('aria-label',filterKeys[k][0]+(v?' '+v:''));
 });
}
function scopeButtons(items){
 return '<div class="scope" role="group" aria-label="酶活证据分组">'+['','实验验证','文献预测'].map(v=>{
  const n=v?items.filter(e=>e.status===v).length:items.length;
  return '<button data-scope="'+v+'" class="'+(v==='文献预测'?'amber':'')+'" aria-pressed="'+(state.scope===v)+'">'+(v||'全部')+'<b>'+n+'</b></button>';
 }).join('')+'</div>';
}
function heading(title,n,hits){
 const active=state.q||state.level||state.cap||state.fold;
 const reset=active?'<button class="link" data-action="reset">重置</button>':'';
 const titleRow='<div class="rowtitle"><h2>'+title+'</h2><span class="total" aria-live="polite" aria-label="'+n+' 条结果">'+n+'</span>'+(tab==='catalog'?'':reset)+'</div>';
 if(tab!=='catalog')return '<div class="heading">'+titleRow+'</div>';
 return '<div class="heading"><div class="sr">'+titleRow+'</div>'+scopeButtons(hits)+'<div class="barend">'+reset+sortControl()+'<button class="plain" data-action="export" '+(!n?'disabled':'')+'>'+icon('download',17)+'导出 CSV</button><div class="view">'+['list','grid'].map((v,i)=>'<button data-view="'+v+'" class="'+(state.view===v?'selected':'')+'" aria-pressed="'+(state.view===v)+'" aria-label="'+(i?'卡片视图':'表格视图')+'">'+icon(i?'grid':'table',17)+'</button>').join('')+'</div></div></div>';
}
function noHits(){
 return '<div class="empty">'+icon('search',34)+'<h3>没有匹配的记录</h3><p>请检查编号或改用其他检索词。未收录不代表无活性。</p><button class="outline" data-action="reset">清除筛选</button></div>';
}
function pager(n,step){
 const pages=Math.ceil(n/step);
 if(n<=step)return '';
 const btn=(p,inner,desc)=>'<button data-page="'+p+'" '+(p===state.page?'class="current" aria-current="page"':'')+(p<=0||p>pages?' disabled':'')+' aria-label="'+desc+'">'+inner+'</button>';
 return '<div class="pager"><span>显示第 '+((state.page-1)*step+1)+'–'+Math.min(n,state.page*step)+' 条，共 '+n+' 条</span><div class="pages">'+btn(state.page-1,icon('left',16),'上一页')+Array.from({length:pages},(_,i)=>i+1).filter(p=>pages<8||p===1||p===pages||Math.abs(p-state.page)<2||state.page<4&&p<5||state.page>pages-3&&p>pages-4).map((p,i,a)=>(p-a[i-1]>1?'<span class="dots">…</span>':'')+btn(p,p,'第 '+p+' 页')).join('')+btn(state.page+1,icon('right',16),'下一页')+'</div></div>';
}
function refresh(){
 const from=$('.scope .selectionPlate')?.getBoundingClientRect();
 const restore=document.activeElement?.closest('#results button')?.dataset;
 renderResults();
 const button=$('.scope [aria-pressed="true"]');
 if(button){
  const plate=document.createElement('span');
  plate.className='selectionPlate';plate.setAttribute('aria-hidden','true');button.prepend(plate);
  if(from&&from.width&&!lowMotion.matches&&plate.animate){
   const to=plate.getBoundingClientRect();
   if(to.width&&Math.abs(to.left-from.left)>1){
    const dx=from.left-to.left,ratio=from.width/to.width;
    plate.animate([{transform:'translateX('+dx+'px) scaleX('+ratio+')'},{transform:'none'}],
      {duration:235,easing:'cubic-bezier(.2,.82,.2,1)'});
   }
  }
 }
 if(restore){
  let target;
  if(restore.scope!==undefined)target=button;
  if(restore.view)target=$('.view [aria-pressed=true]');
  if(restore.page)target=$('.pages [aria-current=page]');
  if(restore.sort)target=$('th[aria-sort] button');
  target?.focus({preventScroll:true});
 }
 saveLocation();
}
function renderResults(){
 updateControls();
 const out=$('#results');
 if(tab==='capsules')return capsulePage(out);
 if(tab==='topics')return topicPage(out);
 if(tab==='papers')return paperPage(out);
 if(tab==='review')return reviewPage(out);
 const hits=findRows();
 result=hits.filter(e=>!state.scope||state.scope===e.status);
 const grid=state.view==='grid'||tab==='structures',size=grid?9:10;
 if(state.page>Math.max(1,Math.ceil(result.length/size)))state.page=1;
 const sub=result.slice((state.page-1)*size,state.page*size);
 const notice=tab==='catalog'&&sub.some(isPred)?'<div class="scopeNote">'+icon('help',17)+'<span>预测记录中的 K 型与 KL 分别来自噬菌体关联和宿主分型，不能据此判定酶活。</span></div>':'';
 out.innerHTML=(tab==='structures'?structureNav():'')+heading(tab==='structures'?'实验结构':'解聚酶目录',result.length,hits)+notice+(!sub.length?noHits():grid?'<div class="grid">'+sub.map(card).join('')+'</div>':table(sub))+pager(result.length,size);if(!grid&&result.length)showEntry(chosen);
}
function structureLine(e){
 return (e.fold||e.domain.join(' · ')||e.form)+'<span class="submeta">'+(e.pdb.length?icon('cube',14)+e.pdb[0]+(e.pdb.length>1?' +'+(e.pdb.length-1):''):e.structure)+'</span>';
}









function card(e){
 const server=afServer.lookup(e),structure=server&&e.structure==='尚未整理'?'':e.structure;
 const img=e.pdb.length?'<img alt="'+e.pdb[0]+' 丝带图" src="'+protein.pic(e.pdb[0])+'"><span class="tag">'+icon('cube',16)+e.pdb.join(' · ')+'</span>':icon('helix',42);
 return '<article class="tile '+(isPred(e)?'candidate':'assayed')+'" data-open="'+e.id+'"><div class="photo">'+statusBadge(e)+img+'</div><div class="space"><button class="ename" data-open="'+e.id+'">'+esc(e.name)+'</button><span class="muted">'+e.id+'</span></div>'+labels([...types([e],'k'),...types([e],'kl')])+'<p>'+esc(e.phage)+' · '+(e.fold||e.form)+'</p><p>'+(isPred(e)?e.prediction.evidence+(structure?' · ':''):'')+structure+(e.pdb.length?' · '+DB.pdb[e.pdb[0]]+' Å':'')+
  (server?'<span class="afs-sub">AlphaFold Server · '+esc(server.seq)+'</span>':'')+'</p></article>';
}
function capsulePage(out){
 const q=canonicalType(state.q);
 function group(items,key,title){
  const ts=types(items,key).filter(t=>/^KL?\d/.test(q)?canonicalType(t)===q:canonicalType(t).includes(q)),scope=items[0].status;
  return !ts.length?'':'<div class="group '+(scope==='文献预测'?'candidate':'')+'"><h2>'+title+' <span class="total">'+ts.length+'</span></h2><div class="capgrid">'+ts.map(t=>'<button class="capbox" data-group="'+scope+'" data-cap="'+t+'">'+badge(t)+'<span>'+items.filter(e=>evidenceRows(e).some(v=>v[key]===t)).length+' 条</span></button>').join('')+'</div></div>';
 }
 out.innerHTML=group(experiments,'kl','实验组 · 菌株 KL 基因座')+group(experiments,'k','实验组 · 荚膜 K 型')+group(predictions,'kl','预测组 · 宿主 KL 基因座')+group(predictions,'k','预测组 · 噬菌体关联 K 型')||noHits();
}
function source(k,linked=false){
 const p=papers[k];
 return '<article class="source"><p>'+esc(p.author)+(p.url&&!english?' 等':' et al.')+' &nbsp;·&nbsp; '+esc(english?translateText(p.journal):p.journal)+' &nbsp;·&nbsp; '+p.year+(p.recordType&&!p.versionOf?'　'+esc(english?translateText(p.recordType):p.recordType):'')+'</p><h3>'+doi(k,esc(p.title))+'</h3><div><span class="refitem">DOI &nbsp;'+doi(k)+'</span>'+(p.pmid?'<a target="_blank" class="refitem" rel="noopener" href="https://pubmed.ncbi.nlm.nih.gov/'+p.pmid+'/">PubMed '+p.pmid+'</a>':'')+'</div>'+(p.pmcid?'<div class="xref">'+external('PMC 全文 '+p.pmcid,'https://pmc.ncbi.nlm.nih.gov/articles/'+p.pmcid+'/')+'</div>':'')+(p.recordNote?'<div class="paperNote">'+esc(p.recordNote)+'</div>':'')+(linked?papersOnTopics(k):'')+(linked?DB.review.filter(r=>r.refs.includes(k)).map(r=>'<a class="inlineReview" href="#review?q='+encodeURIComponent(r.title)+'">核查 · '+esc(r.title)+'</a>').join(''):'')+(linked?all.filter(e=>e.refs.includes(k)).map(e=>'<button class="'+(isPred(e)?'pred':'')+'" data-open="'+e.id+'">'+esc(e.name)+(isPred(e)?tr(' · 预测',' · Predicted'):'')+'</button>').join(''):'')+'</article>';
}
function paperPage(out){
 matches=Object.keys(papers).filter(k=>simplify(Object.values(papers[k]).concat(all.filter(e=>e.refs.includes(k)).flatMap(e=>[e.name,e.id,e.phage]),DB.review.filter(r=>r.refs.includes(k)).map(r=>r.title)).join(' ')).includes(simplify(normalizeQuery(state.q)))).sort((a,b)=>papers[b].year-papers[a].year||compare(papers[a].author,papers[b].author));
 if(state.page>Math.ceil(matches.length/10))state.page=1;
 out.innerHTML=heading('关联文献',matches.length)+'<p class="topicLead">按题录计数。B5、IME284 和 Dpo71 各有一组预印本与正式版。仅作方法依据的论文和勘误单独标注。</p>'+'<a class="jumpTopics" href="#topics?s=reading">文献解读与证据范围</a>'+(matches.length?matches.slice((state.page-1)*10,state.page*10).map(k=>source(k,true)).join('')+pager(matches.length,10):noHits());
}

function reviewPage(out){
 const list=DB.review.filter(r=>simplify([r.kind,r.note,r.title,...r.links.map(a=>a.title),...r.ids.flatMap(id=>[get(id).phage,get(id).name,id]),...r.refs.flatMap(k=>Object.values(papers[k]))].join(' ')).includes(simplify(state.q)));
 const counts=[['新增','新增记录'],['补充','补充记录'],['沿用','原样保留']];
 const summary='<div class="revisionTotals">'+counts.map(([q,label])=>'<a href="#catalog?q='+encodeURIComponent('本版'+q)+'"><span>'+label+'</span><b>'+all.filter(e=>e.revision===q).length+'</b>'+icon('right',17)+'</a>').join('')+'</div>';
 const cards=list.map(r=>'<article class="reviewCard"><small>'+esc(r.kind)+'</small><h3>'+esc(r.title)+'</h3><p>'+esc(r.note)+'</p><div class="citations">'+r.refs.map(k=>doi(k,cite(k))).concat(r.links.map(a=>'<a target="_blank" rel="noopener" href="'+esc(a.url)+'">'+esc(a.title)+'</a>')).join('')+'</div><div class="crossrefs">'+r.ids.map(id=>'<button data-open="'+id+'">'+esc(get(id).name)+'</button>').join('')+'</div></article>').join('');
 out.innerHTML=summary+heading('文献核查',list.length)+(list.length?'<div class="reviewGrid">'+cards+'</div>':noHits());
}
