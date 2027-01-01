// Each row has a stable ID. Known failures, missing inputs and conditional thresholds
// stay separate. Never compare an overseas offer with an applicant's current pay.
const FX = {EUR:1, CNY:7.2049, HKD:8.4613, TWD:32.981*1.0801, USD:1.0801, CAD:1.5412,
  DKK:7.4731, GBP:0.83413, SEK:11.2360, CZK:24.398, HUF:369.65,
  PLN:4.4490, RON:5.3496, NOK:10.7485, AUD:1.6444, NZD:2.0117, THB:36.783,
  JPY:173.95, KRW:1425.57, SGD:1.4002, AED:1.0801*3.6725};
// Portugal's 2027 mainland minimum wage is the reference for D7 and remote work.
const portugalMinimum=970;
const num = n => Number(n).toLocaleString('en-US',{maximumFractionDigits:2});
const filled = x => x !== undefined && x !== '' && x !== null;
const currencyText = (amount,unit) => unit+' '+num(amount);
const sources = {
  germany:'https://www.make-it-in-germany.com/en/visa-recognition/visa-types/eu-blue-card',
  deWorker:'https://www.make-it-in-germany.com/en/visa-recognition/visa-types/qualified-professionals',
  minPT:'https://diariodarepublica.pt/dr/detalhe/decreto-lei/236-b-2026-1208661859',
  portugalRemote:'https://diariodarepublica.pt/dr/legislacao-consolidada/decreto-regulamentar/2007-116373592-201741490',
  portugalD7:'https://aima.gov.pt/pt/temas-transversais/meios-de-subsistencia',
  spainSMI:'https://www.boe.es/diario_boe/txt.php?id=BOE-A-2026-24189',
  sgEP:'https://www.mom.gov.sg/passes-and-permits/employment-pass/eligibility',
  sgOne:'https://www.mom.gov.sg/passes-and-permits/overseas-networks-expertise-pass/eligibility',
  eb5:'https://www.uscis.gov/working-in-the-united-states/permanent-workers/employment-based-immigration-fifth-preference-eb-5/about-the-eb-5-visa-classification',
  bulletin:'https://travel.state.gov/content/travel/en/legal/visa-law0/visa-bulletin/2027/visa-bulletin-for-january-2027.html',
  hkList:'https://gia.info.gov.hk/general/202612/28/P2026122400235_557965_1_1798104216637.pdf',
  ukRule:'https://www.gov.uk/government/publications/statement-of-changes-to-the-immigration-rules-hc-791-10-december-2026/statement-of-changes-to-the-immigration-rules-hc-791-10-december-2026-accessible',
  card:'https://www.make-it-in-germany.com/en/visa-residence/types/job-search-opportunity-card',
  czech:'https://mpo.gov.cz/en/foreign-trade/economic-migration/digital-nomad-program--275799/',
  hk:'https://www.immd.gov.hk/eng/services/visas/TTPS.html',
  hu:'https://oif.gov.hu/en/white-card---residency-for-digital-nomads',
  cy:'https://www.gov.cy/app/uploads/sites/174/2025/12/Accompanying-Documents_VIS-Digital-Nomad_19032025.pdf',
  nl:'https://ind.nl/en/required-amounts-income-requirements',
  au:'https://immi.homeaffairs.gov.au/visas/getting-a-visa/visa-listing/skilled-independent-189/points-tested',
  nz:'https://www.immigration.govt.nz/visas/skilled-migrant-category-resident-visa/',
  dk:'https://www.nyidanmark.dk/-/media/Files/SIRI/Diverse/Erhvervsforums-nyhedsbrev/Erhvervsforums-nyhedsbrev---december-2026.pdf#page=5',
  dknew:'https://www.nyidanmark.dk/en-GB/News-Front-Page/2026/12/Overenskomstordning-lancering',
  dklist:'https://www.nyidanmark.dk/en-GB/You-want-to-apply/Work/Overenskomstordningen/?anchor=B7BD550E903342B9B29BF717E1F1C6DF&callbackAnchor=082BDE90748A41A5A262931A48D1FADEB7BD550E903342B9B29BF717E1F1C6DF&callbackItem=523803A0C38F4A9C84E54973431F1659',
  dkjob:'https://www.nyidanmark.dk/en-GB/You-want-to-apply/Work/The-Pay-Limit-Schemes/Supplementary-Pay-Limit-Scheme',
  my:'https://www.mdec.my/api/media/file/Enhanced-DERantau-Pass%20Framework-FAQ-v1_%20NM.pdf'
};

