'use strict';
const {test}=require('node:test');
const assert=require('node:assert/strict');
async function loadModules(){
 const {loadAssetsFromNode}=await import('../src/assets.js');await loadAssetsFromNode();
 const [{AI},{ENGINE}]=await Promise.all([import('../src/modules/ai.js'),import('../src/modules/engine.js')]);
 return {AI,ENGINE};
}
const bounds={xMin:24,xMax:976,yMin:24,yMax:576};
const player=(name,t,x,y,extra={})=>({name,t,keeper:false,x,y,z:0,stun:0,down:false,
 moveVX:0,moveVY:0,action:'idle',actionTimer:0,src:{id:name},...extra});
function fixture(team){
 const attackingTeam=1-team,dir=attackingTeam===0?1:-1;
 const carrier=player('receiver-'+team,attackingTeam,attackingTeam===0?620:380,300);
 const target={x:carrier.x+dir*132,y:carrier.y+104};
 const runner=player('passer-'+team,attackingTeam,target.x,target.y);
 runner.aiGiveAndGoRun={receiverId:carrier.src.id,target,expires:2};
 return {carrier,runner,target,players:[carrier,runner]};
}
test('second defender screens an active give-and-go return lane in both attacking directions',async()=>{
 const {AI}=await loadModules();
 for(const team of [0,1]){
  const f=fixture(team),point=AI.defensiveGiveAndGoCoverTarget(team,f.carrier,f.players,bounds,1);
  assert.ok(point,JSON.stringify({team,point}));
  const dir=f.carrier.t===0?1:-1;
  assert.ok(dir*(point.x-f.carrier.x)>40,'cover must advance into the return corridor');
  assert.ok(Math.abs(point.y-f.carrier.y)>20,'cover must screen the diagonal lane');
  assert.ok(point.x>=bounds.xMin&&point.x<=bounds.xMax);
  assert.ok(point.y>=bounds.yMin&&point.y<=bounds.yMax);
  assert.ok(Math.abs(point.x-(f.carrier.x+(f.target.x-f.carrier.x)*.56))<1);
 }
});
test('return-lane cover follows a short carrier movement lead and expires cleanly',async()=>{
 const {AI}=await loadModules(),f=fixture(0);
 f.carrier.moveVX=120;f.carrier.moveVY=-60;
 const point=AI.defensiveGiveAndGoCoverTarget(0,f.carrier,f.players,bounds,1);
 assert.ok(point);
 const start={x:f.carrier.x+9.6,y:f.carrier.y-4.8};
 assert.ok(Math.abs(point.x-(start.x+(f.target.x-start.x)*.56))<1);
 assert.ok(Math.abs(point.y-(start.y+(f.target.y-start.y)*.56))<1);
 assert.equal(AI.defensiveGiveAndGoCoverTarget(0,f.carrier,f.players,bounds,2.01),null);
});
test('return-lane cover projects carrier and runner turns by Agility in both directions',async()=>{
 const {AI}=await loadModules();
 for(const team of [0,1]){
  const dir=team===0?1:-1,carrierCase=fixture(team);
  Object.assign(carrierCase.carrier,{moveVX:dir*180,moveVY:0,dx:0,dy:1,
   src:{...carrierCase.carrier.src,agility:100}});
  const highCarrier=AI.defensiveGiveAndGoCoverTarget(team,carrierCase.carrier,carrierCase.players,bounds,1);
  assert.ok(highCarrier);
  carrierCase.carrier.src.agility=1;
  const lowCarrier=AI.defensiveGiveAndGoCoverTarget(team,carrierCase.carrier,carrierCase.players,bounds,1);
  assert.ok(lowCarrier);
  assert.ok(highCarrier.y>lowCarrier.y+1.5,'carrier turn must move cover for team '+team);
  const runnerCase=fixture(team);
  runnerCase.runner.x=runnerCase.target.x-dir*60;
  runnerCase.runner.y=runnerCase.target.y+230;
  Object.assign(runnerCase.runner,{moveVX:dir*600,moveVY:0,dx:0,dy:-1,
   src:{...runnerCase.runner.src,agility:100}});
  assert.ok(AI.defensiveGiveAndGoCoverTarget(team,runnerCase.carrier,runnerCase.players,bounds,1),
   'agile runner turning into pocket remains screenable');
  runnerCase.runner.src.agility=1;
  assert.equal(AI.defensiveGiveAndGoCoverTarget(team,runnerCase.carrier,runnerCase.players,bounds,1),null,
   'low-Agility runner remains outside the 220-unit lane window');
  runnerCase.runner.src.agility=100;runnerCase.runner.dx=NaN;runnerCase.runner.dy=Infinity;
  assert.equal(AI.defensiveGiveAndGoCoverTarget(team,runnerCase.carrier,runnerCase.players,bounds,1),null,
   'invalid steering retains linear fallback');
 }
});

