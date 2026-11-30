'use strict';
const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const ai=fs.readFileSync('src/modules/ai.js','utf8');
const engine=fs.readFileSync('src/modules/engine.js','utf8');
const turnStart=ai.indexOf('function carrierTurnAwareVelocity(');
const turnEnd=ai.indexOf('function defensiveCarrierSupportCoverTarget(',turnStart);
const start=ai.indexOf('function keeperOutletLane(');
const end=ai.indexOf('function keeperShotReadY(',start);
assert.ok(turnStart>=0&&turnEnd>turnStart&&start>=0&&end>start,'locate production turn and keeper outlet helpers');
const helper=vm.runInNewContext('(function(){'+ai.slice(turnStart,turnEnd)+';'+ai.slice(start,end)+';return keeperOutletLane;})()', {});
const keeper=(x=0,y=0)=>({t:0,x,y,keeper:true});
const rival=(x,y,extra={})=>({t:1,x,y,stun:0,z:0,down:false,...extra});
const target={x:500,y:0};

test('keeper rejects a short outlet when a defender is closing into the flight corridor',()=>{
 const result=helper(keeper(),target,[rival(250,115,{moveVY:-220})],480);
 assert.equal(result.clear,false);
 assert.ok(result.interception<95);
});

test('keeper retains an outlet when the nearest defender is moving away from its corridor',()=>{
 const result=helper(keeper(),target,[rival(250,110,{moveVY:220})],480);
 assert.equal(result.clear,true);
 assert.ok(result.interception>95);
 assert.ok(result.endpoint>145);
});

test('receiver movement is included in the predicted arrival pocket',()=>{
 const result=helper(keeper(),{x:500,y:0,moveVY:300},[rival(500,180)],480);
 assert.equal(result.clear,false);
 assert.ok(result.endpoint<145);
});

test('keeper outlet projects short and long receiver leads through Agility-limited turn intent in both directions',()=>{
 for(const team of [0,1]){
  const dir=team===0?1:-1,origin=team===0?0:2400,keeperPlayer=keeper(origin,0);
  const make=(agility,active=true)=>({x:origin+dir*500,y:0,moveVX:0,moveVY:220,dx:active?-dir:0,dy:0,src:{agility}});
  for(const speed of [480,950]){
   const low=helper(keeperPlayer,make(1),[],speed),high=helper(keeperPlayer,make(100),[],speed);
   const neutral=helper(keeperPlayer,make(100,false),[],speed);
   const invalid=helper(keeperPlayer,{...make(100),dx:NaN,dy:Infinity},[],speed);
   assert.ok(low.receiverTarget&&high.receiverTarget);
   assert.ok(high.receiverTarget.y<low.receiverTarget.y-8,JSON.stringify({team,speed,low:low.receiverTarget,high:high.receiverTarget}));
   assert.ok((high.receiverTarget.x-(origin+dir*500))*dir<0);
   assert.ok(Math.abs(neutral.receiverTarget.y-37.4)<1e-9);
   assert.ok(Math.abs(neutral.receiverTarget.x-(origin+dir*500))<1e-9);
   assert.deepEqual(invalid.receiverTarget,neutral.receiverTarget);
  }
 }
});

test('a faster long clearance can pass a corridor that is unsafe for a slower short throw',()=>{
 const defender=[rival(480,190,{moveVY:-70})];
 const short=helper(keeper(),target,defender,480);
 const long=helper(keeper(),target,defender,950);
 assert.equal(short.clear,false);
 assert.equal(long.clear,true);
 assert.ok(long.flightSeconds<short.flightSeconds);
});

test('an already-led rollout target is not led a second time',()=>{
 const alreadyLed={x:500,y:42,moveVY:300};
 const defender=[rival(500,200)];
 const exact=helper(keeper(),alreadyLed,defender,480,0);
 const doubleLed=helper(keeper(),alreadyLed,defender,480);
 assert.equal(exact.clear,true);
 assert.equal(doubleLed.clear,false);
});

test('moving-defender safety mirrors for the opposite goal',()=>{
 const left=helper(keeper(0,0),target,[rival(250,115,{moveVY:-220})],480);
 const right=helper(keeper(2400,0),{x:1900,y:0},[
  rival(2150,115,{t:0,moveVY:-220})
 ],480);
 assert.equal(left.clear,false);
 assert.equal(right.clear,false);
 assert.ok(Math.abs(left.interception-right.interception)<1e-9);
});

