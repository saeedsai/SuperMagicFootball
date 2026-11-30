'use strict';
const {test}=require('node:test');
const assert=require('node:assert/strict');
async function loadEngine(){const {loadAssetsFromNode}=await import('../src/assets.js');await loadAssetsFromNode();const {ENGINE}=await import('../src/modules/engine.js');return ENGINE;}
async function loadAI(){const {loadAssetsFromNode}=await import('../src/assets.js');await loadAssetsFromNode();const {AI}=await import('../src/modules/ai.js');return AI;}
function prepareEngine(ENGINE,defendingTeam,humans=0){
 const attackingTeam=1-defendingTeam,dir=attackingTeam===0?1:-1;
 const game=new ENGINE.GameEngine({halfSeconds:120});
 game.init({home:0,away:1,mode:'quick',humans});game.weather='Clear';
 const field=ENGINE.WORLD.field,x=field.x+field.w*.52,y=field.y+field.h*.5;
 const carrier=game.player(attackingTeam,3),runner=game.player(attackingTeam,4);
 const primary=game.player(defendingTeam,3),support=game.player(defendingTeam,4);
 const passer=game.player(defendingTeam,2),intended=game.player(defendingTeam,5);
 const keep=new Set([carrier,runner,primary,support,passer,intended]);
 for(const q of game.players)if(!keep.has(q)&&!q.keeper){q.down=true;q.stun=0;q.z=0;}
 Object.assign(carrier,{x,y,down:false,stun:0,z:0,action:'idle',actionTimer:0,moveVX:0,moveVY:0,aiTimer:0,aiTarget:null,aiAssistTarget:null,aiGiveAndGoRun:null,cd:0,trickCd:1});
 Object.assign(runner,{x:x+dir*300,y:y+160,down:false,stun:0,z:0,action:'idle',actionTimer:0,moveVX:dir*24,moveVY:0,aiTimer:0,aiTarget:null});
 Object.assign(primary,{x:x+dir*55,y:y-78,down:false,stun:0,z:0,action:'idle',actionTimer:0,moveVX:0,moveVY:0,aiTimer:0,aiTarget:null,aiAssistTarget:null,cd:1});
 Object.assign(support,{x:x-dir*150,y:y+20,down:false,stun:0,z:0,action:'idle',actionTimer:0,moveVX:0,moveVY:0,aiTimer:0,aiTarget:null,aiAssistTarget:null,cd:1});
 Object.assign(passer,{x:x-dir*300,y:y-300,down:true,stun:0,z:0});
 Object.assign(intended,{x:x-dir*200,y:y+300,down:true,stun:0,z:0});
 Object.assign(game.ball,{owner:null,pass:true,passFrom:passer.src.id,passTeam:defendingTeam,passTarget:intended.src.id,attacker:defendingTeam,lastTouchTeam:defendingTeam,x,y,z:8,vx:-dir*600,vy:0,vz:0,age:.18,canCollect:0,shot:null,strike:null,ordinaryShot:false});
 game.clock=10;game.take(carrier);
 return {game,carrier,runner,primary,support,field};
}
test('CPU retains a pressured first touch when no safe outlet exists, then resumes ordinary passing after the read window',async()=>{
 const ENGINE=await loadEngine(),originalRandom=Math.random;
 try{
  Math.random=()=>0;
  for(const defendingTeam of [0,1]){
   const f=prepareEngine(ENGINE,defendingTeam),{game,carrier,runner}=f;
   const x=carrier.x,y=carrier.y;runner.down=true;
   carrier.firstTouchControlTimer=0;carrier.firstTouchPressure=.8;carrier.firstTouchOutletReadTimer=.92;
   carrier.aiFirstTouchTarget=null;carrier.aiFirstTouchOutletUntil=game.clock+.92;
   carrier.aiAssistTarget=null;carrier.aiGiveAndGoRun=null;carrier.aiTimer=0;carrier.aiTarget=null;
   carrier.cd=0;carrier.trickCd=1;
   const expiry=carrier.aiFirstTouchOutletUntil,calls=[],originalPass=game.pass;
   game.pass=function(...args){calls.push(args);return false;};
   try{
    game.driveAI(carrier,.016);
    assert.equal(calls.length,0,'closed first-touch outlets must not trigger a generic pass on team '+defendingTeam);
    assert.equal(game.ball.owner,carrier,'CPU must retain possession on team '+defendingTeam);
    assert.ok(Math.hypot(carrier.moveVX||0,carrier.moveVY||0)>0,'existing carry escape should keep the CPU moving away from pressure on team '+defendingTeam);
    carrier.x=x;carrier.y=y;carrier.moveVX=0;carrier.moveVY=0;carrier.aiTimer=0;carrier.aiTarget=null;carrier.cd=0;carrier.trickCd=1;
    game.clock=expiry+.02;game.driveAI(carrier,.016);
    assert.equal(calls.length,1,'ordinary pass decisions resume after the bounded read window on team '+defendingTeam);
   }finally{game.pass=originalPass;}
  }
 }finally{Math.random=originalRandom;}
});