test('cover ignores mismatched receivers, unavailable runners and invalid return lanes',async()=>{
 const {AI}=await loadModules(),f=fixture(0);
 const run=()=>AI.defensiveGiveAndGoCoverTarget(0,f.carrier,f.players,bounds,1);
 f.runner.aiGiveAndGoRun.receiverId='another-receiver';assert.equal(run(),null);
 f.runner.aiGiveAndGoRun.receiverId=f.carrier.src.id;f.runner.down=true;assert.equal(run(),null);
 f.runner.down=false;f.runner.aiGiveAndGoRun.target={x:f.carrier.x+120,y:f.carrier.y};
 assert.equal(run(),null,'a target behind the attacking direction is not a return pass');
 f.carrier.x=500;f.runner.aiGiveAndGoRun.target={x:120,y:f.carrier.y};
 assert.equal(run(),null,'an implausibly long return lane is ignored');
});
test('engine assigns the second defender to the return screen while the primary still presses',async()=>{
 const {AI,ENGINE}=await loadModules();
 for(const attackingTeam of [0,1]){
  const defendingTeam=1-attackingTeam,dir=attackingTeam===0?1:-1;
  const game=new ENGINE.GameEngine({halfSeconds:120});
  game.init({home:0,away:1,mode:'quick',humans:0});
  const carrier=game.player(attackingTeam,3),runner=game.player(attackingTeam,4);
  const primary=game.player(defendingTeam,3),support=game.player(defendingTeam,4);
  const field=ENGINE.WORLD.field,boundsNow={xMin:field.x+24,xMax:field.x+field.w-24,
   yMin:field.y+24,yMax:field.y+field.h-24};
  const x=field.x+field.w*.52,y=field.y+field.h*.5;
  const target={x:x+dir*132,y:y+104};
  Object.assign(carrier,{x,y,down:false,stun:0,z:0,action:'idle',actionTimer:0,moveVX:0,moveVY:0});
  Object.assign(runner,{x:target.x,y:target.y,down:false,stun:0,z:0,action:'idle',
   actionTimer:0,moveVX:0,moveVY:0,aiAssistTarget:null,
   aiGiveAndGoRun:{receiverId:carrier.src.id,target,expires:2}});
  for(const p of game.players){
   if(p===carrier||p===runner||p===primary||p===support||p.keeper)continue;
   p.down=true;p.stun=0;p.z=0;
  }
  Object.assign(primary,{x:x+dir*28,y,down:false,stun:0,z:0,action:'idle',
   actionTimer:0,aiAssistTarget:null,aiTimer:0,aiTarget:null});
  Object.assign(support,{x:x+dir*82,y:y+25,down:false,stun:0,z:0,action:'idle',
   actionTimer:0,aiAssistTarget:null,aiTimer:0,aiTarget:null});
  game.ball.owner=carrier;game.ball.attacker=attackingTeam;game.ball.x=x;game.ball.y=y;
  game.clock=1;
  const expected=AI.defensiveGiveAndGoCoverTarget(defendingTeam,carrier,game.players,boundsNow,game.clock);
  assert.ok(expected);
  game.driveAI(support,.016);
  assert.ok(Math.abs(support.aiTarget.x-expected.x)<1);
  assert.ok(Math.abs(support.aiTarget.y-expected.y)<1);
  game.driveAI(primary,.016);
  assert.ok(Math.hypot(primary.aiTarget.x-carrier.x,primary.aiTarget.y-carrier.y)<40,
   'primary presser must keep closing the carrier');
 }
});

