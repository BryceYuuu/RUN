// Remote employment, independent businesses, non-working residence and capital routes.
function nomad(id,action,note){
 add(id,'remote',c=>{c.remote();action(c)},note);
}
nomad('albania-digital-mobile-worker-unique-permit',c=>{
 const n=1+c.family;
 c.anyFunds('net',330*n,'funds',3100*n,'EUR','按手册近似折算，家庭月收入');
 if(!c.familyKnown)c.need('按实际申请人数核对每人 ALL 32,000 月收入或 ALL 300,000 存款。',!c.has('partner')?'partner':'kids');
},'以阿尔巴尼亚列克原值和受理部门认可的证明为准。');
nomad('croatia-digital-nomad-temporary-stay',c=>{
 c.anyFunds('net',3622.5,'funds',43470,'EUR','主申请人月收入或 12 个月存款');
 if(c.family)c.verify('每位随行人另加当地平均月净工资的 10%，以上为单人标准。');
 c.expect('outside','为当地以外的公司或客户工作');
},'核实收入与存款证明口径、停留期限和家属递交时间。');
nomad('cyprus-digital-nomad-visa',c=>{
 c.nomadNet(3500);c.expect('outside','雇主或客户在塞浦路斯境外');c.refs.push(sources.cy);
 c.atLeast('months',6,'稳定收入流水','个月');
},'核对当期名额和社保税后金额。随行家属的当地就业受限。');
nomad('czechia-digital-nomad-program',c=>{
 c.choice('pass',['tw'],'证件须列入捷克指定清单。手册目标人群中，台湾在列',c.p.pass==='other');
 c.choice('field',['it','marketing'],'岗位属于 IT 或营销专业');
 c.refs.push(sources.czech);
 c.expect('czEmployer','符合捷克计划的境外公司规模或捷克自由职业许可要求');
},'核实雇员或自由职业分支的工作资历、报酬及既往居留限制。');
nomad('estonia-digital-nomad-visa',c=>{
 c.atLeast('months',6,'可证明收入的时间','个月');
 c.money('gross',3960,'税前月收入','EUR',true);
},'日标准 EUR 132，按 30 天做参考。核对 D 签期限、劳动合同与境外收入。');
nomad('greece-digital-nomad-visa',c=>{c.nomadNet(3500);c.expect('outside','工作对象全部在希腊以外')},'另核对领区的保险、远程授权和家属工作限制。');
nomad('hungary-white-card',c=>{
 c.refs.push(sources.hu);
 c.money('net',3000,'税后月收入');c.atLeast('months',6,'连续收入记录','个月');
 c.choice('remote',['employee','owner'],'境外雇员或持股经营者，纯接案需核查',true);
 if(c.family)c.gap('白卡通常无法为随行家属办理家庭团聚，家属需独立安排身份。','partner');
 else if(!c.familyKnown)c.need('请确认有无随行家属，白卡的家庭团聚受限。',!c.has('partner')?'partner':'kids');
 else c.ok('单人出行，当前无需家属团聚。','partner');
},'在匈期间也要维持收入。核实雇主、当地持股和劳动限制。');
nomad('italy-digital-nomad-remote-worker-visa',c=>{
 c.money('gross',24789/12,'税前月收入参考','EUR',true);
 c.educationOrYears(5);c.atLeast('remoteMonths',6,'远程岗位相关经历','个月');
},'各领区对年收入和高技能证明口径有差异，雇员另核对适用薪资档。');
nomad('latvia-remote-work-visa',c=>{
 c.expect('oecd','雇主或自雇登记地属于 OECD 成员');
 c.money('gross',4538,'月收入参考','EUR',true);
 if(c.family)c.verify('此路线的家属资格需要单独核对。');
},'核实近年平均薪资、新的 2.5 倍门槛和雇佣时长。');
nomad('malta-nomad-residence-permit',c=>{
 c.money('gross',42000/12,'税前月收入（年薪 EUR 42,000 平摊）');
 c.expect('outside','仅为马耳他以外的雇主或客户远程工作');
},'核对过去的工资流水、合同、医疗保险及住所。');
nomad('montenegro-digital-nomad-residence-permit',c=>{
 c.choice('remote',['employee','owner'],'受雇于境外公司或经营本人境外公司',true);
 c.expect('outside','业务和客户均在黑山以外');
},'核验境外业务实质、远程工作证明及最长 2 + 2 年期限。');
nomad('portugal-digital-nomad-visa',c=>{
 c.atLeast('months',3,'可出具的收入记录','个月');
 c.refs.push(sources.minPT,sources.portugalRemote);
 c.money('gross',4*portugalMinimum,'近三个月平均远程月收入（按税前值初筛）');
 if(c.family)c.conditional('此处只核对主申请人，家属资金证明与团聚时点需按受理领馆要求另查。');
 c.expect('outside','为葡萄牙以外的雇主或客户工作');
},'随最低工资变化。核对最近三个月实收证明及居留签和短期签的差异。');
nomad('romania-digital-nomad-visa',c=>{
 c.money('gross',27576,'月收入参考','RON',true);c.atLeast('months',6,'收入记录','个月');
},'核对平均工资三倍的最新基数、完税与远程工作材料。');
nomad('slovenia-digital-nomad-permit',c=>{
 c.expect('outside','雇主或客户在斯洛文尼亚以外');
 c.expect('siIncome','能证明收入达到斯洛文尼亚平均净月薪的两倍');
},'核实当年净工资、家属安排和居留到期后的间隔要求。');
nomad('spain-digital-nomad-visa',c=>{
 c.refs.push(sources.spainSMI);
 const annual=1286*14;
 const family=c.family;
 const threshold=annual*(2+(family?0.75+0.25*(family-1):0))/12;
 if(!c.familyKnown)c.need('随行家属影响门槛，请补充配偶和子女人数。',!c.has('partner')?'partner':'kids');
 c.money('gross',Math.ceil(threshold*100)/100,'税前月收入（年额平摊）','EUR',true);
 c.atLeast('remoteMonths',3,'与当前境外客户或雇主合作','个月');
 c.expect('companyYear','相关境外公司已实质运营至少一年');
 if(c.p.remote==='employee')c.expect('outside','只为西班牙境外雇主工作');
 if(c.p.remote==='freelance')c.expect('esClients','西班牙客户占业务量不超过 20%');
 c.educationOrYears(3);
},'按首位家属增加 75% SMI、之后每人 25% 折算，另查领馆口径和社保覆盖。');
nomad('kr-f1d',c=>{
 c.atLeast('years',1,'相关从业经验','年');
 c.money('gross',100000000/12,'月收入参考','KRW',true);
 if(c.age>=18&&c.age<=34)c.verify('18–34 岁计划住首都圈外，可另查青年档。');
},'核对国民总收入年度基数、境外雇佣证明及 KRW 1 亿保险。');
nomad('my-derantau',c=>{
 c.refs.push(sources.my);
 if(!c.has('tech'))c.need('科技类参考年收入 USD 36,000，非科技类 USD 60,000，请确认 MDEC 职业分类。','tech');
 else c.money('gross',c.yes('tech')?3000:5000,'税前月收入（年额平摊）','USD');
 c.expect('remoteProof','有远程合同或接案证明');
},'按 2026-12-01 手册更新核对首次与续签收入定义、医保和适用地区。');
add('th-dtv','remote study',c=>{
 if(c.yes('thaiActivity'))c.ok('有符合 DTV 主题活动的证明。','thaiActivity');
 else if(c.p.remote&&c.p.remote!=='none')c.remote();
 else if(c.no('thaiActivity')&&c.p.remote==='none')c.gap('还需符合远程工作或泰国指定活动等申请类别。','thaiActivity');
 else c.need('需确认远程工作或泰国指定活动资格。','remote');
 c.asset(500000,'THB');c.atLeast('balanceMonths',3,'资金持有记录','个月',true);
},'家属或软实力活动有单独的材料清单。按递交地核对存款证明期限。');
add('th-ltr','remote work passive invest',c=>{
 if(c.age>=50)c.ok('年龄达到退休类别 50 岁参考线。','age');
 if(c.p.remote&&c.p.remote!=='none')c.ok('可核查境外雇员类别的工作背景。','remote');
 c.expect('ltr','符合泰国 LTR 任一类别的专属条件，如合资格雇主、退休收入、人才或资产');
},'分别核对富裕人士、退休、居家工作和高技能类别的收入与资产条件。');
nomad('ar-dn',c=>{
 c.expect('argFree','可凭所用证件享受阿根廷适用的旅游免签待遇');
 c.expect('outside','远程业务面向阿根廷境外');
},'核对免签适用证件、境内申请程序和延长期限。');
add('iceland-short-term-residence-permit','other',c=>{
 c.expect('icelandReason','有冰岛探亲、艺术、科学或体育等短期事由');
 if(c.yes('keepWork'))c.gap('该短期居留限制工作，与你的工作计划冲突。','keepWork');
},'核对 90 至 180 天停留范围、资金证明和保险。');
add('liechtenstein-residence-permit-alternative','other work',c=>{
 if(c.p.offer==='liechtenstein'||c.yes('liFamily'))c.ok('已提供当地雇佣或家属联系。');
 else if(c.no('liFamily')&&c.has('offer'))c.conditional('缺少常见的雇主或家庭依据。另查极少量的其他类别。');
 else c.need('请核对当地雇佣或家属担保资格。','liFamily');
},'按第三国人士类别核对居留配额及个案批准要求。');
add('germany-opportunity-card','work',c=>{
 c.refs.push(sources.card);
 if(c.yes('deRecognized'))c.ok('已确认德国完整认可资格，可先核对免积分分支。','deRecognized');
 else {
   if(!c.has('deRecognized'))c.need('确认德国学历或职业资格认可，可能免积分。','deRecognized');
   c.choice('degree',['1','2','3','4'],'积分路径需符合要求的学位或至少两年的职业培训');
   if(c.yes('english')||c.yes('german'))c.ok('英语 B2 或德语 A1 基础条件已填。');
   else if(c.no('english')&&c.no('german'))c.gap('积分分支需要德语 A1 或英语 B2。','german');
   else c.need('积分路径至少需要德语 A1 或英语 B2。','english');
   c.atLeast('dePoints',6,'机会卡自测','分');
 }
 if(!c.yes('guarantee')){
   c.money('funds',13092,'2026 年一年生活费参考（每月 EUR 1,091）','EUR',true);
   c.conditional('2027 年资金标准待查。请按申请日、停留月数和可计兼职收入另算，或核对正式担保。','guarantee');
 }
 else c.ok('有正式经济担保，可核对替代资金证明。','guarantee');
},'核查职业培训的学制和官方认可，生活费按实际停留月数重算。');
add('uk-global-talent','talent work',c=>{
 c.choice('field',['it','science','arts'],'科研、艺术文化或数字技术领域',true);
 c.expect('award','持有获认可的奖项或可取得相应背书');
},'核对专业领域对应的背书机构、奖项名称和成就证据。');
add('uk-hpi','talent work study',c=>{
 c.expect('hpi','有英国指定名单上对应毕业年份的境外高校学位');
 c.qualified();
 if(c.has('gradYears'))(c.value('gradYears')<=5?c.ok:c.gap)('毕业 '+c.value('gradYears')+' 年，须在签发学位后 5 年内递交。','gradYears');
 else c.need('需核对学位授予日是否在递交前 5 年内。','gradYears');
 c.expect('english','有符合英语 B2 要求的证明或豁免');
},'检查 Ecctis 评估、是否曾走 HPI / Graduate 及当年名额。');

