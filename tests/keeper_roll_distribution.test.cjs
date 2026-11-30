/** Keeper quick ground-roll: genuine extracted engine methods, no match physics changes. */
const {test}=require('node:test'),assert=require('node:assert/strict');
const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const source=fs.readFileSync(path.join(__dirname,'../src/modules/engine.js'),'utf8');
const aiSource=fs.readFileSync(path.join(__dirname,'../src/modules/ai.js'),'utf8');
const turnStart=aiSource.indexOf('function carrierTurnAwareVelocity('),turnEnd=aiSource.indexOf('\n}',turnStart)+2;
assert.ok(turnStart>=0&&turnEnd>turnStart,'extract production Agility-limited turn velocity');
const carrierTurnAwareVelocity=vm.runInNewContext('('+aiSource.slice(turnStart,turnEnd)+')');
const leadStart=aiSource.indexOf('function supportRunReceiverLead('),leadEnd=aiSource.indexOf('\n}',leadStart)+2;
assert.ok(leadStart>=0&&leadEnd>leadStart,'extract production support receiver lead');
const supportRunReceiverLead=vm.runInNewContext('('+aiSource.slice(leadStart,leadEnd)+')',{carrierTurnAwareVelocity});
const start=source.indexOf('\n rollKeeper(p){'),end=source.indexOf('\n command(p,a){',start);
assert(start>0&&end>start,'real keeper roll method absent from engine');
const readyStart=source.indexOf('function keeperDistributionReceiverReady(');
const readyEnd=source.indexOf('\n}',readyStart)+2;
assert.ok(readyStart>=0&&readyEnd>readyStart,'extract production keeper receiver readiness');
const keeperDistributionReceiverReady=vm.runInNewContext('('+source.slice(readyStart,readyEnd)+')');
const d=(a,b)=>Math.hypot(a.x-b.x);
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const scoreStart=source.indexOf('function keeperOutletScore('),scoreEnd=source.indexOf('\n}',scoreStart)+2;
assert.ok(scoreStart>=0&&scoreEnd>scoreStart,'extract real keeper outlet safety score');
const keeperOutletScore=vm.runInNewContext('('+source.slice(scoreStart,scoreEnd)+')',{distance:d});
const roll=vm.runInNewContext('({'+source.slice(start,end)+'})',{
 distance:d,stat:()=>74,clamp,keeperOutletScore,keeperDistributionReceiverReady,supportRunReceiverLead
}).rollKeeper;
const commandStart=source.indexOf('\n command(p,a){'),commandEnd=source.indexOf('\n autoSwitch(t,',commandStart);
const command=vm.runInNewContext('({'+source.slice(commandStart,commandEnd)+'})').command;
function setup(team=0) {
 const dir=team===0?1:-1,keeper={t:team,i:0,keeper:true,x:team===0?220:1580,y:640,z:0,stun:0,src:{id:'gk',name:'Keeper'},keeperHold:.31,cd:0};
 const near={t:team,i:1,keeper:false,x:keeper.x+dir*400,y:650,z:0,stun:0,src:{id:'safe',name:'Outlet'}};
 const far={t:team,i:2,keeper:false,x:keeper.x+dir*700,y:725,z:0,stun:0,src:{id:'far',name:'Wide'}};
 const enemy={t:1-team,i:1,keeper:false,x:keeper.x+dir*1000,y:900,z:0,stun:0,src:{id:'enemy',name:'Opposition'}};
 const ball={owner:keeper,pass:false,passTarget:null};
 const events=[],free=[];
 const g={players:[keeper,near,far,enemy],ball,events,free,matchState:'play',
   manualSwitchGrace:[0,0],inControl(t){return t===team;},hostOfBall(){return this.ball.owner;},
   keeperPassingLane(p,target){const blocked=this.blocked;return {clear:!blocked||Math.hypot(target.x-blocked.x,target.y-blocked.y)>.01,endpoint:320,interception:220};},
   freeBall(p,dx,dy,speed,opts){
     free.push({p,dx,dy,speed,opts});this.ball.owner=null;this.ball.pass=!!opts.pass;
     this.ball.passFrom=p.src.id;this.ball.passTeam=p.t;
   },
   emit(type,data){events.push({type,...data});},
   dribble(p){events.push({type:'normalDribble',player:p.src.id});},
   rollKeeper:roll,command};
 return {g,keeper,near,far,enemy};
}
test('home keeper DRIBBLE rolls low aimed pass to nearest safe outlet',()=>{
 const {g,keeper,near}=setup();
 assert.equal(g.rollKeeper(keeper),true);
 assert.equal(g.ball.owner,null);assert.equal(g.ball.pass,true);
 assert.equal(g.ball.passFrom,keeper.src.id);assert.equal(g.ball.passTeam,0);
 assert.equal(g.ball.passTarget,near.src.id);
 assert.equal(g.free.length,1);
 assert.equal(g.free[0].opts.z,10);assert.equal(g.free[0].opts.vz,0);
 assert(g.free[0].speed>300&&g.free[0].speed<460);
 assert.equal(keeper.action,'keeperThrow');assert.equal(keeper.keeperHold,0);
 assert.equal(keeper.actionTimer,.42);assert.equal(keeper.keeperReleasePoseDuration,.42);
 assert.equal(g.events[0].type,'keeperDistribution');assert.equal(g.events[0].mode,'roll');
 assert.equal(g.events[1].type,'passIntent');assert.equal(g.events[1].loft,'ground');
 assert.equal(g.manualSwitchGrace[0],1.25);
});
test('away-side mirror selects the advancing short lane and correct team metadata',()=>{
 const {g,keeper,near}=setup(1);
 assert.equal(g.rollKeeper(keeper),true);
 assert(g.free[0].dx<0);assert.equal(g.ball.passTarget,near.src.id);
 assert.equal(g.events[0].team,1);assert.equal(g.events[1].target,near.src.id);
});
test('marked closest teammate is skipped, safe other outlet is selected',()=>{
 const {g,keeper,near,far}=setup();
 g.blocked=near;assert.equal(g.rollKeeper(keeper),true);
 assert.equal(g.ball.passTarget,far.src.id);
});
test('no open receiver retains catch, does not generate phantom pass or events',()=>{
 const {g,keeper}=setup();
 g.keeperPassingLane=()=>({clear:false});
 const before=JSON.stringify(g.ball);assert.equal(g.rollKeeper(keeper),false);
 assert.equal(JSON.stringify(g.ball),before);
 assert.equal(g.free.length,0);assert.equal(g.events.length,0);
 assert.equal(keeper.keeperHold,.31);
});
test('stunned, airborne, opposing, rear and distant outlets cannot receive roll',()=>{
 const {g,keeper,near,far}=setup();
 near.z=45;far.stun=.4;
 g.players.push({t:0,keeper:false,x:100,y:650,stun:0,z:0,src:{id:'behind'}});
 g.players.push({t:0,keeper:false,x:keeper.x+1100,y:650,stun:0,z:0,src:{id:'distant'}});
 assert.equal(g.rollKeeper(keeper),false);assert.equal(g.free.length,0);
});
test('keeper roll skips active impact recovery receivers and chooses a ready teammate',()=>{
 const states=[
  {action:'shotDown',actionTimer:.3},
  {action:'shotGetUp',actionTimer:.3},
  {shotImpactKnockdownPending:.3},
  {shotImpactKnockdownTimer:.3},
  {shotImpactRiseTimer:.3}
 ];
 for(const patch of states){
  const {g,keeper,near,far}=setup();
  Object.assign(near,patch);
  assert.equal(g.rollKeeper(keeper),true,JSON.stringify(patch));
  assert.equal(g.ball.passTarget,far.src.id,JSON.stringify(patch));
 }
});
test('keeper retains catch when every in-range rollout receiver is in impact recovery',()=>{
 const {g,keeper,near,far}=setup();
 Object.assign(near,{action:'shotDown',actionTimer:.3});
 Object.assign(far,{action:'shotGetUp',actionTimer:.3});
 const before=JSON.stringify(g.ball);
 assert.equal(g.rollKeeper(keeper),false);
 assert.equal(JSON.stringify(g.ball),before);
 assert.equal(g.free.length,0);assert.equal(g.events.length,0);
});
test('keeper roll skips a receiver still settling first touch and chooses the ready outlet',()=>{
 const {g,keeper,near,far}=setup();near.firstTouchControlTimer=.16;
 assert.equal(g.rollKeeper(keeper),true);assert.equal(g.ball.passTarget,far.src.id);
});
test('keeper retains catch when every rollout receiver is still settling first touch',()=>{
 const {g,keeper,near,far}=setup();near.firstTouchControlTimer=.16;far.firstTouchControlTimer=.22;
 const before=JSON.stringify(g.ball);assert.equal(g.rollKeeper(keeper),false);
 assert.equal(JSON.stringify(g.ball),before);assert.equal(g.free.length,0);assert.equal(g.events.length,0);
});
test('only a live non-stunned human keeper with possession may initiate',()=>{
 const {g,keeper,near,enemy}=setup();
 const run=()=>g.rollKeeper(keeper);
 for(const field of [{matchState:'paused'},{matchState:'penalty'},{matchState:'finished'}]){
  g.matchState=field.matchState;assert.equal(run(),false);
 }
 g.matchState='play';keeper.stun=.5;assert.equal(run(),false);keeper.stun=0;
 g.inControl=()=>false;assert.equal(run(),false);g.inControl=()=>true;
 g.ball.owner=enemy;assert.equal(run(),false);g.ball.owner=keeper;
 assert.equal(g.rollKeeper(near),false);assert.equal(g.free.length,0);
});
test('human DRIBBLE routes keeper possession but ordinary outfield trick remains',()=>{
 const {g,keeper,near}=setup();
 g.command(near,'dribble');assert.equal(g.ball.passTarget,near.src.id);
 assert.equal(g.events[0].type,'keeperDistribution');
 g.ball.owner=near;g.command(near,'dribble');
 assert.equal(g.events.at(-1).type,'normalDribble');
});
test('unsafe keeper roll cannot cause outfield dribble or surrender goalkeeper possession',()=>{
 const {g,keeper,near}=setup();g.keeperPassingLane=()=>({clear:false});
 g.command(near,'dribble');
 assert.equal(g.ball.owner,keeper);assert.equal(g.free.length,0);
 assert.equal(g.events.length,0);
});
test('new mechanism preserves original pass/shoot and four-button command routing',()=>{
 const slice=source.slice(commandStart,commandEnd);
 assert.match(slice,/if\(a==='pass'\)/);
 assert.match(slice,/if\(a==='shoot'\)/);
 assert.match(slice,/if\(a==='special'\)/);
 assert.match(slice,/if\(a==='jump'\)/);
 assert.match(slice,/if\(a==='dribble'\)/);
 assert.match(source,/p\.keeperHold>=1\.35/,'AI keeper distribution timer unchanged');
 assert.match(source,/this\.rollKeeper\(holder\)/);
});