test('first-touch outlet checks the same capped receiver lead that GameEngine.pass will release',async()=>{
 const ENGINE=await loadEngine(),AI=await loadAI();
 for(const defendingTeam of [0,1]){
  const f=prepareEngine(ENGINE,defendingTeam),{game,carrier,runner,primary,support,field}=f;
  const dir=carrier.t===0?1:-1,bounds={xMin:field.x+24,xMax:field.x+field.w-24,
   yMin:field.y+24,yMax:field.y+field.h-24};
  Object.assign(carrier,{firstTouchControlTimer:0,firstTouchPressure:.8,firstTouchOutletReadTimer:.68});
  Object.assign(runner,{x:carrier.x+dir*400,y:carrier.y,down:false,stun:0,z:0,
   action:'idle',actionTimer:0,moveVX:0,moveVY:400,aiAssistTarget:null});
  Object.assign(primary,{x:carrier.x+dir*55,y:carrier.y-78,down:false,stun:0,z:0,
   action:'idle',actionTimer:0,slideTimer:0});
  Object.assign(support,{x:carrier.x+dir*370,y:carrier.y+115,down:false,stun:0,z:0,
   action:'idle',actionTimer:0,slideTimer:0});
  const stalePoint={x:runner.x,y:runner.y+32};
  const releaseLead=Math.max(.12,Math.min(.35,400/1400));
  const releasePoint={x:runner.x,y:runner.y+Math.min(65,400*releaseLead)};
  const staleGap=Math.hypot(support.x-stalePoint.x,support.y-stalePoint.y);
  const releaseGap=Math.hypot(support.x-releasePoint.x,support.y-releasePoint.y);
  assert.ok(staleGap>82&&releaseGap<82,JSON.stringify({defendingTeam,staleGap,releaseGap,stalePoint,releasePoint}));
  const blocked=AI.attackingFirstTouchOutlet(game.players,carrier.t,carrier,bounds);
  assert.equal(blocked,null,'a marker at the actual support-pass lead must close the outlet on team '+carrier.t);
  support.down=true;
  const safe=AI.attackingFirstTouchOutlet(game.players,carrier.t,carrier,bounds);
  assert.ok(safe,JSON.stringify({defendingTeam,safe}));
  assert.equal(safe.runner,runner);
  assert.equal(safe.target.x,releasePoint.x);
  assert.equal(safe.target.y,releasePoint.y);
 }
});

