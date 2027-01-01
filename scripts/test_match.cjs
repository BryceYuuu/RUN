// Run after python3 scripts/build_match.py. No browser, package install, or API required.
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const assert = require('node:assert/strict');

const html = fs.readFileSync(path.resolve(__dirname, '../docs/RUN-Match.html'), 'utf8');
const js = html.split('<script>')[1].split('</script>')[0];
const engine = js.slice(0, js.indexOf('const $='));
assert.ok(engine.length > 0);
const suite = String.raw`
const keys=new Set([...primary,...sections.flatMap(s=>s[2])]);
const ids=new Set(catalog.map(r=>r.id));
assert.equal(ids.size,catalog.length);
assert.deepEqual([...ids].sort(),Object.keys(RULES).sort());
assert.equal(blank().period,'2027');
assert.equal(ids.size,149);
assert.equal(countries.size,51);
assert.equal(catalog.filter(r=>r.origin.startsWith('RUN')).length,147);
assert.equal(catalog.filter(r=>r.url).length,149);
assert.equal(catalog.filter(r=>r.state==='closed').length,6);
assert.deepEqual(catalog.filter(r=>r.state==='upcoming').map(r=>r.id),['jp-wh']);
assert.equal(catalog.filter(r=>r.state==='quota').length,2);
for(const key of keys)assert.ok(fields[key],key);

// Promotion must never duplicate a field or leave a direction without a valid question.
assert.deepEqual(primary,['age','degree','pass','years']);
assert.equal(keys.size,primary.length+sections.flatMap(s=>s[2]).length);
assert.deepEqual(Object.keys(followUps).sort(),Object.keys(modes).sort());
for(const goals of [...Object.keys(modes).map(goal=>[goal]),Object.keys(modes),['passive','remote']]){
  const visible=priorityFields({...blank(),goals});
  assert.ok(visible.length>0&&visible.length<=4);
  assert.equal(new Set(visible).size,visible.length);
  for(const key of visible)assert.ok(keys.has(key)&&!primary.includes(key),key);
}
assert.deepEqual(priorityFields({goals:['work'],offer:'germany'}),['offer','field','payUnit','salary']);
assert.deepEqual(priorityFields({goals:['remote'],remote:'none'}),['remote']);
assert.ok(priorityFields({goals:['holiday'],pass:'tw'}).includes('twReg'));
assert.ok(priorityFields({goals:['holiday'],pass:'hk'}).includes('hkResident'));
assert.ok(priorityFields({goals:['holiday'],pass:'cn'}).includes('ballot'));

function match(raw){
  const rows=runProfile({...blank(),...raw});
  assert.equal(rows.length,catalog.length);
  for(const {r,state,checks,refs,group} of rows){
    assert.ok(categories[state],r.id);
    assert.ok(group.split(' ').every(k=>modes[k]),r.id);
    if(r.state==='closed')assert.equal(state,'closed');
    if(r.state==='upcoming')assert.equal(state,'future');
    if(state==='top')assert.ok(checks.some(q=>q.status==='pass')&&!checks.some(q=>['gap','unknown'].includes(q.status)),r.id);
    assert.ok(checks.length,r.id);
    assert.ok(r.url||r.sources.length||refs.length,r.id);
    for(const q of checks){
      assert.ok(!q.key||keys.has(q.key),r.id+' / '+q.key);
      assert.ok(q.body&&!/NaN|undefined|Infinity|null/.test(q.body),r.id+' / '+q.body);
    }
  }
  return rows;
}
const one=(raw,id)=>match(raw).find(x=>x.r.id===id);
const empty=match({});
assert.equal(empty.filter(x=>x.state==='top').length,0);
match({goals:['passive','remote'],pass:'hk',homeRegion:'hk',age:38,years:12,degree:'3',partner:'yes',kids:1,remote:'employee',gross:5300,net:4000,months:12,remoteMonths:18,passive:1700,unearned:'yes',funds:45000,keepWork:'yes',outside:'yes'});
for(const v of [0,1]){
  const raw=Object.fromEntries(Object.entries(fields).map(([k,[label,type]])=>
    [k,typeof type==='number'?v*type:Object.keys(type).at(v?-1:0)]));
  match(raw);
}
const blue='germany-eu-blue-card';
const german={pass:'tw',homeRegion:'tw',goals:['work'],age:32,degree:'2',field:'it',years:6,offer:'germany',term:24,hours:40,salary:49000,payUnit:'EUR',deLow:'no',deRecognized:'yes',partner:'no',kids:0,full:'yes',sponsor:'yes',funds:18000};
assert.equal(one(german,blue).state,'gap');
assert.equal(one({...german,salary:53100},blue).state,'top');
assert.equal(one({...german,salary:50700},blue).state,'gap');
assert.equal(one({...german,deLow:''},blue).state,'more');
assert.equal(one({...german,deLow:'yes'},blue).state,'top');
for(const x of match(german)){
  if(x.r.key!=='germany')assert.ok(!x.checks.some(q=>q.key==='salary'&&q.status==='pass'),x.r.id);
}
const denmark='denmark-pay-limit-scheme';
const danish={offer:'denmark',salary:571000,payUnit:'DKK',hours:37,period:'2027'};
assert.equal(one(danish,denmark).state,'top');
assert.equal(one({...danish,salary:461999},denmark).state,'gap');
assert.equal(one({...danish,salary:462000},denmark).state,'more');
assert.equal(one({...danish,salary:462000,posted:'yes',full:'yes'},denmark).state,'top');
const collective='denmark-collective-agreement-scheme';
const certified={...danish,pass:'cn',salary:333000,agreement:'yes',full:'yes'};
assert.equal(one(certified,collective).state,'top');
assert.equal(one({...certified,pass:'hk'},collective).state,'top');
assert.equal(one({...certified,pass:'tw'},collective).state,'gap');
assert.equal(one({...certified,pass:'bno'},collective).state,'more');
assert.equal(one({...certified,agreement:'no'},collective).state,'gap');

// Compare the exact cutoff and one unit below it independently of other criteria.
function boundary(id,profile,key,amount){
  for(const [value,status] of [[amount,'pass'],[amount-1,'gap']]){
    const {checks}=one({...profile,[key]:value},id);
    assert.ok(checks.some(q=>q.key===key&&q.status===status),id+' / '+key+' '+value+' '+status);
  }
}
boundary(blue,german,'salary',53100);
boundary(blue,{...german,deLow:'yes'},'salary',48108.60);
boundary(collective,certified,'salary',333000);
const dutch={offer:'netherlands',payUnit:'EUR',age:30,nlGrad:'no',nlBlueGrad:'no'};
for(const [profile,monthly] of [[dutch,6168],[{...dutch,age:29},4523],[{...dutch,nlGrad:'yes'},3241]]){
  boundary('netherlands-highly-skilled-migrant',profile,'salary',monthly*12);
}
boundary('netherlands-eu-blue-card',dutch,'salary',6168*12);
boundary('netherlands-eu-blue-card',{...dutch,nlBlueGrad:'yes'},'salary',4935*12);
for(const id of ['finland-eu-blue-card','finland-specialist-residence-permit'])
  boundary(id,{offer:'finland',payUnit:'EUR'},'salary',4095*12);
boundary('portugal-d7-visa',{partner:'no',kids:0},'passive',970);
boundary('portugal-d7-visa',{partner:'yes',kids:1},'passive',1746);
boundary('portugal-digital-nomad-visa',{remote:'employee'},'gross',3880);
for(const [tea,amount] of [['yes',937500],['no',1250000]])
  boundary('us-eb5',{tea,unit:'USD'},'invest',amount);
for(const [field,age,monthly] of [['finance',30,8541],['it',30,7750],['it',22,6000],['finance',46,12700]])
  boundary('sg-ep',{field,age,offer:'singapore',payUnit:'SGD',compass:40},'salary',monthly*12);
const cy='cyprus-digital-nomad-visa';
const solo={goals:['remote'],pass:'cn',homeRegion:'cn',age:28,field:'it',degree:'2',years:5,remote:'employee',net:3900,gross:4800,months:10,remoteMonths:12,outside:'yes',tech:'yes',partner:'no',kids:0,remoteProof:'yes',funds:15000};
assert.equal(one(solo,cy).state,'top');
assert.equal(one({...solo,kids:''},cy).state,'more');
assert.equal(one({...solo,partner:'yes'},cy).state,'gap');
assert.ok(one({...solo,partner:'yes'},cy).checks.some(q=>q.key==='net'&&q.body.includes('300')));
assert.equal(one({...solo,partner:'yes',net:4200},cy).state,'top');
assert.equal(one({...solo,unit:'HKD',net:3900},cy).state,'gap');
assert.equal(one({...solo,remote:'none'},cy).state,'gap');
assert.equal(one({...solo,goals:['work']},cy).state,'other');
// An unanswered item can help a route only once. Known gaps and closed routes don't vote.
const unknown={status:'unknown',key:'offer'};
const pendingRow={r:{state:'open'},inScope:true,gaps:0,checks:[unknown,unknown]};
const suggestion=nextQuestion([pendingRow,{...pendingRow,gaps:1},{...pendingRow,inScope:false}],{},k=>keys.has(k));
assert.equal(suggestion[0],'offer');
assert.equal(suggestion[1],1);
assert.equal(nextQuestion([pendingRow],{offer:'none'},()=>true),undefined);
assert.equal(nextQuestion([pendingRow],{},()=>false),undefined);
const couple={...solo,partner:'yes'};
const original=one(couple,cy);
const projection=trialDifference([original],{...couple,net:4200},['net']);
assert.equal(projection.before,0);
assert.equal(projection.after,1);
assert.equal(projection.changes[0].x.r.id,cy);
assert.equal(couple.net,solo.net);
assert.equal(original.state,'gap');
assert.ok(moneyDistance(original)>0&&moneyDistance(original)<0.1);
assert.equal(moneyDistance(one(solo,cy)),Infinity);
assert.equal(moneyDistance(one({...couple,remote:'none'},cy)),Infinity);
const cyRecord=catalog.find(r=>r.id===cy);
assert.ok(cyRecord.verified);
const wh={pass:'tw',age:30,twReg:'yes',prior:'none',unit:'NZD',funds:4200};
assert.equal(one(wh,'nz-wh').state,'more');
assert.equal(one({...wh,age:31},'nz-wh').state,'gap');
assert.equal(one({...wh,prior:'nz'},'nz-wh').state,'gap');
assert.ok(one({...wh,pass:'hk'},'nz-wh').checks.some(q=>q.key==='hkResident'&&q.status==='unknown'));
assert.ok(one({...wh,pass:'cn'},'au-wh').checks.some(q=>q.key==='ballot'&&q.status==='unknown'));
const hk={pass:'hk',homeRegion:'hk',hkPermanent:'yes',hkResident:'yes',age:30,itPrior:'no',caPrior:'no',jpPrior:'0',unit:'CAD',funds:2500};
const tw={...hk,pass:'tw',twPassportId:'yes',homeRegion:'tw',age:35};
const italy='italy-working-holiday';
assert.equal(one(hk,italy).state,'more');
assert.equal(one({...hk,age:31},italy).state,'gap');
assert.equal(one({...hk,pass:'bno'},italy).state,'gap');
assert.equal(one({...hk,hkPermanent:'no'},italy).state,'gap');
assert.equal(one({...hk,pass:'bno'},'ca-wh').state,'more');
assert.equal(one({...hk,pass:'cn'},'ca-wh').state,'gap');
assert.equal(one({...hk,age:31},'ca-wh').state,'gap');
assert.equal(one(tw,'ca-wh').state,'more');
assert.equal(one({...tw,age:36},'ca-wh').state,'gap');
assert.equal(one({...tw,twPassportId:'no'},'ca-wh').state,'gap');
boundary('ca-wh',tw,'funds',2500);
assert.equal(one(hk,'jp-wh').state,'future');
for(const [profile,prior,status] of [[hk,'1','gap'],[tw,'1','pass'],[tw,'2','gap']])
  assert.ok(one({...profile,age:30,jpPrior:prior},'jp-wh').checks.some(q=>q.key==='jpPrior'&&q.status===status));
for(const [pass,age,status] of [['bno',35,'pass'],['bno',36,'gap'],['hk',31,'gap']])
  assert.ok(one({pass,age},'au-wh').checks.some(q=>q.key==='age'&&q.status===status));
console.log('Matched '+ids.size+' routes. Handbook coverage, status, contract, income, family and passport checks passed.');
`;
vm.runInNewContext(engine + '\n' + suite, {assert,console});