test('keeper avoids a short outlet when an agile defender can turn into its flight lane',()=>{
 for(const team of [0,1]){
  const dir=team===0?1:-1,origin=team===0?0:2400,goal={x:origin+dir*500,y:0};
  const make=agility=>rival(origin+dir*230,120,{t:1-team,moveVX:-dir*220,moveVY:0,dx:dir,dy:-1,src:{agility}});
  const low=helper({t:team,x:origin,y:0,keeper:true},goal,[make(1)],480);
  const high=helper({t:team,x:origin,y:0,keeper:true},goal,[make(100)],480);
  assert.equal(low.clear,true,JSON.stringify({team,low}));
  assert.ok(low.interception>95,JSON.stringify({team,low}));
  assert.equal(high.clear,false,JSON.stringify({team,high}));
  assert.ok(high.interception<95,JSON.stringify({team,high}));
 }
});

test('neutral or invalid defender input preserves linear keeper outlet prediction',()=>{
 const baseline=helper(keeper(),target,[rival(230,120,{moveVX:-220,moveVY:0})],480);
 for(const input of [{dx:0,dy:0,src:{agility:100}},{dx:NaN,dy:Infinity,src:{agility:100}}]){
  const result=helper(keeper(),target,[rival(230,120,{moveVX:-220,moveVY:0,...input})],480);
  assert.equal(result.interception,baseline.interception);
  assert.equal(result.endpoint,baseline.endpoint);
  assert.equal(result.clear,baseline.clear);
 }
});


test('stunned, downed, knocked-down and high-airborne opponents cannot block an outlet',()=>{
 const inactive=[
  rival(250,0,{stun:1}),rival(250,0,{down:true}),
  rival(250,0,{shotImpactKnockdownTimer:.2}),rival(250,0,{z:40})
 ];
 const result=helper(keeper(),target,inactive,480);
 assert.equal(result.clear,true);
 assert.equal(result.endpoint,Infinity);
 assert.equal(result.interception,Infinity);
});


test('recovering opponents do not falsely close a keeper outlet while active challengers still do',()=>{
 const states=[
  {action:'hurt',actionTimer:.2},
  {action:'shotDown'},
  {action:'shotGetUp'},
  {shotImpactKnockdownPending:.2},
  {shotImpactRiseTimer:.2}
 ];
 for(const team of [0,1]){
  const dir=team===0?1:-1,origin=team===0?0:2400;
  const keeperPlayer={t:team,x:origin,y:0,keeper:true};
  const target={x:origin+dir*500,y:0};
  const active=rival(origin+dir*250,0,{t:1-team});
  const blocked=helper(keeperPlayer,target,[active],480);
  assert.equal(blocked.clear,false,'an active defender must still block the outlet for team '+team);
  for(const state of states){
   const recovering=rival(origin+dir*250,0,{t:1-team,...state});
   const result=helper(keeperPlayer,target,[recovering],480);
   assert.equal(result.clear,true,JSON.stringify({team,state,result}));
   assert.equal(result.interception,Infinity);
   assert.equal(result.endpoint,Infinity);
  }
 }
});

test('legacy velocity fields remain supported when move velocity is absent',()=>{
 const result=helper(keeper(),target,[rival(250,115,{vy:-220})],480);
 assert.equal(result.clear,false);
 assert.ok(result.interception<95);
});

test('invalid keeper or target coordinates fail closed',()=>{
 assert.equal(helper(null,target,[],480).clear,false);
 assert.equal(helper(keeper(),{x:NaN,y:0},[],480).clear,false);
});

test('the real engine uses projected lane safety for short, long and rollout distribution',()=>{
 assert.ok(engine.includes('return keeperOutletLane(p,q,opponents,flightSpeed,receiverLeadSeconds)'));
 assert.ok(engine.includes("const flightSpeed=mode==='long'||pressured?950:480;"));
 assert.ok(engine.includes('this.keeperPassingLane(p,{x,y},950)'));
 assert.ok(engine.includes('keeperOutletScore(p,a.q,a.safe)-keeperOutletScore(p,b.q,b.safe)'));
 assert.ok(engine.includes('safe.receiverTarget'));
 assert.ok(engine.includes('const shortTarget=shortOptions[0]?.safe?.receiverTarget'));
 assert.ok(engine.includes('this.freeBall(p,option.x-p.x+ex,\n   option.y-p.y+ey,'));
 assert.ok(engine.includes('keeperOutletScore(p,a.landing,a.safe)'));
 assert.ok(engine.includes('keeperOutletScore(p,b.landing,b.safe)'));
 assert.ok(engine.includes('this.keeperPassingLane(p,landing,480,0)'));
 assert.ok(engine.includes('Number.isFinite(lane?.pressure)'));
});