test('first-touch outlet projects outfield markers through their Agility-limited turn and preserves neutral, retreating and keeper fallbacks',async()=>{
 const ENGINE=await loadEngine(),AI=await loadAI();
 for(const defendingTeam of [0,1]){
  const f=prepareEngine(ENGINE,defendingTeam),{game,carrier,runner,primary,support,field}=f;
  const dir=carrier.t===0?1:-1,bounds={xMin:field.x+24,xMax:field.x+field.w-24,yMin:field.y+24,yMax:field.y+field.h-24};
  Object.assign(carrier,{firstTouchControlTimer:0,firstTouchPressure:.8,firstTouchOutletReadTimer:.68});
  Object.assign(runner,{x:carrier.x,y:carrier.y+400,down:false,stun:0,z:0,action:'idle',actionTimer:0,
   moveVX:dir*220,moveVY:0,dx:dir,dy:0,aiAssistTarget:null,firstTouchControlTimer:0});
  Object.assign(primary,{x:carrier.x+dir*55,y:carrier.y-160,down:false,stun:0,z:0,action:'idle',actionTimer:0,
   moveVX:0,moveVY:0,slideTimer:0});
  support.down=true;
  const open=AI.attackingFirstTouchOutlet(game.players,carrier.t,carrier,bounds);
  assert.ok(open&&open.runner===runner,JSON.stringify({defendingTeam,open}));
  Object.assign(support,{x:open.target.x+dir*110,y:open.target.y-20,down:false,stun:0,z:0,action:'idle',actionTimer:0,
   moveVX:0,moveVY:150,dx:-dir,dy:0,aiAssistTarget:null});
  support.src.agility=1;
  const lowAgility=AI.attackingFirstTouchOutlet(game.players,carrier.t,carrier,bounds);
  assert.ok(lowAgility&&lowAgility.runner===runner,JSON.stringify({defendingTeam,lowAgility}));
  support.src.agility=100;
  const highAgility=AI.attackingFirstTouchOutlet(game.players,carrier.t,carrier,bounds);
  assert.equal(highAgility,null,JSON.stringify({defendingTeam,highAgility}));
  support.dx=NaN;support.dy=NaN;
  const neutral=AI.attackingFirstTouchOutlet(game.players,carrier.t,carrier,bounds);
  assert.ok(neutral&&neutral.runner===runner,JSON.stringify({defendingTeam,neutral}));
  support.dx=dir;support.dy=0;
  const turningAway=AI.attackingFirstTouchOutlet(game.players,carrier.t,carrier,bounds);
  assert.ok(turningAway&&turningAway.runner===runner,JSON.stringify({defendingTeam,turningAway}));
  support.down=true;
  const keeper=game.players.find(q=>q.t!==carrier.t&&q.keeper);
  Object.assign(keeper,{x:open.target.x+dir*110,y:open.target.y-20,down:false,stun:0,z:0,action:'idle',actionTimer:0,
   moveVX:0,moveVY:150,dx:-dir,dy:0});
  keeper.src.agility=100;
  const keeperLinear=AI.attackingFirstTouchOutlet(game.players,carrier.t,carrier,bounds);
  assert.ok(keeperLinear&&keeperLinear.runner===runner,JSON.stringify({defendingTeam,keeperLinear}));
 }
});

test('first-touch escape projects a defender turn before choosing the settling-touch diagonal',async()=>{
 const AI=await loadAI();
 for(const team of [0,1]){
  const dir=team===0?1:-1,carrier={t:team,x:1000,y:700,keeper:false,down:false,stun:0,z:0,
   firstTouchControlTimer:.16,firstTouchPressure:.8,src:{dribbling:50},action:'idle'};
  const bounds={xMin:0,xMax:2200,yMin:0,yMax:1500};
  const makeDefender=(agility,dx=-dir*.46,dy=.86)=>({
   t:1-team,x:carrier.x+dir*93,y:carrier.y+6,keeper:false,down:false,stun:0,z:0,
   action:'idle',actionTimer:0,moveVX:-dir*180,moveVY:-146,dx,dy,src:{agility}
  });
  const low=AI.attackingFirstTouchEscape([carrier,makeDefender(1)],team,carrier,bounds,.16);
  const high=AI.attackingFirstTouchEscape([carrier,makeDefender(100)],team,carrier,bounds,.16);
  const neutral=AI.attackingFirstTouchEscape([carrier,makeDefender(100,NaN,NaN)],team,carrier,bounds,.16);
  const away=AI.attackingFirstTouchEscape([carrier,makeDefender(100,dir,0)],team,carrier,bounds,.16);
  assert.ok(low&&high,JSON.stringify({team,low,high}));
  assert.equal(low.x,carrier.x+dir*72);
  assert.equal(low.y,carrier.y+78,'low-Agility cross-track momentum leaves the lower diagonal open');
  assert.equal(high.x,carrier.x+dir*72);
  assert.equal(high.y,carrier.y-78,'high-Agility turn-in closes the lower diagonal, so CPU selects the opposite lane');
  assert.deepEqual(neutral,low,'neutral steering retains the exact linear fallback');
  assert.deepEqual(away,low,'turning away retains the previously safe diagonal');
 }
});

