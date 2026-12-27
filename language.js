'use strict';
function restoreOptions(q){
 const fold=q.get('fold'),level=q.get('level'),sort=q.get('sort');
 if(fold&&[...folds,...methods,...forms,...all.flatMap(e=>e.domain),'含 β-螺旋'].includes(fold))state.fold=fold;
 if(level&&levels.includes(level))state.level=level;
 if(['name','phage','k','kl','year'].includes(sort))state.sort=sort;
 if(q.get('dir')==='-1')state.dir=-1;
 if(q.get('view')==='grid')state.view='grid';
 const page=Number(q.get('page'));if(Number.isSafeInteger(page)&&page>0&&page<=1000)state.page=page;
 if(q.get('outcome'))state.outcome=q.get('outcome');
 if(q.get('id')&&get(q.get('id')))chosen=q.get('id');
}
function saveLocation(id){
 if(!tab||Object.hasOwn(libraryPages,tab))return;
 const q=new URLSearchParams();
 if(tab==='topics'){q.set('s',state.topic);if(state.tag)q.set('tag',state.tag);if(state.outcome)q.set('outcome',state.outcome)}
 if(state.q)q.set('q',state.q);
 if(state.scope)q.set('group',state.scope);
 for(const k of ['cap','fold','level','sort'])if(state[k])q.set(k,state[k]);
 if(state.dir===-1)q.set('dir','-1');
 if(state.view==='grid')q.set('view','grid');
 if(state.page>1)q.set('page',state.page);
 if(id)q.set('id',id);
 const hash='#'+tab+(q.size?'?'+q:'');
 if(location.hash!==hash&&(location.hash||hash!=='#catalog')){
  try{history.replaceState(null,'',hash)}catch{}
 }
}
panel.addEventListener('close',()=>{if(!panel.open&&location.hash.includes('id='))saveLocation()});
const words=Object.assign(Object.create(null),dictionary,{
 '概览':'Overview','导航菜单':'Navigation menu',
 '项目':'Project','数据与引用':'Data & citation','文献核查':'Literature review','原文与附件':'Texts & supplements',
 'Carbohydrate Research 556，109621。另见农业文献库 AGRICOLA IND609233824。':'Carbohydrate Research 556, 109621. See also AGRICOLA IND609233824.',
 'Archives of Virology 171，243。正式版图 4B 与图 5C 的证据用途不同。':'Archives of Virology 171, 243. Figures 4B and 5C in the journal article support different findings.',
 '期刊标记 Journal Pre-proof，文章号 155710。补表 S1、S2 仅核到正文引用。':'Journal pre-proof, article 155710. Only the in-text references to Supplementary Tables S1 and S2 were verified.',
 '2021 年第 3334 页。更正 2017 年论文致谢中的资助编号，未更改反应结论。':'2021, page 3334. The correction concerns a grant number in the 2017 acknowledgements. The conclusions are unchanged.',
 'Li 等参考文献 [28]，仅用于复核引文所支持的内容。':'Reference 28 in Li et al., checked only for the claim attributed to this reference.',
 '对应 Chen 等 2022 正式版。bioRxiv 与 Crossref 均列出版本关联。':'Linked to the 2022 journal version by Chen et al. Both bioRxiv and Crossref list the relationship.',
 '关于':'About','引用':'Cite','纠错与投稿':'Feedback','更新记录':'Version history',
 '收录说明':'Curation','下载数据':'Download','点击记录查看详情':'Open a record to see details',
 '酶名、菌株、K / KL 型、PMID 或编号':'Name, strain, K, KL, PMID or ID',
 '酶活证据分组':'Activity evidence','实验验证':'Experimental','文献预测':'Predicted',
 '结构依据':'Structure','功能证据':'Evidence','解聚酶目录':'Catalogue','文献库':'References',
 '结构图谱':'Structures','证据专题':'Evidence','荚膜索引':'Capsules','检索':'Search',
 '选择记录可查看右侧摘要，点击蛋白名称打开详情':'Select a row to preview it. Open a name for full details.',
 '引用数据库':'Cite AbDepo','下载':'Download','未细分':'Unspecified',
 '结构':'Structure','证据':'Evidence','审批':'Review','解聚酶':'Protein','主文献':'Reference',
 '预测记录中的 K 型与 KL 分别来自噬菌体关联和宿主分型，不能据此判定酶活。':'K and KL labels refer to phage or host associations. They do not establish enzyme activity.',
 '分型依据来自噬菌体或宿主，尚不能确认该蛋白的底物。':'Phage or host typing alone cannot establish the substrate for this protein.'
});
const translatedTerms=e=>[e.status,e.form,e.structure,e.kind,e.fold,...e.domain].map(k=>words[k]||'');
const han=/[\u3400-\u9fff]/;
function translateText(t){
 if(words[t])return words[t];
 if(!han.test(t))return t;
 if(t.startsWith('PMC 全文 '))return t.replace('PMC 全文 ','PMC full text ');
 if(t.startsWith('核查 · ')||t.startsWith('核查记录 · ')){const sub=t.slice(t.indexOf('·')+1).trim();return 'Review · '+(words[sub]||sub)}
 if(t.startsWith('PubMed 主题词（仅文献层）'))return t.replace('PubMed 主题词（仅文献层）','PubMed MeSH (article level)').replaceAll('本次未返回 MeSH','no terms returned').replaceAll('未标引所查两词','neither term indexed').replaceAll('中文原始研究，未按其他来源代填','Chinese primary report. No terms imported from other sources.').replaceAll('　',' · ');
 if(t.includes('预印本')&&t.includes('et al.'))return t.replace('预印本','Preprint');
 if(t.includes('按 InterPro 域注释归类，整体折叠待核。'))return t.replace('。按 InterPro 域注释归类，整体折叠待核。','. Based on the InterPro domain annotation. The overall fold remains unresolved.');
 const formats=[
 [/^显示第 (\d+)–(\d+) 条，共 (\d+) 条$/,'$1–$2 of $3'],
 [/^(\d+) 条结果$/,'$1 results'],[/^第 (\d+) 页$/,'Page $1'],[/^(\d+) 条$/,'$1 records'],
 [/^已生成 (.+)$/,'Downloaded $1'],[/^(.+) 等 \((\d+)\)$/,'$1 et al. ($2)'],
 [/^(.+) (?:三维)?丝带图，.+$/,'$1 ribbon diagram, rotate by dragging or using arrow keys'],
 [/^X 射线晶体学\s*[·\s]+(.*)$/,'X-ray crystallography · $1'],
 [/^别名与检索词\s+(.+)$/,'Aliases and search terms · $1'],[/^菌株别名\s+(.+)$/,'Strain aliases · $1'],
 [/^共 (\d+) 条$/,'$1 records'],[/^核查记录 · (.+)$/,'Revision · $1'],
 [/^相对 v1.1\s+(.+)$/,'Compared with v1.1 · $1']
 ];
 for(const [re,repl] of formats)if(re.test(t))return t.replace(re,repl).replaceAll('、',', ');
 if(/^[，·]/.test(t)){
 const rest=t.slice(1).trim();
  return (t[0]==='，'?', ':'· ')+(words[rest]||rest)
 }
 if(english){
 for(const key of ['结构分类','证据类型','K / KL 分型','核查范围','出处','原文位置','KL 分型']){
  if(t.startsWith(key+' ')||t.startsWith(key+'　')){const tail=t.slice(key.length).trim();return (words[key]||key)+' '+(words[tail]||tail)}
 }
 }
 const parts=t.split(/(。|、|　+| · |，)/);
 if(parts.length>1){
 const mapped=parts.map(s=>words[s]||s);
 if(mapped.every(x=>!han.test(x)))return mapped.join('').replaceAll('。','. ').replaceAll('、',', ').replaceAll('，',', ').replaceAll('　',' ').replaceAll('..','.').trimEnd();
 }
 return t;
}

