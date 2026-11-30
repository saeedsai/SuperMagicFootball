'use strict';
const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const source=fs.readFileSync('src/modules/engine.js','utf8');
const helperStart=source.indexOf('function keeperDistributionReceiverReady(');
const helperEnd=source.indexOf('\n}',helperStart)+2;
assert.ok(helperStart>=0&&helperEnd>helperStart,'production keeper receiver-readiness helper exists');
const keeperDistributionReceiverReady=new Function(source.slice(helperStart,helperEnd)+';return keeperDistributionReceiverReady;')();
const start=source.indexOf(' rollKeeper(p){');
const end=source.indexOf('\n command(p,a)',start);
assert.ok(start>=0&&end>start,'rollKeeper exists');
const method=source.slice(start,end);
const run=new Function('receiverAction','timer','patch','keeperDistributionReceiverReady',`
 const keeper={t:0,keeper:true,x:0,y:0,stun:0,src:{id:1,name:'Keeper'}};
 const receiver={t:0,keeper:false,x:240,y:0,z:0,stun:0,action:receiverAction,actionTimer:timer,
  firstTouchControlTimer:0,slideTimer:0,shotImpactKnockdownPending:0,
  shotImpactKnockdownTimer:0,shotImpactRiseTimer:0,src:{id:2,name:'Runner'}};
 Object.assign(receiver,patch||{});
 const ball={owner:keeper};
 const distance=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
 const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
 const stat=()=>50;
 const keeperOutletScore=(p,q)=>distance(p,q);
 const obj={players:[keeper,receiver],ball,matchState:'play',manualSwitchGrace:[0,0],
  inControl:()=>true,keeperPassingLane:()=>({clear:true}),keeperDistributionReceiverReady,
  freeBall(){ball.owner=null;},emit(){},
  ${method.trim()}
 };
 return {result:obj.rollKeeper(keeper),owner:ball.owner};
`);
const outcome=(action='idle',timer=0,patch={})=>run(action,timer,patch,keeperDistributionReceiverReady);

test('keeper retains possession when only teammate is recoiling',()=>{
 const result=outcome('hurt',.3);assert.equal(result.result,false);assert.ok(result.owner);
});
test('keeper may roll after recoil timer expires',()=>assert.equal(outcome('hurt',0).result,true));
test('keeper may roll to standing teammate',()=>assert.equal(outcome('idle',.3).result,true));
test('active slide remains ineligible',()=>assert.equal(outcome('slide',.3).result,false));
test('shot-down, get-up and impact recovery teammates cannot receive a ground roll',()=>{
 const unavailable=[
  {action:'shotDown',actionTimer:.3},
  {action:'shotGetUp',actionTimer:.3},
  {shotImpactKnockdownPending:.3},
  {shotImpactKnockdownTimer:.3},
  {shotImpactRiseTimer:.3}
 ];
 for(const patch of unavailable){
  const result=outcome('idle',0,patch);
  assert.equal(result.result,false,JSON.stringify(patch));
  assert.ok(result.owner,'keeper must retain the catch when the only outlet is unavailable');
 }
});
test('ground roll preserves its existing 20-unit height boundary after recovery clears',()=>{
 assert.equal(outcome('idle',0,{z:19}).result,true);
});