add('spain-non-lucrative-visa','passive',c=>{
 const base=2400+600*c.family;
 if(c.yes('keepWork'))c.gap('继续受雇或远程工作与非营利居留冲突。','keepWork');
 else if(c.no('keepWork'))c.ok('可以在当地停止工作。');
 else c.need('需确认能否停止受雇和远程工作。','keepWork');
 c.anyFunds('passive',base,'funds',12*base,'EUR','家庭非工作月收入或一年可用资金');
 if(!c.familyKnown)c.need('请补配偶和子女人数，每位另加 EUR 600/月。',!c.has('partner')?'partner':'kids');
},'核实资金来源、私人医疗保险和领区要求。');
add('portugal-d7-visa','passive',c=>{
 c.expect('unearned','具备稳定的被动收入来源');
 c.refs.push(sources.minPT,sources.portugalD7);
 const need=c.dependants(portugalMinimum,portugalMinimum*.5,portugalMinimum*.3);
 c.money('passive',need,'家庭月被动收入（2027 年参考额）');
 c.money('funds',need*12,'一年生活资金参考','EUR',true);
},'请核对当年最低工资、住宿、存款及家庭团聚要求。');
add('greece-fip','passive',c=>{
 c.passive();const need=c.dependants(3500,700,525);
 c.anyFunds('passive',need,'funds',need*36,'EUR','家庭月被动收入或三年存款');
},'核对存款替代方案、领馆证明和每年居住时间。');
add('italy-elective-residence','passive',c=>{
 c.passive();c.money('passive',c.dependants(31160,6232,1558)/12,'家庭被动月收入参考','EUR',true);
 c.expect('housing','能落实当地长期租约或自有住房');
},'各领区对收入稳定性和金额有裁量，另查租约期限。');
add('andorra-passive-residence','invest passive',c=>{
 c.invest(1000000,'EUR',true);c.money('funds',50000+12000*c.family,'不可退缴款准备金');
 c.atLeast('days',90,'每年可居住','天');
},'核对住房基金特例、投资与缴款能否分别覆盖、年度名额。');
add('mx-temp','passive remote',c=>{
 c.anyFunds('net',4400+1400*c.family,'funds',72000,'USD','近 6 个月月收入或过去 12 个月平均存款参考');
 if(c.family)c.verify('随行家属还需单独核对存款加算。');
},'各领馆的收入、存款及证明期会变。该居留另有当地工作许可要求。');