test('pressured first-touch outlet prefers the receiver with an open next-touch escape lane',async()=>{
 const ENGINE=await loadEngine(),AI=await loadAI();
 for(const defendingTeam of [0,1]){
  const f=prepareEngine(ENGINE,defendingTeam),{game,carrier,runner,primary,support,field}=f;
  const dir=carrier.t===0?1:-1,alternate=game.player(carrier.t,5);
  const extra=game.player(defendingTeam,2),unused=game.player(defendingTeam,5);
  const x=carrier.x,y=carrier.y,targetA={x:x+dir*350,y:y-180},targetB={x:x+dir*350,y:y+180};
  Object.assign(carrier,{firstTouchControlTimer:0,firstTouchPressure:.8,firstTouchOutletReadTimer:.68});
  const ready=(p,point)=>Object.assign(p,{x:point.x,y:point.y,down:false,stun:0,z:0,
   action:'idle',actionTimer:0,slideTimer:0,moveVX:0,moveVY:0,dx:0,dy:0,
   aiAssistTarget:null,firstTouchControlTimer:0,shotImpactKnockdownPending:0,
   shotImpactKnockdownTimer:0,shotImpactRiseTimer:0});
  ready(runner,targetA);ready(alternate,targetB);
  runner.src.dribbling=alternate.src.dribbling=50;
  runner.src.agility=alternate.src.agility=50;
  ready(primary,{x:x+dir*55,y:y+150});
  ready(support,{x:targetA.x+dir*50,y:targetA.y+70});
  ready(extra,{x:targetB.x+dir*50,y:targetB.y+70});
  ready(unused,{x:targetB.x+dir*50,y:targetB.y-70});
  const selected=AI.attackingFirstTouchOutlet(game.players,carrier.t,carrier,
   {xMin:field.x+24,xMax:field.x+field.w-24,yMin:field.y+24,yMax:field.y+field.h-24});
  assert.ok(selected,JSON.stringify({defendingTeam,selected}));
  assert.equal(selected.runner,runner,'the receiver with one clear settling-touch lane should beat the equally safe receiver screened on all three lanes for team '+carrier.t);
 }
});

