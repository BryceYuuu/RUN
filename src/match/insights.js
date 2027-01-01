// All suggestions and scenarios are derived from the same rule checks as route details.
function routeDate(r,compact=false){
  if(r.state==='quota')return t(compact?'名额需核实':'补充路线 · 名额与日期请查官方公告');
  const date=String(r.verified||'').trim();
  const status=/^\d{4}-\d{2}(-\d{2})?$/.test(date)?'手册核实于 '+date:'手册未单列核实日期';
  return t(compact?status:status+' · 手册快照 '+snapshot);
}

function updateInsights(rows){
  const mode=$('ranking').value;
  const tip=mode==='near'?'先看只有一项明确差距、且差在金额的路线。按缺口占门槛的比例升序，同类结果内排序。':
    mode==='free'?'隐藏初筛中明确检查当地工作邀请的路线，其他雇主条件仍需另查。':'';
  const next=nextQuestion(rows,person,k=>keySet.has(k)&&!$('field-'+k).disabled);
  const note=tip?' <p class="sortNote">'+t(tip)+'</p>':'';
  if(!next){
    $('nextAsk').innerHTML=note;
    return;
  }
  const [key,n]=next;
  const question=fields[key][0];
  $('nextAsk').innerHTML=`<div class="ask">
    <div><small>${t('下一问')} · ${t(n+' 条路线有待确认')}</small><strong>${t(question)}</strong></div>
    <button type="button" data-follow="${key}">${t('去填写')} ${icon('arrow')}</button>
  </div>`+note;
}

const sheet=$('workbench');
const routeName=x=>x.r.country+' · '+x.r.name;
const stateLabel=x=>categories[x.state];
function showSheet(title,html){
  $('sheetTitle').textContent=translate(title);
  $('sheetBody').innerHTML=html;
  if(!sheet.open)sheet.showModal();
  $('sheetBody').scrollTop=0;
}
function confirmReset(){
  showSheet('清空背景？',`<p>${t('已填的背景和筛选条件会一起清空。收藏的路线会保留。')}</p>
    <div class="reset-actions">
      <button id="cancelWipe" autofocus>${t('取消')}</button>
      <button id="confirmWipe">${t('确认清空')}</button>
    </div>`);
  $('cancelWipe').onclick=()=>sheet.close();
  $('confirmWipe').onclick=()=>{
    sheet.close();
    clearProfile();
  };
}
function goToRoute(id){
  sheet.close();
  reset();
  editingRoute='';
  active='all';
  const x=matches.find(row=>row.r.id===id);
  $('region').value=x.r.country;
  expanded.add(id);
  view();
  const row=$('results').querySelector('article[data-id="'+CSS.escape(id)+'"]');
  row.querySelector('summary').focus({preventScroll:true});
  row.scrollIntoView({block:'start',behavior:motion()});
}
function routeLink(x){
  return `<button data-jump-id="${esc(x.r.id)}">${t(routeName(x))} ↗</button>`;
}
function lineItems(x,status){
  const lines=x.checks.filter(c=>c.status===status);
  return lines.length?lines.map(c=>'<p>'+t(c.body)+'</p>').join(''):'—';
}
function briefFacts(r,pattern){
  const rows=r.facts.filter(([key])=>pattern.test(key));
  return rows.length?rows.map(([key,value])=>'<p>'+t(key+' · '+value)+'</p>').join(''):t('手册未单列');
}
function comparePinned(){
  // Compare on the same background even when a bookmark is outside the active direction.
  const allDirections=runProfile({...person,goals:[]});
  const saved=[...pins].map(id=>allDirections.find(x=>x.r.id===id)).filter(Boolean);
  if(saved.length<2){
    showSheet('收藏对比',`<div class="compare-empty">${icon('pin')}<h3>${t(saved.length?'再收藏一条路线':'先收藏两条路线')}</h3>
      <p>${t('点路线右上角的书签，就能并排查看收入、家属和个人差距。')}</p>
      <button data-browse>${t('去选路线')} →</button></div>`);
    return;
  }
  const choices=saved.map((x,i)=>`<label><input type="checkbox" value="${esc(x.r.id)}" ${i<3?'checked':''}>${t(routeName(x))}</label>`).join('');
  showSheet('收藏对比',`<p>${t('选择 2–3 条路线。点击名称可以回到详情，横向滑动查看全部列。')}</p>
    ${saved.length>3?'<div id="pickRows">'+choices+'</div>':''}<div id="compareRows"></div>`);
  function update(){
    const selected=$('pickRows')?[...$('pickRows').querySelectorAll(':checked')].map(n=>n.value):saved.map(x=>x.r.id);
    const list=saved.filter(x=>selected.includes(x.r.id));
    if($('pickRows'))for(const n of $('pickRows').querySelectorAll('input'))n.disabled=!n.checked&&list.length>=3;
    if(list.length<2){
      $('compareRows').textContent=translate('请至少选择两条路线。');
      return;
    }
    const rows=[
      ['初筛',x=>t(stateLabel(x))],
      ['条件差距',x=>lineItems(x,'gap')],
      ['待补填',x=>lineItems(x,'unknown')],
      ['收入与资金',x=>briefFacts(x.r,/收入|薪资|年薪|资金|存款|投资|月薪|薪酬|门槛/)],
      ['家属随行',x=>t(x.r.family||'需核实')],
      ['工作限制',x=>briefFacts(x.r,/工作权|兼职|限制|当地就业|工作许可/)],
      ['永居衔接',x=>t(x.r.pr||'需核实')],
      ['待核实',x=>lineItems(x,'review')],
      ['手册记录',x=>routeDate(x.r)+(x.r.url?'<br>'+link(x.r.url,'查看原文'):'')]
    ];
    $('compareRows').innerHTML=`<table><thead><tr><th>${t('对比项')}</th>${list.map(x=>'<th scope="col">'+routeLink(x)+'</th>').join('')}</tr></thead>
      <tbody>${rows.map(([name,fn])=>`<tr><th scope="row">${t(name)}</th>${list.map(x=>'<td>'+fn(x)+'</td>').join('')}</tr>`).join('')}</tbody></table>`;
  }
  if($('pickRows'))$('pickRows').onchange=update;
  update();
}

