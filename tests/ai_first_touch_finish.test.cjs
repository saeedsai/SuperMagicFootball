'use strict';
const {test}=require('node:test');
const assert=require('node:assert/strict');

async function loadModules(){
 const {loadAssetsFromNode}=await import('../src/assets.js');
 await loadAssetsFromNode();
 const [{AI},{ENGINE}]=await Promise.all([
  import('../src/modules/ai.js'),import('../src/modules/engine.js')
 ]);
 return {AI,ENGINE};
}

function prepare(ENGINE,{team=0,goalDistance=400,blocked=false,humans=0}={}){
 const game=new ENGINE.GameEngine({halfSeconds:120});
 game.init({home:0,away:1,mode:'quick',humans});
 game.weather='Clear';game.options.difficulty=4;game.cpuLevel=()=>4;
 const field=ENGINE.WORLD.field,dir=team===0?1:-1;
 const goalX=team===0?field.x+field.w:field.x;
 const y=(ENGINE.WORLD.goalTop+ENGINE.WORLD.goalBottom)/2,x=goalX-dir*goalDistance;
 const shooter=game.player(team,3),passer=game.player(team,4),marker=game.player(1-team,3);
 const keeper=game.player(1-team,0),screens=[game.player(1-team,2),game.player(1-team,4),game.player(1-team,5)];
 const keep=new Set([shooter,passer,marker,keeper,...(blocked?screens:[])]);
 for(const q of game.players)if(!keep.has(q)){
  q.down=true;q.stun=1;q.z=0;q.action='idle';q.actionTimer=0;q.aiTarget=null;
 }
 Object.assign(shooter,{x,y,z:0,down:false,stun:0,cd:0,aiTimer:0,aiTarget:null,
  action:'idle',actionTimer:0,trickCd:99,firstTouchControlTimer:0,firstTouchPressure:0,
  firstTouchControlDuration:0,aiAssistTarget:null,aiFirstTouchTarget:null,aiFirstTouchOutletUntil:0,
  aiGiveAndGoRun:null,moveVX:0,moveVY:0,dx:dir,dy:0,face:dir,fatigue:0});
 shooter.src={...shooter.src,shootAccuracy:95,superAbility:null,shot:null};
 Object.assign(passer,{x:x-dir*180,y:y+120,z:0,down:true,stun:0,action:'idle',actionTimer:0});
 Object.assign(marker,{x:x+dir*55,y:y+50,z:0,down:false,stun:0,action:'idle',actionTimer:0,
  moveVX:0,moveVY:0,dx:0,dy:0});
 if(blocked)screens.forEach((q,index)=>Object.assign(q,{x:x+dir*200,y:[ENGINE.WORLD.goalTop+12,y,ENGINE.WORLD.goalBottom-12][index],
  z:0,down:false,stun:0,cd:0,action:'idle',actionTimer:0,moveVX:0,moveVY:0,dx:0,dy:0}));
 Object.assign(game.ball,{owner:null,pass:true,passFrom:passer.src.id,passTeam:team,passTarget:shooter.src.id,
  attacker:team,lastTouchTeam:team,x,y,z:12,vx:dir*420,vy:0,vz:0,age:.18,canCollect:0,
  shot:null,strike:null,ordinaryShot:false});
 game.clock=10;game.take(shooter);
 return {game,shooter,team,goalX,y};
}

function driveDeterministically(game,shooter){
 const originalRandom=Math.random;
 try{Math.random=()=>0;game.driveAI(shooter,.016);}
 finally{Math.random=originalRandom;}
}

test('CPU takes a one-touch shot from a pressured low-pass reception when a goalmouth lane is open',async()=>{
 const {AI,ENGINE}=await loadModules();
 for(const team of [0,1]){
  const s=prepare(ENGINE,{team}),{game,shooter,goalX}=s;
  assert.ok(shooter.firstTouchControlTimer>0&&shooter.aiFirstTouchTarget,
   JSON.stringify({team,timer:shooter.firstTouchControlTimer,target:shooter.aiFirstTouchTarget}));
  const lane=AI.attackingShotLanePressureDistance(shooter,game.players,goalX,ENGINE.WORLD.goalTop,ENGINE.WORLD.goalBottom);
  const nearest=AI.attackingShotPressureDistance(shooter,
   game.players.filter(q=>q.t!==team&&!q.stun&&Math.hypot(q.x-shooter.x,q.y-shooter.y)<230));
  assert.equal(lane,Infinity,'at least one goalmouth route remains open');
  assert.ok(nearest>=72&&nearest<135,JSON.stringify({team,nearest}));
  driveDeterministically(game,shooter);
  assert.equal(game.ball.owner,null,'the first-time shot must release the ball');
  assert.equal(game.ball.ordinaryShot,true,'the receiver uses the existing ordinary shot path');
  assert.equal(game.ball.attacker,team);
  assert.equal(shooter.action,'kick');
  assert.ok(game.events.some(event=>event.type==='shotRelease'));
  assert.ok(Number.isFinite(game.ball.vx)&&Number.isFinite(game.ball.vy));
 }
});

test('CPU preserves the settling escape when every goal lane is screened or the goal is too far',async()=>{
 const {AI,ENGINE}=await loadModules();
 for(const team of [0,1]){
  for(const options of [{blocked:true,goalDistance:400},{blocked:false,goalDistance:650}]){
   const s=prepare(ENGINE,{team,...options}),{game,shooter,goalX}=s;
   assert.ok(shooter.firstTouchControlTimer>0&&shooter.aiFirstTouchTarget,
    JSON.stringify({team,options,timer:shooter.firstTouchControlTimer,target:shooter.aiFirstTouchTarget}));
   const lane=AI.attackingShotLanePressureDistance(shooter,game.players,goalX,ENGINE.WORLD.goalTop,ENGINE.WORLD.goalBottom);
   if(options.blocked)assert.ok(Number.isFinite(lane),JSON.stringify({team,options,lane}));
   else assert.equal(lane,Infinity,'the distant fallback has an open lane but remains outside the one-touch range');
   driveDeterministically(game,shooter);
   assert.equal(game.ball.owner,shooter,'the receiver must keep the settling touch');
   assert.equal(game.ball.ordinaryShot,false);
   assert.equal(game.events.some(event=>event.type==='shotRelease'),false);
   assert.ok(shooter.aiTarget&&Number.isFinite(shooter.aiTarget.x)&&Number.isFinite(shooter.aiTarget.y));
  }
 }
});

test('human-controlled receivers retain the existing directional first-touch path without an AI shot intent',async()=>{
 const {ENGINE}=await loadModules();
 const s=prepare(ENGINE,{team:0,humans:1}),{game,shooter}=s;
 assert.ok(shooter.firstTouchControlTimer>0);
 assert.equal(game.inControl(0),true);
 assert.equal(shooter.aiFirstTouchTarget,null,'human directional input is never replaced with an AI first-touch target');
 assert.equal(game.ball.owner,shooter);
});