test('second defender shades the most open first-touch settling lane and keeps the midpoint when all lanes are screened',async()=>{
 const ENGINE=await loadEngine(),AI=await loadAI();
 for(const defendingTeam of [0,1]){
  const f=prepareEngine(ENGINE,defendingTeam),{game,carrier,runner,primary,support,field}=f;
  const passer=game.player(defendingTeam,2),intended=game.player(defendingTeam,5);
  const dir=carrier.t===0?1:-1,bounds={xMin:field.x+24,xMax:field.x+field.w-24,
   yMin:field.y+24,yMax:field.y+field.h-24};
  Object.assign(carrier,{firstTouchControlTimer:0,firstTouchPressure:.8,firstTouchOutletReadTimer:.68,hideBallTimer:0});
  runner.src={...runner.src,dribbling:50};
  Object.assign(runner,{x:carrier.x+dir*300,y:carrier.y,down:false,stun:0,z:0,action:'idle',
   actionTimer:0,slideTimer:0,moveVX:0,moveVY:0,aiAssistTarget:null,aiGiveAndGoRun:null});
  const future={x:runner.x,y:runner.y};
  const ready=(p,point)=>Object.assign(p,{x:point.x,y:point.y,down:false,stun:0,z:0,
   action:'idle',actionTimer:0,slideTimer:0,moveVX:0,moveVY:0,aiAssistTarget:null,
   aiGiveAndGoRun:null,aiFirstTouchTarget:null});
  ready(primary,{x:carrier.x+dir*55,y:carrier.y-78});
  ready(passer,{x:future.x+dir*88,y:future.y-41});
  intended.down=true;
  ready(support,{x:carrier.x+dir*90,y:carrier.y+180});
  const open=AI.defensiveFirstTouchOutletCoverTarget(defendingTeam,carrier,game.players,bounds,support,primary,null);
  assert.ok(open&&open.runner===runner,JSON.stringify({defendingTeam,open}));
  assert.ok(dir*(open.target.x-future.x)>20&&open.target.y>future.y+20,
   'support defender should shade the only open lower diagonal on team '+defendingTeam+': '+JSON.stringify(open));
  ready(intended,{x:future.x+dir*42,y:future.y+106});
  const screened=AI.defensiveFirstTouchOutletCoverTarget(defendingTeam,carrier,game.players,bounds,support,primary,null);
  assert.ok(screened&&screened.runner===runner,JSON.stringify({defendingTeam,screened}));
  assert.ok(Math.abs(screened.target.x-(carrier.x+dir*150))<1&&Math.abs(screened.target.y-carrier.y)<1,
   'when all three settling lanes are screened, retain the established pass-midpoint cover on team '+defendingTeam+': '+JSON.stringify(screened));
 }
});


test('one-touch first-touch outlet is restricted to the final 80 ms and rejects a covered return lane',async()=>{
 const ENGINE=await loadEngine(),AI=await loadAI();
 for(const defendingTeam of [0,1]){
  const f=prepareEngine(ENGINE,defendingTeam),{game,carrier,runner,support,field}=f;
  const dir=carrier.t===0?1:-1,bounds={xMin:field.x+24,xMax:field.x+field.w-24,yMin:field.y+24,yMax:field.y+field.h-24};
  carrier.firstTouchControlTimer=.05;carrier.firstTouchControlDuration=.25;
  assert.equal(AI.attackingFirstTouchOutlet(game.players,carrier.t,carrier,bounds),null);
  const safe=AI.attackingFirstTouchOutlet(game.players,carrier.t,carrier,bounds,null,true);
  assert.ok(safe&&safe.runner===runner,JSON.stringify({defendingTeam,safe}));
  carrier.firstTouchControlTimer=.081;
  assert.equal(AI.attackingFirstTouchOutlet(game.players,carrier.t,carrier,bounds,null,true),null);
  carrier.firstTouchControlTimer=.05;
  Object.assign(support,{x:carrier.x+dir*150,y:carrier.y+80,down:false,stun:0,z:0,action:'idle',actionTimer:0,moveVX:0,moveVY:0,aiAssistTarget:null});
  assert.equal(AI.attackingFirstTouchOutlet(game.players,carrier.t,carrier,bounds,null,true),null);
 }
});

test('CPU redirects a pressured low-pass first touch to a safe outlet only in the final 80 ms',async()=>{
 const ENGINE=await loadEngine(),originalRandom=Math.random;
 try{
  for(const defendingTeam of [0,1]){
   const run=(timer,blocked=false)=>{
    const f=prepareEngine(ENGINE,defendingTeam),{game,carrier,runner,support}=f,dir=carrier.t===0?1:-1;
    carrier.firstTouchControlTimer=timer;carrier.firstTouchControlDuration=.25;
    if(carrier.aiFirstTouchTarget)carrier.aiFirstTouchTarget.expires=game.clock+.25;
    carrier.aiFirstTouchOutletUntil=game.clock+.9;carrier.aiTimer=0;carrier.aiTarget=null;carrier.cd=0;carrier.trickCd=1;
    if(blocked)Object.assign(support,{x:carrier.x+dir*150,y:carrier.y+80,down:false,stun:0,z:0,action:'idle',actionTimer:0,moveVX:0,moveVY:0,aiAssistTarget:null});
    const start=game.events.length;Math.random=()=>0;game.driveAI(carrier,.016);
    const intent=game.events.slice(start).find(event=>event?.type==='passIntent');
    return {game,carrier,runner,intent};
   };
   const safe=run(.05,false);assert.equal(safe.intent?.target,safe.runner.src.id);
   assert.equal(safe.game.ball.passTarget,safe.runner.src.id);assert.equal(safe.game.ball.owner,null);
   const early=run(.12,false);assert.equal(early.intent,undefined);assert.equal(early.game.ball.owner,early.carrier);
   const blocked=run(.05,true);assert.equal(blocked.intent,undefined);assert.equal(blocked.game.ball.owner,blocked.carrier);
  }
 }finally{Math.random=originalRandom;}
});