function evaluate(r,p) {
  const checks=[], refs=[], id=r.id;
  const country=r.country;
  let pending=false;
  function conditional(message,key){
    pending=true;
    verify(message,key);
  }
  const push=(status,body,key='')=>checks.push({status,body,key:key==='home'?'homeRegion':key});
  const ok=(t,k)=>push('pass',t,k), gap=(t,k)=>push('gap',t,k);
  const need=(t,k)=>push('unknown',t,k), verify=(t,k)=>push('review',t,k);
  const has=k=>filled(p[k]);
  const value=k=>has(k)?Number(p[k]):null;
  const yes=k=>p[k]==='yes', no=k=>p[k]==='no';
  function expect(k,label,missing='请补充或确认'+label){
    if(!has(k))need(missing,k);
    else if(yes(k))ok(label,k);
    else gap('尚缺条件 · '+label,k);
  }
  function range(k,label,min,max){
    if(!has(k))return need('请填写'+label+'，要求 '+min+'–'+max+' 岁。',k);
    const a=value(k);
    if(a<min||a>max)gap(label+' '+a+' 岁，范围为 '+min+'–'+max+' 岁。',k);
    else ok(label+' '+a+' 岁，符合 '+min+'–'+max+' 岁的范围。',k);
  }
  function atLeast(k,min,label,unit,optional=false){
    if(!has(k))return need('待填'+label+'，参考 '+min+' '+unit+'。',k);
    const v=value(k),line=label+' '+v+' '+unit;
    if(v>=min)ok(line+'，达到 '+min+' '+unit+'。',k);
    else (optional?conditional:gap)(line+'，距'+(optional?'常规':'')+'要求还差 '+num(min-v)+' '+unit+'。',k);
  }
  function amount(k,ccy){return has(k)?value(k)*FX[ccy]/FX[k==='salary'?(p.payUnit||'EUR'):(p.unit||'EUR')]:null}
  function money(k,target,label,ccy='EUR',soft=false,strict=false){
    const goal=currencyText(target,ccy), v=amount(k,ccy);
    const msg=label+(strict?'须超过 ':'至少 ')+goal;
    if(v===null)return need('待填 · '+msg,k);
    const converted=(k==='salary'?p.payUnit:p.unit)!==ccy;
    const prefix=label+(converted?'折算约为 ':'为 ')+currencyText(v,ccy);
    const delta=target-v;
    const epsilon=1e-7;
    if(converted&&Math.abs(delta)<=target*.01)return conditional(prefix+'，接近门槛 '+goal+'，请按官方汇率核对。',k);
    if(delta>epsilon||strict&&Math.abs(delta)<epsilon){
      const diff=delta>epsilon?'还差 '+currencyText(Math.ceil(delta*100-1e-7)/100,ccy):'须严格高于门槛';
      (soft?conditional:gap)(prefix+'，'+(soft?'对照参考档 ':'对照 ')+goal+'，'+diff+'。',k);
      if(!soft&&target>0)checks[checks.length-1].shortfall=Math.max(0,delta/target);
    }else ok(prefix+'，达到'+(soft?'参考档 ':' ')+goal+'。',k);
  }
  function choice(k,allowed,desc,soft=false){
    if(!has(k))need('需确认 · '+desc,k);
    else if(allowed.includes(p[k]))ok(desc,k);
    else (soft?conditional:gap)('需补足或另核对 · '+desc,k);
  }
  const degree=has('degree')?Number(p.degree)>=2:null;
  const workYears=value('years'), age=value('age');
  const spouse=p.partner==='yes'?1:0, kids=value('kids')||0;
  const familyKnown=has('partner')&&has('kids'), family=spouse+kids;
  function dependants(base,extraSpouse,extraChild){
    if(!familyKnown)need('补充随行配偶和子女人数，当前先按已填人数计算。',!has('partner')?'partner':'kids');
    const total=base+extraSpouse*spouse+extraChild*kids;
    if(family)verify('所选家庭的标准为 '+num(base)+' + '+num(extraSpouse*spouse)+' + '+num(extraChild*kids)+' = '+num(total)+'。');
    return total;
  }
  function educationOrYears(y,desc='相关高等学历或同等工作经验'){
    if(degree||workYears!==null&&workYears>=y)ok(degree?'已填写本科或以上学历，仍需核实认可情况。':'相关经验达到 '+y+' 年，核对岗位适用性。',degree?'degree':'years');
    else if(degree===null||workYears===null)need(desc+'，请补学历或相关经验。',degree===null?'degree':'years');
    else conditional('常规要求为'+desc+'，需查职业资质或其他等效证明。','degree');
  }
  function offer(){
    if(!has('offer'))need('待确认是否有'+country+'的工作邀请。','offer');
    else if(p.offer==='none')gap('还缺'+country+'雇主提供的工作邀请或合同。','offer');
    else if(p.offer!==r.key)gap('已有工作邀请在其他目的地，还缺'+country+'的岗位。','offer');
    else ok('已获得'+country+'的工作邀请。','offer');
  }
  function salary(annual,ccy='EUR',soft=false){
    if(p.offer!==r.key)return;
    money('salary',annual,'合同税前年薪',ccy,soft);
  }
  function contract(months){
    if(p.offer===r.key)atLeast('term',months,'合同期限','个月');
  }
  function blue(){
    offer();
    educationOrYears(5,'高等教育或当地认可的同等资历');
  }
  function remote(){
    choice('remote',['employee','freelance','owner'],'有跨境远程工作或接案安排');
  }
  function nomadNet(min){
    money('net',dependants(min,min*.2,min*.15),'税后月收入');
  }
  function passive(){
    expect('unearned','有养老金、租金、股息等稳定被动收入');
    if(yes('keepWork'))gap('计划继续工作与本路线的非工作条件冲突。','keepWork');
    else if(!has('keepWork'))need('能否在居留期间停止工作？','keepWork');
    else ok('可以停止工作。','keepWork');
  }
  function founder(){
    choice('plan',['startup','business'],'计划在目的地实际经营企业');
    expect('novel','项目具备可证明的创新性与增长潜力');
  }
  function business(){
    choice('plan',['startup','business','freelance'],'计划在当地真实自雇或经营');
  }
  function invest(n,u='EUR',soft=false){money('invest',n,'可投入资金',u,soft)}
  function asset(n,u='EUR',soft=false){money('funds',n,'可证明的流动资金',u,soft)}
  function language(){expect('test','可提供获认可的语言考试成绩')}
  function talent(){expect('talent','可证明行业内的突出成就或国际认可')}
  function qualified(){choice('degree',['2','3','4'],'有本科或更高学位',true)}
  function anyFunds(k1,n1,k2,n2,unit,caption){
    const a=amount(k1,unit),b=amount(k2,unit);
    const line=caption+' '+currencyText(n1,unit)+' 或存款 '+currencyText(n2,unit);
    if((a!==null&&a>=n1)||(b!==null&&b>=n2))ok('达到其中一项参考条件 · '+line);
    else if(a===null||b===null)need('还可通过另一种资金证明核对 · '+line,a===null?k1:k2);
    else conditional(line+'。按手册参考值，收入还差 '+currencyText(Math.ceil(n1-a),unit)+'，或存款还差 '+currencyText(Math.ceil(n2-b),unit)+'。',k1);
  }
  function localHire(t){offer();verify(t)}
  function holiday(nz){
    const cn=p.pass==='cn',hk=p.pass==='hk'||p.pass==='bno',tw=p.pass==='tw';
    if(!has('pass'))return need('请先选择申请证件，再核对年龄和适用计划。','pass');
    if(!cn&&!hk&&!tw)return conditional('该证件未录入本页的打工度假计划，请查官方证件清单。','pass');
    range('age','申请年龄',18,!nz&&p.pass==='bno'?35:30);
    if(nz){
      if(cn){
        expect('home','通常在中国大陆居住');
        expect('now','申请时也在中国大陆居住');
        verify('核对高中学历、英语证明及递交前的离境记录。');
      }else if(hk)expect('hkResident','具备香港居民身份');
      else expect('twReg','可以提供台湾户籍证明');
      asset(4200,'NZD');
      refs.push('https://www.immigration.govt.nz/visas/'+({cn:'china',hk:'hong-kong-sar',bno:'hong-kong-sar',tw:'taiwan'}[p.pass])+'-working-holiday-visa/');
    }else{
      asset(5000,'AUD',true);
      verify('另备离境交通费，并核实语言、学历和签证记录。');
      const type=cn?'462':'417';
      ok('按所选护照核对澳洲 '+type+' 首签。');
      if(cn){
        expect('ballot','澳洲 462 首签已中签且邀请有效');
        verify('2026–27 年度中国注册已结束，2027-04-30 为抽选结束日。核实后续注册公告。');
        refs.push('https://immi.homeaffairs.gov.au/what-we-do/whm-program/latest-news/new-work-and-holiday-subclass-462-visa-pre-application-process');
      }
      refs.push('https://immi.homeaffairs.gov.au/visas/getting-a-visa/visa-listing/work-holiday-'+type+'/first-'+(cn?'work-and-holiday':'working-holiday')+'-'+type);
    }
    if(family)verify('核对家属能否分别申请及子女同行限制。','partner');
    if(!has('prior'))need('核对是否曾获得当地打工度假签证。','prior');
    else if([nz?'nz':'au','both'].includes(p.prior))gap('你已持有过该地打工度假签证，跳过首次申请。','prior');
    else ok('按首次申请核对。','prior');
    conditional('配额与抽选窗口会变化，先查官网当期名额、保险与出境要求。');
  }
  const rule=RULES[id];
  if(!rule)throw new Error('缺少专属规则 '+id);
  const [group,action,review]=rule;
  const interests=Array.isArray(p.goals)?p.goals:[];
  const inScope=interests.length===0||group.split(' ').some(t=>interests.includes(t));
  if(r.state==='closed'){
    gap('手册已标记为关闭或暂停受理，历史门槛仅供查阅。');
  }else{
    action({p,r,refs,ok,need,verify,gap,has,yes,no,value,choice,expect,atLeast,range,degree,workYears,age,
      qualified,educationOrYears,spouse,kids,family,familyKnown,dependants,amount,offer,localHire,contract,blue,
      conditional,salary,money,invest,asset,anyFunds,passive,business,founder,remote,nomadNet,language,talent,holiday});
    if(p.homeRegion==='hk'&&r.key==='hong-kong')conditional('当前住在香港，请核对已有居留权和是否需要入境许可。','homeRegion');
    if(p.pass==='hk'&&r.key==='hong-kong')gap('按香港特区护照持有人的居留身份，此处移入香港的计划通常无需申请。','pass');
    if(p.pr==='yes'&&r.pr==='通常偏临时')conditional('你希望长期定居，这条路线偏临时，需另核对转换或衔接条件。','pr');
    if(family&&r.family==='家庭规则需核查')conditional('手册未确认家属随行资格，请查家属规定。','partner');
    if(review)verify(review);
  }
  const count=kind=>checks.filter(x=>x.status===kind).length;
  const hits=count('pass'), gaps=count('gap'), needs=count('unknown');
  const state=r.state==='closed'?'closed':r.state==='upcoming'?'future':!inScope?'other':
      gaps?'gap':needs||!hits||pending?'more':'top';
  return {r,group,checks,refs,hits,gaps,needs,state,inScope};
}

