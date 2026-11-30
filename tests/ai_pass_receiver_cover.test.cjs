'use strict';
const {test}=require('node:test');const assert=require('node:assert/strict');
async function loadModules(){const {loadAssetsFromNode}=await import('../src/assets.js');await loadAssetsFromNode();const [{AI},{ENGINE}]=await Promise.all([import('../src/modules/ai.js'),import('../src/modules/engine.js')]);return {AI,ENGINE};}
const bounds={xMin:24,xMax:976,yMin:24,yMax:576};
const player=(name,t,x,y,extra={})=>({name,t,keeper:false,x,y,z:0,stun:0,down:false,moveVX:0,moveVY:0,action:'idle',actionTimer:0,src:{id:name},...extra});
function fixture(team){const attacking=1-team,dir=attacking===0?1:-1,receiver=player('receiver-'+team,attacking,500,300),ball={owner:null,pass:true,passTeam:attacking,passTarget:receiver.src.id,attacker:attacking,x:receiver.x-dir*180,y:receiver.y,z:8,vx:dir*600,vy:0,vz:40,age:.15,shot:null,strike:null,ordinaryShot:false};return {attacking,dir,receiver,ball,players:[receiver]};}
test('targeted low passes reserve a mirrored final-lane screen for the second defender',async()=>{const {AI}=await loadModules();for(const team of [0,1]){const f=fixture(team),point=AI.defensivePassReceiverCoverTarget(team,f.ball,f.players,bounds);assert.ok(point,JSON.stringify({team,point}));assert.ok(team===0?point.x>f.receiver.x:point.x<f.receiver.x);assert.ok(Math.abs(point.y-f.receiver.y)<2);assert.ok(point.x>=bounds.xMin&&point.x<=bounds.xMax);assert.ok(point.y>=bounds.yMin&&point.y<=bounds.yMax);assert.ok(Math.hypot(point.x-f.ball.x,point.y-f.ball.y)>38);assert.ok(Math.hypot(point.x-f.receiver.x,point.y-f.receiver.y)>34);}});
test('cover predicts receiver movement with a bounded lead and respects pitch edges',async()=>{const {AI}=await loadModules(),f=fixture(1);f.receiver.moveVX=1800;f.receiver.moveVY=900;const point=AI.defensivePassReceiverCoverTarget(1,f.ball,f.players,bounds);assert.ok(point);assert.ok(point.x>=bounds.xMin+22&&point.x<=bounds.xMax-22);assert.ok(point.y>=bounds.yMin+23&&point.y<=bounds.yMax-23);assert.ok(Math.abs(point.x-f.receiver.x)<120);assert.ok(Math.abs(point.y-f.receiver.y)<120);});
test('cover rejects high, long, stale, owned, untargeted and wrong-team balls',async()=>{const {AI}=await loadModules(),f=fixture(0);assert.ok(AI.defensivePassReceiverCoverTarget(0,f.ball,f.players,bounds));assert.equal(AI.defensivePassReceiverCoverTarget(0,{...f.ball,vz:180},f.players,bounds),null);assert.equal(AI.defensivePassReceiverCoverTarget(0,{...f.ball,z:90},f.players,bounds),null);assert.equal(AI.defensivePassReceiverCoverTarget(0,{...f.ball,age:2.5},f.players,bounds),null);assert.equal(AI.defensivePassReceiverCoverTarget(0,{...f.ball,owner:{}},f.players,bounds),null);assert.equal(AI.defensivePassReceiverCoverTarget(0,{...f.ball,passTarget:null},f.players,bounds),null);assert.equal(AI.defensivePassReceiverCoverTarget(1,f.ball,f.players,bounds),null);assert.equal(AI.defensivePassReceiverCoverTarget(0,{...f.ball,passTeam:0},f.players,bounds),null);});
test('targeted pass cover rejects a ball already beyond each playable margin',async()=>{
 const {AI}=await loadModules();
 for(const team of [0,1]){
  const f=fixture(team),dir=team===0?-1:1;
  const cases=[
   {name:'attacking x edge',x:dir<0?bounds.xMax-23:bounds.xMin+23,y:300,
    receiverX:(dir<0?bounds.xMax-23:bounds.xMin+23)+dir*180,receiverY:300,vx:dir*600,vy:0},
   {name:'top edge',x:500,y:bounds.yMin+23,receiverX:500+dir*180,
    receiverY:bounds.yMin+113,vx:dir*600,vy:0},
   {name:'bottom edge',x:500,y:bounds.yMax-23,receiverX:500+dir*180,
    receiverY:bounds.yMax-113,vx:dir*600,vy:0}
  ];
  for(const edge of cases){
   f.receiver.x=edge.receiverX;f.receiver.y=edge.receiverY;
   const ball={...f.ball,x:edge.x,y:edge.y,vx:edge.vx,vy:edge.vy};
   assert.equal(AI.defensivePassReceiverCoverTarget(team,ball,f.players,bounds),null,
    JSON.stringify({team,edge:edge.name,ball,receiver:f.receiver}));
  }
 }
});
test('targeted pass cover rejects projected receiver arrivals beyond each playable margin',async()=>{
 const {AI}=await loadModules();
 for(const team of [0,1]){
  const f=fixture(team),cases=[
   {name:'left',ballX:80,ballY:300,receiverX:50,receiverY:420,vx:-170,vy:600,axis:'x',side:'min'},
   {name:'right',ballX:920,ballY:300,receiverX:950,receiverY:420,vx:170,vy:600,axis:'x',side:'max'},
   {name:'top',ballX:320,ballY:80,receiverX:440,receiverY:50,vx:600,vy:-170,axis:'y',side:'min'},
   {name:'bottom',ballX:320,ballY:520,receiverX:440,receiverY:550,vx:600,vy:170,axis:'y',side:'max'}
  ];
  for(const edge of cases){
   f.receiver.x=edge.receiverX;f.receiver.y=edge.receiverY;
   const ball={...f.ball,x:edge.ballX,y:edge.ballY,vx:edge.vx,vy:edge.vy};
   assert.ok(ball.x>=bounds.xMin+24&&ball.x<=bounds.xMax-24&&
    ball.y>=bounds.yMin+24&&ball.y<=bounds.yMax-24,'the pass starts inside the playable margin');
   const speedSquared=ball.vx*ball.vx+ball.vy*ball.vy;
   const time=((f.receiver.x-ball.x)*ball.vx+(f.receiver.y-ball.y)*ball.vy)/speedSquared;
   const ballAt={x:ball.x+ball.vx*time,y:ball.y+ball.vy*time};
   const edgeValue=edge.axis==='x'?ballAt.x:ballAt.y;
   const limit=edge.axis==='x'?(edge.side==='min'?bounds.xMin+24:bounds.xMax-24):
    (edge.side==='min'?bounds.yMin+24:bounds.yMax-24);
   assert.ok(edge.side==='min'?edgeValue<limit:edgeValue>limit,
    JSON.stringify({team,edge:edge.name,ballAt,limit}));
   assert.equal(AI.defensivePassReceiverCoverTarget(team,ball,f.players,bounds),null,
    JSON.stringify({team,edge:edge.name,ballAt,receiver:f.receiver}));
  }
  const boundary=fixture(team);
  boundary.receiver.x=440;boundary.receiver.y=bounds.yMin+24;
  const exactInside={...boundary.ball,x:260,y:bounds.yMin+24,vx:900,vy:0};
  assert.ok(AI.defensivePassReceiverCoverTarget(team,exactInside,boundary.players,bounds),
   'an arrival exactly on the playable margin remains eligible');
 }
});
test('cover ignores unavailable receivers and passes travelling away from their target',async()=>{const {AI}=await loadModules(),f=fixture(0);f.receiver.down=true;assert.equal(AI.defensivePassReceiverCoverTarget(0,f.ball,f.players,bounds),null);f.receiver.down=false;f.receiver.stun=.2;assert.equal(AI.defensivePassReceiverCoverTarget(0,f.ball,f.players,bounds),null);f.receiver.stun=0;f.receiver.z=28;assert.equal(AI.defensivePassReceiverCoverTarget(0,f.ball,f.players,bounds),null);f.receiver.z=0;f.receiver.action='slide';f.receiver.actionTimer=.2;assert.equal(AI.defensivePassReceiverCoverTarget(0,f.ball,f.players,bounds),null);f.receiver.action='idle';f.receiver.actionTimer=0;assert.equal(AI.defensivePassReceiverCoverTarget(0,{...f.ball,vx:600},f.players,bounds),null);assert.equal(AI.defensivePassReceiverCoverTarget(0,{...f.ball,vy:600},f.players,bounds),null);});
test('engine sends the second defender to the pass lane while the primary keeps chasing the ball',async()=>{
 const {AI,ENGINE}=await loadModules();
 for(const defendingTeam of [0,1]){
  const attackingTeam=1-defendingTeam,dir=attackingTeam===0?1:-1,game=new ENGINE.GameEngine({halfSeconds:120});
  game.init({home:0,away:1,mode:'quick',humans:0});
  const receiver=game.player(attackingTeam,3),primary=game.player(defendingTeam,3),support=game.player(defendingTeam,4);
  const field=ENGINE.WORLD.field,boundsNow={xMin:field.x+24,xMax:field.x+field.w-24,yMin:field.y+24,yMax:field.y+field.h-24};
  const receiverX=field.x+field.w*.55+(attackingTeam===0?110:-110),y=field.y+field.h*.5,ballX=receiverX-dir*180;
  Object.assign(receiver,{x:receiverX,y,z:0,stun:0,down:false,action:'idle',actionTimer:0,moveVX:0,moveVY:0});
  for(const q of game.players){if(q===receiver||q===primary||q===support||q.keeper)continue;q.down=true;q.stun=0;q.z=0;}
  Object.assign(primary,{x:ballX-dir*5,y,down:false,stun:0,z:0,action:'idle',actionTimer:0,aiAssistTarget:null,aiTimer:0,aiTarget:null});
  Object.assign(game.ball,{owner:null,pass:true,passTeam:attackingTeam,passTarget:receiver.src.id,attacker:attackingTeam,
   lastTouchTeam:attackingTeam,x:ballX,y,z:8,vx:dir*600,vy:0,vz:40,age:.15,shot:null,strike:null,ordinaryShot:false});
  game.clock=.2;
  const legacy=AI.defensivePassReceiverCoverTarget(defendingTeam,game.ball,game.players,boundsNow);
  assert.ok(legacy,JSON.stringify({defendingTeam,legacy,ball:game.ball}));
  Object.assign(support,{x:legacy.x,y:legacy.y,down:false,stun:0,z:0,action:'idle',actionTimer:0,
   aiAssistTarget:null,aiTimer:0,aiTarget:null});
  const ai=AI.aiTuning(game.cpuLevel(support)),style=game.options.aiStyle||'Balanced';
  const styleSpeed=defendingTeam===1?(style==='Aggressive'?1.09:style==='Defensive'?.96:1):1;
  const speed=game.playerSpeed(support)*ai.speed*styleSpeed*(game.terrain==='Sand'?.75:1);
  const expected=AI.defensivePassReceiverCoverTarget(defendingTeam,game.ball,game.players,boundsNow,support,speed,ai.reaction);
  assert.ok(expected,JSON.stringify({defendingTeam,expected,ball:game.ball,support}));
  game.driveAI(support,.016);
  assert.ok(Math.abs(support.aiTarget.x-expected.x)<1,JSON.stringify({defendingTeam,expected,actual:support.aiTarget}));
  assert.ok(Math.abs(support.aiTarget.y-expected.y)<1);
  game.driveAI(primary,.016);
  assert.ok(Math.hypot(primary.aiTarget.x-game.ball.x,primary.aiTarget.y-game.ball.y)<80,
   'primary defender must continue to pursue the moving ball');
 }
});