test('selected human first-touch control never auto-releases the CPU one-touch outlet',async()=>{
 const ENGINE=await loadEngine(),originalRandom=Math.random;
 try{
  const f=prepareEngine(ENGINE,1,1),{game,carrier}=f;
  assert.equal(game.inControl(carrier.t),true);game.controlled[carrier.t]=carrier.i;
  carrier.firstTouchControlTimer=.05;carrier.firstTouchControlDuration=.25;
  carrier.aiFirstTouchTarget={x:carrier.x+72,y:carrier.y+78,expires:game.clock+.25};
  carrier.aiTimer=0;carrier.aiTarget=null;carrier.cd=0;carrier.trickCd=1;
  const start=game.events.length;Math.random=()=>0;game.driveAI(carrier,.016);
  assert.equal(game.events.slice(start).some(event=>event?.type==='passIntent'),false);
  assert.equal(game.ball.owner,carrier);assert.equal(game.controlledPlayer(carrier.t),carrier);
 }finally{Math.random=originalRandom;}
});


test('CPU releases a validated one-touch through ball from a pressured first touch only in the final 80 ms',async()=>{
 const ENGINE=await loadEngine(),AI=await loadAI(),originalRandom=Math.random;
 const configure=(defendingTeam,timer,humans=0)=>{
  const f=prepareEngine(ENGINE,defendingTeam,humans);
  const {game,carrier,runner,primary,support,field}=f,dir=carrier.t===0?1:-1;
  Object.assign(carrier,{firstTouchControlTimer:timer,firstTouchControlDuration:.25,firstTouchPressure:.8,
   firstTouchOutletReadTimer:.68,aiFirstTouchOutletUntil:game.clock+.68,
   aiFirstTouchTarget:{x:carrier.x+dir*72,y:carrier.y+78,expires:game.clock+.25},
   aiTimer:0,aiTarget:null,cd:0,trickCd:1});
  Object.assign(runner,{x:carrier.x+dir*100,y:carrier.y+240,down:false,stun:0,z:0,
   action:'idle',actionTimer:0,slideTimer:0,moveVX:dir*200,moveVY:-160,dx:dir,dy:-.8,
   aiTimer:0,aiTarget:null,aiAssistTarget:null,firstTouchControlTimer:0});
  Object.assign(primary,{x:carrier.x+dir*55,y:carrier.y-78,down:false,stun:0,z:0,
   action:'idle',actionTimer:0,slideTimer:0,moveVX:0,moveVY:0,aiTarget:null,cd:1});
  Object.assign(support,{x:carrier.x-dir*150,y:carrier.y+20,down:false,stun:0,z:0,
   action:'idle',actionTimer:0,slideTimer:0,moveVX:0,moveVY:0,aiTarget:null,cd:1});
  return {...f,bounds:{xMin:field.x+24,xMax:field.x+field.w-24,yMin:field.y+24,yMax:field.y+field.h-24}};
 };
 try{
  for(const defendingTeam of [0,1]){
   const safe=configure(defendingTeam,.05),{game,carrier,runner,bounds}=safe;
   const run=AI.attackingSupportRun(game.players,carrier.t,carrier,null,bounds);
   const through=AI.attackingThroughBall(game.players,carrier.t,carrier,run);
   assert.ok(through&&through.runner===runner,JSON.stringify({defendingTeam,run,through}));
   const start=game.events.length;
   Math.random=()=>0;game.driveAI(carrier,.016);Math.random=originalRandom;
   const intent=game.events.slice(start).find(event=>event?.type==='passIntent');
   assert.equal(intent?.mode,'throughBall','the final-window release should use the validated forward pocket on team '+carrier.t);
   assert.equal(intent?.target,runner.src.id);
   assert.equal(intent?.loft,'through');
   assert.equal(game.ball.passTarget,runner.src.id);
   assert.equal(game.ball.owner,null);
   const early=configure(defendingTeam,.081),earlyStart=early.game.events.length;
   Math.random=()=>0;early.game.driveAI(early.carrier,.016);Math.random=originalRandom;
   const earlyIntent=early.game.events.slice(earlyStart).find(event=>event?.type==='passIntent');
   assert.equal(earlyIntent,undefined,'the through ball must not release before the final 80 ms on team '+early.carrier.t);
   assert.equal(early.game.ball.owner,early.carrier);
  }
  const human=configure(1,.05,1);
  human.game.controlled[0]=human.carrier.i;
  const run=AI.attackingSupportRun(human.game.players,0,human.carrier,
   human.game.controlledPlayer(0),human.bounds);
  const through=AI.attackingThroughBall(human.game.players,0,human.carrier,run);
  assert.ok(through&&through.runner===human.runner,JSON.stringify({run,through}));
  const start=human.game.events.length;
  Math.random=()=>0;human.game.driveAI(human.carrier,.016);Math.random=originalRandom;
  assert.equal(human.game.events.slice(start).some(event=>event?.type==='passIntent'),false);
  assert.equal(human.game.ball.owner,human.carrier);
  assert.equal(human.game.controlledPlayer(0),human.carrier);
 }finally{Math.random=originalRandom;}
});