test('keeper roll uses the same Agility-limited turning receiver lead for lane safety and launch on both sides',()=>{
 for(const team of [0,1]){
  const {g,keeper,near,far}=setup(team),dir=team===0?1:-1;
  far.stun=.4;
  Object.assign(near,{moveVX:0,moveVY:200,dx:dir,dy:0});
  near.src.agility=100;
  const high=supportRunReceiverLead(near,.14,35);
  const low=supportRunReceiverLead({...near,src:{...near.src,agility:1}},.14,35);
  assert.ok(Math.abs(high.x)>Math.abs(low.x),JSON.stringify({team,high,low}));
  assert.ok(high.y<low.y,JSON.stringify({team,high,low}));
  assert.equal(Math.sign(high.x),dir,JSON.stringify({team,high,dir}));
  let safetyTarget=null;
  g.keeperPassingLane=(p,target)=>{
   safetyTarget={x:target.x,y:target.y};
   return {clear:true,endpoint:320,interception:220};
  };
  assert.equal(g.rollKeeper(keeper),true);
  assert.deepEqual(safetyTarget,{x:near.x+high.x,y:near.y+high.y});
  assert.deepEqual({x:keeper.x+g.free[0].dx,y:keeper.y+g.free[0].dy},safetyTarget,
   'the launch must reuse the exact lead that passed lane safety');
 }
});

test('keeper roll preserves the previous linear fallback when only one receiver movement axis is finite',()=>{
 const {g,keeper,near,far}=setup();far.stun=.4;
 Object.assign(near,{moveVX:150,dx:0,dy:1});
 delete near.moveVY;
 let safetyTarget=null;
 g.keeperPassingLane=(p,target)=>{
  safetyTarget={x:target.x,y:target.y};
  return {clear:true,endpoint:320,interception:220};
 };
 assert.equal(g.rollKeeper(keeper),true);
 assert.deepEqual(safetyTarget,{x:near.x+21,y:near.y});
 assert.deepEqual({x:keeper.x+g.free[0].dx,y:keeper.y+g.free[0].dy},safetyTarget);
});
