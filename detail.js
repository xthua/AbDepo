
function showPanel(title,body){
 afView.clear(sheet);
 sheet.innerHTML='<div class="paneltop"><h2 id="panelTitle">'+title+'</h2><button class="iconbtn" data-action="close" aria-label="关闭">'+icon('close',22)+'</button></div><div class="sheetbody">'+body+'</div>';
 if(!panel.open)panel.showModal();
 panel.scrollTop=0;
}
function details3D(code){
 control?.destroy?.();
 const e=activeEntry;
 $('#modelview').innerHTML='<div class="gview"><canvas width="1210" height="548" tabindex="0" aria-label="'+code+' 三维丝带图，拖动或按方向键旋转"></canvas><small>拖动旋转 · 方向键旋转</small><div class="mtools">'+[['out','minus','缩小'],['in','plus','放大'],['reset','reset','还原视角']].map(([act,ic,label])=>'<button class="iconbtn" data-model="'+act+'" aria-label="'+label+'" title="'+label+'">'+icon(ic,17)+'</button>').join('')+'</div></div><div class="pdbs">'+e.pdb.map(p=>'<button data-pdb="'+p+'" class="'+(p===code?'active':'')+'">'+p+'</button>').join('')+'<a target="_blank" rel="noopener" href="https://www.rcsb.org/structure/'+code+'">RCSB PDB</a><span class="muted">X 射线晶体学 · '+DB.pdb[code]+' Å</span></div>';
 control=protein.viewer($('#modelview canvas'),code);
}
function predictionEvidence(e){
 const p=e.prediction;
 const tags=[p.phageK?'噬菌体关联型 '+badge(p.phageK):'',p.hostKL?'宿主基因座 '+badge(p.hostKL):''].filter(Boolean);
 return '<h3>文献预测依据</h3><div class="target candidate"><div class="pills"><strong>'+p.evidence+'</strong> &nbsp; '+p.testStatus+'</div><p class="reference">'+doi(p.ref,cite(p.ref))+' &nbsp;·&nbsp; '+esc(p.location)+'</p></div>'+
 (tags.length?'<h3>噬菌体与宿主信息</h3><p class="candidate">'+tags.join('　')+'</p><p class="reference">分型来自文献中的噬菌体或宿主，未用作该蛋白的实验底物。</p>':'<p class="reference">文献未确认该蛋白的荚膜底物。本条未收录相关分型。</p>');
}
function annotationView(e){
 const checks=DB.review.filter(r=>r.ids.includes(e.id));
 const dom=e.annotations||[];
 const title=dom.length?'<h3>结构证据出处</h3>':'';
 const byType=dom.map(a=>'<div class="ann"><b>'+esc(a.label)+'</b> · '+doi(a.ref,cite(a.ref))+'<div>'+esc(a.position)+'</div><small>'+esc(a.scope==='蛋白'?'蛋白层面':'同名噬菌体的文献线索，未用于单独确认蛋白功能')+'</small></div>').join('');
 const links=checks.map(r=>'<a class="inlineReview" href="#review?q='+encodeURIComponent(r.title)+'">核查记录 · '+esc(r.title)+'</a>').join('');
 return title+byType+(checks.length?'<div class="related">'+links+'</div>':'');
}
function detail(id){
 const e=get(id);if(!e)return;
 saveLocation(e.id);
 activeEntry=e;
  const fields=[['功能证据',e.status],['来源',e.phage],['酶学分类',e.kind],['蛋白形态注释',e.form],['折叠或结构域',e.fold||e.domain.join(' · ')||'未细分'],[afdbRow(e)?tr('文献结构依据','Structure in literature'):'结构依据',e.structure],...e.identity?[['身份核对',e.identity]]:[]];
 const sources=t=>doi(t.ref,cite(t.ref))+' · '+esc(english?translateText(t.location||""):t.location)+(t.locus&&t.locus!==t.ref?tr(' &nbsp;·&nbsp; KL 分型 ',' &nbsp;·&nbsp; KL typing ')+doi(t.locus,cite(t.locus)):'');
 const rows=e.targets.map(t=>'<div class="target"><div class="pills">'+[t.k,t.kl].filter(Boolean).map(badge).join('')+(!t.k&&!t.kl?'分型未核实':'')+'<span>&nbsp;'+esc(t.strain)+'</span><span class="measure" style="margin-left:auto">'+icon('flask',16)+t.evidence+'</span></div><div class="reference">'+sources(t)+(t.typing?'<div class="typing">'+esc(t.typing)+'</div>':'')+'</div></div>').join('');
 const names=[e.proteinTerms.length?'别名与检索词　'+esc(e.proteinTerms.join('、')):'',e.strainTerms.length?'菌株别名　'+esc(e.strainTerms.join('、')):''].filter(Boolean); const props='<div class="fields">'+fields.map(([t,v])=>'<div><small>'+t+'</small>'+esc(v)+'</div>').join('')+'</div>'; const evidence=isPred(e)?predictionEvidence(e):'<h3>实验依据</h3>'+rows; const note=(e.comment||e.panel)?'<div class="note">'+esc(e.comment)+(e.panel?'<br>'+esc(e.panel):'')+'</div>':''; showPanel(esc(e.name)+' <span class="muted">'+e.id+'</span>',recordTools(e)+afServer.detailView(e)+(names.length?'<p class="reference namesLine">'+names.join('<br>')+'</p>':'')+evidence+note+'<h3>蛋白信息</h3>'+props+afdbView(e)+'<div id="modelview"></div>'+entryInsights(e)+annotationView(e)+'<h3>关联文献</h3>'+e.refs.map(k=>source(k)).join('')+'<details class="chronicle"><summary>条目修订</summary><p>相对 v1.1　'+esc(e.revision)+'</p>'+versionsFor(e)+'</details>');
 if(e.pdb.length)details3D(e.pdb[0]);
 if(afServer.lookup(e))afView.mount(sheet);
}
panel.addEventListener('close',()=>{
 if(panel.open)return;
 afView.clear(sheet);
 sheet.querySelector('.afs-detail .af-stage')?.remove();
});















