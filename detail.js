function showPanel(title,body){
 sheet.innerHTML='<div class="paneltop"><h2 id="panelTitle">'+title+'</h2><button class="iconbtn" data-action="close" aria-label="关闭">'+icon('close',22)+'</button></div><div class="sheetbody">'+body+'</div>';
 if(!panel.open)panel.showModal();
 panel.scrollTop=0;
}
function details3D(code){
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
 activeEntry=e;
 const fields=[['功能证据',e.status],['来源',e.phage],['酶学分类',e.kind],['蛋白形态注释',e.form],['折叠或结构域',e.fold||e.domain.join(' · ')||'未细分'],['结构依据',e.structure],['对比 v1.1',e.revision],['身份核对',e.identity||'按来源与名称收录']];
 const sources=t=>doi(t.ref,cite(t.ref))+' · '+esc(t.location)+(t.locus&&t.locus!==t.ref?' &nbsp;·&nbsp; KL 分型 '+doi(t.locus,cite(t.locus)):'');
 const rows=e.targets.map(t=>'<div class="target"><div class="pills">'+[t.k,t.kl].filter(Boolean).map(badge).join('')+(!t.k&&!t.kl?'分型未核实':'')+'<span>&nbsp;'+esc(t.strain)+'</span><span class="measure" style="margin-left:auto">'+icon('flask',16)+t.evidence+'</span></div><div class="reference">'+sources(t)+(t.typing?'<div class="typing">'+esc(t.typing)+'</div>':'')+'</div></div>').join('');
 showPanel(esc(e.name)+statusBadge(e)+' <span class="muted">&nbsp; '+e.id+'</span>','<div id="modelview"></div><div class="fields">'+fields.map(([t,v])=>'<div><small>'+t+'</small>'+esc(v)+'</div>').join('')+'</div>'+(e.proteinTerms.length?'<p class="reference">蛋白检索词　'+esc(e.proteinTerms.join('、'))+'</p>':'')+(e.strainTerms.length?'<p class="reference">菌株检索词　'+esc(e.strainTerms.join('、'))+'</p>':'')+(isPred(e)?predictionEvidence(e):'<h3>底物与分型证据</h3>'+rows)+'<div class="note">'+esc(e.comment)+(e.panel?'<br>'+esc(e.panel):'')+'</div>'+entryInsights(e)+annotationView(e)+'<h3>关联文献</h3>'+e.refs.map(k=>source(k)).join(''));
 if(e.pdb.length)details3D(e.pdb[0]);
}
function about(){
 showPanel('收录说明','<p>AbDepo v'+DB.version+' 汇集鲍曼不动杆菌噬菌体和前噬菌体来源的荚膜解聚酶及候选蛋白。数据整理于 2026 年 12 月 22 日，为公开文献选编。v1.7 保留原条目 ID。目录变更统计以 v1.1 为基线。证据专题的化学结构、反应机制、同文对照及跨库注释另表导出。</p>'+
 '<h3>酶活证据分组</h3><p><b>实验验证</b>　收录论文报告有酶活证据的蛋白。具体证据强度见各条目。该标记不表示所有底物均已验证，也不表示已经解析三维结构。</p>'+
 '<p><b>文献预测</b>　原文以同源关系、结构比较或噬菌体与宿主信息提出的候选蛋白。本站未运行新的功能预测。已测试但未确认目标底物的条目单列为“测试未确认”，不代表已证明无活性。</p>'+
 '<p>按来源与蛋白名称整理文献记录，未按序列去重。Dp76 和 Dpo71 暂按两篇实验报告分别记录，是否为同一蛋白尚待确认。名称末尾的 TSP 或 TF 可为未命名蛋白的检索标签。证据状态以本版所引论文为准，未进行统一实验复测。结构预测与功能预测分别标注。</p>'+
 '<h3>如何读 K 与 KL</h3><p>K 表示文献中的荚膜多糖类型，KL 表示受试菌株的荚膜生物合成基因座。KL 可由同一菌株的独立分型研究补充。受试株列列出原文中的代表株，未穷举所有测试结果。若研究仅给出宿主分型，见详情中的证据说明。保留变体的原始标签，空白表示本版未核实。</p>'+
 '<div class="note">例如，AS12_gp42 的底物来自 1432 株，荚膜为 K27，后续基因组分型为 KL130。仅凭相同 KL 编号不能推断所有菌株都会被该酶降解。</div>'+
 '<p>实验组 '+experiments.length+' 条，含 '+types(experiments,'k').length+' 个 K 标签与 '+types(experiments,'kl').length+' 个 KL 标签，含变体。预测组 '+predictions.length+' 条，橙色 K 型仅表示文献中的噬菌体关联，橙色 KL 仅表示文献报告的宿主基因座。两组分别计数。</p>'+
 '<p>未确定的分型留空。主文献为当前匹配的首条证据来源，详情列出其他研究。论文中的噬菌体识别范围不能等同于独立酶的底物范围。</p>'+
 '<h3>实验证据的含义</h3><p><b>产物解析</b>　论文分析了降解后的寡糖或反应产物。<br><b>多糖降解</b>　论文检测了提取多糖或多糖组分的降解。<br><b>菌株活性</b>　论文报告了酶在特定菌株上的活性。<br><b>酶活报道</b>　原文摘要或回顾资料报告酶活，底物细节未核实。</p>'+
 '<h3>结构分类与显示</h3><p>PLD 表示果胶裂解酶样结构域，PTMD 表示尾刺蛋白中部结构域。结构域注释不证明催化机制。表 S2 的尾纤维和尾刺蛋白按原始标签追溯，同名噬菌体的注释单列为文献线索。</p><p>按照原文或汇总文献报告的折叠、结构域和蛋白形态检索。蛋白形态是文献注释，不代表已有三维结构。当前仅对部分条目作结构标注，不沿用肺炎克雷伯菌的五分类。预测结果与实验结构分开显示。“尚未整理”表示本版暂未收录结构，不代表没有公开结构。</p>'+
 '<p>结构图采用 <a href="https://www.rcsb.org/" target="_blank" rel="noopener">RCSB PDB</a> 的生物学组装体，三色区分亚基。丝带图为简化的骨架示意，可能只覆盖解析片段，未显示配体与原子细节。</p>'+
 '<h3>检索与导出</h3><p>输入 K2、KL2 等完整编号可精确检索。以空格组合多个关键词时，分型和证据必须来自同一条记录。导出结果保留全部匹配页的证据，每行对应一条实验记录或一个预测候选，预测组有单独的关联分型列。酶详情保留该酶所有证据。</p>'+
 '<h3>参考资源</h3><p><a target="_blank" rel="noopener" href="https://depocat.uwr.edu.pl/">DepoCat</a> &nbsp; · &nbsp; <a target="_blank" rel="noopener" href="https://doi.org/10.1038/s41467-026-73570-7">DepoCatalog 论文</a> &nbsp; · &nbsp; <a target="_blank" rel="noopener" href="https://doi.org/10.1099/mgen.0.000878">鲍曼不动杆菌 KL 分型文献</a> &nbsp; · &nbsp; <a target="_blank" rel="noopener" href="https://doi.org/10.1186/s13073-026-01657-3">DposFinder 相关研究</a></p>');
}
function downloadMenu(){
 const buttons=[['csv','全部条目与证据 · CSV','实验验证和文献预测分列，含分型来源和 DOI。'],['experimental','实验验证 · CSV','按原文证据行导出，含分型出处和受试株。'],['predictions','预测候选 · CSV','仅导出文献预测组，含依据、测试状态和出处。'],['papers','文献清单 · CSV','含期刊、年份、PubMed ID 和关联的酶。'],['review','核查记录 · CSV','含待核实、已核对及范围排除记录。'],['focus17','三篇重点原文 · CSV','Li 2026、B5 2025 和 IME284 正式版的获取状态和证据入口。'],['mechanisms17','13 项机制复核 · CSV','逐项列出原文表述、实际证据和判定限制。'],['materials','全文与补充材料 · CSV','25 条核心题录，含实际查阅范围、附件入口与关联复核编号。'],['recheck','本轮复核 · CSV','对应 v1.6 的 15 项问题，含原文位置、查阅范围和本轮结论。'],['audit','逐条核查表 · CSV','每个条目一行，含结构、机制、配对状态与待核问题。'],['topics','证据专题 · CSV','汇总九个专题，复核与待核清单按问题重复列出。'],['json','完整数据 · JSON','包含酶、分型、文献和 PDB 编号，便于继续维护。']];
 showPanel('下载数据','<p>AbDepo v'+DB.version+' &nbsp; · &nbsp; 全库 '+all.length+' 条记录</p>'+buttons.map(([k,t,desc])=>'<button class="downloadrow" data-download="'+k+'"><span><strong>'+t+'</strong><small>'+desc+'</small></span>'+icon('download',21)+'</button>').join('')+'<div class="note">如只需当前筛选结果，请使用解聚酶目录上方的“导出结果”。</div>');
}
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
  list.push([s.title,r.subject,r.tag,r.fact,r.note,join(r.ids),join(r.refs.map(k=>papers[k].doi)),join(r.links.map(l=>l.name+' '+l.url)),r.k,r.residues,r.topology,r.method,r.architecture,r.domain,r.pdb,r.kind,typeof r.wasGap==='boolean'?(r.wasGap?'是':'否'):'',r.source,r.aliases,r.strainAliases,r.key,r.n,r.observed,r.unknown,join(r.positiveIds),join(r.pendingIds),join(r.refs.map(k=>papers[k].pmid)),join(r.refs.map(k=>papers[k].pmcid)),DB.version,r.rowId,r.outcome,r.originalTag,r.area,r.reviewType||r.reported||r.tag,r.modelMethod,r.scope,r.location,r.sourceCheck,r.previousFact,r.previousNote,r.meshText,r.conflict?'是':'',r.authorTerm,r.observed,r.limitation]);
 }
 return rowsToCsv(list);
}

