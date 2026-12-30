const onDesktop=()=>window.matchMedia('(min-width:1100px)').matches;
function versionsFor(e){
 return '<div class="xref">'+[['history14',e.previousReviewIds,'1.4'],['history15',e.reviewIds15,'1.5'],['history16',e.reviewIds16,'1.6'],['recheck',e.reviewIds,'1.7']].filter(x=>x[1]?.length).map(([k,ids,v])=>topicRef(k,'v'+v+' 核查',e.id)).join('')+'</div>';
}
const modelMap=new Map(sectionById('structure').rows.map(r=>[r.ids[0],r.modelMethod||'']));
const refText=k=>esc(papers[k].author)+' '+esc(papers[k].year);
const compact=x=>esc(x||'—');
let chosen='',miniControls=null;
function nameList(data,field){return uniq(evidenceRows(data).map(i=>i[field])).map(v=>'<span>'+esc(v)+'</span>').join(' ')||'<span class="missing">—</span>'}
function entryRow(e){
 const rows=evidenceRows(e),ev=uniq(rows.map(t=>t.evidence)),pdb=e.pdb;
 const method=pdb.length?'PDB '+pdb[0]+(pdb.length>1?' +'+(pdb.length-1):''):(modelMap.get(e.id)||e.structure);
 const af=afdbLinks(afdbRow(e),true);
 const server=afServer.badgeFor(e);
 const annotation=(af||server)&&method==='尚未整理'?af:compact(method)+(af?'<br>'+af:'');
 const source=rows[0].ref;
 const tone=isPred(e)?'pending':'reported';
 return '<tr data-record="'+e.id+'" class="'+tone+'">'+
 '<td><button class="pick" data-open="'+e.id+'">'+esc(e.name)+'</button><small>'+esc(e.id)+'</small></td>'+
 '<td data-col="K 型">'+nameList(e,'k')+'</td><td data-col="KL">'+nameList(e,'kl')+'</td>'+
 '<td data-col="功能证据"><span class="evtype">'+(isPred(e)?'预测':'实验')+'</span>'+ev.map(u=>'<span class="method">'+esc(u)+'</span>').join('、')+'</td>'+
  '<td data-col="结构">'+(pdb.length?'<a target="_blank" rel="noopener" href="https://www.rcsb.org/structure/'+pdb[0]+'">'+esc(method)+'</a>':annotation)+server+'</td>'+
 '<td data-col="文献">'+doi(source,refText(source))+'</td></tr>';
}
function table(rows){
 const head=[['name','解聚酶'],['k','K 型'],['kl','KL 基因座'],['','功能证据'],['','结构依据'],['year','主文献']];
 const hint=onDesktop()?'选择记录可查看右侧摘要，点击蛋白名称打开详情':'点击记录查看详情';
 return '<div class="archive"><div class="listing"><table id="ledger" aria-label="解聚酶记录"><thead><tr>'+
 head.map(([key,txt])=>'<th scope="col" '+(key&&state.sort===key?'aria-sort="'+(state.dir===1?'ascending':'descending')+'"':'')+'>'+(key?'<button data-sort="'+key+'">'+txt+' <span aria-hidden="true">'+(state.sort===key?(state.dir===1?'↑':'↓'):'↕')+'</span></button>':txt)+'</th>').join('')+
 '</tr></thead><tbody title="'+hint+'">'+rows.map(entryRow).join('')+'</tbody></table></div><aside id="extract" aria-label="选中记录" hidden></aside></div>';
}
function showEntry(id){
  miniControls?.destroy?.();
  miniControls=null;
 const box=$('#extract');if(!box)return;
 const rows=$$('#ledger tbody tr'),found=rows.find(r=>r.dataset.record===id)||rows[0];
 if(!found)return;
 chosen=found.dataset.record;
 rows.forEach(r=>r.setAttribute('aria-current',String(r===found)));
 if(!onDesktop()){box.hidden=true;return}
 const e=get(chosen),p=e.prediction,c=e.pdb[0];
 if(!e)return;
 box.hidden=false;
 const idBtn='<button class="entryMore" data-open="'+e.id+'">查看详情</button>';
 const monomer=afServer.lookup(e);
 const figure=!c?afView.preview(monomer):'<figure><div class="figure"><canvas width="960" height="555" tabindex="0" aria-label="'+c+' 丝带图，可拖动或用方向键旋转"></canvas><button class="iconbtn" data-open="'+e.id+'" aria-label="放大结构图" title="放大结构图">'+icon('expand',16)+'</button></div><figcaption><a target="_blank" rel="noopener" href="https://www.rcsb.org/structure/'+c+'">PDB '+c+'</a><span>X 射线晶体学　'+esc(DB.pdb[c])+' Å</span></figcaption></figure>';
 const ref=(k,txt)=>doi(k,refText(k))+(txt?'，'+esc(txt):'');
  const refs=uniq(e.targets.map(t=>t.ref)), methods=modelMap.get(e.id),af=afdbLinks(afdbRow(e),true);
 const txt=p?'<h3>预测依据</h3><p>'+esc(p.evidence)+'。'+esc(p.testStatus)+'。</p><p class="ednote">分型依据来自噬菌体或宿主，尚不能确认该蛋白的底物。</p><p>'+ref(p.ref,p.location)+'</p>':
 '<h3>实验记录</h3>'+e.targets.map(t=>'<div class="experiment"><b>'+esc([t.k,t.kl].filter(Boolean).join(' / ')||'分型待核')+'</b><span>'+compact(t.evidence)+'</span><p>'+ref(t.ref,t.location)+'</p></div>').join('');
 const item=(t,v)=>v?'<dt>'+t+'</dt><dd>'+esc(v)+'</dd>':'';
 box.innerHTML='<div class="extractTop"><span>'+e.id+'</span>'+idBtn+'</div><h2>'+esc(e.name)+'</h2>'+
 '<div class="origin">'+esc(e.form||'蛋白')+'　·　'+esc(e.phage)+'</div>'+figure+
  '<dl>'+item('功能证据',e.status)+item('酶学分类',e.kind)+(!c?item((af||afServer.lookup(e))?tr('文献结构依据','Literature evidence'):'结构依据',methods||e.structure):'')+
  (af?'<dt>'+tr('预测结构','Predicted structure')+'</dt><dd>'+af+'</dd>':'')+afServer.preview(e)+item(e.fold?'折叠':'结构域',e.fold||e.domain.join('、'))+'</dl>'+txt+
 (e.identity?'<p class="ednote">'+esc(e.identity)+'</p>':'');
 if(c)miniControls=protein.viewer(box.querySelector('canvas'),c);
 else if(monomer)miniControls=afView.mountPreview(box,monomer);
}
document.addEventListener('click',ev=>{
 if(ev.target.closest('#extract .figure [data-open]'))requestAnimationFrame(()=>$('#modelview')?.scrollIntoView({block:'center'}));
 const row=ev.target.closest('#ledger tr[data-record]');
 if(!row||ev.target.closest('a'))return;
 if(onDesktop()){if(row.dataset.record!==chosen)showEntry(row.dataset.record)}
 else if(!ev.target.closest('button'))detail(row.dataset.record);
});
document.addEventListener('focusin',ev=>{
 if(ev.target.matches('#ledger .pick')&&chosen!==ev.target.dataset.open&&onDesktop())showEntry(ev.target.dataset.open)
});
window.matchMedia('(min-width:1100px)').addEventListener('change',()=>showEntry(chosen));
function sortControl(){
 const order=[['','默认排序'],['name','蛋白名称'],['phage','来源'],['k','K 型'],['kl','KL 基因座'],['year','发表年份']];
 return '<select id="orderBy" aria-label="记录排序">'+order.flatMap(([k,v])=>(k?[1,-1]:[1]).map(dir=>'<option value="'+k+'_'+dir+'" '+(state.sort===k&&state.dir===dir?'selected':'')+'>'+v+(k?(dir===1?' ↑':' ↓'):'')+'</option>')).join('')+'</select>';
}
document.addEventListener('change',ev=>{
 if(ev.target.id!=='orderBy')return;
 const [k,dir]=ev.target.value.split('_');state.dir=Number(dir);state.sort=k;state.page=1;refresh();$('#orderBy').focus({preventScroll:true})
});
function normalizeQuery(q){
 return q.normalize('NFKC').trim().replace(/^https?:\/\/(?:dx\.)?doi\.org\//i,'').replace(/^doi:\s*/i,'').replace(/\b(KL?)\s+(?=\d)/gi,'$1');
}
function canonicalType(txt){return txt.normalize('NFKC').toUpperCase().replace(/[\s-]/g,'')}
function afNumber(q){return q.trim().match(/^(?:alpha\s*fold|af)[\s-]*([23])$/i)?.[1]}
function afMatch(m,num){return simplify(m||'').startsWith('alphafold'+num)}
