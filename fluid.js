'use strict';
const lowMotion=matchMedia('(prefers-reduced-motion: reduce)');
const narrowNav=matchMedia('(max-width: 880px)');
const menuButton=$('#menuToggle'),bar=$('header'),navMenu=$('#globalNav');
panel.addEventListener('close',()=>{
 if(!panel.open){control?.destroy?.();control=null}
});
let atTop=true;
function markScroll(){
 const top=window.scrollY<2;
 if(top!==atTop){bar.classList.toggle('scrolled',!top);atTop=top}
}
window.addEventListener('scroll',markScroll,{passive:true});
markScroll();
function closeNavigation(){
 bar.classList.remove('is-open');
 menuButton.setAttribute('aria-expanded','false');
}
menuButton.addEventListener('click',()=>{
 if(bar.classList.contains('is-open'))return closeNavigation();
 bar.classList.add('is-open');menuButton.setAttribute('aria-expanded','true');
 (navMenu.querySelector('[aria-current]')||navMenu.querySelector('a')).focus({preventScroll:true});
});
document.addEventListener('pointerdown',e=>{if(!bar.contains(e.target))closeNavigation()});
document.addEventListener('focusin',e=>{if(!bar.contains(e.target))closeNavigation()});
document.addEventListener('keydown',e=>{
 if(e.key==='Escape'&&bar.classList.contains('is-open')){closeNavigation();menuButton.focus()}
 if(!panel.open&&tab==='overview'&&e.key==='/'&&!e.altKey&&!e.metaKey&&!e.ctrlKey&&e.target.tagName!=='INPUT'){
  e.preventDefault();closeNavigation();$('#quickFind')?.focus()
 }
});
narrowNav.addEventListener('change',closeNavigation);
const arrowRight='<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 12h15m-6-7 7 7-7 7"/></svg>';
const nextArrow='<svg viewBox="0 0 18 18" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 3.5 12.5 9 7 14.5"/></svg>';
const turnGlyph='<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 8.5a8.5 8.5 0 1 1-.5 6M2 5.6l2.7 3.9 4-2.7"/></svg>';
let removeScene;
function endOverview(){
 removeScene?.();removeScene=null;
}
function homeFrame(){
 const name=tr('鲍曼不动杆菌<br>荚膜解聚酶数据库','<i>Acinetobacter <br>baumannii</i><br>Capsule Depolymerase<br>Database');
 return '<section class="spotlight" aria-labelledby="featureTitle"><div class="stageFrame">'+
 '<div class="stageCopy"><h1 id="featureTitle">'+name+'</h1>'+
 (english?'':'<p class="subLatin" lang="en"><i>Acinetobacter baumannii</i><br>Capsule Depolymerase Database</p>')+
 '<form id="quickForm" role="search" autocomplete="off"><div class="querySurface">'+icon('search',23)+
 '<input type="search" maxlength="200" id="quickFind" autocomplete="off" autocapitalize="off" spellcheck="false" enterkeyhint="search" aria-label="'+tr('检索解聚酶','Search records')+'" aria-autocomplete="list" aria-controls="suggestions" placeholder="'+tr('搜索酶名、K 型、KL 基因座或编号','Name, K, KL, PMID or ID')+'">'+
 '<button type="submit" aria-label="'+tr('查看检索结果','Show search results')+'">'+arrowRight+'</button></div>'+
 '<div id="suggestions" hidden></div></form>'+
 '<div class="stageLinks"><a href="#catalog">'+tr('浏览全部 '+all.length+' 条记录','Browse all '+all.length+' records')+nextArrow+'</a><a href="#cite">'+tr('引用数据库','Cite AbDepo')+nextArrow+'</a></div></div>'+
 '<figure id="coverModel"><div class="modelFloat"><div class="modelArt"></div></div>'+
 '<figcaption><div class="slideText" aria-live="polite" aria-atomic="true"></div><div class="slideButtons">'+
 '<button type="button" data-step="-1" aria-label="'+tr('上一个结构','Previous structure')+'">'+nextArrow+'</button>'+
 '<button type="button" data-step="1" aria-label="'+tr('下一个结构','Next structure')+'">'+nextArrow+'</button>'+
 '</div></figcaption></figure></div></section>'
}
function readingStack(){
 return ['a','b','e'].map(k=>{
 const ref=papers[k];
 return '<span class="leaf"><span>'+esc(ref.journal)+'　·　'+ref.year+'</span><strong>'+esc(ref.title)+'</strong><em>'+esc(ref.author)+' et al.</em><svg viewBox="0 0 240 48" aria-hidden="true" preserveAspectRatio="none"><path d="M0 4H240M0 13H232M0 22H224M0 31H238M0 40H152" stroke="currentColor" stroke-width="3"/></svg></span>';
 }).join('')
}
function featureGrid(){
 const st=experiments.filter(e=>e.pdb.length);
 const codes=st.map(e=>e.pdb[0]);
 const tags=[types(experiments,'k'),types(experiments,'kl')];
 const pop='<span class="corner" aria-hidden="true">'+arrowRight+'</span>';
 const chipRow=vals=>'<div class="locusRow" aria-hidden="true">'+vals.slice(0,8).map((x,i)=>'<span class="'+(i===3?'typeActive':'')+'">'+esc(x)+'</span>').join('')+'</div>';
 return '<section class="atlasBand" aria-labelledby="atlasTitle"><div class="stageFrame">'+
 '<div class="bandHead"><h2 id="atlasTitle">'+tr('探索 AbDepo','Explore AbDepo')+'</h2><a href="#versions">'+v+'　·　'+DB.date+nextArrow+'</a></div>'+
 '<div class="atlasGrid">'+
 '<a class="atlasCard indexArt" href="#capsules"><h3>'+tr('荚膜索引','Capsule index')+'</h3><p>'+tr('按 K 型或 KL 基因座浏览','Browse by K type or KL locus')+'</p>'+pop+
 '<div class="locusGlass">'+chipRow(tags[0])+chipRow(tags[1])+'</div></a>'+
 '<a class="atlasCard crystalArt" href="#structures"><h3>'+tr('结构图谱','Structures')+'</h3><p>'+tr(st.length+' 个蛋白，'+Object.keys(DB.pdb).length+' 个 PDB 编号',st.length+' proteins · '+Object.keys(DB.pdb).length+' PDB entries')+'</p>'+pop+
 '<canvas id="atlasTrace" width="1210" height="660" data-code="'+esc(codes[3])+'" aria-hidden="true"></canvas></a>'+
 '<a class="atlasCard paperArt" href="#papers"><h3>'+tr('文献库','References')+'</h3><p>'+tr('查阅 '+Object.keys(papers).length+' 条文献题录',Object.keys(papers).length+' bibliographic records')+'</p>'+pop+
 '<span class="leaves" aria-hidden="true">'+readingStack()+'</span></a>'+
 '<div class="atlasCard evidenceArt"><a class="evidenceHome" href="#topics"><h3>'+tr('证据专题','Evidence topics')+'</h3>'+pop+'</a>'+
 '<div class="chapterLinks">'+[['structure','蛋白结构','Protein structure'],['cps','荚膜化学','Capsule chemistry'],['comparison','预测与实验','Predictions and experiments'],['links','跨库索引','Cross-references']].map(([id,zh,en])=>'<a href="#topics?s='+id+'">'+tr(zh,en)+nextArrow+'</a>').join('')+'</div></div>'+
 '</div></div></section>'
}