const attrList=['aria-label','title','placeholder','alt','data-col'];
function localizeNode(n){
 if(n.nodeType===Node.TEXT_NODE){
  const src=n.nodeValue,trim=src.trim();
  if(!trim||!han.test(trim)&&trim!=='、')return;
  const out=translateText(trim);if(out!==trim)n.nodeValue=src.replace(trim,()=>out);
  return
 }
 if(n.nodeType!==Node.ELEMENT_NODE||n.matches('script,style,[data-native],#language'))return;
 for(const a of attrList){
  const src=n.getAttribute(a);if(!src||!han.test(src))continue;
  const out=translateText(src);if(out!==src)n.setAttribute(a,out)
 }
 n.childNodes.forEach(localizeNode);
}
function initLanguage(){
 const toggle=$('#language');
 toggle.addEventListener('click',()=>{
  const u=new URL(location.href);
  if(english)u.searchParams.delete('lang');else u.searchParams.set('lang','en');
  location.assign(u.href)
 });
 if(!english)return;
 document.documentElement.lang='en';
 toggle.textContent='中文';toggle.lang='zh-CN';toggle.setAttribute('aria-label','中文');
 $('#hero h1').innerHTML='<i>Acinetobacter baumannii</i> Capsule Depolymerase Database';
 $('#hero p').textContent='Some source notes and original data fields are in Chinese.';
 localizeNode(document.body);
 const config={subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:attrList};
 const observer=new MutationObserver(records=>{
 observer.disconnect();
 try{
 for(const r of records){
  if(r.target.parentElement?.closest('[data-native]')||r.target.nodeType===1&&r.target.hasAttribute('data-native'))continue;
  if(r.type==='childList')r.addedNodes.forEach(localizeNode);else localizeNode(r.target);
 }
 }finally{observer.observe(document.body,config)}
 });
 observer.observe(document.body,config);
}

