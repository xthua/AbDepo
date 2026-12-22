const sectionById=k=>['history14','history15','history16','materials'].includes(k)?DB[k]:DB.sections.find(s=>s.id===k)||DB.sections[0];
const topicHref=(id,q='',tag='')=>'#topics?'+new URLSearchParams({s:id,...(q?{q}:{}),...(tag?{tag}:{})});
const external=(title,address)=>'<a href="'+esc(address)+'" target="_blank" rel="noopener noreferrer">'+esc(title)+'</a>';
function topicRef(s,title,q=''){
 return '<a class="inlineReview" href="'+esc(topicHref(s,q))+'">'+esc(title)+'</a>';
}
function reactionEvidence(r){
 return '<dl class="response17">'+[['原文表述',r.authorTerm],['实际证据',r.observed],['判定限制',r.limitation]].map(([name,value])=>'<div><dt>'+name+'</dt><dd>'+esc(value)+'</dd></div>').join('')+'</dl>';
}
function entryInsights(e){
 const parts=[];
 if(e.structureCheck){
  const a=e.structureCheck;
  parts.push('<h3>结构分类复核</h3><div class="ann"><b>'+esc(a.method)+'</b> · '+esc(a.scope)+'<div>'+esc(a.detail)+'</div><small>'+esc(a.location)+'</small><div class="xref">'+doi(a.ref,cite(a.ref))+external('核查来源',a.url)+'</div></div>');
 }
 const mech=e.mechanismReview;
 if(mech?.location)parts.push('<h3>反应机制复核</h3>');
 if(mech?.observed)parts.push(reactionEvidence(mech));else if(mech)parts.push('<div class="miniText"><b>'+esc(mech.source)+'</b>　'+esc(mech.notes)+'</div>');
 if(mech?.location)parts.push('<div class="ann"><small>'+esc(mech.location)+'</small><div>'+esc(mech.sourceCheck)+'</div><div class="xref">'+mech.refs.map(k=>doi(k,cite(k))).join('')+'</div></div>');
 if(mech?.meshText)parts.push('<div class="miniText">PubMed 主题词（仅文献层）　'+esc(mech.meshText)+'</div>');
 const extra=uniq(e.targets.map(t=>t.k)).map(k=>sectionById('cps').rows.find(r=>r.k===k)).filter(Boolean);
 if(extra.length)parts.push('<h3>多糖重复单元</h3>'+extra.map(r=>'<div class="ann">'+badge(r.k)+'　'+esc(r.fact)+'<div>'+esc(r.note)+'</div>'+topicRef('cps','查阅化学结构出处',r.k)+'</div>').join(''));
 if(e.pdb.length)parts.push('<h3>结构数据库标识</h3>'+e.pdb.map(code=>{
  const c=DB.crystals[code];return '<div class="ann"><b>'+code+'</b>　'+esc(c.method)+'　'+esc(c.resolution)+' Å<div>首次公开于 '+esc(c.release)+'</div><div class="xref">'+external('结构 DOI','https://doi.org/'+c.doi)+external('RCSB 注释','https://www.rcsb.org/annotations/'+code)+c.interpro.map(i=>external(i,'https://www.ebi.ac.uk/interpro/entry/InterPro/'+i+'/')).join('')+'</div></div>';
 }).join(''));
 const linkset=[topicRef('names','名称与来源',e.id)];
 if(e.reviewIds.length)linkset.push(topicRef('recheck','本轮复核 · '+e.reviewIds.length+' 项',e.id));
 if(e.reviewIds16?.length)linkset.push(topicRef('history16','v1.6 复核',e.id));
 if(e.reviewIds15?.length)linkset.push(topicRef('history15','v1.5 复核',e.id));
 if(e.previousReviewIds?.length)linkset.push(topicRef('history14','v1.4 复核',e.id));
 if(!e.prediction)linkset.push(topicRef('mechanism','机制核查',e.id),topicRef('structure','结构依据',e.id));
 if(e.comparison.ref)linkset.push(topicRef('comparison','同文对照',e.id));
 if(e.id==='ABD0009')linkset.push(topicRef('reading','动物研究',e.id));
 parts.push('<h3>专题索引</h3><div class="miniText">预测与实验　'+esc(e.comparison.status)+'</div><div class="xref">'+linkset.join('')+'</div>');
 return parts.join('');
}
function topicMenu(){
 return '<div class="sectionNav" role="navigation" aria-label="专题分类">'+DB.sections.map(s=>'<a href="'+topicHref(s.id)+'" '+(s.id===state.topic?'aria-current="page"':'')+'><b>'+esc(s.title)+'</b><span>'+esc(s.summary)+'</span></a>').join('')+'</div>';
}
function topicRow(s,r){
 const refs=s.id==='links'&&r.tag==='论文'?'':r.refs.map(k=>doi(k,cite(k)+(papers[k].versionOf?' · 预印本':papers[k].correctionOf?' · 勘误':''))).join('');
 const ids=r.ids.map(id=>'<button data-open="'+id+'">'+esc(s.id==='names'&&r.tag==='条目名称'?id:get(id).name)+'</button>').join('');
 const tags='<span class="tagTopic '+(r.outcome==='仍待核'||s.id==='pending'||['仅核正文引用','仅核附件目录','未取得全文','未取得附件','待补','未归类','有分歧','身份待核','跨库差异','编号冲突','部分已录','水解报道'].includes(r.tag)?'openTopic':'')+'">'+esc(r.tag)+'</span>';
 const flag=r.conflict&&s.id==='cps'?'<span class="tagTopic openTopic">保留异议</span>':['recheck','history14','history15','history16'].includes(s.id)?'<span class="tagTopic '+(r.outcome==='仍待核'?'openTopic':'')+'">'+esc(r.outcome)+'</span>':'';
 const hint=(r.focus?'<span class="mark17">重点原文</span>':'')+(r.rowId?'<small class="rowCode">'+esc(r.rowId)+'</small>':'');
 const meta=(r.meshText?'<small>PubMed 主题词（文献层）　'+esc(r.meshText)+'</small>':'')+(s.id!=='materials'&&r.location?'<small class="where">出处　'+esc(r.location)+'</small>':'')+(r.sourceCheck?'<small>核查范围　'+esc(r.sourceCheck)+'</small>':'');
 const related=s.id==='materials'?'<small>关联问题</small>'+r.issues.map(n=>topicRef(DB.recheck.focusIds.includes(n)||sectionById('recheck').rows.some(v=>v.rowId===n)?'recheck':'history16',n,n)).join(''):r.accessText&&['recheck','pending'].includes(s.id)?topicRef('materials','查阅全文与附件记录',r.rowId):'';
 const before=['recheck','history14','history15','history16'].includes(s.id)?'<details><summary>查看上版记录</summary><small>'+esc(r.previousFact)+'　'+esc(r.previousNote)+(r.previousScope?'　'+esc(r.previousScope):'')+'</small></details>':'';
 return '<article class="topicRow"><div class="trHead">'+tags+flag+'<h3>'+esc(r.subject)+'</h3>'+hint+'</div><div class="trText">'+(r.observed?reactionEvidence(r):'<p>'+esc(r.fact)+'</p><small>'+esc(r.note)+'</small>')+meta+before+(related?'<div class="sourceNav">'+related+'</div>':'')+(ids?'<div class="crossrefs">'+ids+'</div>':'')+'</div><div class="xref">'+refs+r.links.map(v=>external(v.name,v.url)).join('')+'</div></article>';
}
function topicFind(s,r){
 if(state.tag&&r.tag!==state.tag)return false;
 if(state.outcome&&r.outcome!==state.outcome)return false;
 const searchable=[r.subject,r.authorTerm,r.observed,r.limitation,r.focus?'重点原文':'',r.accessText,r.meshText,r.outcome,r.rowId,r.reported,r.reviewType,r.location,r.sourceCheck,r.scope,r.modelMethod,r.tag,r.fact,r.note,r.aliases,r.strainAliases,...r.ids,...r.refs.flatMap(k=>Object.values(papers[k])),...r.links.map(x=>x.name)];
 if(s.id!=='cps')searchable.push(...r.ids.flatMap(id=>[get(id).name,get(id).phage]));
 const plain=simplify(searchable.join(' '));
 return state.q.trim().split(/\s+/).filter(Boolean).every(term=>{
   if(/^AB[PD]\d{4}$/i.test(term))return r.ids.includes(term.toUpperCase());
   if(r.k&&/^K\d+(-?v\d*)?$/i.test(term))return simplify(term)===simplify(r.k);
   return plain.includes(simplify(term));
 });
}
function topicPage(out){
 const s=sectionById(state.topic),groups=uniq(s.rows.map(r=>r.tag)),items=s.rows.filter(r=>topicFind(s,r)),size=10;
 const p=DB.pairing;
 const msg=s.id==='comparison'?'<div class="auditLine"><b>'+p.assessed+' 条可对照</b><span>'+p.reported+' 条报告活性</span><span>'+p.notConfirmed+' 条未确认</span><span>另有 '+p.unpaired+' 条未配对</span></div>':s.id==='names'?'<div class="auditLine"><b>'+DB.identitySummary.nameSourceKeys+' 个来源与名称组合</b><span>'+DB.identitySummary.recordsWithTerms+' 条含蛋白检索词</span><span>未按序列去重</span></div>':'';
 if((state.page-1)*size>=items.length)state.page=1;
 const row=items.slice(size*(state.page-1),size*state.page);
 const chips=['',...groups].map(k=>'<button data-tag="'+esc(k)+'" aria-pressed="'+(k===state.tag)+'">'+(k||'全部')+'<span>'+(k?s.rows.filter(r=>r.tag===k).length:s.rows.length)+'</span></button>').join('');
 const menu=groups.length>1?'<div class="topicTabs" role="group" aria-label="按类别浏览">'+chips+'</div>':'';
 const focus17=['materials','recheck','mechanism','pending'].includes(s.id)?'<div class="focus17">'+topicRef(s.id,'只看三篇重点原文','重点原文')+(s.id==='recheck'?'<a class="inlineReview" href="'+topicHref('recheck','','反应机制')+'">13 项机制证据</a>':'')+'</div>':'';
 const results=['history14','history15','history16'].includes(s.id)?'<div class="topicTabs outcomes" role="group" aria-label="复核结果">'+['','已补录','仍待核'].map(value=>'<button data-outcome="'+value+'" aria-pressed="'+((state.outcome||'')===value)+'">'+(value||'全部结果')+'<span>'+s.rows.filter(r=>(!state.tag||state.tag===r.tag)&&(!value||value===r.outcome)).length+'</span></button>').join('')+'</div>':'';
 const top='<div class="topicBar"><h2>'+esc(s.title)+' <span class="total" aria-live="polite">'+items.length+'</span></h2>'+(state.q||state.tag||state.outcome?'<button data-action="reset" class="link">重置</button>':'')+'<button class="plain" data-download="selection" '+(items.length?'':'disabled')+'>'+icon('download',16)+'导出本专题结果</button></div>';
 const pages=[['recheck','v1.7 复核 15 项'],['materials','全文与补充材料'],['history16','v1.6 复核 17 项'],['history15','v1.5 复核 20 项'],['history14','v1.4 复核 38 项']];
 const jump=['recheck','materials','history14','history15','history16','pending'].includes(s.id)?pages.filter(([k])=>k!==s.id).map(([k,label])=>topicRef(k,label)).join(''):'';
 out.innerHTML=(jump?'<div class="reviewBack">'+jump+'</div>':'')+top+'<p class="topicLead">'+esc(s.intro)+'</p>'+msg+focus17+menu+results+(items.length?'<div class="topicList">'+row.map(r=>topicRow(s,r)).join('')+'</div>':noHits())+pager(items.length,size);
}
function structureNav(){
 return '<div class="structNav"><b>晶体结构 <span>8</span></b><a class="inlineReview" href="'+topicHref('structure','','结构预测')+'">文献预测模型 <span>32</span></a><a class="inlineReview" href="'+topicHref('structure','','待补')+'">分类待核 <span>1</span></a><a class="inlineReview" href="'+topicHref('history14','','蛋白结构')+'">v1.4 的 16 项结构复核</a></div>';
}
function topicFilter(tag){
 state.tag=tag;state.page=1;refresh();
 const b=$$('.topicTabs button').find(a=>a.dataset.tag===tag);b?.focus({preventScroll:true});
}
function papersOnTopics(k){
 const specials=DB.sections.filter(s=>['reading','cps'].includes(s.id)&&s.rows.some(r=>r.refs.includes(k)));
 const v=papers[k],version=v.versionOf?doi(v.versionOf,'同一研究 · 正式版'):v.preprint?doi(v.preprint,'同一研究 · 预印本'):'';
 const correction=v.correctionOf?doi(v.correctionOf,'原始论文'):v.correction?doi(v.correction,'勘误记录'):'';
 return (correction?'<div class="xref">'+correction+'</div>':'')+(version?'<div class="xref">'+version+topicRef('recheck','查看版本核查',['b5ssrn','n'].includes(k)?'R13-19':['sPre','s'].includes(k)?'R13-25':'R13-22')+'</div>':'')+specials.map(s=>topicRef(s.id,s.title+' · 相关记录',papers[k].doi)).join('');
}

function reviewJump(){
 return '<div class="release15"><span><b>v1.7</b>复核 15 项，更新 13 项反应证据</span>'+topicRef('recheck','查看复核依据')+topicRef('materials','三篇重点原文','重点原文')+topicRef('materials','全文与补充材料')+'</div>';
}