test('reachable moving-receiver cover chooses an earlier grounded interception point in both directions',async()=>{
 const {AI}=await loadModules();
 for(const team of [0,1]){
  const f=fixture(team);
  f.receiver.moveVX=f.dir*180;f.receiver.moveVY=120;
  const support=player('reachable-support-'+team,team,f.ball.x+f.dir*126,f.ball.y+12.6);
  const legacy=AI.defensivePassReceiverCoverTarget(team,f.ball,f.players,bounds);
  const point=AI.defensivePassReceiverCoverTarget(team,f.ball,f.players,bounds,support,320,.2);
  assert.ok(legacy&&point,JSON.stringify({team,legacy,point}));
  const progress=(point.x-f.ball.x)*f.dir;
  const legacyProgress=(legacy.x-f.ball.x)*f.dir;
  assert.ok(progress<legacyProgress-35,JSON.stringify({team,progress,legacyProgress,point,legacy}));
  assert.ok(Math.hypot(point.x-support.x,point.y-support.y)<30,
   'the selected point must be reachable using the supplied movement speed');
  assert.ok(point.x>=bounds.xMin&&point.x<=bounds.xMax);
  assert.ok(point.y>=bounds.yMin&&point.y<=bounds.yMax);
 }
});
test('distant, slow or unavailable support defenders retain the conservative legacy screen',async()=>{
 const {AI}=await loadModules(),f=fixture(0);
 f.receiver.moveVX=f.dir*180;f.receiver.moveVY=120;
 const legacy=AI.defensivePassReceiverCoverTarget(0,f.ball,f.players,bounds);
 const distant=player('distant-support',0,f.ball.x-f.dir*260,f.ball.y+210);
 assert.deepEqual(AI.defensivePassReceiverCoverTarget(0,f.ball,f.players,bounds,distant,120,.2),legacy);
 for(const patch of [{down:true},{stun:.2},{z:28},{action:'slide',actionTimer:.2}]){
  assert.deepEqual(AI.defensivePassReceiverCoverTarget(0,f.ball,f.players,bounds,{...distant,...patch},320,.2),legacy,
   'unavailable support state '+JSON.stringify(patch));
 }
});
test('engine assigns a reachable early pass interception to the second defender while the primary keeps pressing',async()=>{
 const {AI,ENGINE}=await loadModules();
 for(const defendingTeam of [0,1]){
  const attackingTeam=1-defendingTeam,dir=attackingTeam===0?1:-1;
  const game=new ENGINE.GameEngine({halfSeconds:120});
  game.init({home:0,away:1,mode:'quick',humans:0});
  const receiver=game.player(attackingTeam,3),primary=game.player(defendingTeam,3),support=game.player(defendingTeam,4);
  const field=ENGINE.WORLD.field,boundsNow={xMin:field.x+24,xMax:field.x+field.w-24,yMin:field.y+24,yMax:field.y+field.h-24};
  const receiverX=field.x+field.w*.55+(attackingTeam===0?110:-110),y=field.y+field.h*.5,ballX=receiverX-dir*180;
  Object.assign(receiver,{x:receiverX,y,z:0,stun:0,down:false,action:'idle',actionTimer:0,slideTimer:0,
   moveVX:dir*180,moveVY:120,shotImpactKnockdownPending:0,shotImpactKnockdownTimer:0,shotImpactRiseTimer:0});
  for(const q of game.players)if(q!==receiver&&q!==primary&&q!==support&&!q.keeper){q.down=true;q.stun=1;}
  Object.assign(primary,{x:ballX-dir*5,y,down:false,stun:0,z:0,action:'idle',actionTimer:0,slideTimer:0,
   shotImpactKnockdownPending:0,shotImpactKnockdownTimer:0,shotImpactRiseTimer:0,aiAssistTarget:null,aiTimer:0,aiTarget:null});
  Object.assign(game.ball,{owner:null,pass:true,passTeam:attackingTeam,passTarget:receiver.src.id,attacker:attackingTeam,
   lastTouchTeam:attackingTeam,x:ballX,y,z:8,vx:dir*600,vy:0,vz:40,age:.15,shot:null,strike:null,ordinaryShot:false});
  Object.assign(support,{x:ballX+dir*126,y:y+12.6,down:false,stun:0,z:0,action:'idle',actionTimer:0,slideTimer:0,
   moveVX:0,moveVY:0,shotImpactKnockdownPending:0,shotImpactKnockdownTimer:0,shotImpactRiseTimer:0,
   aiAssistTarget:null,aiTimer:0,aiTarget:null});
  game.clock=.2;
  const ai=AI.aiTuning(game.cpuLevel(support)),style=game.options.aiStyle||'Balanced';
  const styleSpeed=defendingTeam===1?(style==='Aggressive'?1.09:style==='Defensive'?.96:1):1;
  const speed=game.playerSpeed(support)*ai.speed*styleSpeed*(game.terrain==='Sand'?.75:1);
  const expected=AI.defensivePassReceiverCoverTarget(defendingTeam,game.ball,game.players,boundsNow,support,speed,ai.reaction);
  assert.ok(expected,JSON.stringify({defendingTeam,ball:game.ball,support}));
  game.driveAI(support,.016);
  assert.ok(Math.abs(support.aiTarget.x-expected.x)<1,JSON.stringify({defendingTeam,expected,actual:support.aiTarget}));
  assert.ok(Math.abs(support.aiTarget.y-expected.y)<1);
  game.driveAI(primary,.016);
  assert.ok(Math.hypot(primary.aiTarget.x-game.ball.x,primary.aiTarget.y-game.ball.y)<80,
   'primary defender must continue pursuing the live ball');
 }
});


