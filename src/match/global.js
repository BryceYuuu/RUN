// Global handbook rules and passport-specific working holiday checks.
add('us-h1b','study work',c=>{
 if(c.yes('usStudy'))c.ok('美国 F-1 学习经历可衔接核对 OPT。','usStudy');
 else if(c.p.offer==='usa')c.ok('有美国岗位，可查雇主直接担保。','offer');
 else c.expect('usStudy','留学分支需先有符合条件的美国 F-1 学习经历');
 if(c.p.offer==='usa')c.expect('sponsor','有愿意递交 H-1B 申请的雇主');
 else c.verify('从 OPT 转 H-1B 仍要找到美国担保雇主。');
 c.educationOrYears(12);
},'核对专业关联、OPT 期限、名额、免抽签单位和当年注册时间。');
add('us-eb1a-niw','talent work',c=>{
 if(c.yes('talent'))c.ok('具备突出成就的证明，可核对 EB-1A 证据。','talent');
 else if(c.yes('niw'))c.ok('有可论证美国国家重要性的工作计划，可核对 NIW。','niw');
 else if(c.no('talent')&&c.no('niw'))c.gap('当前缺少突出成就证据或可论证的国家利益项目。','niw');
 else c.need('需评估杰出能力证据，或 NIW 的项目、资历和推动能力。','niw');
 c.refs.push(sources.bulletin);
 c.verify('2027 年 1 月表 A 的中国大陆出生列，EB-1 为 2023-10-01，EB-2 为 2022-04-01。请按实际出生地及当月公告核实，不能从护照推断。');
},'EB-1A 与 EB-2 NIW 各有独立证据要求，核对所属类别和当月排期。');
add('ca-ee','work talent',c=>{
 c.expect('test','有认可且有效的英语或法语考试成绩');c.atLeast('years',1,'常见技术工作经验','年',true);
 c.expect('caEE','已按至少一条 EE 子项目核对入池资格');
},'分别核查 CEC、FSW、FST 的职业、连续工时、学历评估和语言要求。入池后另看 CRS 邀请。');
add('ca-pnp','work biz',c=>{
 c.expect('province','已有目标省份且符合该省至少一个提名类别');
 c.expect('settleProvince','愿长期在提名省份居住和工作');
},'省份、项目、在地经历和雇主要求各异，核实当期省级开放清单。');
add('ca-rural-immigration','work',c=>{
 c.offer();c.expect('ruralEmployer','有参与社区指定雇主的工作邀请');c.expect('recommend','已获得对应乡村社区推荐');c.language();
},'2027-01-01 起为常设项目。若持 2026-12-31 或以前签发的旧试点社区推荐，须在推荐到期前按试点规定递交。');
add('au-189','work talent',c=>{
 c.refs.push(sources.au,'https://immi.homeaffairs.gov.au/news-media/archive/article?itemId=1470');c.range('age','受邀年龄',18,44);c.atLeast('auScore',65,'澳洲技术移民自评分','分');
 c.expect('auAssess','有适用职业清单上的有效技能评估');c.expect('auEnglish','满足澳洲 Competent English 要求');
},'目前按现行计分制初筛，达到基础分仍需获邀。2027-04-02 起可按新制更新 EOI，7 月 1 日切换新分制。旧制获邀者须在获邀 60 天内且不迟于 6 月 30 日递签。');
job('au-482','核对职业清单、雇主营收和市场工资，劳工协议另查。',79423,'AUD',true,0,c=>{c.atLeast('years',1,'相关工作经验','年');c.expect('sponsor','雇主愿意担保和提名该岗位')});
add('au-858','talent',c=>{c.talent();c.expect('ausNom','有合资格澳洲个人或机构提名');c.expect('innovationInvite','已获国家创新签证申请邀请')},'核对国际认可的成就、行业优先级和正式邀请期限。');
add('nz-smc','work talent',c=>{
 c.refs.push(sources.nz,'https://www.immigration.govt.nz/about-us/news-centre/changes-to-the-green-list-from-march-2027/');c.offer();c.range('age','递交年龄',18,55);c.expect('sponsor','有新西兰认证雇主的技能岗位');
 c.atLeast('nzPoints',6,'SMC 路径自评分','分',true);c.language();
},'按提交时适用的分支核对注册、收入、学历和工龄。2027-03-08 起 17 个职业将移出绿名单 Tier 2，届时核对 SMC 路径及过渡安排。');
add('nz-short-term-graduate-work','study work',c=>{
 c.expect('nzLevel','已在新西兰取得符合要求的 5–7 级非学位资格并全日制读满 24 周');
 if(c.yes('nzPost'))c.gap('你有常规毕业工签资格，先查 Post Study Work Visa。','nzPost');
 else if(c.no('nzPost'))c.ok('所填学历没有常规毕业工签资格。','nzPost');
 else c.need('需核对学历能否申请常规毕业工签。','nzPost');
 c.expect('nzWindow','仍在对应学签到期后的 3 个月申请期内，或学签仍有效');
 c.asset(5000,'NZD');
},'核对过往毕业工签记录、课程清单和健康品行要求。');
add('jp-hsp','work talent biz',c=>{
 if(c.p.plan==='business'||c.p.plan==='startup')c.verify('若走经营管理类别，另查在日经营主体和活动内容。');
 else c.offer();
 c.atLeast('japanPoints',70,'日本高度人才自评分','分',true);
},'核查分类积分或 J-Skip 特别路径的收入、学历和经验。');
job('jp-gjk','按具体岗位核对专业关联、雇主和同工同酬。部分国际业务另有经验档。',null,'EUR',false,0,c=>c.educationOrYears(10,'相关大学学历或通常 10 年相关经验'));
add('kr-toptier','talent work',c=>{
 c.expect('krtop','有韩国指定名校硕博及指定企业经历，或满足特殊高薪档');
 c.expect('krPay','有韩国合资格岗位，年薪满足申请档的人均 GNI 倍数');
},'复核顶尖大学与企业清单，另看理工教授、研究人员和四倍薪资豁免分支。');
// MOM's 2027 new-application table. Entries run from age 23 or below
// to 45 or above. Financial services amounts are rounded by MOM.
const sgFinancial=[6600,6877,7155,7432,7709,7986,8264,8541,8818,9095,9373,9650,9927,10205,10482,10759,11036,11314,11591,11868,12145,12423,12700];
job('sg-ep','按 2027 年新申请的固定月薪 × 12 比较，奖金不计。以录用企业所属行业为准，另查 COMPASS 豁免。',null,'SGD',false,0,c=>{
 c.refs.push(sources.sgEP);
 if(c.p.offer!=='singapore')return;
 if(!c.has('field'))c.need('金融服务业有单独薪资档，请选择录用企业的行业。','field');
 if(c.age===null)c.need('请填写申请年龄以确认 EP 薪资档。','age');
 if(c.has('field')&&c.age!==null){
   const i=Math.max(0,Math.min(c.age-23,22));
   const monthly=c.p.field==='finance'?sgFinancial[i]:6000+250*i;
   c.money('salary',monthly*12,'对应固定月薪 SGD '+num(monthly)+' 的年薪','SGD');
 }
 if(!c.has('salary'))return;
 if(c.amount('salary','SGD')<22500*12)c.atLeast('compass',40,'COMPASS 估分','分',true);
 else c.verify('固定月薪达到 SGD 22,500 时可核对 COMPASS 豁免。');
});
add('sg-one','talent work',c=>{
 c.refs.push(sources.sgOne);
 if(c.yes('talent'))c.ok('有杰出成就证明，可核对专项成就类别。','talent');
 else{
   if(c.p.offer==='singapore'&&c.amount('salary','SGD')>=360000)c.ok('新加坡录用薪资达到 SGD 30,000/月参考值。','salary');
   else c.money('annual',360000,'过去 12 个月固定月薪合计参考','SGD',true);
   c.expect('sgEmployer','符合 ONE Pass 相关企业的任职或录用要求');
 }
 c.verify('2027-01-28 起可另查 AI 与科技分支。申请前连续 12 个月每月薪酬至少 SGD 30,000，固定部分至少 SGD 22,500，已归属股权可评估计入。另核对近十年内五年相关经验及企业条件。');
},'现行类别须核对每月固定工资、连续期限、雇主估值或营收。');
function hkStatus(c){
 if(c.p.pass==='hk')return;
 c.expect('hkNeed','需要取得香港入境许可且无本地永久居留权');
}
add('hk-ttps','talent work',c=>{
 hkStatus(c);c.refs.push(sources.hk,sources.hkList);
 const high=c.amount('annual','HKD'),hasSchool=c.yes('hkList');
 if(high!==null&&high>=2500000)c.ok('上年度收入达到高才通 A 类 HKD 2,500,000 参考线。','annual');
 else if(hasSchool){
  c.qualified();
  if(c.value('hkYears')>=3)c.ok('近 5 年至少 3 年经验，优先核对 B 类。','hkYears');
  else if(c.has('hkYears')&&c.has('gradYears')&&c.value('gradYears')<=5)c.verify('合资格全日制学士学位取得未满或刚满 5 年，核对授予日期、C 类配额及本地毕业限制。','gradYears');
  else if(!c.has('hkYears')||!c.has('gradYears'))c.need('B 类看近 5 年经验，C 类核对近 5 年毕业时间。',!c.has('hkYears')?'hkYears':'gradYears');
  else c.money('annual',2500000,'A 类上年度收入','HKD');
 }else if(!c.has('hkList'))c.need('需确认合资格大学学士学位，或提供上一年 HKD 250 万合资格收入。','hkList');
 else c.money('annual',2500000,'A 类上年度收入','HKD');
},'A 类核对合资格收入。B/C 类查 2027 年 197 所院校名单（新增厦门大学等）及实际授予全日制学士学位的院校，仅硕博院校入选不能代替本科资格。');
add('hk-qmas','talent work',c=>{
 hkStatus(c);c.range('age','递交年龄',18,120);
 if(c.yes('talent'))c.verify('可另查成就计分制要求。');
 else{c.qualified();c.atLeast('qmas',6,'综合计分制符合项','项',true)}
},'核对合资格条件、财政能力及官方评核表。达到提交线后仍有甄选。');
add('hk-iang','study work',c=>{
 hkStatus(c);c.expect('hkGrad','属于合资格的香港非本地毕业生或大湾区校区毕业生');
 if(c.has('gradMonths')&&c.value('gradMonths')>6)c.offer();
 else if(!c.has('gradMonths'))c.need('填写毕业距今月数，超过 6 个月须核对香港聘书。','gradMonths');
 else c.ok('毕业至今未超过 6 个月，核对留港或来港分支。','gradMonths');
},'核对当地全日制认可课程、返港聘用条件和适用的校园名单。');
// A quota, an invitation and a granted visa are different stages. Even a
// complete match must check the live application window before travelling.
add('italy-working-holiday','holiday',c=>{
 c.choice('pass',['hk'],'香港赴意计划须持有效香港特区护照');
 if(c.has('pass')&&c.p.pass!=='hk')return;
 c.range('age','递交年龄',18,30);
 c.expect('hkPermanent','具有香港永久居民身份');
 c.choice('itPrior',['no'],'从未获发意大利工作假期签证');
 if(c.family)c.gap('赴意工作假期须独自出行，不可携同受养家属或同伴。',c.spouse?'partner':'kids');
 c.conditional('2027-01-01 起可预约，全年 500 个名额。须独自出行，另核对余量、保险及资金。');
},'最长停留 12 个月，累计工作最多 6 个月，同一雇主最多 3 个月。');

