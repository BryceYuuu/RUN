const $=id=>document.getElementById(id);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);
let traditional=false;
function traditionalText(s){
  return String(s).replace(/[\u3400-\u9fff]/g,ch=>dictionary[ch]||ch)
    .replaceAll('新西蘭','紐西蘭').replaceAll('遠程','遠端').replaceAll('數字遊民','數位遊牧')
    .replaceAll('軟件','軟體').replaceAll('臺灣','台灣').replaceAll('信息技術','資訊科技')
    .replaceAll('籤','簽').replaceAll('抽簽','抽籤').replaceAll('書簽','書籤');
}
const translate=s=>traditional?traditionalText(s):String(s);
const t=s=>esc(translate(s));
function link(url,label){
  if(!/^https?:\/\//i.test(url))return '';
  return `<a target="_blank" rel="noopener noreferrer" href="${esc(url)}">${t(label)} ↗</a>`;
}
const staticText=[...document.querySelectorAll('.brand span,h1,title,#heading,#more,#toForm,#toResults,[data-text]')]
 .map(node=>[node,node.textContent]);
const systemDark=matchMedia('(prefers-color-scheme: dark)');
const themeButtons=document.querySelectorAll('[data-theme-mode]');
let preference=document.documentElement.dataset.theme;
function updateTheme(){
  const mode=preference||(systemDark.matches?'dark':'light');
  document.documentElement.dataset.theme=mode;
  for(const button of themeButtons){
    const label=translate(button.dataset.themeMode==='dark'?'深色模式':'浅色模式');
    button.title=label;
    button.setAttribute('aria-label',label);
    button.setAttribute('aria-pressed',String(button.dataset.themeMode===mode));
  }
}
for(const button of themeButtons){
  button.onclick=()=>{
    preference=button.dataset.themeMode;
    try{localStorage.setItem('run-appearance',preference)}catch{}
    updateTheme();
  };
}
systemDark.addEventListener('change',updateTheme);
const icon=name=>`<svg class="icon" aria-hidden="true"><use href="#icon-${name}"/></svg>`;
const placeholder=$('search').placeholder;
const openCount=catalog.filter(r=>r.state==='open').length;
const bookCount=catalog.filter(r=>r.origin.startsWith('RUN')).length;
let person=blank(), active='all', limit=8;
let matches=[], expanded=new Set();
const keySet=new Set([...primary,...sections.flatMap(s=>s[2])]);
const options=(list,current)=>Object.entries(list).map(([v,label])=>
  `<option value="${esc(v)}"${String(current)===v?' selected':''}>${t(label)}</option>`).join('');
function control(k){
  const [name,type]=fields[k], val=person[k]??'';
  const attrs=`id="field-${k}" name="${k}"`;
  const fractional=['funds','gross','net','annual','assets','passive','invest','salary','profit','rent','equity','hours','years','hold'].includes(k);
  const example={age:'例如 28',years:'例如 5'};
  const input=typeof type==='number'
    ?`<input ${attrs} type="number" inputmode="${fractional?'decimal':'numeric'}" min="0" max="${type}" step="${fractional?'any':'1'}" value="${esc(val)}" placeholder="${t(example[k]||'未填写')}">`
    :`<select ${attrs}>${['unit','payUnit','period'].includes(k)?'':`<option value="">${t('暂不确定')}</option>`}${options(type,val)}</select>`;
  return `<label class="field">${t(name)}${input}</label>`;
}
function form(){
  const previousQuery=$('questionSearch')?.value||'';
  const opened=new Set([...$('profile').querySelectorAll('details[open]')].map(x=>x.id));
  const choices=Object.entries(modes).map(([k,label])=>`<label class="option"><input type="checkbox" name="goals" value="${k}" ${person.goals.includes(k)?'checked':''}><span>${t(label)}</span></label>`).join('');
  const lookup=`<input id="questionSearch" type="search" placeholder="${t('按目的地或关键词找问题')}" aria-label="${t('查找专项条件')}"><p id="questionEmpty" class="hint" hidden>${t('未找到相关问题，可从路线详情点击补填。')}</p>`;
  const groups=sections.map(([id,label,keys])=>{
    const show=opened.has(id);
    const hint={specific:'从结果中的「补填」可直接跳到对应问题。',money:'金额按「收入与资产币种」计算。更换币种后，请核对已填写的数字。',job:'只在所选目的地比较合同薪资。多份聘书请切换目的地并更新合同信息。'}[id];
    return `<details class="group" id="${id}" ${show?'open':''}><summary>${t(label)}<small class="answered"></small></summary>${hint?'<p class="hint">'+t(hint)+'</p>':''}${id==='specific'?lookup:''}<div class="home-fields">${keys.map(control).join('')}</div></details>`;
  }).join('');
  $('profile').innerHTML=`<div class="line">${icon('user')}<h2>${t('我的背景')}</h2><button type="button" id="wipe">${icon('reset')}${t('清空')}</button></div>
  <div role="alert" id="invalidFields"></div>
  <div class="duo" id="basics">${primary.map(control).join('')}</div>
  <fieldset><legend>${t('移居方向')}<small>${t('可多选，留空看全部')}</small></legend><div class="chips">${choices}</div></fieldset>
  <div class="priority">
    <h3 id="priorityLabel"></h3>
    <div class="duo" id="followUp" aria-labelledby="priorityLabel"></div>
  </div>
  <p class="hint">${t('不确定的可以留空，填 0 表示确实没有。')}</p>
  <button class="submit" type="submit">${t('查看初筛结果 ↓')}</button>
  <div class="optional-heading"><h3>${t('更多背景')}</h3><small>${t('按需展开')}</small></div>
  ${groups}
  <p class="hint">${t('资料仅用于本页计算，刷新后自动清空。')}</p>`;
  $('questionSearch').value=previousQuery;
  syncFields();
}

// Move the existing controls, so switching directions preserves answers and validation.
function prioritize(){
  const priority=priorityFields(person);
  const target=$('followUp');
  if(target.dataset.keys===priority.join(','))return;
  target.dataset.keys=priority.join(',');
  $('priorityLabel').textContent=translate(person.goals.length?'按所选方向补充':'常用条件');
  for(const [id,,keys] of sections){
    const home=$(id).querySelector('.home-fields');
    for(const k of keys){
      const field=$('field-'+k).closest('label');
      if(!priority.includes(k))home.append(field);
    }
    $(id).hidden=!home.childElementCount;
  }
  for(const k of priority)target.append($('field-'+k).closest('label'));
}
function syncFields(){
  prioritize();
  for(const k of ['net','gross','annual','assets','passive','funds','invest','rent','profit','salary']){
    const node=$('field-'+k);
    if(node)node.placeholder=(k==='salary'?person.payUnit:person.unit)+' · '+translate('未填写');
  }
  for(const [key,enable] of [['offer',person.offer&&person.offer!=='none'],['remote',person.remote!=='none']]){
    const group=key==='offer'?['salary','term','hours','full','sponsor','agreement','posted','payUnit']:['gross','net','months','remoteMonths','tech','remoteProof'];
    for(const k of group)$('field-'+k).disabled=!enable;
  }
}
function readProfile(){
  const data=new FormData($('profile'));
  const next={...blank(),goals:data.getAll('goals')};
  for(const key of keySet){
    const node=$('field-'+key);
    if(node.disabled||!filled(node.value))continue;
    if(node.validity.valid)next[key]=node.type==='number'?node.valueAsNumber:node.value;
  }
  const invalid=$('profile').querySelector('input:invalid');
  $('invalidFields').textContent=invalid?translate('请更正「'+fields[invalid.name][0]+'」，当前暂按空白计算。'):'';
  if(!data.has('payUnit'))next.payUnit=$('field-payUnit').value;
  person=next;
}
function focusField(key){
  let node=$('field-'+fieldTarget(key));
  if(!node)return;
  if(node.disabled)node=$('field-'+(['salary','term','hours','full','sponsor','posted','agreement'].includes(key)?'offer':'remote'));
  if(node.closest('#specific')){
    $('questionSearch').value='';
    filterQuestions('');
  }
  const group=node.closest('details');
  if(group)group.open=true;
  node.focus({preventScroll:true});
  node.scrollIntoView({block:'center',behavior:motion()});
  const label=node.closest('label');
  label.classList.remove('landed');
  requestAnimationFrame(()=>label.classList.add('landed'));
}
const symbols={pass:'✓',unknown:'?',gap:'×',review:'!'};
function reason(check){
  const {status,body,key}=check;
  const edit=keySet.has(fieldTarget(key))?`<button type="button" data-edit="${fieldTarget(key)}">${t(status==='unknown'?'补填':'修改')}</button>`:'';
  return `<div class="reason ${status==='gap'?'gapText':status}"><b>${symbols[status]}</b><div>${t(body)} ${edit}</div></div>`;
}
const checkHead={gap:'未达到的条件',unknown:'还需补充',pass:'已对上的条件',review:'需另外核实'};
function detail(x){
  const {r,refs,checks}=x;
  const groups=Object.entries(checkHead).map(([status,label])=>{
    const lines=checks.filter(ch=>ch.status===status);
    return lines.length?`<h4>${t(label)}</h4><div class="hits">${lines.map(reason).join('')}</div>`:'';
  }).join('');
  const facts=[...r.facts];
  if(r.family)facts.push(['家属随行',r.family]);
  if(r.pr)facts.push(['永居衔接',r.pr]);
  const data=facts.map(([label,value])=>`<div class="fact"><dt>${t(label)}</dt><dd>${t(value)}</dd></div>`).join('');
  const urls=new Map();
  if(r.url)urls.set(r.url,'查看 RUN 原文');
  refs.forEach((url,i)=>urls.set(url,'政策依据 '+(i+1)));
  for(const [name,url] of r.sources)if(!urls.has(url))urls.set(url,name);
  return `<div class="detail">${groups}${data?`<h4>${t('手册摘录')}</h4><dl class="facts">${data}</dl>`:''}
    <p class="sub verify-date">${routeDate(r)}</p>
    <p class="sub">${t(r.origin)} · ${t(x.group.split(' ').map(k=>modes[k]).join(' / '))}</p>
    <div class="links">${[...urls].map(([url,name])=>link(url,name)).join('')}</div></div>`;
}
// Bookmarks store public route IDs only. A file opened in private browsing can still use them in memory.
function readPins(){
  const ids=new Set(catalog.map(r=>r.id));
  try{
    const saved=JSON.parse(localStorage.getItem('run-pins')||'[]');
    if(Array.isArray(saved))return new Set(saved.filter(id=>ids.has(id)));
  }catch{}
  return new Set();
}
const pins=readPins();
let pinsOnly=false,temporaryPins=false;
let previousView=null;
function pinButton(r){
  const saved=pins.has(r.id);
  const label=t((saved?'取消收藏':'收藏')+' · '+r.country+' '+r.name);
  return `<button class="pin" type="button" data-pin="${esc(r.id)}" aria-pressed="${saved}" aria-label="${label}" title="${label}">${icon('pin')}</button>`;
}
function updatePins(){
  $('pinList').innerHTML=icon('pin')+`<span>${t(pinsOnly?'返回列表':'已收藏')}</span><b>${pins.size}</b>`;
  $('pinList').setAttribute('aria-pressed',String(pinsOnly));
}
function switchPins(){
  editingRoute='';
  if(pinsOnly){
    const {query,region,ranking,category,shown}=previousView;
    $('search').value=query;
    $('region').value=region;
    $('ranking').value=ranking;
    active=isEmpty()&&category==='match'?'all':category;
    limit=shown;
    pinsOnly=false;
    previousView=null;
  }else{
    previousView={query:$('search').value,region:$('region').value,ranking:$('ranking').value,category:active,shown:limit};
    pinsOnly=true;
    reset(true);
  }
  view();
}
function togglePin(button){
  const id=button.dataset.pin;
  const {r}=matches.find(x=>x.r.id===id);
  if(pins.has(id))pins.delete(id);
  else pins.add(id);
  try{localStorage.setItem('run-pins',JSON.stringify([...pins]))}catch{temporaryPins=true}
  updatePins();
  $('pinFeedback').textContent=translate((pins.has(id)?'已收藏 · ':'已取消收藏 · ')+r.country+' · '+r.name);
  if(pinsOnly){
    view();
    $('pinList').focus({preventScroll:true});
  }else{
    button.outerHTML=pinButton(r);
    document.querySelector('[data-pin="'+CSS.escape(id)+'"]').focus({preventScroll:true});
  }
}
const order=Object.keys(categories).filter(k=>k!=='match');
const rank=x=>order.indexOf(x.state);
function compare(a,b){
  if($('ranking').value==='near'&&a.state==='gap'&&b.state==='gap'){
    const diff=moneyDistance(a)-moneyDistance(b);
    if(diff)return diff;
  }
  return rank(a)-rank(b)||a.gaps-b.gaps||b.hits-a.hits||a.needs-b.needs||a.r.name.localeCompare(b.r.name,'zh-Hans-CN');
}
function route(x){
  const {r,state,checks,gaps,needs,hits}=x;
  const highlights=[];
  for(const status of ['gap','unknown','pass','review']){
    const line=(status==='pass'&&checks.find(v=>v.status==='pass'&&/\d/.test(v.body)))||
      checks.find(v=>v.status===status&&(status!=='review'||v.key||state==='future'));
    if(line&&highlights.length<2)highlights.push(line);
  }
  const reviews=checks.filter(q=>q.status==='review').length;
  const totals=[gaps&&gaps+' 项差距',needs&&needs+' 项待填',hits&&hits+' 项对上',reviews&&reviews+' 项待核实'].filter(Boolean).join(' · ');
  const unfolded=expanded.has(r.id);
  const quota=r.state==='quota'?' · '+t('名额待查'):'';
  return `<article class="route" data-id="${esc(r.id)}">
  ${pinButton(r)}<details ${unfolded?'open':''}><summary><span class="rowhead">${t(r.name)}<span class="pill ${state}">${t(categories[state])}${quota}</span></span></summary>
  ${unfolded?detail(x):''}</details>
  <div class="summaryChecks">${highlights.map(reason).join('')}</div>
  <div class="show"><button data-toggle>${t(unfolded?'收起详情 ↑':'查看条件与来源 ↓')}</button><span>${t(totals)}<small class="row-date">${routeDate(r,true)}</small></span></div></article>`;
}
function countryBlock(rows){
  const {country,flag}=rows[0].r;
  return `<section class="country"><div class="dest"><h3><span class="flag">${esc(flag)}</span>${t(country)}<small>${rows.length} ${t('条路线')}</small></h3>
  ${rows.length>1?`<span class="pill ${rows[0].state}">${t(categories[rows[0].state])} · ${rows.filter(x=>x.state===rows[0].state).length}</span>`:''}</div>
  ${rows.map(route).join('')}</section>`;
}
function isEmpty(){
  return !person.goals.length&&!Object.keys(person).some(k=>!['unit','payUnit','period','goals'].includes(k));
}
function destinationIndex(groups){
  $('atlas').hidden=groups.size<=1;
  $('atlasLinks').innerHTML=[...groups].map(([country,rows],idx)=>
    `<button data-place="${idx}"><span aria-hidden="true">${esc(rows[0].r.flag)}</span>${t(country)} <b>${rows.length}</b></button>`
  ).join('');
}
function jumpToPlace(index){
  if(index>=limit){
    limit=Math.ceil((index+1)/8)*8;
    view();
  }
  const block=$('results').children[index];
  if(!block)return;
  const title=block.querySelector('h3');
  title.tabIndex=-1;
  title.focus({preventScroll:true});
  block.scrollIntoView({block:'start',behavior:motion()});
}
// Index once so mixed scripts and multiple terms also work in the offline file.
const searchText=s=>traditionalText(s.normalize('NFKC').toLowerCase()).replaceAll('澳洲','澳大利亞');
const searchTerms=s=>searchText(s).split(/\s+/).filter(Boolean);
const routeText=new Map(catalog.map(r=>[r.id,searchText([
  r.country,r.name,r.key,r.id,r.kind,r.flag,r.kind==='holiday'||RULES[r.id][0]==='holiday'?'WHV Working Holiday 工作假期 打工度假':'',...RULES[r.id][0].split(' ').map(k=>modes[k])
].join(' '))]));
function filteredRoutes(){
  const terms=searchTerms($('search').value), region=$('region').value;
  return matches.filter(({r,checks})=>{
    if($('ranking').value==='free'&&checks.some(c=>c.key==='offer'&&['pass','gap','unknown'].includes(c.status)))return false;
    if(pinsOnly&&!pins.has(r.id))return false;
    if(region&&r.country!==region)return false;
    return terms.every(term=>routeText.get(r.id).includes(term));
  });
}
function view(){
  updatePins();
  const filtered=filteredRoutes();
  const counts={all:filtered.length};
  for(const x of filtered)counts[x.state]=(counts[x.state]||0)+1;
  const scope=filtered.filter(inTrialScope);
  const category=active||(!isEmpty()&&scope.length?'match':'all');
  counts.match=scope.length;
  const tabs=isEmpty()?['all',...order.filter(k=>k!=='all')]:['match',...order];
  const visibleTabs=tabs.filter(k=>k===category||k==='all'||counts[k]);
  const focusedTab=document.activeElement.closest('#filters button')?.dataset.category;
  $('filters').innerHTML=visibleTabs.map(k=>`<button data-category="${k}" aria-pressed="${category===k}">${t(categories[k])}<b>${counts[k]||0}</b></button>`).join('');
  if(focusedTab)$('filters').querySelector('[data-category="'+focusedTab+'"]')?.focus({preventScroll:true});
  const chosen=(category==='match'?scope:filtered.filter(x=>category==='all'||category===x.state)).sort(compare);
  const groups=new Map();
  for(const row of chosen){
    if(!groups.has(row.r.country))groups.set(row.r.country,[]);
    groups.get(row.r.country).push(row);
  }
  destinationIndex(groups);
  const ready=scope.filter(x=>x.state==='top');
  $('count').textContent=isEmpty()?'':translate(`${new Set(ready.map(x=>x.r.country)).size} 个目的地 · ${ready.length} 条优先了解`);
  $('heading').textContent=translate(pinsOnly?'收藏路线':isEmpty()?'浏览路线':'匹配结果');
  $('applied').textContent=translate(pinsOnly?
    (temporaryPins?'收藏仅在本次打开期间有效。':'书签保存在这台设备上。')+'点击「返回列表」可恢复之前的筛选。':
    isEmpty()?snapshot+' · 按目的地浏览路线，填好背景后就能查看匹配结果和条件差距。':
    '展开路线可查看具体差距、待核实事项和原文。点击「补填」就能直接回答相关问题。');
  $('showing').textContent=translate(`${groups.size} 个目的地 · ${chosen.length} 条路线`);
  $('results').innerHTML=[...groups.values()].slice(0,limit).map(countryBlock).join('');
  if(!chosen.length){
    const emptyPins=pinsOnly&&!pins.size;
    const noQueryMatches=!filtered.length;
    const title=emptyPins?'还没有收藏的路线':noQueryMatches?'没有找到相关路线':'这个分类暂时没有路线';
    const prompt=emptyPins?'点击路线旁的书签，方便下次回来查看。':noQueryMatches?'换个关键词，或者重置目的地和搜索条件。':'可切换到全部分类查看结果。';
    const action=emptyPins?'id="leavePins"':noQueryMatches?'id="resetViewEmpty"':'data-category="all"';
    $('results').innerHTML=`<div class="blank">${icon('compass')}<h3>${t(title)}</h3><p>${t(prompt)}</p><button ${action}>${t(emptyPins?'返回列表':noQueryMatches?'清除筛选':'查看全部分类')}</button></div>`;
  }
  updateInsights(chosen);
  $('more').hidden=groups.size<=limit;
  $('more').textContent=translate('再看 '+Math.min(8,Math.max(0,groups.size-limit))+' 个目的地 ↓');
  const back=editingRoute&&matches.find(x=>x.r.id===editingRoute);
  $('profile').querySelector('.submit').textContent=translate(back?'返回'+back.r.country+'的路线 ↓':'查看初筛结果 ↓');
  resultCount=chosen.length;
  $('toForm').textContent=translate(isEmpty()?'填写背景 ↑':'修改背景 ↑');
  updateDock();
}
const mobileLayout=matchMedia('(max-width:790px)');
const shortcuts=document.querySelector('.hero-links');
const resultHeader=document.querySelector('#answer .bar');
let resultCount=0,dockFrame=0;
function updateDock(){
  if(!mobileLayout.matches||dockFrame)return;
  // An instant jump from the form to a route can skip the entire filter bar.
  dockFrame=requestAnimationFrame(()=>{
    dockFrame=0;
    const hide=shortcuts.getBoundingClientRect().bottom>0;
    const bar=resultHeader.getBoundingClientRect();
    const target=editingRoute?'submit':bar.bottom<=0?'answer':bar.top<innerHeight*.35?'results':'submit';
    const label=translate(editingRoute?'返回这条路线 ↓':target==='answer'?'回到筛选 ↑':'看结果 · '+resultCount+' 条 ↓');
    const button=$('toResults');
    if($('dock').hidden!==hide)$('dock').hidden=hide;
    if(button.dataset.target!==target)button.dataset.target=target;
    if(button.textContent!==label)button.textContent=label;
  });
}
window.addEventListener('scroll',updateDock,{passive:true});
window.addEventListener('resize',updateDock);
$('profile').addEventListener('toggle',updateDock,true);
function filterQuestions(query){
  const terms=searchTerms(query);
  const related=new Set();
  if(terms.length){
    for(const {r,checks} of matches){
      if(terms.every(term=>routeText.get(r.id).includes(term))){
        for(const check of checks)related.add(check.key);
      }
    }
  }
  let count=0;
  for(const k of specific){
    const label=$('field-'+k).closest('label');
    const name=searchText(fields[k][0]);
    label.hidden=!related.has(k)&&!terms.every(term=>name.includes(term));
    if(!label.hidden)count++;
  }
  $('questionEmpty').hidden=count>0;
}
function refreshGroups(){
  const defaults=blank();
  $('wipe').disabled=isEmpty()&&['unit','payUnit','period'].every(k=>person[k]===defaults[k])&&!$('profile').querySelector('input:invalid');
  for(const [id] of sections){
    const group=$(id);
    const answered=[...group.querySelectorAll('.home-fields [name]')].filter(n=>
      !n.disabled&&filled(person[n.name])&&person[n.name]!==defaults[n.name]);
    group.querySelector('.answered').textContent=answered.length?translate('已填 '+answered.length):'';
  }
}
let editingRoute='';
function recompute(){
  refreshGroups();
  matches=runProfile(person);
  if($('questionSearch').value)filterQuestions($('questionSearch').value);
  limit=8;
  view();
}
function reset(keepPins=false){
  if(!keepPins){
    pinsOnly=false;
    previousView=null;
  }
  $('ranking').value='default';
  $('region').value='';
  $('search').value='';
  active=pinsOnly||isEmpty()?'all':'';
  limit=8;
}
const motion=()=>matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth';
function topOf(id){
  $(id).scrollIntoView({block:'start',behavior:motion()});
  $(id).focus({preventScroll:true});
}
function clearProfile(){
  editingRoute='';
  $('questionSearch').value='';
  person=blank();
  expanded.clear();
  $('profile').querySelectorAll('details').forEach(el=>el.open=false);
  reset();
  form();
  recompute();
  topOf('profile');
}
function render(){
  document.documentElement.lang=traditional?'zh-Hant':'zh-Hans';
  for(const [node,txt] of staticText)node.textContent=translate(txt);
  updateTheme();
  $('locale').textContent=traditional?'简体':'繁體';
  for(const key of ['mobileTop','backTop'])$(key).setAttribute('aria-label',translate('返回顶部'));
  $('filters').setAttribute('aria-label',translate('路线分类'));
  $('search').placeholder=translate(placeholder);
  $('search').setAttribute('aria-label',translate(placeholder));
  $('region').setAttribute('aria-label',translate('筛选目的地'));
  const region=$('region').value;
  $('ranking').innerHTML=options({default:'综合排序',near:'资金缺口小的优先',free:'隐藏需当地聘书的路线'},$('ranking').value);
  $('ranking').setAttribute('aria-label',translate('排序与工作邀请筛选'));
  $('dismiss').setAttribute('aria-label',translate('关闭'));
  $('region').innerHTML=options({'':'全部目的地',...Object.fromEntries([...countries.keys()].map(k=>[k,k]))},region);
  $('caption').innerHTML=`${t('填一次背景，匹配')} <b>${countries.size}</b> ${t('个目的地的')} <b>${catalog.length}</b> ${t('条路线')}`;
  $('notes').innerHTML='<p>'+t(`依据 RUN ${snapshot} 快照，收录手册 ${bookCount} 条，其中 ${openCount} 条标为开放，另含澳新两条打工度假。名额按当期公告核实。`)+'</p><p>'+
    t('匹配只作初筛。已公布的 2027 年门槛按生效时间标注，沿用旧标准的项目请看各路线核实日期。外币按 2026-12-04 固定参考汇率估算，切换币种不会自动换算已填数字。申请前请查官方要求。')+'</p>';
  $('references').innerHTML=[link($('handbook').href,'RUN 手册'),link($('handbook').href+'/blob/main/docs/routes/calendar-2027-q1.md','2027 年一季度申请日历'),link($('handbook').href+'/blob/main/docs/routes/working-holiday.md','打工度假'),link('https://www.ecb.europa.eu/stats/exchange/eurofxref/shared/pdf/2026/12/20261204.pdf','欧洲央行参考汇率'),link('https://www.cbc.gov.tw/tw/lp-645-1-1-60.html','新台币换算参考'),link('https://creativecommons.org/licenses/by-sa/4.0/','CC BY-SA 4.0')].join('　');
  form();
  recompute();
}
$('profile').oninput=event=>{
  if(event.target.id==='questionSearch'){
    filterQuestions(event.target.value);
    return;
  }
  if(event.isComposing)return;
  const key=event.target.name;
  if(key==='offer'||key==='remote'){
    const stale=key==='offer'?['salary','term','hours','full','sponsor','agreement','posted','deLow','nlSponsor','nlBlueGrad','nlGrad']:['tech','remoteProof','remoteMonths'];
    for(const k of stale)$('field-'+k).value='';
  }
  readProfile();
  syncFields();
  if(key==='offer'||key==='remote')readProfile();
  if(!pinsOnly&&(key==='goals'||active==='all'&&!$('region').value&&!$('search').value))active='';
  if(isEmpty())active='all';
  recompute();
};
$('profile').onkeydown=e=>{
  if(e.target.id==='questionSearch'&&e.key==='Enter')e.preventDefault();
};
$('profile').onsubmit=e=>{
  e.preventDefault();
  if(!$('profile').checkValidity()){focusField($('profile').querySelector(':invalid').name);return}
  if(editingRoute){
    const id=editingRoute;
    editingRoute='';
    const findRoute=()=>$('results').querySelector('article[data-id="'+CSS.escape(id)+'"]');
    // An answer can move a route from "missing" to "matched" or change its rank.
    if(!findRoute()){
      active='all';
      limit=countries.size;
    }
    view();
    const row=findRoute();
    if(row){
      row.classList.add('returned');
      row.querySelector('summary').focus({preventScroll:true});
      row.scrollIntoView({block:'start',behavior:motion()});
      return;
    }
  }else view();
  topOf('answer');
};
$('results').addEventListener('toggle',e=>{
  const node=e.target, parent=node.closest('.route');
  if(!parent||!node.isConnected)return;
  const id=parent.dataset.id;
  if(node.open){
    expanded.add(id);
    if(!node.querySelector('.detail'))node.insertAdjacentHTML('beforeend',detail(matches.find(x=>x.r.id===id)));
  }else expanded.delete(id);
  parent.querySelector('[data-toggle]').textContent=translate(node.open?'收起详情 ↑':'查看条件与来源 ↓');
},true);
document.addEventListener('click',e=>{
  const button=e.target.closest('button');
  if(!button)return;
  if(button.dataset.follow){
    editingRoute='';
    view();
    return focusField(button.dataset.follow);
  }
  const {edit,toggle,category,pin}=button.dataset;
  if(button.dataset.place!==undefined)return jumpToPlace(Number(button.dataset.place));
  if(pin)return togglePin(button);
  if(edit){
    editingRoute=button.closest('article').dataset.id;
    view();
    return focusField(edit);
  }
  if(category){
    editingRoute='';
    active=category;
    limit=8;
    view();
    $('filters').querySelector('[aria-pressed=true]')?.focus({preventScroll:true});
    return;
  }
  if(toggle!==undefined){
    const panel=button.closest('article').querySelector('details');
    panel.open=!panel.open;
    panel.querySelector('summary').focus({preventScroll:true});
    panel.closest('article').scrollIntoView({block:'start',behavior:motion()});
    return;
  }
  switch(button.id){
    case 'wipe':confirmReset();break;
    case 'locale':traditional=!traditional;render();break;
    case 'begin':case 'jumpProfile':case 'toForm':topOf('profile');break;
    case 'jumpAnswer':topOf('answer');break;
    case 'explore':editingRoute='';reset();active='all';view();topOf('answer');break;
    case 'backTop':case 'mobileTop':
      window.scrollTo({top:0,behavior:motion()});
      $('intro').focus({preventScroll:true});
      break;
    case 'pinList':switchPins();break;
    case 'leavePins':switchPins();topOf('answer');break;
    case 'resetViewEmpty':case 'resetView':
      editingRoute='';
      reset(pinsOnly);
      view();
      if(button.id==='resetViewEmpty')topOf('answer');
      break;
    case 'more':{
      const index=limit;
      limit+=8;
      view();
      const next=$('results').children[index];
      if(next){
        next.querySelector('summary').focus({preventScroll:true});
        next.scrollIntoView({block:'start',behavior:motion()});
      }
      break;
    }
    case 'toResults':
      if(button.dataset.target==='answer')topOf('answer');
      else if(button.dataset.target==='results'&&$('profile').checkValidity())topOf('results');
      else $('profile').requestSubmit();
      break;
  }
});
function filterChanged(){
  editingRoute='';
  const near=$('ranking').value==='near';
  active=near&&filteredRoutes().some(x=>x.state==='gap')?'gap':'all';
  limit=8;
  view();
}
$('region').onchange=filterChanged;
$('search').oninput=filterChanged;
$('search').addEventListener('keydown',e=>{
  if(e.key==='Enter'&&!e.isComposing){
    e.preventDefault();
    const first=$('results').querySelector('summary')||$('results').querySelector('button');
    if(first){
      if(first.tagName==='SUMMARY')first.closest('details').open=true;
      first.focus({preventScroll:true});
      first.scrollIntoView({block:'start',behavior:motion()});
    }
  }
});