test('engine screens a reserved give-and-go return lane during the opening pass flight',async()=>{
 const {AI,ENGINE}=await loadModules();
 for(const attackingTeam of [0,1]){
  const defendingTeam=1-attackingTeam,dir=attackingTeam===0?1:-1;
  const game=new ENGINE.GameEngine({halfSeconds:120});
  game.init({home:0,away:1,mode:'quick',humans:0});
  const receiver=game.player(attackingTeam,3),runner=game.player(attackingTeam,4);
  const primary=game.player(defendingTeam,3),support=game.player(defendingTeam,4);
  assert.ok(receiver&&runner&&primary&&support);
  const field=ENGINE.WORLD.field,boundsNow={xMin:field.x+24,xMax:field.x+field.w-24,
   yMin:field.y+24,yMax:field.y+field.h-24};
  const x=field.x+field.w*.52,y=field.y+field.h*.5;
  const target={x:x+dir*132,y:y+104};
  Object.assign(receiver,{x,y,down:false,stun:0,invuln:0,z:0,action:'idle',actionTimer:0,
   slideTimer:0,moveVX:0,moveVY:0,aiTimer:0,aiTarget:null});
  Object.assign(runner,{x:target.x,y:target.y,down:false,stun:0,invuln:0,z:0,
   action:'idle',actionTimer:0,slideTimer:0,moveVX:0,moveVY:0,aiTimer:0,aiTarget:null,
   aiGiveAndGoRun:{receiverId:receiver.src.id,target,expires:2}});
  for(const p of game.players){
   if(p===receiver||p===runner||p===primary||p===support||p.keeper)continue;
   p.down=true;p.stun=0;p.z=0;
  }
  const ballX=x-dir*30;
  Object.assign(primary,{x:ballX+dir*25,y,down:false,stun:0,invuln:0,z:0,
   action:'idle',actionTimer:0,slideTimer:0,moveVX:0,moveVY:0,aiTimer:0,aiTarget:null,aiAssistTarget:null});
  const expected=AI.defensiveGiveAndGoCoverTarget(defendingTeam,receiver,game.players,boundsNow,1);
  assert.ok(expected,'a valid reserved return lane must be screenable before reception');
  Object.assign(support,{x:expected.x,y:expected.y,down:false,stun:0,invuln:0,z:0,
   action:'idle',actionTimer:0,slideTimer:0,moveVX:0,moveVY:0,aiTimer:0,aiTarget:null,aiAssistTarget:null});
  Object.assign(game.ball,{owner:null,attacker:attackingTeam,lastTouchTeam:attackingTeam,
   pass:true,passTeam:attackingTeam,passTarget:receiver.src.id,x:ballX,y,z:0,
   vx:dir*650,vy:0,vz:0,age:.08,shot:null,strike:null,ordinaryShot:false,canCollect:0});
  game.clock=1;game.matchState='play';game.cooldown=0;
  game.driveAI(support,1/60);
  assert.ok(Math.hypot(support.aiTarget.x-expected.x,support.aiTarget.y-expected.y)<1,
   'the second defender must screen the reserved return corridor before team '+attackingTeam+' receives');
  game.driveAI(primary,1/60);
  assert.ok(Math.hypot(primary.aiTarget.x-ballX,primary.aiTarget.y-y)<120,
   'the primary defender must continue pressing the live pass during team '+attackingTeam+' one-two');
 }
});