function venture(id,review,extra,innovative=false){
 add(id,'biz',c=>{if(innovative)c.founder();else c.business();extra(c)},review);
}
venture('austria-self-employed-startup-founder-visa','初创分支需至少 50 分。关键自雇者另核实就业创造或技术转移等宏观效益。',c=>{
 if(c.p.plan==='startup'){c.invest(30000);c.atLeast('equity',50,'持股比例','%')}
 else c.expect('impact','可证明对奥地利有宏观经济效益');
});
venture('belgium-professional-card-self-employed-visa','按大区核对专业卡。弗拉芒参考年收入 EUR 26,086.66，另查税费和居留授权。',c=>c.expect('businessPlan','有可执行的比利时业务计划和当地市场证明'));
venture('bulgaria-startup-visa','评审创新和高技术项目，核实签证后续居留与持股要求。',c=>c.expect('businessPlan','准备了创新项目说明与商业计划'),true);
venture('denmark-startup-denmark','核查专家组认可、创始人实际参与、团队人数及年度名额。',c=>c.expect('businessPlan','可向 Startup Denmark 专家组提交商业计划'),true);
venture('finland-entrepreneur-startup-permit','按普通创业或初创类别另查管理权及企业盈利。',c=>{
 if(c.p.plan==='startup')c.expect('novel','有望获得 Business Finland 创新企业资格声明');
 else if(c.p.plan==='business')c.atLeast('equity',30,'管理股东持股','%',true);
 else c.expect('businessPlan','可证明个体经营具有持续盈利能力');
});
venture('france-entrepreneur-profession-liberale-visa','按业务可行性和生活来源核实，以适用最低工资为准。',c=>{c.money('profit',1867.02,'预计月经营收益','EUR',true);c.expect('businessPlan','有当地经营或自由职业业务计划')});
venture('germany-freelance-self-employment-visa','自由职业核实当地客户、行业许可。创业核实经济需求、融资和经营能力。',c=>{
 c.expect('businessPlan','有能证明德国市场需求的业务计划或客户意向');
 if(c.age>=45)c.verify('达到 45 岁，核对适用的养老保障要求。','age');
});
venture('ireland-start-up-entrepreneur-programme','核对首位创始人可用资金、出口潜力和全职经营承诺。',c=>{c.invest(50000);c.expect('operate','愿意全职参与经营')},true);
venture('lithuania-startup-visa','核实评审机构、企业成立年限和团队人数。',c=>c.expect('businessPlan','已准备创新企业增长计划'),true);
venture('luxembourg-self-employed-worker-permit','另查具体行业经营许可、资金和经济效益。',c=>c.expect('businessPlan','有本地经营计划，可准备营业许可材料'));
venture('netherlands-self-employed-startup-visa','创新创业核查认可辅导机构，普通自雇要核对 RVO 各项评分。',c=>{if(c.p.plan==='startup')c.expect('incubator','已有认可孵化器或创业辅导机构支持');else c.expect('businessPlan','可证明荷兰市场需求与客户资源')});
venture('norway-skilled-self-employed-permit','需核对个人独资形式、技能资格和业务来源。',c=>{c.money('profit',341373/12,'预计月经营利润','NOK');c.educationOrYears(6)});
venture('poland-business-self-employment-visa','既有企业可按当地上年度利润、就业或经济潜力核对。',c=>{if(c.value('staff')>=2)c.ok('计划或已有至少 2 名雇员，需补交过去 12 个月实际雇佣证明。','staff');else c.expect('businessPlan','有可证明经济潜力或收入达标的经营计划')});
venture('slovakia-business-residence-permit','核实境外递交地点、名额及经济贡献。',c=>c.expect('businessPlan','可提供供主管部门评估的商业计划书'));
venture('sweden-self-employed-residence-permit','核查持股、独立经营能力、语言、客户和两年生活资金。',c=>{
 c.atLeast('equity',51,'公司持股','%');c.asset(c.dependants(200000,100000,50000),'SEK');c.atLeast('years',2,'相关行业经验','年',true);
});
venture('switzerland-self-employed-work-permit','各州审批，另核查第三国国民配额、经济利益与本地招聘优先。',c=>{c.expect('impact','能证明对瑞士当地经济有持续正面影响');c.expect('businessPlan','有可执行的融资和经营方案')});
venture('estonia-startup-visa','创业委员会评审，需核查个人生活费和企业资格。',c=>{c.expect('businessPlan','有可供委员会评估的商业计划');c.money('funds',9600,'一年生活费参考','EUR',true)},true);
venture('jp-bm','另需核对经营场所、员工身份与本人或员工的日语能力。',c=>{
 c.invest(30000000,'JPY');c.atLeast('staff',1,'当地全职雇员','人');
 if(c.workYears>=3||c.degree)c.verify('核对 3 年管理经验或相关学位。');
 else c.need('需要经营管理经验证明或认可的相关学位。','years');
 c.expect('businessPlan','有可审查的经营管理计划书');
});
function capital(id,review,test){add(id,'invest',test,review)}
capital('cyprus-permanent-residence-by-investment','核实新房、商业地产、股本或基金方式和境外收入来源。',c=>{c.invest(300000);c.money('annual',c.dependants(50000,15000,10000),'可证明年收入')});
capital('greece-golden-visa','房产普通档按区域分级，特殊档限指定用途变更或修复项目。',c=>{c.invest(c.p.assetType==='special'?250000:400000,'EUR',c.p.assetType!=='standard');c.choice('assetType',['property','special','standard'],'愿意购买合资格房地产')});
capital('hungary-guest-investor','核对指定基金及持有期，捐赠另有标准。',c=>{c.invest(250000);c.choice('assetType',['fund','donate'],'计划投资合资格基金或捐赠');if(c.p.assetType==='donate')c.invest(1000000);else c.atLeast('hold',5,'可锁定资金','年')});
capital('italy-investor-visa','核对企业、慈善捐款或国债选项，买房不在此列。',c=>{
 c.choice('assetType',['startup','business','donate','bond'],'接受企业投资、捐赠或国债');
 c.invest(({business:500000,donate:1000000,bond:2000000})[c.p.assetType]||250000);
});
capital('latvia-investor-residence-permit','另需国家缴款 EUR 10,000，核实企业规模与纳税。',c=>{c.invest(50000);c.choice('assetType',['business','startup'],'有意向当地经营公司注资')});
capital('malta-permanent-residence-programme','核对租购房、捐赠、行政费用及金融资产占比。',c=>{c.money('assets',500000,'资产总额');c.asset(75000);c.invest(99000,'EUR',true);c.verify('满足 50 万欧总资产时另需 15 万金融资产，65 万欧档需 7.5 万。')});
capital('montenegro-eu-citizen-investment-residence-work-permit','核实欧盟公民身份及在黑山公司的持股与投入。',c=>{c.expect('eu','拥有欧盟成员国公民身份');c.invest(250000)});
capital('portugal-ari-golden-visa','可选文化支持、基金、科研、企业或就业创造。核对具体分支与持有期。',c=>{
 if(c.value('staff')>=10)c.ok('有创造 10 个岗位的计划，需核对实际雇佣证据。','staff');
 else c.invest(c.p.assetType==='fund'?500000:250000,'EUR',true);
 if(['property','standard','special'].includes(c.p.assetType))c.gap('已停止接受房产作为新投资方式，需考虑其他类别。','assetType');
 else c.verify('须核实合资格基金或文化支持方式。');
});
capital('turkiye-citizenship-by-investment','核实房产或资本方式、三年锁定及多重国籍影响。',c=>{
 if(c.value('staff')>=50)c.verify('另可核查创造 50 个岗位的路径。');
 else c.invest(['fund','bond','deposit'].includes(c.p.assetType)?500000:400000,'USD');
 c.atLeast('hold',3,'计划持有期','年',true);
});
capital('malta-global-residence-programme','另查年最低税额、汇入收入、行政费及第三地停留限制。',c=>{
 if(c.p.assetType==='rent')c.money('rent',8750,'年租房预算（低档）','EUR',true);
 else if(!c.has('assetType'))c.need('可用租房或购房方案，需选择资金用途。','assetType');
 else c.invest(220000,'EUR',true);
 c.expect('tax','每年愿意承担最低 EUR 15,000 税负');
});
add('malta-citizenship-by-merit','talent',c=>{c.talent();c.expect('merit','可证明对马耳他或国际社会有特殊贡献')},'需个案评审。核对贡献证明及主管机构要求。');
add('us-eb5','invest',c=>{
 c.refs.push(sources.eb5,sources.bulletin);
 c.invest(c.no('tea')?1250000:937500,'USD');
 if(!c.has('tea'))c.need('请确认是否属于目标就业区或合资格基础设施项目。暂按 USD 937,500 初筛，普通档 USD 1,250,000。','tea');
 c.expect('legal','可以追溯并证明投资资金的合法来源');
},'适用 2027-01-01 起递交的新申请。另查创造就业、费用、出生地和排期。');
add('nz-aip','invest',c=>{const balanced=c.p.nzTier==='balanced';c.invest(balanced?10000000:5000000,'NZD');c.atLeast('hold',balanced?5:3,'投资持有期限','年')},'增长类和均衡类的合格资产及在新天数不同，需核对投资组合。');
add('ph-sirv','invest',c=>{c.range('age','申请年龄',21,120);c.invest(75000,'USD');c.choice('assetType',['business','fund'],'接受合资格企业股权或指定证券')},'核对合格行业、证券清单及指定账户。');
add('my-mm2h','invest passive',c=>{c.invest(150000,'USD');c.expect('buy','愿按对应计划购置当地住宅')},'按联邦银卡定存初筛，另计购房 RM 600,000、居住要求和其他分级。');
add('ae-golden','invest talent',c=>{
 if(c.yes('talent'))c.verify('可先查专业人才、杰出人士提名和行业审批。');
 else if(c.p.offer==='uae'&&c.amount('salary','AED')>=360000)c.ok('达到按每月 AED 30,000 折算的参考薪资。','salary');
 else c.money('invest',2000000,'房产或存款参考金额','AED',true);
 c.choice('assetType',['property','deposit'],'房产或存款分支，另有专业人才提名',true);
},'按选定的房产、存款、薪资或提名路径核实证明，允许的贷款比例需另查。');
add('pa-inv','invest',c=>{c.invest(c.p.assetType==='deposit'?500000:300000,'USD');c.choice('assetType',['property','standard','deposit'],'选择房产或指定存款方式',true)},'新建住宅 USD 30 万，二手房及合资格定存 USD 50 万，核实资金入境证明。');
add('ph-srrv','passive invest',c=>{
 c.range('age','申请年龄',40,120);
 if(c.age!==null){
  const pension=c.age>=50?15000:25000,normal=c.age>=50?30000:50000;
  if(!c.has('pension')&&(c.amount('funds','USD')===null||c.amount('funds','USD')<normal))c.need('请确认终身养老金待遇，对应存款 USD '+num(pension)+' 或 '+num(normal)+'。','pension');
  else c.asset(c.yes('pension')?pension:normal,'USD');
 }
},'核查菲律宾退休署最新年龄、养老金、受养人加存与指定银行要求。');
for(const id of ['cyprus-investment-programme','ireland-immigrant-investor-programme','montenegro-citizenship-by-investment','spain-golden-visa','uk-tier-1-investor-visa','ca-suv']){
 add(id,id==='ca-suv'?'biz':'invest',c=>c.verify('历史项目，目前暂停或已关闭。'));
}
