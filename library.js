'use strict';
const portal='https://xthua.github.io/AbDepo/',repo='https://github.com/xthua/AbDepo';
const snapshot=repo+'/blob/5755565476cc70ec15425317e5c3d816b5919e6c/data.js';
const dbTitle='Acinetobacter baumannii Capsule Depolymerase Database';
const english=new URL(location.href).searchParams.get('lang')==='en';
const tr=(zh,en)=>english?en:zh;
const libraryPages={
 about:tr('关于 AbDepo','About AbDepo'),methods:tr('收录说明','Curation'),
 cite:tr('引用数据库','Cite AbDepo'),downloads:tr('下载数据','Downloads'),
 afserver:tr('AlphaFold Server 单体预测','AlphaFold Server monomers'),
 versions:tr('版本记录','Version history'),feedback:tr('纠错与投稿','Corrections & submissions')
};
const v='v'+DB.version;
const recordURL=e=>portal+'#catalog?id='+e.id;
const linkOut=(url,t)=>'<a href="'+esc(url)+'" target="_blank" rel="noopener noreferrer">'+esc(t)+' ↗</a>';
const linkTo=(k,t)=>'<a href="#'+k+'">'+esc(t||libraryPages[k])+'</a>';
const h2=t=>'<h2>'+t+'</h2>',pText=t=>'<p>'+t+'</p>',fine=t=>'<p class="fine">'+t+'</p>';
const def=items=>'<dl class="definitions">'+items.map(([k,value])=>'<div><dt>'+k+'</dt><dd>'+value+'</dd></div>').join('')+'</dl>';
const fileBtn=(k,txt)=>'<button type="button" data-file="'+k+'">'+txt+'</button>';
const copyBtn=(k,txt)=>'<button type="button" data-copy="'+k+'">'+txt+'</button>';
function focusRecord(){return get(new URLSearchParams(location.hash.split('?')[1]||'').get('id'))}
function recordTools(e){
 return '<div class="recordTools" data-native>'+copyBtn(e.id,tr('复制条目链接','Copy record link'))+linkTo('cite?id='+e.id,tr('引用此条目','Cite record'))+linkTo('feedback?id='+e.id,tr('报告错误','Report an error'))+'</div>';
}

function overview(){
 return '<p class="standfirst">'+tr('AbDepo 汇集鲍曼不动杆菌（<i>Acinetobacter baumannii</i>）荚膜解聚酶的公开研究。条目列出蛋白名称、来源、分型信息和证据出处。','AbDepo indexes studies of capsule depolymerases from <i>Acinetobacter baumannii</i> phages and prophages. Each record links the protein, source and capsule information to the literature.')+'</p>'+
 def([
 [tr('当前数据','Data release'),linkTo('versions',v+' · '+DB.date)],
 [tr('解聚酶目录','Catalogue'),linkTo('catalog?group='+encodeURIComponent('实验验证'),tr('实验验证 41 条','41 experimental records'))+'　'+linkTo('catalog?group='+encodeURIComponent('文献预测'),tr('文献预测 92 条','92 published predictions'))],
 [tr('单体预测','Monomer predictions'),linkTo('afserver',afServer.counts)],
 [tr('文献库','Bibliography'),linkTo('papers',tr('93 条题录','93 references'))+tr('，包括论文、预印本、勘误和背景文献。',', including papers, preprints, corrections and background reading.')],
 [tr('项目维护','Maintenance'),linkOut(repo,'xthua / AbDepo')+' · '+linkTo('feedback')]
 ])+
 h2(tr('如何查阅','Using the catalogue'))+
 pText(tr('按下斜杠键可进入检索框。可查蛋白名称、条目编号或文献编号。点击蛋白名查看文献、证据位置和修订记录。','Press / to search by protein name, record ID or publication identifier. Open a protein name to read the evidence, source locations and revisions.'))+
 pText(tr('实验记录和预测记录分开计数。分型和结构依据的定义见','Experimental records and predictions are counted separately. See ')+linkTo('methods')+tr('。',' for definitions.'))+
 h2(tr('来源与归属','Sources and attribution'))+
 pText(tr('条目列出原研究作者及文献链接。三维图由公开的 ','Records link to the original studies. Structure views use public coordinates from ')+linkOut('https://www.rcsb.org/','RCSB PDB')+tr(' 坐标绘制，颜色区分亚基。简化骨架可能仅覆盖已解析的片段。',' and use colour to distinguish subunits. The simplified backbone may cover only a resolved fragment.'))+
 pText(linkTo('cite')+'　·　'+linkTo('downloads')+'　·　'+linkOut(repo+'/issues',tr('公开讨论','Public issues')));
}