function rowsToCsv(rows){
 return '\uFEFF'+rows.map(row=>row.map(v=>'"'+String(v??'').replace(/"/g,'""')+'"').join(',')).join('\r\n')+'\r\n';
}
function csvEntries(items){
 const rows=[['记录ID','解聚酶或候选','功能证据分组','别名与检索词','来源噬菌体或前噬菌体','实验组K型','实验组KL基因座','受试菌株','实验证据','酶学分类','蛋白形态注释','结构特征','结构依据','PDB','酶活文献DOI','KL来源DOI','预测依据','候选测试状态','噬菌体关联K型（非酶验证）','宿主KL（非酶验证）','预测文献DOI','原文位置','记录备注','全部关联DOI','版本','分型核对说明','测试面板说明','身份说明','直接结构域注释','结构标注及文献位置','目录变更（基线 v1.1）','原目录变更项','全部关联PMID','机制证据说明','同文对照状态','同文对照来源','蛋白检索词','菌株检索词','本轮复核编号','补录模型方法','补录模型出处','机制证据位置','机制核查范围']];
 items.forEach(e=>{
  const p=e.prediction;
  for(const t of (p?[null]:e.targets)){
    rows.push([e.id,e.name,e.status,e.aliases,e.phage,t?.k,t?.kl,t?.strain,t?.evidence,e.kind,e.form,e.fold,e.structure,e.pdb.join(' | '),t?papers[t.ref].doi:'',t?.locus?papers[t.locus].doi:'',p?.evidence,p?.testStatus,p?.phageK,p?.hostKL,p?papers[p.ref].doi:'',p?.location||t?.location,e.comment,e.refs.map(k=>papers[k].doi).join(' | '),DB.version,t?.typing,e.panel,e.identity,e.domain.join(' | '),(e.annotations||[]).map(a=>[a.label,a.scope,a.position,papers[a.ref].doi].join(' · ')).join(' | '),e.revision,e.changes.join(' | '),e.refs.map(k=>papers[k].pmid).filter(Boolean).join(' | '),e.mechanismReview?.notes,e.comparison.status,e.comparison.ref?papers[e.comparison.ref].doi:'',e.proteinTerms.join(' | '),e.strainTerms.join(' | '),e.reviewIds.join(' | '),e.structureCheck?.method,e.structureCheck?.location,e.mechanismReview?.location,e.mechanismReview?.sourceCheck]);
  }
 });
 return rowsToCsv(rows);
}
function csvPapers(){
 return rowsToCsv([['文献ID','首位作者','年份','标题','期刊','DOI','PMID','关联解聚酶','关联核查问题','来源网址','PMCID','相关专题','文献性质','在线日期','版本关联DOI','版本及引文核查说明'],...Object.entries(papers).map(([k,p])=>[k,p.author,p.year,p.title,p.journal,p.doi,p.pmid,all.filter(e=>e.refs.includes(k)).map(e=>e.name).join(' | '),DB.review.filter(r=>r.refs.includes(k)).map(r=>r.title).join(' | '),p.url||'https://doi.org/'+p.doi,p.pmcid,DB.sections.filter(s=>s.rows.some(r=>r.refs.includes(k))).map(s=>s.title).join(' | '),p.recordType,p.publishedOnline,papers[p.preprint||p.versionOf||p.correction||p.correctionOf]?.doi,p.recordNote])]);
}
function csvReview(){
 return rowsToCsv([['核查项目','分类','说明','相关条目','文献 DOI','其他链接'],...DB.review.map(r=>[r.title,r.kind,r.note,r.ids.join(' | '),r.refs.map(k=>papers[k].doi).join(' | '),r.links.map(l=>l.url).join(' | ')])]);
}
function csvAudit(){
 const rows=[['条目ID','蛋白名称','功能证据分组','来源','实验组证据行数','文献预测依据','v1.2酶学分类','v1.7酶学分类','分类证据类型','机制核查说明','机制来源DOI','v1.2结构依据','v1.7结构依据','结构证据分组','结构域','折叠','PDB','结构来源DOI','多糖化学信息进度（仅实验组）','多糖来源DOI','蛋白检索词','菌株检索词','名称消歧专题','同文对照状态','同文对照来源DOI','待核问题（可多项）','条目参考文献DOI','版本']];
 rows[0].push('实验组最高证据层级','实验组K标签收录状态','实验组KL收录状态','KL与活性文献关系','跨文献核查说明','当前核查备注（缺项仅表示本版未核实）');
 rows[0].push('v1.3结构依据','v1.3反应分类','本轮复核编号','结构依据定位','模型方法','模型对应方式','反应依据定位','反应证据范围','仍待核编号','PubMed MeSH（仅文献层）','v1.4复核编号','v1.5复核编号','v1.6复核编号','反应原文表述','实际证据','判定限制');
 const join=list=>[...new Set(list.filter(Boolean))].join(' | ');
 const cites=ks=>join(ks.map(k=>papers[k].doi));
 for(const e of all){
   const matches=k=>DB.sections.find(s=>s.id===k).rows.filter(r=>r.ids.includes(e.id));
   const m=matches('mechanism')[0],s=matches('structure')[0],c=matches('cps');
   const labels=k=>join(matches(k).filter(r=>r.tag!=='条目名称').map(r=>r.subject+'（'+r.tag+'）'));
   const status=k=>e.prediction?'':e.targets.every(t=>t[k])?'均已录入':e.targets.some(t=>t[k])?'部分已录':'未录入';
   rows.push([e.id,e.name,e.status,e.phage,e.targets.length,e.prediction?.evidence,
    e.previous12?.kind,m?.kind,m?.tag,e.mechanismReview?.notes,m?cites(m.refs):'',
    e.previous12?.structure,e.structure,s?.tag,join(e.domain),e.fold,join(e.pdb),s?cites(s.refs):'',
    join(c.map(r=>r.subject+'（'+r.tag+'）')),cites(c.flatMap(r=>r.refs)),join(e.proteinTerms),join(e.strainTerms),
    labels('names'),e.comparison.status,e.comparison.ref?papers[e.comparison.ref].doi:'',labels('pending'),cites(e.refs),DB.version,
    e.audit.level,status('k'),status('kl'),e.audit.locus,e.audit.typing,e.audit.note,e.previous13?.structure,e.previous13?.kind,join(e.reviewIds),s?.location,s?.modelMethod,s?.scope,m?.location,m?.sourceCheck,join(matches('pending').map(r=>r.rowId)),m?.meshText,join(e.previousReviewIds||[]),join(e.reviewIds15||[]),join(e.reviewIds16||[]),m?.authorTerm,m?.observed,m?.limitation]);
 }
 return rowsToCsv(rows);
}
function csvReviewItems(items,version=DB.version){
 const lines=[['原清单编号','核查主题','名称','主库ID','本轮结果','证据类别','本轮核实内容','判断依据与局限','原文图表或补充材料位置','核查范围','机制主分类','结构依据','模型方法','模型对应方式','参考文献DOI','PMID','原文与附件入口','上一版记录','上一版说明','版本','PubMed MeSH（仅文献层）','上轮核查范围','本轮全文与附件范围','反应原文表述','实际证据','判定限制','三篇重点原文']];
 for(const r of items){
   const join=v=>v.filter(Boolean).join(' | ');
   lines.push([r.rowId,r.area,r.subject,join(r.ids),r.outcome,r.reviewType,r.fact,r.note,r.location,r.sourceCheck,r.kind,r.method,r.modelMethod,r.scope,join(r.refs.map(k=>papers[k].doi)),join(r.refs.map(k=>papers[k].pmid)),join(r.links.map(l=>l.name+' '+l.url).concat(r.refs.filter(k=>papers[k].pmcid).map(k=>'https://pmc.ncbi.nlm.nih.gov/articles/'+papers[k].pmcid+'/'))),r.previousFact,r.previousNote,version,r.meshText,r.previousScope,r.accessText,r.authorTerm,r.observed,r.limitation,r.focus?'是':'']);
 }
 return rowsToCsv(lines);
}
function csvTopics(sections,filter=()=>true){
 if(sections.length===1&&sections[0].id==='materials'){
  const rows=[['复核编号','题录','文献题名','DOI','PMID','PMCID','正文核查范围','附件核查状态','核读附件数','核查结论与局限','来源入口','附件与交叉引用','版本','三篇重点原文','文献性质','关联版本 DOI']];
  for(const r of sections[0].rows.filter(filter)){
   const p=papers[r.refs[0]];
   rows.push([r.issues.join(' | '),r.subject,p.title,p.doi,p.pmid,p.pmcid,r.body,r.tag,r.fileCount,r.note,r.links[0].url,r.links.slice(1).map(l=>l.name+' '+l.url).join(' | '),DB.version,r.focus?'是':'',p.recordType,papers[p.preprint||p.versionOf||p.correction||p.correctionOf]?.doi]);
  }
  return rowsToCsv(rows);
 }
 if(sections.length===1&&['recheck','pending','history14','history15','history16'].includes(sections[0].id))return csvReviewItems(sections[0].rows.filter(filter),sections[0].id==='history14'?'1.4':sections[0].id==='history15'?'1.5':sections[0].id==='history16'?'1.6':DB.version);
 const list=[['专题','名称','类别','摘要','证据说明','主库ID','文献DOI','外部链接','K标签','重复单元糖残基数','拓扑','结构依据','折叠','蛋白结构域','PDB','反应分类','v1.2机制待核','记录来源','蛋白检索词','菌株检索词','检索键','候选数','酶活报道数','原研究未确认数','报告活性ID','未确认ID','论文PMID','PMCID','版本']];
 list[0].push('原清单问题编号','核查结果','原清单分类','专题分类','证据层级或线索','模型方法','证据对应方式','原文图表或补充材料位置','实际核查范围','复核前摘要','复核前说明','PubMed MeSH（仅文献层）','保留糖数异议','反应原文表述','实际证据','判定限制');
 for(const s of sections)for(const r of s.rows.filter(filter)){
  const join=v=>(v||[]).filter(Boolean).join(' | ');
  list.push([s.title,r.subject,r.tag,r.fact,r.note,join(r.ids),join(r.refs.map(k=>papers[k].doi)),join(r.links.map(l=>l.name+' '+l.url)),r.k,r.residues,r.topology,r.method,r.architecture,r.domain,r.pdb,r.kind,typeof r.wasGap==='boolean'?(r.wasGap?'是':'否'):'',r.source,r.aliases,r.strainAliases,r.key,r.n,typeof r.observed==='number'?r.observed:'',r.unknown,join(r.positiveIds),join(r.pendingIds),join(r.refs.map(k=>papers[k].pmid)),join(r.refs.map(k=>papers[k].pmcid)),DB.version,r.rowId,r.outcome,r.originalTag,r.area,r.reviewType||r.reported||r.tag,r.modelMethod,r.scope,r.location,r.sourceCheck,r.previousFact,r.previousNote,r.meshText,r.conflict?'是':'',r.authorTerm,typeof r.observed==='string'?r.observed:'',r.limitation]);
 }
 return rowsToCsv(list);
}

function save(type){
 if(type==='afserver'){
  const filename='AbDepo_AFServer_'+afServer.reviewed+tr('_zh','_en')+'.csv';
  downloadable(filename,afServer.csv(),'text/csv');
  uiNotice(tr('已生成 ','Downloaded ')+filename);return;
 }
 if(type==='afdb'||type==='afdb-gaps'){
  const filename='AbDepo_'+v+'_'+type+tr('_zh','_en')+'.csv';
  downloadable(filename,afdbCsv(type==='afdb-gaps'),'text/csv');
  uiNotice(tr('已生成 ','Downloaded ')+filename);return;
 }
 const content=type==='focus17'?csvTopics([DB.materials],r=>r.focus):type==='mechanisms17'?csvTopics([sectionById('recheck')],r=>r.area==='反应机制'):type==='materials'?csvTopics([DB.materials]):type==='recheck'?csvTopics([sectionById('recheck')]):type==='audit'?csvAudit():type==='selection'?csvTopics([sectionById(state.topic)],r=>topicFind(sectionById(state.topic),r)):type==='topics'?csvTopics(DB.sections):type==='json'?JSON.stringify(DB,null,2):type==='papers'?csvPapers():type==='review'?csvReview():csvEntries(type==='experimental'?experiments:type==='export'?result:type==='predictions'?predictions:all);
 const filename={focus17:'AbDepo_v1.7_三篇重点原文.csv',mechanisms17:'AbDepo_v1.7_13项机制复核.csv',materials:'AbDepo_v1.7_全文与补充材料.csv',recheck:'AbDepo_v1.7_15项复核.csv',audit:'AbDepo_v1.7_证据缺口核查.csv',topics:'AbDepo_topics.csv',selection:'AbDepo_'+state.topic+'_results.csv',experimental:'AbDepo_experimental.csv',review:'AbDepo_review.csv',predictions:'AbDepo_predictions.csv',csv:'AbDepo_evidence.csv',papers:'AbDepo_references.csv',export:'AbDepo_results.csv',json:'AbDepo.json'}[type];
  downloadable(filename,content,type==='json'?'application/json':'text/csv');
  if(panel.open)panel.close();uiNotice(tr('已生成 ','Downloaded ')+filename);
}
const actions={reset(){if(tab==='topics'){const topic=state.topic;state=empty();state.topic=topic;state.tag='';history.replaceState(null,'',topicHref(topic));drawPage();return}state=empty();if(location.hash.includes('?'))history.replaceState(null,'','#'+tab);drawPage()},export:()=>save('export'),close:()=>panel.close(),clearq(){state.q='';$('#query').value='';$('#query').focus();state.page=1;refresh()}};
document.addEventListener('click',ev=>{
 const el=ev.target.closest('button,[data-open],a');
 if(ev.target===panel){const r=panel.getBoundingClientRect();if(ev.clientX<r.left||ev.clientX>r.right||ev.clientY<r.top||ev.clientY>r.bottom)panel.close();return} if(el?.classList.contains('skip')){ev.preventDefault();main.focus();return}
 if(!ev.target.closest('.filter'))closeMenus();
 if(!el)return;
 const pageLink=el.getAttribute('href');
 if(pageLink?.startsWith('#')&&(el.closest('.sectionNav')||el.closest('nav')||el.classList.contains('inlineReview'))&&!ev.ctrlKey&&!ev.shiftKey&&!ev.metaKey&&!ev.altKey&&ev.button===0){
   if(location.hash!==pageLink){
    try{history.pushState(null,'',pageLink)}catch{return}
   }
   ev.preventDefault();route();return;
 }
 if(el.classList.contains('inlineReview')&&panel.open)panel.close();
 const d=el.dataset;
  if(d.copy||d.file||d.issue)return;
 if(d.outcome!==undefined){state.outcome=d.outcome;state.page=1;refresh();return}if(d.tag!==undefined){topicFilter(d.tag);return}
 if(d.filter){
  const menu=el.nextElementSibling,on=menu.hidden;
  closeMenus();
  if(on){menu.innerHTML=filterMenu(d.filter);menu.hidden=false;el.setAttribute('aria-expanded','true');if(d.filter==='cap')$('#capsearch').focus()}
  return;
 }
 if(d.scope!==undefined){
   state.scope=d.scope;state.page=1;
   if(state.level&&state.scope&&!types(state.scope==='实验验证'?experiments:predictions,'evidence').includes(state.level))state.level='';
   if(location.hash.includes('?'))history.replaceState(null,'','#catalog');
   refresh();return;
 }
 if(d.choose){
   state[d.choose]=d.val;state.page=1;closeMenus();
   if(d.choose==='level'&&d.val)state.scope=types(predictions,'evidence').includes(d.val)?'文献预测':'实验验证';
   if(d.choose==='cap'&&location.hash.includes('?'))history.replaceState(null,'',d.val?'#catalog?cap='+encodeURIComponent(d.val):'#catalog');
   refresh();$('[data-filter="'+d.choose+'"]').focus();return;
 }
  if(d.open){
  detail(d.open);
  if(el.classList.contains('afs-tag'))sheet.querySelector('.afs-detail')?.scrollIntoView({block:'center'});
  return;
 }
 if(d.download){save(d.download);return}
 if(d.action){actions[d.action]();return}
 if(d.model){control(d.model);return}
 if(d.pdb){details3D(d.pdb);return}
 if(d.cap){location.hash='catalog?cap='+d.cap+'&group='+encodeURIComponent(d.group);return}
 if(d.view){state.view=d.view;state.page=1;refresh();return}
 if(d.page){state.page=Number(d.page);refresh();$('#results').scrollIntoView({block:'start'});return}
 if(d.sort){state.dir=state.sort===d.sort?-state.dir:1;state.sort=d.sort;state.page=1;refresh();return}
 if(el.getAttribute('href')==='#'+tab&&location.hash==='#'+tab){actions.reset();window.scrollTo(0,0)}
});
document.addEventListener('input',e=>{
 if(e.target.id==='query'){state.q=e.target.value;state.page=1;refresh()}
 if(e.target.id==='capsearch'){
  const v=canonicalType(e.target.value);
  $$('.capbuttons button').forEach(b=>b.hidden=!canonicalType(b.textContent).includes(v));
  $$('.scroller section').forEach(s=>s.hidden=!s.querySelector('button:not([hidden])'));
  $('#nocap').hidden=!!$('.capbuttons button:not([hidden])');
 }
});
document.addEventListener('keydown',e=>{
 if(panel.open)return;
 if(e.key==='Escape'){const open=$('.menu:not([hidden])');if(open){open.previousElementSibling.focus();closeMenus()}}
 if($('#query')&&e.key==='/'&&!e.altKey&&!e.ctrlKey&&!e.metaKey&&e.target.tagName!=='INPUT'){e.preventDefault();closeMenus();$('#query').focus()}
});
window.addEventListener('hashchange',route);
initLanguage();
route();