test('ground-pass interception reaction scales with defender Defence while average and invalid stats preserve the baseline',async()=>{
 const {AI}=await loadModules();
 for(const team of [0,1]){
  const f=fixture(team);f.receiver.moveVX=f.dir*180;f.receiver.moveVY=120;
  const support=player('defence-read-'+team,team,f.ball.x+f.dir*90,f.ball.y+12.6);
  const targetFor=defence=>{if(defence===null)delete support.src.defence;else support.src.defence=defence;return AI.defensivePassReceiverCoverTarget(team,f.ball,f.players,bounds,support,320,.2);};
  const legacy=targetFor(null),average=targetFor(50),elite=targetFor(100),low=targetFor(1);
  assert.ok(legacy&&average&&elite&&low,JSON.stringify({team,legacy,average,elite,low}));
  assert.deepEqual(average,legacy,'average Defence must preserve the previous target exactly');
  const progress=point=>(point.x-f.ball.x)*f.dir;
  assert.ok(progress(elite)<progress(average)-2,JSON.stringify({team,elite,average}));
  assert.ok(progress(low)>progress(average)+2,JSON.stringify({team,low,average}));
  assert.deepEqual(targetFor(NaN),average,'missing/non-finite Defence must use the neutral baseline');
  assert.deepEqual(targetFor(200),elite,'high Defence is clamped to 100');
  assert.deepEqual(targetFor(-20),low,'low Defence is clamped to 1');
 }
});