// One entry per source anchor. Several alternatives under one anchor remain one result.
const RULES={};
function add(id,group,action,review=''){
  if(RULES[id])throw Error('重复的路线 '+id);
  RULES[id]=[group,action,review];
}
const BLUE={
  austria:[55678,'EUR','核对特别支付、岗位对口和三年制高等教育或 ICT 经验。'],
  belgium:[4748*12,'EUR','按布鲁塞尔月薪换算。弗拉芒、瓦隆及德语区分别核对地区门槛。',true],
  bulgaria:[null,'EUR','核对签约前 12 个月平均工资的 1.5 倍及岗位对应资质。'],
  croatia:[3024*12,'EUR','核对上年平均工资、学历或可替代学历的职业技能。'],
  cyprus:[43632,'EUR','限合资格的 ICT、制药研发或海事岗位，需核对职业细分。'],
  czechia:[73823*12,'CZK','核对三年制高等教育、岗位与清单。金额按 2026-05 至 2027-04 记录。'],
  estonia:[3138*12,'EUR','部分职业可按月薪 EUR 2,594 档复核。',true],
  finland:[4095*12,'EUR','按税前固定月薪 EUR 4,095 换算。核对学历或等效经验，不计实物福利和日补贴。'],
  france:[59373,'EUR','核对学历、相关经验及岗位级别。'],
  greece:[31918.83,'EUR','参考年薪按平均工资的 1.6 倍估算，须查申请期标准。',true],
  hungary:[1001048*12,'HUF','指定医疗职业另有较低档，需核对合同与资格。',true],
  italy:[null,'EUR','按适用集体合同查工资，核实学历或高技能经验。'],
  latvia:[2723*12,'EUR','紧缺职业参考 EUR 2,178/月，需核对职业代码。',true],
  lithuania:[3615*12,'EUR','紧缺职业参考 EUR 2,893.68/月，需核实当地最新基数。',true],
  luxembourg:[65652,'EUR','核对岗位对应资质与合同工资组成。'],
  malta:[34956,'EUR','按年平均工资 1.5 倍核对实际金额。',true],
  poland:[160264.08,'PLN','核对学历与职业认可，特定 ICT 经验另计。'],
  portugal:[30492,'EUR','旧年度估算。另查职业系数、最新平均工资和行业资质。',true],
  romania:[9192*12,'RON','月薪与平均工资挂钩，核对 IT 经验替代条件。',true],
  slovakia:[1944*12,'EUR','符合应届条件时参考 EUR 1,620/月，需核对就业局确认。',true],
  slovenia:[2536.03*12,'EUR','检查最新平均工资与专业资质。'],
  sweden:[53625*12,'SEK','核对高等教育学分、从业证明和当期月薪。']
};
for(const [key,[pay,currency,note,soft]] of Object.entries(BLUE)){
  add(key+'-eu-blue-card','work',c=>{
    c.blue();
    if(pay)c.salary(pay,currency,soft);
    if(['belgium','finland','greece','hungary','luxembourg','malta','romania','slovenia'].includes(key))c.contract(6);
    if(key==='cyprus')c.choice('field',['it','science','marine'],'行业属于 ICT、药企科研或海事，细分岗位需核实',true);
  },note);
}
// Distinguish the two different Dutch salary concessions. If qualification is
// unknown and the salary is between the bands, ask instead of rejecting.
function dutchSalary(c,key,standard,lower){
 c.refs.push(sources.nl);
 if(c.p.offer!=='netherlands')return;
 const amount=c.amount('salary','EUR');
 const between=amount!==null&&amount>=lower*12&&amount<standard*12;
 if(!c.has(key)&&between){
   c.need('请核对优惠资格。月薪一般档 EUR '+num(standard)+'，优惠档 EUR '+num(lower)+'，均不含假期津贴。',key);
   return;
 }
 const useLower=c.yes(key)||(!c.has(key)&&amount!==null&&amount<lower*12);
 const monthly=useLower?lower:standard;
 c.salary(monthly*12);
 c.verify('按固定税前月薪 EUR '+num(monthly)+' × 12 换算，不计假期津贴。以 IND 月薪口径为准。');
}
add('netherlands-eu-blue-card','work',c=>{
 c.blue();
 dutchSalary(c,'nlBlueGrad',6168,4935);
},'核对学历或专业资历评估、合同期限和欧盟蓝卡专属优惠资格。');
add('germany-eu-blue-card','work',c=>{
  c.offer();c.contract(6);c.refs.push(sources.germany);
  const isIT=c.p.field==='it'&&c.workYears>=3;
  if(c.degree) c.ok('有高等学历，需核对德国认可情况与岗位相关性。','degree');
  else if(isIT)c.verify('IT 经验可走替代路径，核对近 7 年内至少 3 年相应水平的经历。','years');
  else c.need('核对德国认可的高等或等同学历，或符合要求的 IT 经验。','degree');
  const standard=53100,low=48108.60;
  if(c.p.offer==='germany'){
    if(c.yes('deLow'))c.salary(low);
    else if(!c.has('deLow')&&c.amount('salary','EUR')!==null&&c.amount('salary','EUR')<standard){
      if(c.amount('salary','EUR')<low)c.salary(low);
      else c.need('处于两档之间，核对紧缺职业、毕业时间或 IT 降档资格。降低档 EUR '+num(low)+'，标准档 EUR '+num(standard)+'。','deLow');
    }else c.salary(standard);
  }
},'留意职业许可、学历可比性及联邦就业局审批。')
function job(id,note,amt=null,currency='EUR',soft=false,months=0,extra=null){
 add(id,'work',c=>{c.offer();if(amt)c.salary(amt,currency,soft);if(months)c.contract(months);if(extra)extra(c)},note);
}
job('austria-red-white-red-card','核对具体分支和积分。高资质人才可另查无 offer 求职签证。',null,'EUR',false,0,c=>c.atLeast('austriaPoints',55,'红白红卡计分', '分',true));
job('belgium-single-permit-work-permit','大区、岗位和年龄影响门槛。按布鲁塞尔高资质参考月薪折算。',3703.44*12,'EUR',true);
job('bulgaria-single-residence-work-permit','请雇主核对普通企业 20% 或中小企业 35% 的比例限制。',null,'EUR',false,0,c=>c.expect('sponsor','雇主愿意办理就业许可'));
job('croatia-stay-and-work-permit','需要核实行业工资及劳动力市场测试或豁免。',null,'EUR',false,0,c=>c.expect('sponsor','雇主愿意办理工作及居留证明'));
job('cyprus-remunerated-employment-single-permit','外资公司便利政策月薪参考 EUR 2,500，普通类别另核。',null,'EUR',false,0,c=>c.expect('sponsor','雇主配合普通雇佣审批或外资企业手续'));
job('czechia-employee-card','需核对岗位编号、工资与合同形式。',22400*12,'CZK',false,0,c=>{if(c.p.offer===c.r.key)c.atLeast('hours',15,'每周工时','小时')});
job('estonia-residence-permit-for-employment','上年工资基数会调整，另查初创公司、ICT 岗和配额例外。',2092*12,'EUR',true);
job('finland-specialist-residence-permit','须为专家岗位。按税前固定月薪 EUR 4,095 换算，不计实物福利和日补贴。',4095*12,'EUR',false,0,c=>{c.refs.push('https://migri.fi/ukk-tyonteko');c.educationOrYears(1,'学历或相关专业经验')});
job('france-talent-qualified-employee','核对法国硕士、创新企业雇佣或集团内派遣的具体分支。',39582,'EUR',false,0,c=>c.expect('frTalent','符合法国硕士、创新企业或集团内调动的员工条件'));
job('germany-skilled-worker-18a-18b','核对岗位是否属于技能工作，受监管职业另查执业许可。',null,'EUR',false,0,c=>{
 c.expect('deRecognized','职业资格或学历在德国获充分认可');
 c.refs.push(sources.deWorker);
 if(c.p.offer==='germany'){
   if(c.age===null)c.need('核对首次赴德就业的年龄和养老保障要求。','age');
   else if(c.age>=45)c.money('salary',58410,'45 岁起首次就业参考年薪（可另证充分养老保障）','EUR',true);
 }
});
job('greece-dependent-employment-residence-permit','核对邀请审批及领馆合同期限，部分清单要求一年。',920*12,'EUR',true,6);
job('hungary-hungarian-card','核对部长令列明的学历、行业和职业范围。',null,'EUR',false,0,c=>c.expect('listedHU','学历或职业列入匈牙利卡适用范围'));
job('ireland-critical-skills-employment-permit','列名职业、应届和高薪通道标准不同，另查职业清单。',40904,'EUR',true,24,c=>c.educationOrYears(3));
job('latvia-residence-permit-for-employment','需达到本行业平均工资或行业协议标准。',null,'EUR',false,0,c=>c.expect('sponsor','当地雇主可办理邀请与就业手续'));
job('lithuania-residence-permit-for-employment','核对岗位与年度就业配额，另查免配额条件。',null,'EUR',false,0,c=>c.expect('sponsor','雇主可提交中介函及工作证明'));
job('malta-key-employee-initiative','核查管理或高技术岗位与专业资质。',45000,'EUR',false,0,c=>c.expect('senior','有管理或高级技术岗位证明'));
job('malta-single-permit','请雇主核实 Jobsplus 与 EURES 招聘公示记录。',null,'EUR',false,6,c=>c.expect('sponsor','马耳他雇主愿意代为递交'));
job('malta-specialist-employee-initiative','核对 MQF 等级与相关工作经验。',30000,'EUR',false,0,c=>c.educationOrYears(3));
job('netherlands-highly-skilled-migrant','核对 IND 认可雇主、特殊低门槛及不含假期津贴的月薪。',null,'EUR',false,0,c=>{
 c.expect('nlSponsor','雇主为 IND 认可担保人');
 if(c.p.offer!==c.r.key)return;
 if(c.age===null&&!c.yes('nlGrad'))c.need('需按年龄确认 30 岁以下与 30 岁起的薪资档。','age');
 else dutchSalary(c,'nlGrad',c.age<30?4523:6168,3241);
});
job('poland-temporary-residence-work-permit','核对工时、合同和当地最低工资。',4806*12,'PLN',false,4);
job('portugal-highly-qualified-activity-residence-permit','核对列名职业、认证技术企业与 IAS 薪资要求。',null,'EUR',false,0,c=>c.educationOrYears(5));
job('portugal-subordinate-work-residence-permit','按葡萄牙大陆月薪 EUR 970 × 12 初筛，另核实津贴、工资发放月数、合同与家属等待期。',portugalMinimum*12,'EUR',true,0,c=>{c.refs.push(sources.minPT);c.expect('sponsor','愿意配合办理的葡萄牙雇主')});
job('romania-work-visa-residence-permit','需核对 AM1 / AM2 岗位、紧缺清单及当期最低工资。',4325*12,'RON',true,0,c=>c.expect('sponsor','能办理工作授权的雇主'));
job('slovakia-temporary-residence-for-employment','核对劳动局确认、报告空缺和豁免条件。',null,'EUR',false,0,c=>c.expect('sponsor','雇主愿向劳动局申报岗位'));
job('slovenia-single-residence-and-work-permit','核实就业部门同意和首次家属团聚时间。',null,'EUR',false,0,c=>c.expect('sponsor','雇主配合办理单一许可'));
job('sweden-work-permit','标准档月薪 SEK 34,470，豁免职业参考 SEK 28,725。核对当期中位数及保险。',34470*12,'SEK',true,0,c=>c.expect('sponsor','雇主能提供招聘、保险和雇佣材料'));
job('uk-skilled-worker','按常规档核对职业标准工资、时薪和 B2 英语，特定人群可走较低档。2027-01-27 起工签主申请人通常按十年路径申请永居。一般职业五年路径另查 GBP 50,271、职业工资、持续担保和申请窗口，部分岗位适用例外。',41700,'GBP',true,0,c=>{c.refs.push(sources.ukRule);c.expect('sponsor','持牌雇主可提供担保证书');c.expect('english','符合英语 B2 或获认可的同等要求')});
add('denmark-pay-limit-scheme','work',c=>{
 c.offer();
 const normal=571000,low=462000;
 c.refs.push(sources.dk,sources.dkjob);
 if(c.p.offer!=='denmark')return;
 const amt=c.amount('salary','DKK');
 if(amt===null)c.need('按年薪区分普通方案 DKK '+num(normal)+' 和补充方案 DKK '+num(low)+'。','salary');
 else if(amt>=normal){c.salary(normal,'DKK');c.atLeast('hours',30,'每周工时','小时')}
 else{c.money('salary',low,'补充方案税前年薪','DKK');c.expect('posted','岗位在 Jobnet 和 EURES 公示满两周');c.expect('full','补充方案需全职合同');c.verify('普通方案年薪还差 DKK '+num(Math.ceil(normal-amt))+'。')}
},'核对可计薪资、丹麦账户和补充通道的失业率限制。');
job('denmark-collective-agreement-scheme','2027-01-01 起雇主先申请专项认证，然后才可递交个人申请。另查国籍名单和工时。',333000,'DKK',false,0,c=>{
 c.refs.push(sources.dknew,sources.dklist);
 c.expect('full','全职雇佣合同');c.expect('agreement','雇主已获专项认证且岗位有适用集体协议');
 if(['other','mo','bno'].includes(c.p.pass))c.conditional('须按实际国籍核对 SIRI 的 16 国名单，仅凭此证件无法判断。','pass');
 else if(c.p.pass==='tw')c.gap('SIRI 国籍名单未单列台湾，无法按此证件匹配。','pass');
 else c.choice('pass',['cn','hk'],'国籍符合 SIRI 名单中的中国（含香港）');
 if(c.family)c.verify('配偶、符合条件的伴侣及同住的未满 18 岁子女可另行申请随行居留。');
});