test('pressured first-touch outlet breaks equal-safety ties toward a receiver already facing goal',async()=>{
 const ENGINE=await loadEngine(),AI=await loadAI();
 for(const defendingTeam of [0,1]){
  const f=prepareEngine(ENGINE,defendingTeam),{game,carrier,runner,primary,support,field}=f;
  const dir=carrier.t===0?1:-1,alternate=game.player(carrier.t,5);
  const target={x:carrier.x+dir*350,y:carrier.y+160};
  const ready=(p,face)=>Object.assign(p,{x:target.x,y:target.y,down:false,stun:0,z:0,
   action:'idle',actionTimer:0,slideTimer:0,moveVX:0,moveVY:0,dx:0,dy:0,
   aiAssistTarget:null,firstTouchControlTimer:0,face});
  ready(runner,-dir);ready(alternate,dir);
  runner.src.dribbling=alternate.src.dribbling=50;
  runner.src.agility=alternate.src.agility=50;
  Object.assign(primary,{x:carrier.x+dir*55,y:carrier.y-78,down:false,stun:0,z:0,
   action:'idle',actionTimer:0,slideTimer:0,moveVX:0,moveVY:0});
  Object.assign(support,{x:carrier.x-dir*150,y:carrier.y+20,down:false,stun:0,z:0,
   action:'idle',actionTimer:0,slideTimer:0,moveVX:0,moveVY:0});
  Object.assign(carrier,{firstTouchControlTimer:0,firstTouchPressure:.8,firstTouchOutletReadTimer:.68});
  const bounds={xMin:field.x+24,xMax:field.x+field.w-24,yMin:field.y+24,yMax:field.y+field.h-24};
  const selected=AI.attackingFirstTouchOutlet(game.players,carrier.t,carrier,bounds);
  assert.ok(selected,JSON.stringify({defendingTeam,selected}));
  assert.equal(selected.runner,alternate,
   'the equally safe forward-facing teammate should win the bounded outlet tie-break on team '+carrier.t);
 }
});