test('ground-pass interception reach respects agility acceleration and current momentum',async()=>{
 const {AI}=await loadModules();
 for(const team of [0,1]){
  const f=fixture(team);
  f.receiver.moveVX=f.dir*180;f.receiver.moveVY=120;
  const support=player('agility-momentum-'+team,team,f.ball.x+f.dir*86,f.ball.y+12.6);
  const fallback=AI.defensivePassReceiverCoverTarget(team,f.ball,f.players,bounds);
  const read=(agility,along)=>{
   support.src.agility=agility;
   support.moveVX=f.dir*along;support.moveVY=0;
   return AI.defensivePassReceiverCoverTarget(team,f.ball,f.players,bounds,support,320,.2);
  };
  const elite=read(100,0),low=read(1,0);
  const averageApproach=read(50,200),averageRetreat=read(50,-200);
  assert.ok(fallback&&elite&&averageApproach,JSON.stringify({team,fallback,elite,averageApproach}));
  const progress=point=>(point.x-f.ball.x)*f.dir;
  assert.ok(progress(elite)<progress(fallback)-50,JSON.stringify({team,elite,fallback}));
  assert.ok(progress(averageApproach)<progress(fallback)-50,JSON.stringify({team,averageApproach,fallback}));
  assert.deepEqual(low,fallback,'low Agility cannot reach the early pocket from a standstill');
  assert.deepEqual(averageRetreat,fallback,'retreating momentum cannot be treated as instant forward acceleration');
  delete support.src.agility;support.moveVX=0;
  const missing=AI.defensivePassReceiverCoverTarget(team,f.ball,f.players,bounds,support,320,.2);
  support.src.agility=50;
  const average=AI.defensivePassReceiverCoverTarget(team,f.ball,f.players,bounds,support,320,.2);
  assert.deepEqual(missing,average,'missing Agility uses the neutral 50-point acceleration profile');
 }
});


test('ground-pass interception discounts cross-track momentum while preserving aligned arrival',async()=>{
 const {AI}=await loadModules();
 for(const team of [0,1]){
  const f=fixture(team);f.receiver.moveVX=f.dir*180;f.receiver.moveVY=120;
  const support=player('cross-track-support-'+team,team,f.ball.x+f.dir*136,f.ball.y+12.6);
  support.src.agility=100;
  const read=(vx,vy)=>{
   support.moveVX=vx;support.moveVY=vy;
   return AI.defensivePassReceiverCoverTarget(team,f.ball,f.players,bounds,support,320,.2);
  };
  const aligned=read(-f.dir*200,0),crossTrack=read(0,200),stationary=read(0,0);
  assert.ok(aligned&&crossTrack&&stationary,JSON.stringify({team,aligned,crossTrack,stationary}));
  const progress=point=>(point.x-f.ball.x)*f.dir;
  assert.ok(progress(aligned)<progress(crossTrack)-5,
   JSON.stringify({team,aligned,crossTrack,stationary}));
  assert.ok(progress(stationary)<=progress(crossTrack)+1,
   'cross-track momentum must not create an earlier interception than a stationary start');
  const extreme=read(0,2400);
  assert.ok(extreme&&extreme.x>=bounds.xMin&&extreme.x<=bounds.xMax&&
   extreme.y>=bounds.yMin&&extreme.y<=bounds.yMax,
   'the capped turn reserve must retain a bounded fallback lane');
 }
});


test('targeted ground-pass lane selects the second defender without moving primary pressure off the ball',async()=>{
 const {AI}=await loadModules();
 for(const team of [0,1]){
  const f=fixture(team);
  const hint=AI.defensivePassReceiverCoverTarget(team,f.ball,f.players,bounds);
  assert.ok(hint,JSON.stringify({team,hint}));
  const primary=player('ball-primary-'+team,team,f.ball.x-f.dir*18,f.ball.y);
  const nearBall=player('near-ball-decoy-'+team,team,f.ball.x+f.dir*42,f.ball.y+35);
  const laneSupport=player('pass-lane-support-'+team,team,hint.x,hint.y+8);
  const candidates=[nearBall,laneSupport,primary];
  const distanceOnly=AI.defensivePressers(candidates,team,f.ball);
  assert.equal(distanceOnly.primary,primary);
  assert.equal(distanceOnly.support,nearBall,'without a pass hint the nearest remaining defender keeps the old support role');
  const roles=AI.defensivePressers(candidates,team,f.ball,null,hint);
  assert.equal(roles.primary,primary,'the nearest defender must keep pressing the live ball');
  assert.equal(roles.support,laneSupport,'the second defender should protect the projected receiver lane');
  const farLane=player('out-of-range-lane-'+team,team,f.ball.x+f.dir*390,f.ball.y);
  const localRoles=AI.defensivePressers([primary,nearBall,farLane],team,f.ball,null,hint);
  assert.equal(localRoles.primary,primary);
  assert.equal(localRoles.support,nearBall,'the existing 110-unit locality guard must reject a distant lane candidate');
 }
});