function save(type){
 const content=type==='focus17'?csvTopics([DB.materials],r=>r.focus):type==='mechanisms17'?csvTopics([sectionById('recheck')],r=>r.area==='反应机制'):type==='materials'?csvTopics([DB.materials]):type==='recheck'?csvTopics([sectionById('recheck')]):type==='audit'?csvAudit():type==='selection'?csvTopics([sectionById(state.topic)],r=>topicFind(sectionById(state.topic),r)):type==='topics'?csvTopics(DB.sections):type==='json'?JSON.stringify(DB,null,2):type==='papers'?csvPapers():type==='review'?csvReview():csvEntries(type==='experimental'?experiments:type==='export'?result:type==='predictions'?predictions:all);
 const filename={focus17:'AbDepo_v1.7_三篇重点原文.csv',mechanisms17:'AbDepo_v1.7_13项机制复核.csv',materials:'AbDepo_v1.7_全文与补充材料.csv',recheck:'AbDepo_v1.7_15项复核.csv',audit:'AbDepo_v1.7_证据缺口核查.csv',topics:'AbDepo_topics.csv',selection:'AbDepo_'+state.topic+'_results.csv',experimental:'AbDepo_experimental.csv',review:'AbDepo_review.csv',predictions:'AbDepo_predictions.csv',csv:'AbDepo_evidence.csv',papers:'AbDepo_references.csv',export:'AbDepo_results.csv',json:'AbDepo.json'}[type];
 const file=new Blob([content],{type:(type==='json'?'application/json':'text/csv')+';charset=utf-8'});
 const link=document.createElement('a');link.href=URL.createObjectURL(file);link.download=filename;
 document.body.append(link);link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(link.href),30000);
 if(panel.open)panel.close();const toast=$('#toast');toast.textContent='已生成 '+filename;toast.classList.add('show');clearTimeout(timeout);timeout=setTimeout(()=>toast.classList.remove('show'),2700);
}
const actions={reset(){if(tab==='topics'){const topic=state.topic;state=empty();state.topic=topic;state.tag='';history.replaceState(null,'',topicHref(topic));drawPage();return}state=empty();if(location.hash.includes('?'))history.replaceState(null,'','#'+tab);drawPage()},about,download:downloadMenu,export:()=>save('export'),close:()=>panel.close(),clearq(){state.q='';$('#query').value='';$('#query').focus();state.page=1;refresh()}};
document.addEventListener('click',ev=>{
 const el=ev.target.closest('button,[data-open],a');
 if(ev.target===panel){const r=panel.getBoundingClientRect();if(ev.clientX<r.left||ev.clientX>r.right||ev.clientY<r.top||ev.clientY>r.bottom)panel.close();return}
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
 if(d.open){detail(d.open);return}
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
  const v=e.target.value.trim().toUpperCase();
  $$('.capbuttons button').forEach(b=>b.hidden=!b.textContent.includes(v));
  $$('.scroller section').forEach(s=>s.hidden=!s.querySelector('button:not([hidden])'));
  $('#nocap').hidden=!!$('.capbuttons button:not([hidden])');
 }
});
document.addEventListener('keydown',e=>{
 if(panel.open)return;
 if(e.key==='Escape'){const open=$('.menu:not([hidden])');if(open){open.previousElementSibling.focus();closeMenus()}}
 if(e.key==='/'&&!e.altKey&&!e.ctrlKey&&!e.metaKey&&e.target.tagName!=='INPUT'){e.preventDefault();closeMenus();$('#query').focus()}
});
window.addEventListener('hashchange',route);
route();
