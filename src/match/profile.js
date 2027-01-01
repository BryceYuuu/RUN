// Blank answers are unknown, 0 is a reported zero. Only explicit inputs affect checks.
const modes={work:'雇佣与求职',remote:'远程工作',passive:'被动收入',study:'留学与毕业',holiday:'打工度假',biz:'创业与自雇',invest:'投资居留',talent:'人才计划',other:'其他居留'};
const countries=new Map(catalog.map(r=>[r.country,r.flag]));
const offerCountries=Object.fromEntries(catalog.filter(r=>r.key!=='latin-america'&&(r.kind==='work'||['liechtenstein','uae'].includes(r.key)))
 .map(r=>[r.key,r.country]).sort((a,b)=>a[1].localeCompare(b[1],'zh-Hans-CN')));
const currencies=Object.fromEntries(Object.keys(FX).map(c=>[c,({EUR:'EUR 欧元',CNY:'CNY 人民币',TWD:'TWD 新台币',HKD:'HKD 港元',CAD:'CAD 加元',USD:'USD 美元',DKK:'DKK 丹麦克朗',JPY:'JPY 日元',GBP:'GBP 英镑',SGD:'SGD 新加坡元'})[c]||c]));
const commonSelect={yes:'是',no:'否'};
const fields={
  pass:['申请证件',{cn:'中国大陆普通护照',hk:'香港特区护照',bno:'英国国民（海外）护照 BN(O)',tw:'台湾普通护照',mo:'澳门特区护照',other:'其他护照或旅行证件'}],
  homeRegion:['通常居住地',{cn:'中国大陆',hk:'香港',tw:'台湾',mo:'澳门',other:'其他地区'}],
  age:['年龄（周岁）',110],degree:['最高学历',{'0':'高中及以下','1':'专科或职业培训','2':'本科','3':'硕士','4':'博士'}],
  years:['相关工作年限',85],field:['行业（工签按录用企业）',{it:'信息技术',science:'研究与制药',marine:'海事',marketing:'营销',finance:'金融',arts:'文化艺术',other:'其他'}],
  partner:['配偶或伴侣随行',commonSelect],kids:['随行子女人数',30],pr:['希望能转永居',commonSelect],
  unit:['收入与资产币种',currencies],
  remote:['跨境远程工作',{employee:'境外公司雇员',freelance:'自由职业 / 接案',owner:'经营境外公司',none:'无跨境远程工作'}],
  gross:['远程税前月收入',1e11],net:['远程税后月收入',1e11],months:['连续收入证明（月）',1200],
  remoteMonths:['与当前客户或雇主合作（月）',1200],balanceMonths:['资金持有（月）',1200],
  funds:['流动存款',1e13],invest:['可投入的资金',1e13],assets:['家庭资产总额',1e13],annual:['上年度个人收入',1e13],passive:['每月被动收入',1e11],
  plan:['当地经营计划',{none:'暂无',freelance:'自由职业 / 个体自雇',business:'经营企业',startup:'创新创业项目'}],
  keepWork:['计划在当地继续工作（含远程）',commonSelect],equity:['持股比例（%）',100],profit:['预计每月经营利润',1e12],
  staff:['当地全职雇员人数',1e5],days:['每年可居住天数',366],hold:['资金可锁定年数',100],
  assetType:['首选资金用途',{fund:'基金或证券',property:'房产',standard:'常规房产',special:'指定用途变更或修复项目',business:'企业股权',startup:'创新企业',donate:'捐赠',bond:'国债',deposit:'定期存款',rent:'租赁',other:'其他'}],
  rent:['年租房预算',1e10],nzTier:['新西兰投资类别',{growth:'增长类',balanced:'均衡类'}],
  offer:['工作邀请所在地',{none:'暂无工作邀请',...offerCountries}],
  salary:['录用合同税前年薪',1e12],payUnit:['合同薪资币种',currencies],term:['合同期限（月）',1200],hours:['每周工时',168],
  prior:['澳新打工度假签证记录',{none:'两地都没有',au:'仅澳大利亚',nz:'仅新西兰',both:'两地都有'}],
  hkResident:['是否为香港居民',commonSelect],twReg:['能否提供台湾户籍证明',commonSelect],
  hkPermanent:['是否为香港永久居民',commonSelect],twPassportId:['台湾护照载有身份证字号',commonSelect],
  caPrior:['曾参加加拿大 IEC',commonSelect],itPrior:['曾获意大利工作假期签证',commonSelect],
  jpPrior:['曾获日本打工度假签证次数',{'0':'未曾获签','1':'1 次','2':'2 次及以上'}],
  now:['递交时是否住在中国大陆',commonSelect],ballot:['澳洲 462 首签已获有效邀请',commonSelect],
  gradYears:['毕业距今年数',85],gradMonths:['毕业距今月数',1200],hkYears:['近五年内工作年数',5],
  qmas:['香港优才综合计分符合项',12],dePoints:['德国机会卡自评分',100],austriaPoints:['奥地利红白红卡自评分',100],
  japanPoints:['日本高度人才自评分',250],nzPoints:['新西兰技术移民自评分',100],auScore:['澳洲技术移民自评分',200],compass:['新加坡 COMPASS 估分',250],
test:['有获认可的英语或法语成绩',commonSelect],
  english:['英语达到 B2 或有同等证明',commonSelect],german:['德语达到 A1',commonSelect],
  deRecognized:['德国已完整认可学历或职称',commonSelect],deLow:['符合德国蓝卡降低薪资档',commonSelect],
  outside:['雇主及客户均在拟申请地之外（逐地核对）',commonSelect],tech:['属于 MDEC 科技类职业',commonSelect],
  remoteProof:['有可核实的远程合同或接案证明',commonSelect],oecd:['雇主或自雇登记地为 OECD 成员',commonSelect],
  unearned:['有稳定的非工作收入来源',commonSelect],pension:['有合资格终身养老金',commonSelect],
  businessPlan:['有业务计划或当地客户意向',commonSelect],novel:['项目可证明创新性与增长潜力',commonSelect],
  full:['已获全职合同',commonSelect],sponsor:['雇主愿意担保并能办相应手续',commonSelect],
  agreement:['雇主已获丹麦专项认证且岗位受认可集体协议覆盖',commonSelect],posted:['岗位已在 Jobnet 和 EURES 公示满两周',commonSelect],
  talent:['可证明行业突出成就或国际认可',commonSelect],hkList:['获高才通 2027 名单院校的全日制学士学位',commonSelect],
  hkGrad:['属于 IANG 计划的合资格毕业生',commonSelect],hkNeed:['需要入境许可且无香港永久居民身份',commonSelect],
  niw:['有可论证美国国家重要性的项目',commonSelect],
  tea:['美国投资项目适用 TEA 或基础设施等低档',commonSelect],
  thaiActivity:['有泰国 DTV 特定活动证明',commonSelect],
  liFamily:['有列支敦士登家庭担保',commonSelect],
  guarantee:['有德国正式经济担保证明',commonSelect],
  nlGrad:['符合荷兰高技术移民优惠薪资条件',commonSelect],
  nlBlueGrad:['符合荷兰欧盟蓝卡优惠薪资条件',commonSelect],
  nzPost:['有新西兰常规毕业工签资格',commonSelect],
  frTalent:['符合法国硕士、创新企业或集团内调动的员工条件',commonSelect],
  listedHU:['学历或职业列入匈牙利卡适用范围',commonSelect],
  senior:['有管理或高级技术岗位证明',commonSelect],
  nlSponsor:['雇主为 IND 认可担保人',commonSelect],
  czEmployer:['符合捷克计划的境外公司规模或捷克自由职业许可要求',commonSelect],
  siIncome:['能证明收入达到斯洛文尼亚平均净月薪的两倍',commonSelect],
  companyYear:['相关境外公司已实质运营至少一年',commonSelect],
  esClients:['西班牙客户占业务量不超过 20%',commonSelect],
  ltr:['符合泰国 LTR 任一类别的专属条件，如合资格雇主、退休收入、人才或资产',commonSelect],
  argFree:['可凭所用证件享受阿根廷适用的旅游免签待遇',commonSelect],
  icelandReason:['有冰岛探亲、艺术、科学或体育等短期事由',commonSelect],
  award:['持有获认可的奖项或可取得相应背书',commonSelect],
  hpi:['有英国指定名单上对应毕业年份的境外高校学位',commonSelect],
  housing:['能落实当地长期租约或自有住房',commonSelect],
  impact:['能证明对瑞士当地经济有持续正面影响',commonSelect],
  operate:['愿意全职参与经营',commonSelect],
  incubator:['已有认可孵化器或创业辅导机构支持',commonSelect],
  tax:['每年愿意承担最低 EUR 15,000 税负',commonSelect],
  merit:['可证明对马耳他或国际社会有特殊贡献',commonSelect],
  legal:['可以追溯并证明投资资金的合法来源',commonSelect],
  buy:['愿按对应计划购置当地住宅',commonSelect],
  usStudy:['留学分支需先有符合条件的美国 F-1 学习经历',commonSelect],
  caEE:['已按至少一条 EE 子项目核对入池资格',commonSelect],
  province:['已有目标省份且符合该省至少一个提名类别',commonSelect],
  settleProvince:['愿长期在提名省份居住和工作',commonSelect],
  ruralEmployer:['有参与社区指定雇主的工作邀请',commonSelect],
  recommend:['已获得对应乡村社区推荐',commonSelect],
  auAssess:['有适用职业清单上的有效技能评估',commonSelect],
  auEnglish:['满足澳洲 Competent English 要求',commonSelect],
  ausNom:['有合资格澳洲个人或机构提名',commonSelect],
  innovationInvite:['已获国家创新签证申请邀请',commonSelect],
  nzLevel:['已在新西兰取得符合要求的 5–7 级非学位资格并全日制读满 24 周',commonSelect],
  nzWindow:['仍在对应学签到期后的 3 个月申请期内，或学签仍有效',commonSelect],
  krtop:['有韩国指定名校硕博及指定企业经历，或满足特殊高薪档',commonSelect],
  krPay:['有韩国合资格岗位，年薪满足申请档的人均 GNI 倍数',commonSelect],
  sgEmployer:['符合 ONE Pass 的大型企业任职或录用要求',commonSelect],
  eu:['另有欧盟成员国公民身份',commonSelect],
};
// These four answers are always visible. Each other control has one home section.
const primary=['age','degree','pass','years'];
const sections=[
 ['basic','居住地与行业',['homeRegion','field']],
 ['family','家庭与定居',['partner','kids','pr','keepWork']],
 ['money','收入与资金',['unit','gross','net','months','funds','passive','invest','annual','assets','balanceMonths','unearned']],
 ['distance','远程工作',['remote','remoteMonths','outside','tech','remoteProof','oecd']],
 ['job','工作邀请与合同',['offer','payUnit','salary','term','hours','full','sponsor','deLow','posted','agreement']],
 ['skill','语言、学历与经验',['test','english','german','deRecognized','gradYears','talent','hkList','hkYears','hkGrad','gradMonths','hkNeed','eu']],
 ['biz','经营与投资',['plan','assetType','hold','equity','profit','staff','rent','days','businessPlan','novel','pension','nzTier']],
 ['points','自测分数与评估',['dePoints','auScore','nzPoints','compass','austriaPoints','japanPoints','qmas']],
 ['holiday','打工度假与证件',['prior','now','ballot','hkResident','hkPermanent','twReg','twPassportId','itPrior','caPrior','jpPrior']]
];
const specific=['niw','tea','thaiActivity','liFamily','guarantee','nlGrad','nlBlueGrad','nzPost','frTalent','listedHU','senior','nlSponsor','czEmployer','siIncome','companyYear','esClients','ltr','argFree','icelandReason','award','hpi','housing','impact','operate','incubator','tax','merit','legal','buy','usStudy','caEE','province','settleProvince','ruralEmployer','recommend','auAssess','auEnglish','ausNom','innovationInvite','nzLevel','nzWindow','krtop','krPay','sgEmployer'];
sections.push(['specific','目的地专项条件',specific]);
// Keep the first screen short when several goals are selected.
const followUps={
 work:['offer','field'],
 remote:['remote','unit','gross','net'],
 passive:['unit','passive','funds','unearned'],
 study:['gradYears','english'],
 holiday:['homeRegion','prior'],
 biz:['plan','businessPlan'],
 invest:['unit','invest','assetType','hold'],
 talent:['talent','field'],
 other:['homeRegion','field']
};
function priorityFields(p){
  if(!p.goals.length)return ['offer','remote'];
  const choices={...followUps};
  if(p.goals.includes('holiday')){
    const extra={cn:['now','ballot'],hk:['hkResident','hkPermanent'],tw:['twReg','twPassportId']};
    choices.holiday=p.pass==='bno'?['homeRegion','hkResident','caPrior','jpPrior']:[...followUps.holiday,...(extra[p.pass]||[])];
  }
  if(p.remote==='none')choices.remote=['remote'];
  if(p.offer&&p.offer!=='none')choices.work=[...followUps.work,'payUnit','salary'];

  // Take one question per direction each round. Shared questions only appear once.
  const keys=new Set();
  const lists=p.goals.map(goal=>choices[goal]);
  const rounds=Math.max(...lists.map(list=>list.length));
  for(let i=0;i<rounds;i++){
    for(const list of lists){
      if(list[i])keys.add(list[i]);
      if(keys.size===4)return [...keys];
    }
  }
  return [...keys];
}
const categories={match:'匹配明细',top:'优先了解',more:'还需补充',gap:'有条件差距',future:'预告开放',other:'其他方向',closed:'已关闭',all:'全部'};
const blank=()=>({unit:'EUR',payUnit:'EUR',period:'2027',goals:[]});
function normalize(raw){
 const p={...raw};
 if(p.homeRegion)p.home=p.homeRegion==='cn'?'yes':'no';
 if(p.offer==='none'||!p.offer)for(const k of ['salary','term','hours','full','sponsor','agreement','posted'])delete p[k];
 if(!p.goals)p.goals=[];
 if(p.remote==='none')for(const k of ['net','gross','months','remoteMonths','tech','remoteProof'])delete p[k];
 return p;
}
function runProfile(raw){
 const person=normalize(raw);
 return catalog.map(r=>evaluate(r,person));
}