test('real driveAI hands a targeted ground-pass interception lane to the second defender on both sides',async()=>{
 const {AI,ENGINE}=await loadModules();
 for(const defendingTeam of [0,1]){
  const attackingTeam=1-defendingTeam,dir=attackingTeam===0?1:-1;
  const game=new ENGINE.GameEngine({halfSeconds:120});
  game.init({home:0,away:1,mode:'quick',humans:0});
  const receiver=game.player(attackingTeam,3),primary=game.player(defendingTeam,2),
   nearBall=game.player(defendingTeam,3),laneSupport=game.player(defendingTeam,4);
  const field=ENGINE.WORLD.field,y=field.y+field.h/2;
  const receiverX=attackingTeam===0?field.x+field.w*.60:field.x+field.w*.42;
  const ballX=receiverX-dir*180;
  const keep=new Set([receiver,primary,nearBall,laneSupport]);
  for(const q of game.players)if(!keep.has(q)&&!q.keeper){q.down=true;q.stun=1;q.z=0;}
  Object.assign(receiver,{x:receiverX,y,z:0,down:false,stun:0,action:'idle',actionTimer:0,
   slideTimer:0,moveVX:0,moveVY:0,shotImpactKnockdownPending:0,
   shotImpactKnockdownTimer:0,shotImpactRiseTimer:0});
  Object.assign(primary,{x:ballX-dir*18,y,down:false,stun:0,z:0,action:'idle',actionTimer:0,
   slideTimer:0,moveVX:0,moveVY:0,aiTimer:0,aiTarget:null,aiAssistTarget:null,cd:1});
  Object.assign(nearBall,{x:ballX+dir*42,y:y+35,down:false,stun:0,z:0,action:'idle',actionTimer:0,
   slideTimer:0,moveVX:0,moveVY:0,aiTimer:0,aiTarget:null,aiAssistTarget:null,cd:1});
  Object.assign(laneSupport,{x:ballX+dir*140,y:y+8,down:false,stun:0,z:0,action:'idle',actionTimer:0,
   slideTimer:0,moveVX:0,moveVY:0,aiTimer:0,aiTarget:null,aiAssistTarget:null,cd:1,
   fatigue:0,breath:10,morale:55});
  laneSupport.homeX=laneSupport.x-dir*300;laneSupport.homeY=laneSupport.y+260;
  Object.assign(game.ball,{owner:null,pass:true,passTeam:attackingTeam,passTarget:receiver.src.id,
   attacker:attackingTeam,lastTouchTeam:attackingTeam,x:ballX,y,z:8,vx:dir*600,vy:0,vz:40,age:.15,
   shot:null,strike:null,ordinaryShot:false});
  game.clock=.2;
  const boundsNow={xMin:field.x+24,xMax:field.x+field.w-24,yMin:field.y+24,yMax:field.y+field.h-24};
  const ai=AI.aiTuning(game.cpuLevel(laneSupport)),style=game.options.aiStyle||'Balanced';
  const styleSpeed=defendingTeam===1?(style==='Aggressive'?1.09:style==='Defensive'?.96:1):1;
  const speed=game.playerSpeed(laneSupport)*ai.speed*styleSpeed*(game.terrain==='Sand'?.75:1);
  const expected=AI.defensivePassReceiverCoverTarget(defendingTeam,game.ball,game.players,boundsNow,
   laneSupport,speed,ai.reaction);
  assert.ok(expected,JSON.stringify({defendingTeam,ball:game.ball,laneSupport}));
  game.driveAI(laneSupport,.016);
  assert.ok(laneSupport.aiTarget&&Math.hypot(laneSupport.aiTarget.x-expected.x,laneSupport.aiTarget.y-expected.y)<1,
   JSON.stringify({defendingTeam,expected,actual:laneSupport.aiTarget}));
  game.driveAI(primary,.016);
  assert.ok(primary.aiTarget&&Math.hypot(primary.aiTarget.x-ballX,primary.aiTarget.y-y)<80,
   JSON.stringify({defendingTeam,primaryTarget:primary.aiTarget,ball:{x:ballX,y}}));
  assert.equal(game.ball.owner,null,'support selection must not change pass possession');
 }
});