function hkOrTaiwan(c){
 c.choice('pass',['hk','bno','tw'],'此处只匹配香港特区、BN(O) 或台湾护照对应的工作假期计划');
 if(c.p.pass==='tw'){
   c.expect('twPassportId','台湾护照载有身份证字号');
   return 'tw';
 }
 if(c.p.pass==='hk'||c.p.pass==='bno')return 'hk';
 return null;
}
add('ca-wh','holiday',c=>{
 const pool=hkOrTaiwan(c);
 if(!pool)return;
 c.refs.push('https://www.canada.ca/en/immigration-refugees-citizenship/services/work-canada/iec/eligibility.html?selection='+pool+'-wh',
   'https://www.ircc.canada.ca/english/work/iec/selections.asp?cat=wh&country='+pool);
 c.range('age','申请年龄',18,pool==='hk'?30:35);
 if(pool==='hk')c.expect('hkResident','为香港居民，申请时须提供香港住址或通讯地址');
 c.choice('caPrior',['no'],'从未参加加拿大 IEC');
 c.asset(2500,'CAD');
 c.conditional('2027 年'+(pool==='hk'?'香港池 193':'台湾池 867')+' 个名额。已开放入池，1 月 18 日当周首轮邀请。须获邀后另递交工签，实时余量需查官网。');
},'按证件另查居住条件、保险、返程交通和独立出行要求。');
add('jp-wh','holiday',c=>{
 const pool=hkOrTaiwan(c);
 if(!pool)return;
 c.range('age','递交年龄',18,30);
 if(pool==='hk'){
   c.refs.push('https://www.hk.emb-japan.go.jp/files/100442132.pdf');
   c.choice('homeRegion',['hk'],'申请时在香港常住');
   c.expect('hkPermanent','可提供香港永久性居民身份证');
   c.choice('jpPrior',['0'],'香港申请人此前未获发日本工作假期签证');
   c.verify('2027 年香港首轮为 1 月 11–22 日，另有 4、7、9 月批次，全年共 1,500 个名额。');
 }else{
   c.refs.push('https://www.koryu.or.jp/tw/visa/taipei/working/guide2027/');
   c.choice('homeRegion',['tw'],'递交时居住在台湾');
   c.choice('jpPrior',['0','1'],'台湾申请人此前获发日本打工度假签证不超过一次');
   c.verify('2027 年台湾申请期为 5 月 3–14 日及 9 月 20 日至 10 月 1 日，另核对出生日期与赴日时间。');
 }
},'请在对应申请窗口复核年龄、余量、证件、生活费和返程交通要求。');
add('nz-wh','holiday',c=>c.holiday(true));
add('au-wh','holiday',c=>c.holiday(false));