function curationPage(){
 const c=DB.citationSearch;
 return pText(tr('目录以公开文献中的蛋白记录为单位。同一条目可以关联多篇论文，同一篇论文也可以支持多个条目。','One protein record may draw on several studies, and one paper may support multiple records.'))+
 h2(tr('文献范围','Literature coverage'))+
 pText(tr('收录有酶活报道的蛋白和原研究明确列出的预测候选。用可获得的正文、图表和补充材料核对报告范围。仅有摘要或间接引文时，保留证据限制。','The catalogue includes proteins with reported activity and candidates proposed in publications. Where available, text, figures, tables and supplements are checked. Limits are noted for abstracts and secondary sources.'))+
 pText(tr(c.on+' 的一次 Europe PMC 引文追踪从 '+c.seedCount+' 篇文献出发，返回 '+c.results+' 条引文记录，去重后 '+c.unique+' 条。该数字仅描述这次检索，不代表最终纳入数。文献可能存在遗漏。','A Europe PMC citation search on '+c.on+' started with '+c.seedCount+' papers and returned '+c.results+' citations, with '+c.unique+' unique records. These counts describe this search only. Coverage may be incomplete.'))+
 pText(linkTo('topics?s=materials',tr('原文与补充材料核查范围','Full-text and supplement checks'))+'　·　'+linkTo('topics?s=recheck',tr('待核问题','Open questions')))+
 h2(tr('证据如何标注','Reading the evidence'))+
 def([
 [tr('产物解析','Product analysis'),tr('原研究分析了反应产物。','The study analysed reaction products.')],
 [tr('多糖降解','Polysaccharide degradation'),tr('研究报告了提取多糖或多糖组分的降解。','The paper reports degradation of an extracted polysaccharide or fraction.')],
 [tr('菌株活性','Strain-level activity'),tr('研究报告了酶在特定菌株上的活性。','The paper reports activity on a particular strain.')],
 [tr('酶活报道','Reported activity'),tr('摘要或回顾资料报告酶活，底物细节尚未核实。','An abstract or secondary source reports activity. Substrate details remain unverified.')],
 [tr('文献预测','Published prediction'),tr('保留论文的注释、预测依据与测试状态，不计入实验组。','Original annotations, predictions and test status are retained separately from experimental records.')]
 ])+
 pText(tr('标签说明原文报告了什么。本站未独立复测酶活。未确认、未收录或字段留空均不能作为无活性的证据。','Labels describe reported observations. AbDepo has not independently replicated these results. Missing or unconfirmed information does not establish inactivity.'))+
 h2(tr('条目、分型和结构','Identity, typing and structure'))+
 pText(tr('按来源和名称整理，尚未按序列去重。待核别名保留原始标识并标注分歧。TSP 和 TF 有时仅为检索标签。','Entries are organised by source and name. Sequences have not been deduplicated. Unresolved aliases retain their identifiers and notes. TSP and TF may be search labels.'))+
 pText(tr('K 表示荚膜多糖类型，KL 表示荚膜生物合成基因座。记录保留变体名称及代表菌株。若分型来自另一项研究，另列出处。预测条目的分型反映噬菌体或宿主信息，不能证明该蛋白的底物范围。','K denotes a capsule type and KL a capsule biosynthesis locus. Variant labels and representative strains are retained. Independent typing studies are cited separately. Host or phage associations on predicted records do not establish protein specificity.'))+
 pText(tr('实验结构、文献模型和结构域注释分列。PLD 表示果胶裂解酶样结构域，PTMD 表示尾刺蛋白中部结构域。结构域注释不能单独确定反应机制。','Experimental structures, published models and domain annotations are distinguished. PLD denotes a pectin lyase-like domain and PTMD a phage tailspike middle domain. Domain annotations alone cannot establish a reaction mechanism.'))+
 pText(linkTo('versions')+'　·　'+linkTo('review',tr('查看条目修订','Record revisions'))+'　·　'+linkTo('feedback'));
}