test('ground-pass support yields to a primary already covering the lane and rejects descending lofted balls',async()=>{
 const {AI,ENGINE}=await loadModules();
 for(const team of [0,1]){
  const f=fixture(team),hint=AI.defensivePassReceiverCoverTarget(team,f.ball,f.players,bounds);
  assert.ok(hint,JSON.stringify({team,hint}));
  const closing=player('primary-closing-'+team,team,hint.x-f.dir*30,hint.y,{moveVX:f.dir*100});
  const retreating=player('primary-retreating-'+team,team,hint.x-f.dir*30,hint.y,{moveVX:-f.dir*220});
  assert.equal(AI.defensivePassLaneCoveredByPrimary(closing,hint),true);
  assert.equal(AI.defensivePassLaneCoveredByPrimary(retreating,hint),false);
  assert.equal(AI.defensivePassLaneCoveredByPrimary(null,hint),false);
  assert.equal(AI.defensivePassReceiverCoverTarget(team,{...f.ball,z:24,vz:-40},f.players,bounds),null,
   'an airborne descending ball must remain with the dedicated lofted-pass cover read');

  const defendingTeam=team,attackingTeam=1-team,dir=f.dir;
  const game=new ENGINE.GameEngine({halfSeconds:120});
  game.init({home:0,away:1,mode:'quick',humans:0});
  const receiver=game.player(attackingTeam,3),primary=game.player(defendingTeam,2),support=game.player(defendingTeam,3);
  const field=ENGINE.WORLD.field,y=field.y+field.h/2;
  const receiverX=attackingTeam===0?field.x+field.w*.60:field.x+field.w*.42;
  const ballX=receiverX-dir*180;
  const keep=new Set([receiver,primary,support]);
  for(const q of game.players)if(!keep.has(q)&&!q.keeper){q.down=true;q.stun=1;q.z=0;}
  Object.assign(receiver,{x:receiverX,y,z:0,down:false,stun:0,action:'idle',actionTimer:0,
   moveVX:0,moveVY:0,slideTimer:0,shotImpactKnockdownPending:0,shotImpactKnockdownTimer:0,shotImpactRiseTimer:0});
  Object.assign(primary,{x:ballX+dir*120,y,down:false,stun:0,z:0,action:'idle',actionTimer:0,
   moveVX:dir*100,moveVY:0,aiTimer:0,aiTarget:null,aiAssistTarget:null,cd:1});
  Object.assign(support,{x:ballX+dir*140,y:y+8,down:false,stun:0,z:0,action:'idle',actionTimer:0,
   moveVX:0,moveVY:0,aiTimer:0,aiTarget:null,aiAssistTarget:null,cd:1});
  Object.assign(game.ball,{owner:null,pass:true,passTeam:attackingTeam,passTarget:receiver.src.id,
   attacker:attackingTeam,lastTouchTeam:attackingTeam,x:ballX,y,z:8,vx:dir*600,vy:0,vz:40,age:.15,
   shot:null,strike:null,ordinaryShot:false});
  game.clock=.2;
  const hintNow=AI.defensivePassReceiverCoverTarget(defendingTeam,game.ball,game.players,
   {xMin:field.x+24,xMax:field.x+field.w-24,yMin:field.y+24,yMax:field.y+field.h-24});
  assert.ok(hintNow&&AI.defensivePassLaneCoveredByPrimary(primary,hintNow),
   JSON.stringify({defendingTeam,hintNow,primary}));
  game.driveAI(support,.016);
  assert.ok(support.aiTarget&&Math.hypot(support.aiTarget.x-hintNow.x,support.aiTarget.y-hintNow.y)>80,
   'the second defender must not duplicate a lane already covered by the primary');
  game.driveAI(primary,.016);
  assert.ok(primary.aiTarget&&Math.hypot(primary.aiTarget.x-ballX,primary.aiTarget.y-y)<100,
   'the primary must continue pressing the live ball');
  assert.equal(game.ball.owner,null);
 }
});


test('ground-pass receiver cover follows live Agility-limited turn intent before screening',async()=>{
 const {AI}=await loadModules();
 for(const team of [0,1]){
  const f=fixture(team);f.ball.vz=100;
  const makeReceiver=(agility,steering={dx:0,dy:1})=>({
   ...f.receiver,src:{...f.receiver.src,agility},moveVX:f.dir*180,moveVY:0,...steering
  });
  const pointFor=receiver=>AI.defensivePassReceiverCoverTarget(team,{...f.ball},[receiver],bounds);
  const high=pointFor(makeReceiver(100)),low=pointFor(makeReceiver(1));
  assert.ok(high&&low,JSON.stringify({team,high,low}));
  assert.ok(high.y>low.y+5,JSON.stringify({team,high,low}));
  const progress=point=>(point.x-f.ball.x)*f.dir;
  assert.ok(progress(high)<progress(low)-15,JSON.stringify({team,high,low}));
  const neutral=makeReceiver(100,{dx:0,dy:0});
  const noInput=makeReceiver(100);delete noInput.dx;delete noInput.dy;
  assert.deepEqual(pointFor(neutral),pointFor(noInput),'neutral steering preserves the exact linear lead');
  const aligned=makeReceiver(100,{dx:f.dir,dy:0});
  assert.deepEqual(pointFor(aligned),pointFor(noInput),'aligned steering preserves the exact linear lead');
  const incomplete=makeReceiver(100);delete incomplete.moveVY;
  const incompleteNoInput={...incomplete};delete incompleteNoInput.dx;delete incompleteNoInput.dy;
  assert.deepEqual(pointFor(incomplete),pointFor(incompleteNoInput),'incomplete movement preserves the linear fallback');
 }
});

test('ground-pass cover credits a support defender already turning into the lane',async()=>{
 const {AI}=await loadModules();
 for(const team of [0,1]){
  const f=fixture(team);f.receiver.moveVX=f.dir*180;f.receiver.moveVY=120;
  const support=player('steering-support-'+team,team,f.ball.x+f.dir*86,f.ball.y+12.6);
  const fallback=AI.defensivePassReceiverCoverTarget(team,f.ball,f.players,bounds);
  const read=(agility,dx,dy)=>{
   support.src.agility=agility;support.moveVX=0;support.moveVY=200;support.dx=dx;support.dy=dy;
   return AI.defensivePassReceiverCoverTarget(team,f.ball,f.players,bounds,support,320,.2);
  };
  const neutral=read(100,0,0),aligned=read(100,0,1),away=read(100,-f.dir,0);
  const low=read(1,f.dir,0),high=read(100,f.dir,0);
  assert.ok(fallback&&high,JSON.stringify({team,fallback,high}));
  assert.deepEqual(neutral,fallback,'neutral steering retains the previous conservative reach');
  assert.deepEqual(aligned,fallback,'steering aligned with current momentum retains the previous reach');
  assert.deepEqual(away,fallback,'steering away from the interception lane cannot claim an early point');
  assert.deepEqual(low,fallback,'low Agility cannot turn cross-track momentum into an early interception');
  const progress=point=>(point.x-f.ball.x)*f.dir;
  assert.ok(progress(high)<progress(fallback)-50,JSON.stringify({team,high,fallback}));
 }
});