function trialPanel(){
  const keys=['unit','funds','passive','invest','partner','kids'];
  if(person.remote!=='none')keys.splice(1,0,'gross','net');
  if(person.offer&&person.offer!=='none')keys.push('payUnit','salary');
  const controls=keys.map(k=>control(k).replace('id="field-','id="try-')).join('');
  showSheet('条件试算',`<p>${t('试算沿用方向、目的地和搜索条件，跨状态比较。更改币种会重新解读数值。关闭后保留原背景。')}</p>
    <div id="trialFields">${controls}</div><div class="trial-head"><h3>${t('试算前后')}</h3>
    <button id="undoTry">${t('恢复原值')}</button></div><div id="delta" aria-live="polite"></div>`);
  const allowed=filteredRoutes().filter(inTrialScope);
  $('undoTry').onclick=trialPanel;
  if(!allowed.length){
    $('delta').textContent=translate('筛选范围内没有符合方向的开放路线，请调整搜索条件或移居方向。');
    return;
  }
  function preview(){
    const copy={...person};
    for(const k of keys){
      const node=$('try-'+k);
      if(!node.validity.valid){
        $('delta').textContent=translate('请检查金额或随行人数。');
        return;
      }
      if(!filled(node.value))delete copy[k];
      else copy[k]=node.type==='number'?node.valueAsNumber:node.value;
    }
    const {changes,before,after}=trialDifference(allowed,copy,keys);
    changes.sort((a,b)=>Number(b.x.state!==b.y.state)-Number(a.x.state!==a.y.state)||compare(a.y,b.y));
    const summary=translate('当前筛选范围内 '+allowed.length+' 条路线 · 优先了解 '+before+' → '+after+' 条');
    $('delta').innerHTML=`<p class="deltaTotals">${esc(summary)}</p>`+(changes.length?changes.map(({x,y,diffs,previous})=>
      `<div class="deltaRow">${routeLink(x)}<small>${t(categories[x.state])} → ${t(categories[y.state])}</small>
        ${diffs.map(q=>{
          const original=previous.find(b=>b.key===q.key&&b.status==='gap');
          const was=original?'<p class="beforeTry">'+t('原来：'+original.body)+'</p>':'';
          return was+'<p>'+t('试算：'+q.body)+'</p>';
        }).join('')}</div>`
    ).join(''):'<p>'+t('还没有条件变化。可调整存款、收入或随行人数。')+'</p>');
  }
  $('trialFields').oninput=preview;
  preview();
}

$('ranking').onchange=filterChanged;
$('trial').onclick=trialPanel;
$('sideBySide').onclick=comparePinned;
$('dismiss').onclick=()=>sheet.close();
sheet.onclick=e=>{
  const button=e.target.closest('button');
  if(button?.dataset.jumpId)goToRoute(button.dataset.jumpId);
  if(button?.hasAttribute('data-browse')){
    sheet.close();
    reset();
    active='all';
    view();
    topOf('answer');
  }
};
render();