function today(){
 const d=new Date();
 return [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-');
}
function citationText(e){
 return 'AbDepo. '+(e?e.name+' ['+e.id+']. ':'')+dbTitle+' [database]. Version '+DB.version+'. '+DB.date+'. '+(e?recordURL(e):portal)+' (accessed '+today()+').';
}
function referenceFile(type,e){
 const year=DB.date.slice(0,4),title='AbDepo: '+dbTitle+(e?' — '+e.name+' ['+e.id+']':''),url=e?recordURL(e):portal;
 const text=type==='bib'?
 ['@misc{AbDepo'+year+(e?e.id:'')+',','  title = {{'+title.replaceAll('_','\\_')+'}},','  year = {'+year+'},','  url = {'+url+'},','  note = {Database version '+DB.version+', released '+DB.date+', accessed '+today()+'}','}']:
 ['TY  - DATA','TI  - '+title,'PY  - '+year,'DA  - '+DB.date.replaceAll('-','/'),'ET  - '+DB.version,'UR  - '+url,'Y2  - '+today().replaceAll('-','/'),'N1  - Data snapshot '+snapshot,'ER  - '];
 return text.join('\r\n')+'\r\n';
}
function citationPage(){
 const e=focusRecord();
 return pText(tr('引用数据库时请注明数据版本及访问日期。引用研究结论时，请同时引用对应的原始论文。','Include the data version and access date. Cite the original paper alongside AbDepo when referring to a specific finding.'))+
 h2(e?tr('条目引用','Record citation'):tr('推荐引用格式','Suggested citation'))+
 '<blockquote id="refText">'+esc(citationText(e))+'</blockquote><div class="lineActions">'+copyBtn('citation',tr('复制引文','Copy citation'))+fileBtn('bib','BibTeX')+fileBtn('ris','RIS · EndNote')+'</div>'+
 fine(tr('访问日期按此设备的本地日期生成。','The access date uses the local date on this device.'))+
 (e?pText(linkTo('catalog?id='+e.id,tr('查看条目','Open record'))+'　·　'+linkTo('cite')):'')+
 h2(tr('固定版本','Fixed version'))+
 pText(tr('下方链接指向与该版本对应的 GitHub 数据文件。可通过提交编号核对引用时所用的数据。','The link identifies the data file by Git commit so readers can locate the version used in a study.'))+
 pText(linkOut(snapshot,'AbDepo '+v+' · data.js · 5755565')+'　·　'+linkTo('versions'))+
 fine(tr('本版未列出数据库 DOI。条目中的 DOI 对应原始文献。','No database DOI is listed for this release. DOIs in records identify the source publications.'));
}

const filesList=items=>'<ul class="files">'+items.map(([k,label,summary])=>'<li><div><b>'+label+'</b><small>'+summary+'</small></div><button type="button" data-download="'+k+'" aria-label="'+esc(label)+' '+(k==='json'?'JSON':'CSV')+'">'+icon('download',16)+(k==='json'?'JSON':'CSV')+'</button></li>').join('')+'</ul>';
// External model references are independent of the original literature annotations.
const afdbStatus={
 linked:tr('已关联','Linked'),
 missing:tr('未检出匹配','No match found'),
 partial:tr('缺少全长对照','Full-length check unavailable'),
 unresolved:tr('蛋白身份待核','Protein identity unresolved'),
 retry:tr('接口待复查','Service retry needed'),
 conflict:tr('来源信息冲突','Conflicting source data')
};
const afdbRow=e=>isPred(e)?window.AF_AUDIT?.rows?.[e.id]:undefined;
const afdbURL=m=>'https://alphafold.ebi.ac.uk/entry/'+encodeURIComponent(m.id);
const afdbText=t=>typeof t==='string'?t:tr(t?.zh,t?.en)||'';
function afdbLinks(r,compact=false){
 if(r?.status!=='linked')return '';
 return r.models.map((m,i)=>compact?linkOut(afdbURL(m),'AFDB'+(r.models.length>1?' '+(i+1):'')):linkOut(afdbURL(m),m.id)+' · '+esc(m.provider)+
   (m.version?' · '+tr('条目版本 ','Entry version ')+'v'+esc(m.version):'')+'<br>'+esc(m.method)).join('<br>');
}
function afdbView(e){
 const r=afdbRow(e);if(!r)return '';
 const linked=r.status==='linked',src=afdbText(r.source);
 const reference=r.doi?linkOut('https://doi.org/'+r.doi,src||r.doi):esc(src);
 return '<section class="afdb" data-native><h3>AlphaFold DB</h3>'+
  (linked?'<div>'+afdbLinks(r)+'</div>':'<strong>'+afdbStatus[r.status]+'</strong>')+
  '<p class="reference">'+esc(afdbText(r.reason))+'</p>'+
  (linked?'<p class="reference">'+tr('计算模型不能证明酶活性或底物特异性。','A predicted structure cannot establish enzyme activity or substrate specificity.')+'</p>':'')+
  (reference?'<p class="reference">'+tr('核查出处　','Reference · ')+reference+'</p>':'')+'</section>';
}
function afdbRecords(){
 return predictions.map(e=>[e,afdbRow(e)]).filter(([,r])=>r);
}
function afdbDownloads(){
 const rows=afdbRecords();if(!rows.length)return '';
 const count=status=>rows.filter(([,r])=>r.status===status).length;
 const gaps=rows.length-count('linked');
 const models=new Set(rows.flatMap(([,r])=>r.models.map(m=>m.id))).size;
 const tally=Object.entries(afdbStatus).filter(([s])=>count(s)).map(([s,t])=>t+' '+count(s)).join(' · ');
 return h2(tr('AlphaFold DB 结构核查','AlphaFold DB coverage'))+
  pText(tr('已核查 '+rows.length+' 条文献预测记录。'+count('linked')+' 条关联到 '+models+' 个不同的计算模型，另有 '+gaps+' 条待补。','Checked '+rows.length+' published predictions. '+count('linked')+' records link to '+models+' distinct models. '+gaps+' remain unlinked.'))+
  fine(tally)+
  filesList([
   ['afdb',tr('AlphaFold DB 逐条核查表','AlphaFold DB audit'),tr('含核查出处、匹配结果及已确认的结构链接。','Sources, match status and verified model links.')],
   ['afdb-gaps',tr('AlphaFold DB 缺口清单','AlphaFold DB gaps'),tr(gaps+' 条尚未关联的记录及原因。',gaps+' records without a verified link, with reasons.')]
  ])+fine(tr('依据文献、UniParc 与 AlphaFold DB 核对完整序列。相同序列可共用模型。未检出仅限本次核查，不代表没有公开结构。','Full-length matches were checked against the literature, UniParc and AlphaFold DB. Identical sequences may share a model. A missing match is limited to this review.'))+
  fine(linkOut('https://alphafold.ebi.ac.uk/','AlphaFold DB')+' · '+linkOut('https://doi.org/10.1093/nar/gkae1119','BFVD')+' · '+linkOut('https://www.ebi.ac.uk/training/online/courses/uniprot-quick-tour/the-uniprot-databases/uniparc/','UniParc'));
}
function afdbCsv(gapsOnly){
 const header=tr('记录ID|蛋白名称|核查状态|核查说明|文献位置|文献DOI|检索依据|模型ID|数据提供方|条目版本|建模方法|AlphaFold DB 链接|AbDepo 条目',
  'Record ID|Protein name|Status|Explanation|Source location|DOI|Lookup|Model ID|Provider|Entry version|Method|AlphaFold DB link|AbDepo record').split('|');
 const rows=afdbRecords().filter(([,r])=>!gapsOnly||r.status!=='linked').map(([e,r])=>{
  const models=r.status==='linked'?r.models:[];
  const column=fn=>models.map(fn).join(' | ');
  return [e.id,e.name,afdbStatus[r.status],afdbText(r.reason),afdbText(r.source),r.doi,afdbText(r.lookup),
   column(m=>m.id),column(m=>m.provider),column(m=>m.version),column(m=>m.method),column(afdbURL),recordURL(e)];
 });
 return rowsToCsv([header,...rows]);
}
function downloadsPage(){
 const n=experiments.reduce((sum,e)=>sum+e.targets.length,0);
 return pText(tr('目录共 '+all.length+' 条。实验组 '+experiments.length+' 条记录对应 '+n+' 行证据，预测组 '+predictions.length+' 条。CSV 使用 UTF-8 编码，保留中文字段和核查说明。','The catalogue has '+all.length+' records. The '+experiments.length+' experimental records span '+n+' evidence rows, alongside '+predictions.length+' predictions. UTF-8 CSV files retain Chinese field names and curation notes.'))+
 filesList([
 ['csv',tr('全部条目与证据','Records and evidence'),tr('按证据分行，实验和预测信息分列。','One row per evidence item, with separate experimental and prediction fields.')],
 ['experimental',tr('实验验证','Experimental reports'),tr(n+' 行，含文献出处和分型依据。',n+' rows with literature and typing sources.')],
 ['predictions',tr('文献预测','Published predictions'),tr('保留文献中的注释和测试状态。','Original annotations and test status.')],
 ['papers',tr('文献清单','Bibliography'),tr('含期刊、年份、DOI、PMID 和关联条目。','Journals, years, DOIs, PMIDs and linked entries.')],
 ['json',tr('主库数据','Base catalogue'),tr('含目录、文献、专题和修订记录。','Catalogue, references, topics and revision history.')]
 ])+
 pText(fileBtn('fields',tr('中英文字段对照表 · CSV','Chinese–English field key · CSV')))+
 fine(tr('如需筛选结果，在目录中选择条件后点击“导出 CSV”。','For a filtered subset, use Export CSV in the catalogue.'))+
 afServer.downloadSection()+
 afdbDownloads()+
 '<details class="auditFiles"><summary>'+tr('专题与核查表','Topic and review files')+'</summary>'+
 filesList([
 ['audit',tr('逐条核查表','Record audit'),tr('每条记录一行。','One row per record.')],
 ['topics',tr('证据专题','Evidence topics'),tr('按专题列出，部分问题跨专题重复。','Items can recur across topics.')],
 ['materials',tr('全文与补充材料','Full texts and supplements'),tr('25 条题录及核查范围。','Coverage for 25 sources.')],
 ['review',tr('条目修订','Record revisions'),tr('修订、待核与排除记录。','Revisions, open questions and exclusions.')],
 ['recheck',tr('待核问题','Open questions'),tr('15 项，保留原清单编号。','15 items with original identifiers.')],
 ['mechanisms17',tr('反应证据核查','Reaction evidence review'),tr('13 项文献核查记录。','13 literature checks.')],
 ['focus17',tr('三篇文献的核查范围','Three source checks'),tr('正文与附件可获得性。','Full-text and supplement availability.')]
 ])+'</details>'+
 h2(tr('版本和使用说明','Versioning and reuse'))+
 pText(linkTo('versions')+'　·　'+linkTo('cite')+'　·　'+linkOut(snapshot,tr('固定版本数据','Versioned data file')))+
 pText(tr('本版未声明统一的开放许可。文献和外部数据库内容沿用各自的使用条件。需要再分发或另行授权时，请联系维护者。','This release does not specify a general open licence. Publications and external databases retain their own terms. Contact the maintainer for redistribution requests.'))+
 pText(linkTo('feedback'));
}

function versionsPage(){
 return pText(linkTo('afserver',afServer.label)+' · '+esc(afServer.reviewed)+' · '+afServer.counts)+
 pText(tr('各版索引保留当时的名称和编号，含来源、证据分组、PDB 编号和文献 DOI。旧版仅提供索引，完整数据见当前版本。','Release indexes preserve historical names and IDs, source, evidence group, PDB identifiers and reference DOIs. Only the current release includes the full dataset.'))+
 '<div class="releaseList">'+versions.map(item=>{
 const current=item.version===DB.version,old=archives[item.version];
 const n=current?all.length:old.records.length,refs=current?Object.keys(papers).length:old.references;
 return '<section><h2>v'+esc(item.version)+' <small>'+esc(current?DB.date:old.date)+'</small></h2><div><strong>'+n+tr(' 条记录',' records')+' · '+refs+tr(' 条题录',' references')+'</strong>'+pText(esc(english?item.en:item.zh))+
 '<div class="lineActions">'+fileBtn('version-'+item.version,tr('索引 CSV','Index CSV'))+(current?linkTo('downloads')+linkOut(snapshot,tr('固定快照','Snapshot')):'')+
 (['1.4','1.5','1.6','1.7'].includes(item.version)?linkTo('topics?s='+(current?'recheck':'history'+item.version.replace('.','')),tr('核查条目','Review items')):'')+'</div></div></section>';
 }).join('')+'</div>'+
 fine(tr('日期取自各版数据文件。v1.0 没有证据分组字段，索引中该列留空。','Dates come from the original data files. The v1.0 index leaves the evidence group blank because that field was absent.'));
}
function issueLink(e,paper){
 const title=paper?tr('建议收录文献','Literature submission'):tr('更正条目','Record correction')+(e?' · '+e.id+' · '+e.name:'');
 const lines=['AbDepo '+v];
 if(e)lines.push(e.id+' · '+e.name,recordURL(e));
 const fields=paper?[tr('论文题名','Title'),'DOI / PMID',tr('与 AbDepo 的关系','Relevance to AbDepo')]:
 [e?'':tr('条目编号','Record ID'),tr('需更正的字段','Field to correct'),tr('建议更正内容','Suggested correction'),tr('公开出处及原文位置','Public source and location')];
 lines.push('',...fields.filter(Boolean).map(s=>'**'+s+'**\n\n'));
 return repo+'/issues/new?'+new URLSearchParams({title,body:lines.join('\n')});
}
function feedbackPage(){
 const e=focusRecord();
 return '<p class="standfirst">'+tr('通过 GitHub Issues 推荐文献或指出错误。提交内容将公开显示。','Use GitHub Issues to suggest a paper or report an error. Submitted issues are public.')+'</p>'+
 (e?pText(linkTo('catalog?id='+e.id,e.id+'　'+e.name)):'')+
 h2(tr('更正条目','Correct a record'))+
 pText(tr('请注明条目编号、需要修改的字段和公开出处。提供 DOI、PMID 或图表编号，便于定位原文。','Include the record ID, the field to correct and a public source. A DOI, PMID or figure number helps locate the evidence.'))+
 pText(linkOut(issueLink(e,false),tr('在 GitHub 填写纠错单','Open a correction form on GitHub')))+
 h2(tr('推荐文献','Suggest a publication'))+
 pText(tr('请附题名、DOI 或 PMID，简要说明文献与目录的关系。','Include a title, DOI or PMID and explain how the publication relates to the catalogue.'))+
 pText(linkOut(issueLink(null,true),tr('在 GitHub 推荐文献','Suggest a publication on GitHub')))+
 h2(tr('提交前','Before submitting'))+
 pText(tr('打开链接只会预填草稿。登录 GitHub 并确认提交后，内容才会公开。请勿填写患者信息、未公开数据或内部文件。','Links open a prefilled draft. A signed-in GitHub user must submit it to publish it. Omit patient information, unpublished data and internal files.'))+
 pText(linkOut(repo+'/issues',tr('查看已有反馈','Browse existing issues')));
}
function drawLibrary(section){
 const pages={about:overview,methods:curationPage,cite:citationPage,downloads:downloadsPage,afserver:afServer.page,versions:versionsPage,feedback:feedbackPage};
 document.title=libraryPages[section]+' · AbDepo';
 main.dataset.page=section;
 main.innerHTML='<div class="docLayout" data-native><aside class="docLinks" aria-label="'+tr('数据库信息','Database information')+'">'+
 Object.entries(libraryPages).map(([k,t])=>'<a href="#'+k+'"'+(section===k?' aria-current="page"':'')+'>'+(k==='afserver'?'AlphaFold Server':t)+'</a>').join('')+
 '</aside><article class="doc"><h1>'+libraryPages[section]+'</h1>'+pages[section]()+'</article></div>';
 if(section==='afserver')afView.mount();
}