test('driveAI assigns an earlier pass interception to a high-Agility support already turning into the lane',async()=>{
 const {AI,ENGINE}=await loadModules();
 for(const defendingTeam of [0,1]){
  const attackingTeam=1-defendingTeam,dir=attackingTeam===0?1:-1,targets={};
  for(const agility of [100,1]){
   const game=new ENGINE.GameEngine({halfSeconds:120});
   game.init({home:0,away:1,mode:'quick',humans:0});
   game.cpuLevel=()=>2;
   const receiver=game.player(attackingTeam,3),primary=game.player(defendingTeam,3),support=game.player(defendingTeam,4);
   const field=ENGINE.WORLD.field,y=field.y+field.h/2,receiverX=field.x+field.w*.55+(attackingTeam===0?110:-110);
   const ballX=receiverX-dir*180,boundsNow={xMin:field.x+24,xMax:field.x+field.w-24,yMin:field.y+24,yMax:field.y+field.h-24};
   Object.assign(receiver,{x:receiverX,y,z:0,stun:0,down:false,action:'idle',actionTimer:0,slideTimer:0,
    moveVX:dir*180,moveVY:120,dx:0,dy:0,shotImpactKnockdownPending:0,shotImpactKnockdownTimer:0,shotImpactRiseTimer:0});
   for(const q of game.players)if(q!==receiver&&q!==primary&&q!==support&&!q.keeper){q.down=true;q.stun=1;q.z=0;}
   Object.assign(primary,{x:ballX-dir*5,y,down:false,stun:0,z:0,action:'idle',actionTimer:0,slideTimer:0,
    moveVX:0,moveVY:0,aiTimer:0,aiTarget:null,aiAssistTarget:null,cd:1});
   Object.assign(support,{x:ballX+dir*115,y:y+12.6,down:false,stun:0,z:0,action:'idle',actionTimer:0,slideTimer:0,
    moveVX:0,moveVY:200,dx:dir,dy:0,src:{...support.src,speedRating:100,defence:50,agility},
    aiTimer:0,aiTarget:null,aiAssistTarget:null,cd:1,fatigue:0,breath:10,morale:55});
   Object.assign(game.ball,{owner:null,pass:true,passTeam:attackingTeam,passTarget:receiver.src.id,attacker:attackingTeam,
    lastTouchTeam:attackingTeam,x:ballX,y,z:8,vx:dir*600,vy:0,vz:40,age:.15,shot:null,strike:null,ordinaryShot:false});
   game.clock=.2;
   const ai=AI.aiTuning(game.cpuLevel(support)),style=game.options.aiStyle||'Balanced';
   const styleSpeed=defendingTeam===1?(style==='Aggressive'?1.09:style==='Defensive'?.96:1):1;
   const speed=game.playerSpeed(support)*ai.speed*styleSpeed*(game.terrain==='Sand'?.75:1);
   const expected=AI.defensivePassReceiverCoverTarget(defendingTeam,game.ball,game.players,boundsNow,support,speed,ai.reaction);
   const fallback=AI.defensivePassReceiverCoverTarget(defendingTeam,game.ball,game.players,boundsNow);
   assert.ok(expected&&fallback,JSON.stringify({defendingTeam,agility,expected,fallback,speed,reaction:ai.reaction}));
   if(agility===100)assert.ok((expected.x-ballX)*dir<(fallback.x-ballX)*dir-35,
    JSON.stringify({defendingTeam,agility,expected,fallback,speed,reaction:ai.reaction}));
   else assert.ok(Number.isFinite(expected.x)&&Number.isFinite(expected.y),
    'low Agility retains a finite reachable target; the high-vs-low separation is asserted below');
   game.driveAI(support,.016);
   assert.ok(support.aiTarget&&Math.hypot(support.aiTarget.x-expected.x,support.aiTarget.y-expected.y)<1,
    JSON.stringify({defendingTeam,agility,expected,actual:support.aiTarget}));
   game.driveAI(primary,.016);
   assert.ok(primary.aiTarget&&Math.hypot(primary.aiTarget.x-ballX,primary.aiTarget.y-y)<80,
    JSON.stringify({defendingTeam,agility,primaryTarget:primary.aiTarget}));
   targets[agility]=support.aiTarget;
  }
  assert.ok(targets[100]&&targets[1],JSON.stringify({defendingTeam,targets}));
 }
});


