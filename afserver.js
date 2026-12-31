'use strict';

// This supplement joins by AbDepo ID. It never changes a literature or AFDB record.
const afServer = (() => {
 const data = window.ABDEPO_AFS;
 const models = data?.catalogue === DB.version ? data.models : [];
 const indexed = new Map();
 for (const m of models) {
   for (const id of m.ids) {
     if (indexed.has(id) || !get(id) || !isPred(get(id))) throw Error('Invalid AF Server link ' + id);
     indexed.set(id,m);
   }
 }
 const terms = 'https://alphafoldserver.com/output-terms';
 const paper = 'https://doi.org/10.1038/s41586-024-07487-w';
 const label = tr('AlphaFold Server 单体预测','AlphaFold Server monomers');
 const counts = tr(models.length+' 个单体预测，关联 '+indexed.size+' 条目录记录',
                   models.length+' monomer predictions across '+indexed.size+' catalogue records');
 const lookup = e => indexed.get(e.id);
 const source = m => m.partial ? tr('部分序列预测','Partial sequence') : m.reused ? tr('复用同一输入的单体结果','Reused identical monomer input')
                              : tr('本批预测','Batch prediction');
 const termsText = () => tr('仅限非商业用途。摘要及模型受 ','Non-commercial use only. Summaries and models are subject to ')+
    linkOut(terms,tr('AlphaFold Server 输出使用条款','AlphaFold Server Output Terms of Use'))+tr(' 约束。','. ')+
    '<a href="Legally%20Binding%20Terms%20of%20Use.txt" target="_blank" rel="noopener">'+tr('使用声明','Notice')+'</a>';
 const interpretation = tr('pTM 衡量模型整体结构的可信度。单体预测不能证明天然组装形式、酶活性或底物特异性。',
                    'pTM measures confidence in the overall structure. A monomer prediction cannot establish native assembly, activity or substrate specificity.');
 const scoreNote = tr('pTM 取自结果页排名第一的模型，保留网页显示的精度。',
                      'pTM is reported for the top-ranked model at the precision shown by the server.');
 const route = id => '#catalog?q='+encodeURIComponent(id)+'&amp;id='+encodeURIComponent(id);
 const link = id => '<a href="'+route(id)+'">'+esc(id)+'</a>';
 const metric = m => '<span class="afs-number">pTM '+esc(m.ptm??tr('待核对','pending'))+'</span>';
 const csvButton = () => '<button type="button" class="afs-export" data-download="afserver">'+icon('download',17)+
   tr('下载预测摘要 CSV','Download summary CSV')+'</button>';
 function badgeFor(e) {
   const m=lookup(e);
   return m ? '<button class="afs-tag" type="button" data-open="'+esc(e.id)+'" aria-label="'+
    esc(tr('查看单体预测 ','View monomer prediction ')+e.id)+'">AF3 · '+esc(m.seq)+
    '<span class="af-state" data-af-state="'+m.seq+'">'+afView.stateLabel(m)+'</span></button>' : '';
 }
 function preview(e) {
   const m=lookup(e);
   return m ? '<dt>AlphaFold Server</dt><dd>'+esc(m.seq)+' · '+m.aa+' aa · '+tr('单体','monomer')+
     '<br><a href="#afserver?seq='+m.seq+'">'+afView.stateLabel(m)+'</a></dd>' : '';
 }
 function detailView(e) {
   const m=lookup(e);
   if(!m)return '';
   const related=m.ids.filter(id=>id!==e.id);
   const also=related.length ? '<p>'+tr('共用同一结果的条目　','Same result for ')+related.map(link).join(' · ')+'</p>' : '';
   const reuse=m.partial?'<p>'+tr('此模型对应提交的部分序列。','This model covers the submitted partial sequence.')+'</p>':m.reused?'<p>'+tr('已核对完整输入序列和拷贝数，复用已有单体预测。','The earlier monomer result was reused after matching the full sequence and copy count.')+'</p>':'';
   return '<section class="afs-detail" data-native><h3>'+label+'</h3>'+
      '<div class="afs-facts"><strong>'+esc(m.seq)+'</strong><span>'+m.aa+' aa</span><span>'+
      tr('1 条蛋白链','1 protein chain')+'</span>'+metric(m)+'</div>'+
      afView.view(m)+also+reuse+'<p>'+scoreNote+tr('摘要核对日期为 ',' Reviewed on ')+esc(m.reviewed||data.initialReview)+tr('。','.')+'</p>'+
      '<p>'+interpretation+'</p><p class="afs-notice">'+termsText()+'</p>'+
      '<p>'+linkTo('afserver',tr('查看全部单体预测','All monomer predictions'))+' · '+linkOut(paper,'Abramson et al., 2024')+'</p></section>';
 }
 function downloadSection() {
   if(!models.length)return '';
   return h2(label)+pText(counts+tr('。每个 SEQ 仅列一次，多个 ABP 编号可共享同一个模型。','. Each SEQ is listed once, including those shared by several ABP IDs.'))+
    pText(linkTo('afserver',tr('浏览单体预测','Browse monomer predictions'))+'　 · 　'+csvButton())+
    fine(scoreNote)+fine(termsText());
 }
 function csv() {
   const header=tr('预测编号|条目编号|蛋白名称|长度 (aa)|蛋白拷贝数|预测工具|排名第一的模型 pTM|结果来源|摘要核对日期|AbDepo 条目|使用条款|引文|公开结构 mmCIF',
                   'Prediction ID|Record IDs|Proteins|Length (aa)|Protein copies|Prediction tool|Top-ranked pTM|Provenance|Review date|AbDepo records|Terms of use|Citation|Published mmCIF').split('|');
   return rowsToCsv([header,...models.map(m=>[
      m.seq,m.ids.join(' | '),m.ids.map(id=>get(id).name).join(' | '),m.aa,1,'AlphaFold Server (AlphaFold 3)',m.ptm??'',
      source(m),m.reviewed||data.initialReview,m.ids.map(id=>recordURL(get(id))).join(' | '),
      'Non-commercial use only. Use of these summaries is subject to '+terms,paper,afView.published(m)?portal+afView.filename(m):''
   ])]);
 }
 function row(m) {
   const labels=m.ids.map(id=>'<a class="afs-protein" href="'+route(id)+'"><span>'+esc(id)+'</span> '+esc(get(id).name)+'</a>').join('');
   const reused=m.partial?'<small>'+tr('部分序列','Partial')+'</small>':m.reused?'<small title="'+esc(source(m))+'">'+tr('复用单体','Reused')+'</small>':'';
   return '<li class="afs-row" data-seq="'+esc(m.seq)+'"><div class="afs-id"><strong>'+esc(m.seq)+'</strong>'+reused+'</div>'+
    '<div class="afs-proteins">'+labels+'</div><span class="afs-len">'+m.aa+' aa</span>'+
    '<div class="afs-score">'+(m.ptm===null?'<span>'+tr('待核对','Pending')+'</span>':'<span>'+esc(m.ptm)+'</span><meter min="0" max="1" value="'+esc(m.ptm)+'" aria-label="'+esc(m.seq)+' pTM"></meter>')+'</div>'+afView.links(m)+'</li>';
 }
 function page() {
   if(!models.length)return pText(tr('摘要暂不可用。','Summaries are unavailable.'));
   const filter=tr('搜索 SEQ、ABP 或蛋白名','SEQ, ABP or protein name');
   return '<div class="afs-index"><div class="afs-top"><strong>'+counts+'</strong>'+csvButton()+'</div>'+
    afView.summary()+'<p><a href="prepare.html" target="_blank" rel="noopener">'+tr('批量打开本机 ZIP 并查看三维结构','Open local ZIPs and view structures in 3D')+' ↗</a></p>'+afView.view()+'<p>'+scoreNote+tr('同一序列只列一次。点击蛋白名称可查看文献和 AlphaFold DB 核查记录。',
                        ' Each sequence is listed once. Select a protein to see the literature and the separate AlphaFold DB review.')+'</p>'+
    '<p class="afs-notice">'+termsText()+'</p>'+
    '<details class="afs-help"><summary>'+tr('数据来源与解读','Sources and interpretation')+'</summary>'+
    '<p>'+tr('所有记录均为 AlphaFold 3 单蛋白链预测。根据本批的编号对照表关联条目，核对任务名、拷贝数和长度。仅摘录网页显示的评分，未重新计算。SEQ006 复用输入序列与拷贝数相同的既有单体结果。',
     'Each AlphaFold 3 prediction uses one protein chain. Records were mapped with the batch index and checked against the job name, copy count and length. Scores were transcribed without recalculation. SEQ006 reuses an earlier result with the same full sequence and copy count.')+'</p>'+
    '<p>'+interpretation+'</p><p>'+tr('摘要核对日期 ','Review date ')+esc(data.reviewed)+' · '+linkOut(paper,'Abramson et al., Nature (2024)')+'</p></details>'+
    '<div class="afs-control"><label>'+icon('search',19)+'<input type="search" id="afs-find" placeholder="'+filter+'" aria-label="'+filter+'" autocomplete="off"></label>'+
    '<span id="afs-total" role="status">'+models.length+' / '+models.length+'</span></div>'+
    '<div class="afs-head"><span>'+tr('预测编号','Model')+'</span><span>'+tr('条目与蛋白','Record and protein')+'</span><span>'+tr('长度','Length')+'</span><span>pTM</span><span>'+tr('结构','Structure')+'</span></div>'+
    '<ul class="afs-list">'+models.map(row).join('')+'</ul><p hidden id="afs-empty">'+tr('没有匹配的预测。','No matching predictions.')+'</p></div>';
 }
 document.addEventListener('input',ev=>{
   if(ev.target.id!=='afs-find')return;
   const query=simplify(ev.target.value);
   let n=0;
   for(const item of $$('.afs-row')) {
     const visible=simplify(item.querySelector('.afs-proteins').textContent+'|'+item.dataset.seq).includes(query);
     item.hidden=!visible;
     if(visible)n++;
   }
   $('#afs-total').textContent=n+' / '+models.length;
   $('#afs-empty').hidden=n!==0;
 });
 return {lookup,badgeFor,preview,detailView,page,csv,downloadSection,label,counts,
         size:models.length,reviewed:data?.reviewed};
})();