function initLookup(signal){
 const form=$('#quickForm'),input=$('#quickFind'),list=$('#suggestions');
 let active=-1;
 const hide=()=>{list.hidden=true;active=-1;input.removeAttribute('aria-activedescendant')};
 const routeFor=(id='')=>{
  const parsed=new URLSearchParams();
  if(input.value.trim())parsed.set('q',input.value.trim());
  if(id)parsed.set('id',id);
  return '#catalog'+(parsed.size?'?'+parsed:'');
 };
 function update(){
  if(!input.value.trim())return hide();
  const last=state.q;let rows;
  try{state.q=input.value;rows=findRows()}finally{state.q=last}
  active=-1;input.removeAttribute('aria-activedescendant');
  list.innerHTML=rows.slice(0,4).map((e,i)=>'<a href="'+esc(routeFor(e.id))+'" id="hit'+i+'"><span><b>'+esc(e.name)+'</b><small>'+esc(e.id)+'</small></span><span>'+esc(english?translateText(e.status):e.status)+nextArrow+'</span></a>').join('')+
    (rows.length?'<a href="'+esc(routeFor())+'" id="allHits">'+tr('全部结果（'+rows.length+'）','All results ('+rows.length+')')+nextArrow+'</a>':'<p role="status">'+tr('没有匹配记录，请检查拼写或编号。','No matching records. Check the name or ID.')+'</p>');
  list.hidden=false;
 }
 input.addEventListener('input',update);
 input.addEventListener('focus',update);
 input.addEventListener('click',()=>{if(list.hidden)update()});
 input.addEventListener('keydown',ev=>{
  if(ev.isComposing)return;
  if(ev.key==='Escape'&&!list.hidden){ev.preventDefault();hide();return}
  if(!['ArrowDown','ArrowUp'].includes(ev.key))return;
  if(list.hidden)update();
  const options=list.querySelectorAll('a');if(!options.length||list.hidden)return;
  ev.preventDefault();
  active=(active<0?(ev.key==='ArrowDown'?0:options.length-1):(active+(ev.key==='ArrowDown'?1:-1)+options.length)%options.length);
  options.forEach((a,i)=>a.classList.toggle('hot',i===active));
  input.setAttribute('aria-activedescendant',options[active].id);
  options[active].scrollIntoView({block:'nearest'});
 });
 form.addEventListener('submit',ev=>{
  ev.preventDefault();
  const hit=list.hidden?null:list.querySelector('a.hot');
  location.hash=hit?.hash||routeFor()
 });
 form.addEventListener('focusout',ev=>{if(ev.relatedTarget&&!form.contains(ev.relatedTarget))hide()});
 document.addEventListener('pointerdown',e=>{if(!form.contains(e.target))hide()},{signal});
 if(window.visualViewport)window.visualViewport.addEventListener('resize',()=>{
  if(document.activeElement===input&&visualViewport.height<innerHeight*.8){
   form.scrollIntoView({block:'start'});
   list.style.maxHeight=Math.max(94,visualViewport.height-bar.offsetHeight-form.offsetHeight-28)+'px'
  }else list.style.removeProperty('max-height')
 },{signal});
}
function initCover(signal){
 const records=experiments.filter(e=>e.pdb.length);
 const art=$('.modelArt'),caption=$('.slideText'),holder=$('#coverModel');
 let which=records.findIndex(e=>e.pdb.includes('8OPZ')),handle;
 const show=(idx,dir=0)=>{
  handle?.destroy?.();
  which=(idx+records.length)%records.length;
  const e=records[which],code=e.pdb[0];
  const canvas=document.createElement('canvas');
  canvas.width=1460;canvas.height=924;canvas.tabIndex=0;
  canvas.setAttribute('aria-label',code+tr(' 三维结构，拖动或用方向键旋转',' structure, drag or use the arrow keys to rotate'));
  canvas.className='showpiece';
  const reset=document.createElement('button');reset.type='button';reset.className='homeReset';
  reset.title=tr('还原视角','Reset view');reset.setAttribute('aria-label',reset.title);reset.innerHTML=turnGlyph;
  reset.addEventListener('click',()=>{handle?.('reset');art.classList.remove('touched');canvas.focus({preventScroll:true})});
  canvas.addEventListener('pointerdown',()=>art.classList.add('touched'));
  canvas.addEventListener('keydown',ev=>{if(ev.key.startsWith('Arrow')||ev.key==='+'||ev.key==='-')art.classList.add('touched')});
  art.replaceChildren(canvas,reset);
  handle=protein.viewer(canvas,code,{roll:code==='8OPZ'?2.32:.84,tilt:.06,turn:-.31,zoom:.99});
  caption.innerHTML='<button data-open="'+e.id+'" type="button" aria-label="'+tr('查看 ','View ')+esc(e.name)+'">'+esc(e.name)+nextArrow+'</button><a href="https://www.rcsb.org/structure/'+code+'" target="_blank" rel="noopener">PDB '+esc(code)+'</a>';
  art.classList.remove('touched');
  if(dir&&!lowMotion.matches&&canvas.animate)canvas.animate([{opacity:.48,transform:'translateX('+(dir*12)+'px)'},{opacity:1,transform:'translateX(0)'}],{duration:205,easing:'cubic-bezier(.17,.75,.25,1)'});
 };
 show(Math.max(which,0));
 holder.querySelectorAll('[data-step]').forEach(btn=>btn.addEventListener('click',()=>{const d=Number(btn.dataset.step);show(which+d,d)}));
 signal.addEventListener('abort',()=>handle?.destroy?.(),{once:true});
}
function initScene(signal){
 const visual=$('.modelFloat'),hero=$('.spotlight'),ribbon=$('#atlasTrace'),tiles=$('.atlasGrid'),row1=$('.locusRow'),row2=$('.locusRow:last-child'),stack=$('.leaves');
 let pending=0,time=0,current=0,painted=false;
 const clamp=v=>Math.max(0,Math.min(1,v));
 function frame(now){
  pending=0;
  const elapsed=Math.min(50,Math.max(now-time,1));time=now;
  const box=tiles.getBoundingClientRect(),hh=hero.offsetHeight;
  const y=window.scrollY;
  const reduced=lowMotion.matches;
  const target=reduced?0:y;
  const alpha=1-Math.exp(-elapsed/76);
  current=reduced?0:current+(target-current)*alpha;
  const screen=innerHeight||800;
  const prog=clamp(current/hh);
  const drift=clamp((screen-box.top-(y-current)+64)/(screen*.83));
  const leafProg=clamp((screen-stack.parentElement.getBoundingClientRect().top-(y-current))/(screen*.67));
  if(!painted&&box.top<screen+320){
   painted=true;
   if(protein.draw)protein.draw(ribbon,ribbon.dataset.code,1.3,.13,-.39,1.01);
   else {const image=new Image();image.onload=()=>ribbon.getContext('2d').drawImage(image,0,0,ribbon.width,ribbon.height);image.src=protein.pic(ribbon.dataset.code)}
  }
  const dir=reduced?0:1;
  visual.style.transform='translate3d(0,'+((Math.min(66,hh*.09))*prog*dir)+'px,0) scale('+(1-prog*.045*dir)+')';
  row1.style.transform='translate3d('+((drift-1)*55*dir)+'px,0,0)';
  row2.style.transform='translate3d('+((1-drift)*56*dir)+'px,0,0)';
  ribbon.style.transform='translate3d(0,'+((1-drift)*38*dir)+'px,0) rotate('+((drift-1)*5*dir)+'deg)';
  stack.style.setProperty('--fan',reduced?1:leafProg);
  if(Math.abs(current-target)>.25&&y<tiles.offsetHeight+hh+screen)pending=requestAnimationFrame(frame)
 }
 const ask=()=>{if(!pending&&!signal.aborted)pending=requestAnimationFrame(frame)};
 window.addEventListener('resize',ask,{passive:true,signal});
 window.addEventListener('scroll',ask,{passive:true,signal});
 lowMotion.addEventListener('change',ask,{signal});
 signal.addEventListener('abort',()=>cancelAnimationFrame(pending),{once:true});
 ask();
}
function drawOverview(){
 const ctl=new AbortController();
 removeScene=()=>ctl.abort();
 document.title='AbDepo · '+tr('鲍曼不动杆菌荚膜解聚酶数据库',dbTitle);
 main.dataset.page='overview';
 main.innerHTML='<div id="tour" data-native>'+homeFrame()+featureGrid()+'</div>';
 initLookup(ctl.signal);initCover(ctl.signal);initScene(ctl.signal);
}