test('untargeted low ground passes give the second defender a bounded forward lane screen',async()=>{
 const {AI,ENGINE}=await loadModules();
 for(const team of [0,1]){
  const f=fixture(team),ball={...f.ball,passTarget:null};
  const hint=AI.defensiveUntargetedPassCoverTarget(team,ball,bounds);
  assert.ok(hint,JSON.stringify({team,hint,ball}));
  const progress=(hint.x-ball.x)*f.dir;
  assert.ok(progress>=48&&progress<=190,JSON.stringify({team,hint,progress}));
  assert.ok(Math.abs(hint.y-ball.y)<2,JSON.stringify({team,hint}));
  assert.equal(AI.defensivePassReceiverCoverTarget(team,ball,f.players,bounds),null,
   'targeted receiver projection must not pretend an unknown receiver exists');
  const game=new ENGINE.GameEngine({halfSeconds:120});
  game.init({home:0,away:1,mode:'quick',humans:0});
  game.cpuLevel=()=>2;
  const primary=game.player(team,3),nearBall=game.player(team,4),support=game.player(team,5);
  const field=ENGINE.WORLD.field,boundsNow={xMin:field.x+24,xMax:field.x+field.w-24,yMin:field.y+24,yMax:field.y+field.h-24},
   y=field.y+field.h/2,ballX=field.x+field.w/2;
  for(const q of game.players)if(q!==primary&&q!==nearBall&&q!==support&&!q.keeper){q.down=true;q.stun=1;q.z=0;}
  Object.assign(primary,{x:ballX-f.dir*18,y,down:false,stun:0,z:0,action:'idle',actionTimer:0,
   slideTimer:0,moveVX:0,moveVY:0,aiTimer:0,aiTarget:null,aiAssistTarget:null,cd:1});
  Object.assign(nearBall,{x:ballX+f.dir*42,y:y+35,down:false,stun:0,z:0,action:'idle',actionTimer:0,
   slideTimer:0,moveVX:0,moveVY:0,aiTimer:0,aiTarget:null,aiAssistTarget:null,cd:1});
  Object.assign(support,{x:ballX+f.dir*122,y:y+8,down:false,stun:0,z:0,action:'idle',actionTimer:0,
   slideTimer:0,moveVX:0,moveVY:0,aiTimer:0,aiTarget:null,aiAssistTarget:null,cd:1,
   fatigue:0,breath:10,morale:55});
  game.ball.owner=null;
  Object.assign(game.ball,{pass:true,passTeam:f.attacking,passTarget:null,attacker:f.attacking,
   lastTouchTeam:f.attacking,x:ballX,y,z:8,vx:f.dir*600,vy:0,vz:40,age:.15,
   shot:null,strike:null,ordinaryShot:false});
  game.clock=.2;
  const ai=AI.aiTuning(game.cpuLevel(support)),style=game.options.aiStyle||'Balanced';
  const styleSpeed=team===1?(style==='Aggressive'?1.09:style==='Defensive'?.96:1):1;
  const speed=game.playerSpeed(support)*ai.speed*styleSpeed*(game.terrain==='Sand'?.75:1);
  const expected=AI.defensiveUntargetedPassCoverTarget(team,game.ball,boundsNow,support,speed,ai.reaction)||
   AI.defensiveUntargetedPassCoverTarget(team,game.ball,boundsNow);
  assert.ok(expected,JSON.stringify({team,expected,ball:game.ball}));
  game.driveAI(support,.016);
  assert.ok(support.aiTarget&&Math.hypot(support.aiTarget.x-expected.x,support.aiTarget.y-expected.y)<1,
   JSON.stringify({team,expected,actual:support.aiTarget}));
  game.driveAI(primary,.016);
  assert.ok(primary.aiTarget&&Math.hypot(primary.aiTarget.x-ballX,primary.aiTarget.y-y)<80,
   JSON.stringify({team,primaryTarget:primary.aiTarget,ballX,y}));
  assert.equal(game.ball.owner,null,'pass coverage must not change possession');
 }
});
test('untargeted pass cover selects the earliest corridor point the second defender can reach',async()=>{
 const {AI}=await loadModules();
 for(const team of [0,1]){
  const f=fixture(team),ball={...f.ball,passTarget:null};
  const base=AI.defensiveUntargetedPassCoverTarget(team,ball,bounds);
  assert.ok(base);
  const baseProgress=(base.x-ball.x)*f.dir;
  const earlySeconds=Math.max(.10,Math.min(.22,112/Math.hypot(ball.vx,ball.vy))-.04);
  const attackDir=team===0?-1:1;
  const earlyX=ball.x+ball.vx*earlySeconds+attackDir*12;
  const support=player('reachable-untargeted-'+team,team,earlyX,ball.y,
   {moveVX:0,moveVY:0,dx:0,dy:0,src:{id:'reachable-untargeted-'+team,agility:100,defence:50}});
  const reachable=AI.defensiveUntargetedPassCoverTarget(team,ball,bounds,support,320,.2);
  assert.ok(reachable,JSON.stringify({team,base,earlySeconds}));
  const progress=(reachable.x-ball.x)*f.dir;
  assert.ok(progress<baseProgress-15,JSON.stringify({team,baseProgress,progress,reachable}));
  assert.ok(Math.hypot(reachable.x-support.x,reachable.y-support.y)<1,
   'the support must be able to reach the selected early point');
  const distant=player('distant-untargeted-'+team,team,ball.x-f.dir*260,ball.y+210);
  assert.equal(AI.defensiveUntargetedPassCoverTarget(team,ball,bounds,distant,320,.2),null,
   'an unreachable support must retain the caller fallback');
 }
});
test('untargeted pass cover rejects stale, slow, backward, lateral, lofted and invalid passes',async()=>{
 const {AI}=await loadModules(),f=fixture(0),ball={...f.ball,passTarget:null};
 assert.ok(AI.defensiveUntargetedPassCoverTarget(0,ball,bounds));
 for(const patch of [
  {owner:{}},{attacker:0},{passTeam:0},{age:1.26},{z:19},{vz:71},{vz:-71},
  {vx:180,vy:0},{vx:0,vy:600},{vx:600,vy:0},{shot:true},
  {x:bounds.xMax+88},{y:bounds.yMin+23}
 ]){
  assert.equal(AI.defensiveUntargetedPassCoverTarget(0,{...ball,...patch},bounds),null,
   'rejected unsafe pass '+JSON.stringify(patch));
 }
 assert.equal(AI.defensiveUntargetedPassCoverTarget(1,ball,bounds),null);
 assert.equal(AI.defensiveUntargetedPassCoverTarget(0,{...ball,passTarget:'known-receiver'},bounds),null);
});


test('primary pass-lane coverage follows its bounded live turn instead of stale straight-line momentum',async()=>{
 const {AI}=await loadModules();
 for(const team of [0,1]){
  const f=fixture(team),hint=AI.defensivePassReceiverCoverTarget(team,f.ball,f.players,bounds);
  assert.ok(hint,JSON.stringify({team,hint}));
  const at=(name,extra)=>player(name,team,hint.x-f.dir*55,hint.y,extra);
  const turningAway=at('turning-away-'+team,{moveVX:f.dir*100,moveVY:0,dx:0,dy:1,
   src:{id:'turning-away-'+team,agility:50}});
  const turningInto=at('turning-into-'+team,{moveVX:f.dir*100,moveVY:0,dx:f.dir,dy:0,
   src:{id:'turning-into-'+team,agility:50}});
  const legacy=at('legacy-'+team,{moveVX:f.dir*100,moveVY:0});
  const slow=at('slow-'+team,{moveVX:f.dir*50,moveVY:0,dx:0,dy:1});
  assert.equal(AI.defensivePassLaneCoveredByPrimary(turningAway,hint),false,
   'a primary turning away must not falsely suppress second-defender cover');
  assert.equal(AI.defensivePassLaneCoveredByPrimary(turningInto,hint),true,
   'a primary genuinely turning into the lane still prevents duplicate marking');
  assert.equal(AI.defensivePassLaneCoveredByPrimary(legacy,hint),true,
   'legacy movement without a complete live steering read keeps the linear baseline');
  assert.equal(AI.defensivePassLaneCoveredByPrimary(slow,hint),false,
   'slow movement retains the linear baseline rather than inventing turn acceleration');
 }
});