function inTrialScope(row){
  return row.inScope&&!['closed','future'].includes(row.state);
}

function moneyDistance(x){
  const gaps=x.checks.filter(c=>c.status==='gap');
  if(gaps.length!==1||!Number.isFinite(gaps[0].shortfall))return Infinity;
  return gaps[0].shortfall;
}

const fieldTarget=k=>k==='home'?'homeRegion':k;
function nextQuestion(rows,profile,canAsk){
  const votes=new Map();
  for(const x of rows){
    if(!inTrialScope(x)||x.gaps)continue;
    const keys=new Set(x.checks.filter(q=>q.status==='unknown').map(q=>fieldTarget(q.key)));
    for(const key of keys){
      if(filled(profile[key])||!canAsk(key))continue;
      votes.set(key,(votes.get(key)||0)+1);
    }
  }
  return [...votes].sort((a,b)=>b[1]-a[1])[0];
}

function trialDifference(allowed,copy,keys){
  const next=new Map(runProfile({...blank(),...copy}).map(x=>[x.r.id,x]));
  const changes=[];
  let before=0,after=0;
  for(const x of allowed){
    const y=next.get(x.r.id);
    if(x.state==='top')before++;
    if(y.state==='top')after++;
    const previous=x.checks.filter(q=>keys.includes(q.key));
    const current=y.checks.filter(q=>keys.includes(q.key));
    if(JSON.stringify(previous)===JSON.stringify(current)&&x.state===y.state)continue;
    const diffs=current.filter(q=>!previous.some(b=>b.body===q.body&&b.status===q.status));
    changes.push({x,y,diffs,previous});
  }
  return {changes,before,after};
}