function downloadable(name,body,mime){
 const a=document.createElement('a');
 a.download=name;a.href=URL.createObjectURL(new Blob([body],{type:mime+';charset=utf-8'}));
 document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),30000);
}
function uiNotice(t){
 const toast=$('#toast');toast.textContent=t;toast.classList.add('show');clearTimeout(timeout);
 timeout=setTimeout(()=>toast.classList.remove('show'),2500);
}
function extraDownload(k){
 const e=focusRecord();
 const base='AbDepo_'+v+(e?'_'+e.id:'');
 if(k==='bib'||k==='ris')return downloadable(base+'.'+k,referenceFile(k,e),k==='bib'?'application/x-bibtex':'application/x-research-info-systems');
 if(k==='fields'){
 const keys='Record ID|Protein or candidate|Activity evidence group|Aliases and search terms|Source phage or prophage|Experimental K type|Experimental KL locus|Test strain|Experimental evidence|Enzyme classification|Protein annotation|Structural features|Structural evidence|PDB|Activity reference DOI|KL reference DOI|Prediction evidence|Candidate test status|Phage-associated K type (prediction)|Host KL locus (prediction)|Prediction reference DOI|Source location|Record notes|All linked DOIs|Version|Typing notes|Panel notes|Identity notes|Reported domains|Structural annotation and source|Change since v1.1|Original catalogue changes|Linked PMIDs|Mechanism evidence notes|Within-paper comparison|Comparison source DOI|Protein search terms|Strain search terms|Review IDs|Reported model method|Model source|Mechanism evidence location|Scope of mechanism review'.split('|');
 const header=csvEntries([]).trim().slice(1,-1).split('","');
 const refs='Reference ID|First author|Year|Title|Journal|DOI|PMID|Linked entries|Review issues|Source URL|PMCID|Evidence topics|Record type|Online date|Related version DOI|Citation notes'.split('|');
 const header2=csvPapers().trim().split('\r\n')[0].slice(1,-1).split('","');
 const pair=(h,t,k)=>h.map((x,i)=>[k,i+1,x,t[i]]);
 const rows=[['File','Column','中文','English'],...pair(header,keys,'Evidence'),...pair(header2,refs,'Bibliography')];
 return downloadable(base+'_fields.csv',rowsToCsv(rows),'text/csv');
 }
 const key=k.slice(8),current=key===DB.version,old=archives[key];
 if(!current&&!old)return;
 const day=current?DB.date:old.date;
 const index=current?all.map(e=>[e.id,e.name,e.phage,e.status,e.pdb.join(' | '),e.refs.map(r=>papers[r].doi).filter(Boolean).join(' | ')]):old.records;
 const lines=[['Version','Date','Record ID','Name','Source','Evidence group','PDB','DOI'],...index.map(r=>[key,day,...r])];
 downloadable('AbDepo_v'+key+'_index.csv',rowsToCsv(lines),'text/csv');
}
async function copyRecord(b){
 const key=b.dataset.copy,txt=key==='citation'?$('#refText').textContent:recordURL(get(key));
 let ok=false;
 try{await navigator.clipboard.writeText(txt);ok=true}catch{
 const ta=document.createElement('textarea');ta.value=txt;ta.readOnly=true;ta.style.cssText='position:fixed;top:0;left:0;width:3px;height:3px;opacity:0';
 (panel.open?panel:document.body).append(ta);ta.select();
 try{ok=document.execCommand('copy')}catch{}ta.remove();b.focus({preventScroll:true});
 }
 if(!ok){window.prompt(tr('请复制下方文本','Copy the text below'),txt);return}
 const orig=b.textContent;b.textContent=tr('已复制','Copied');b.disabled=true;
 setTimeout(()=>{b.textContent=orig;b.disabled=false},1700);
}
document.addEventListener('click',ev=>{
 const b=ev.target.closest('button[data-copy],button[data-file]');
 if(!b)return;
 if(b.dataset.copy)copyRecord(b);else extraDownload(b.dataset.file);
});
