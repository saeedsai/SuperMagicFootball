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
const bounds={xMin:24,xMax:976,yMin:24,yMax:576};
const player=(name,t,x,y,extra={})=>({
 name,t,keeper:false,x,y,stun:0,z:0,moveVX:0,moveVY:0,action:'idle',...extra
});

function prepareOneTouchReturn(ENGINE,team,{timer=.05,blocked=false,intent=true}={}){
 const game=new ENGINE.GameEngine({halfSeconds:120});
 game.init({home:0,away:1,mode:'quick',humans:0});
 game.cpuLevel=()=>4;
 const field=ENGINE.WORLD.field,dir=team===0?1:-1;
 const goalX=team===0?field.x+field.w:field.x;
 const receiver=game.players.find(p=>p.t===team&&p.i===4);
 const runner=game.players.find(p=>p.t===team&&p.i===3);
 const marker=game.players.find(p=>p.t===1-team&&!p.keeper&&p.i===3);
 assert.ok(receiver&&runner&&marker,'one-touch scenario players must exist');
 const center=field.y+field.h/2;
 for(const q of game.players){
  const active=q===receiver||q===runner||(blocked&&q===marker);
  Object.assign(q,{down:!active,stun:0,invuln:0,z:0,action:'idle',actionTimer:0,slideTimer:0,
   shotImpactKnockdownPending:0,shotImpactKnockdownTimer:0,shotImpactRiseTimer:0,
   aiAssistTarget:null,aiGiveAndGoRun:null});
  if(!active){q.x=field.x+field.w*.10;q.y=field.y+70+(q.i%5)*34;}
 }
 Object.assign(receiver,{x:goalX-dir*850,y:center,down:false,stun:0,invuln:0,z:0,
  action:'idle',actionTimer:0,cd:0,aiTimer:0,aiTarget:null,aiAssistTarget:null,
  firstTouchControlTimer:timer,firstTouchPressure:1,
  aiFirstTouchTarget:{x:goalX-dir*825,y:center+8,expires:1.2},
  aiFirstTouchOutletUntil:0,aiFirstTouchOutletReadTimer:0,trickCd:10,fatigue:0,breath:1});
 Object.assign(runner,{x:receiver.x+dir*132,y:center+104,down:false,stun:0,invuln:0,z:0,
  action:'idle',actionTimer:0,cd:0,aiAssistTarget:null,aiGiveAndGoRun:null,moveVX:0,moveVY:0});
 game.clock=1;game.matchState='play';
 if(intent)runner.aiGiveAndGoRun={receiverId:receiver.src.id,
  target:{x:runner.x,y:runner.y},expires:game.clock+1.75};
 if(blocked)Object.assign(marker,{x:runner.x,y:runner.y,down:false,stun:0,invuln:0,z:0,
  action:'idle',actionTimer:0,slideTimer:0});
 Object.assign(game.ball,{owner:receiver,attacker:team,passTarget:null,x:receiver.x,y:receiver.y,z:0,
  vx:0,vy:0,vz:0,pass:false,shot:null,strike:null,ordinaryShot:false,age:0,canCollect:0});
 const events=[];game.onEvent=event=>events.push(event);
 return {game,receiver,runner,dir,events};
}

test('AI creates a bounded forward-diagonal return lane in both attacking directions',async()=>{
 const {AI}=await loadModules();
 for(const team of [0,1]){
  const dir=team===0?1:-1;
  const passer=player('passer',team,team===0?620:380,300);
  const receiver=player('receiver',team,passer.x+dir*160,300);
  const result=AI.attackingGiveAndGoRun([passer,receiver],team,passer,receiver,bounds);
  assert.ok(result);
  assert.ok(dir*(result.target.x-receiver.x)>=70);
  assert.ok(Math.abs(result.target.y-receiver.y)>=60);
  assert.ok(result.target.x>=bounds.xMin&&result.target.x<=bounds.xMax);
  assert.ok(result.target.y>=bounds.yMin&&result.target.y<=bounds.yMax);
 }
});

test('AI chooses the open return side when a defender blocks the first diagonal lane',async()=>{
 const {AI}=await loadModules();
 const passer=player('passer',0,620,300);
 const receiver=player('receiver',0,780,300);
 const blocker=player('blocker',1,846,248);
 const result=AI.attackingGiveAndGoRun([passer,receiver,blocker],0,passer,receiver,bounds);
 assert.ok(result);
 assert.ok(result.target.y>receiver.y,'the blocked upper lane must yield to the open lower lane');
});

test('AI declines the give-and-go when both return lanes are blocked or the receiver is unavailable',async()=>{
 const {AI}=await loadModules();
 const passer=player('passer',0,620,300);
 const receiver=player('receiver',0,780,300);
 const upper=player('upper-blocker',1,846,248);
 const lower=player('lower-blocker',1,846,352);
 assert.equal(AI.attackingGiveAndGoRun([passer,receiver,upper,lower],0,passer,receiver,bounds),null);
 const downed=player('downed',0,780,300,{down:true});
 assert.equal(AI.attackingGiveAndGoRun([passer,downed],0,passer,downed,bounds),null);
 assert.equal(AI.attackingGiveAndGoRun([passer,receiver],0,passer,receiver,null),null);
});

test('a passer reserved for the return run is not selected as a generic support runner',async()=>{
 const {AI}=await loadModules();
 const passer=player('passer',0,620,300,{aiGiveAndGoRun:{receiverId:'receiver',target:{x:912,y:404},expires:2}});
 const receiver=player('receiver',0,780,300);
 assert.equal(AI.attackingSupportRun([passer,receiver],0,receiver,null,bounds),null);
});

test('engine starts the reserved return run during pass flight and keeps it after receiver control',async()=>{
 const {AI,ENGINE}=await loadModules();
 const game=new ENGINE.GameEngine({halfSeconds:120});
 game.init({home:0,away:1,mode:'quick',humans:0});
 const passer=game.players.find(p=>p.t===0&&p.i===3);
 const receiver=game.players.find(p=>p.t===0&&p.i===4);
 const field=ENGINE.WORLD.field;
 const matchBounds={xMin:field.x+24,xMax:field.x+field.w-24,yMin:field.y+24,yMax:field.y+field.h-24};
 const goalY=(ENGINE.WORLD.goalTop+ENGINE.WORLD.goalBottom)/2;
 const goalX=field.x+field.w;
 for(const q of game.players){
  if(q===passer||q===receiver)continue;
  q.x=field.x+field.w*.12;
  q.y=field.y+field.h*.5+((q.i%5)-2)*75;
 }
 passer.x=goalX-430;passer.y=goalY;passer.dx=1;passer.dy=0;
 receiver.x=goalX-220;receiver.y=goalY+12;receiver.moveVX=80;receiver.moveVY=0;
 game.ball.owner=passer;
 const returnRun=AI.attackingGiveAndGoRun(game.players,0,passer,receiver,matchBounds);
 assert.ok(returnRun);
 const originalRandom=Math.random;
 try{
  Math.random=()=>.5;
  assert.equal(game.pass(passer,false,false,{
   preferredTarget:receiver,supportRun:true,goalmouth:true,
   preferredPoint:{x:receiver.x+10,y:receiver.y},giveAndGoRun:returnRun
  }),true);
 }finally{Math.random=originalRandom;}
 assert.equal(passer.aiGiveAndGoRun.receiverId,receiver.src.id);
 assert.deepEqual(passer.aiGiveAndGoRun.target,returnRun.target);
 assert.equal(passer.src.aiGiveAndGoRun,undefined,'the intent must remain runtime-only');
 passer.aiTimer=1;passer.aiTarget={x:passer.homeX,y:passer.homeY};passer.aiDetour=null;
 game.driveAI(passer,.016);
 assert.deepEqual(passer.aiTarget,returnRun.target,
  'the passer must begin its reserved run while the opening PASS is still in flight');
 assert.equal(game.ball.owner,null,'the first pass must still be travelling during the run start');
 game.ball.owner=receiver;game.ball.passTarget=null;game.clock+=.25;
 passer.aiTimer=1;passer.aiTarget={x:passer.homeX,y:passer.homeY};passer.aiDetour=null;
 game.driveAI(passer,.016);
 assert.deepEqual(passer.aiTarget,returnRun.target,
  'the same return run continues after the receiver controls the ball');
 const opponent=game.players.find(p=>p.t===1&&!p.keeper);
 game.ball.owner=opponent;
 game.driveAI(passer,.016);
 assert.equal(passer.aiGiveAndGoRun,null,'interception clears the return run');
});

 
 test('AI offers the safe forward-diagonal return pass after the reserved runner reaches its lane in both directions',async()=>{
  const {AI}=await loadModules();
  for(const team of [0,1]){
   const dir=team===0?1:-1;
   const carrier=player('receiver',team,team===0?760:240,300);
   carrier.src={id:'receiver-'+team};
   const target={x:carrier.x+dir*132,y:carrier.y+104};
   const runner=player('passer',team,target.x,target.y);
   runner.src={id:'passer-'+team};
   runner.aiGiveAndGoRun={receiverId:carrier.src.id,target,expires:2};
   const result=AI.attackingGiveAndGoReturnPass([carrier,runner],team,carrier,bounds,1);
   assert.ok(result,'team '+team+' should recognize its arrived return runner');
   assert.equal(result.runner,runner);
   assert.ok(dir*(result.target.x-carrier.x)>100);
   assert.ok(Math.abs(result.target.y-runner.y)<=18);
  }
 });
 
 test('AI waits for the runner and rejects expired or defender-blocked return lanes',async()=>{
  const {AI}=await loadModules();
  const carrier=player('receiver',0,760,300);carrier.src={id:'receiver'};
  const target={x:892,y:404};
  const runner=player('passer',0,target.x-150,target.y);runner.src={id:'passer'};
  runner.aiGiveAndGoRun={receiverId:carrier.src.id,target,expires:2};
  assert.equal(AI.attackingGiveAndGoReturnPass([carrier,runner],0,carrier,bounds,1),null,
   'the passer must reach the reserved lane before the return option appears');
  runner.x=target.x;runner.y=target.y;
  assert.equal(AI.attackingGiveAndGoReturnPass([carrier,runner],0,carrier,bounds,3),null,
   'an expired runtime intent cannot trigger a return pass');
  runner.aiGiveAndGoRun.expires=4;
  const blocker=player('blocker',1,target.x,target.y);
  assert.equal(AI.attackingGiveAndGoReturnPass([carrier,runner,blocker],0,carrier,bounds,1),null,
   'a defender occupying the return reception point blocks the pass');
 });
 
 test('engine returns the ball to the arrived give-and-go passer with the existing low pass',async()=>{
  const {ENGINE}=await loadModules();
  const game=new ENGINE.GameEngine({halfSeconds:120});
  game.init({home:0,away:1,mode:'quick',humans:0});
  const passer=game.players.find(p=>p.t===0&&p.i===3);
  const receiver=game.players.find(p=>p.t===0&&p.i===4);
  const field=ENGINE.WORLD.field;
  const goalX=field.x+field.w,goalY=(ENGINE.WORLD.goalTop+ENGINE.WORLD.goalBottom)/2;
  for(const q of game.players){
   if(q===passer||q===receiver)continue;
   q.down=true;q.stun=0;q.x=field.x+100;q.y=goalY+((q.i%5)-2)*90;
  }
  receiver.down=false;receiver.stun=0;receiver.z=0;receiver.action='idle';
  receiver.aiAssistTarget=null;receiver.x=goalX-850;receiver.y=goalY;receiver.cd=0;receiver.aiTimer=0;receiver.aiTarget=null;
  passer.down=false;passer.stun=0;passer.z=0;passer.action='idle';passer.aiAssistTarget=null;
  const target={x:receiver.x+132,y:receiver.y+104};
  passer.x=target.x;passer.y=target.y;passer.moveVX=0;passer.moveVY=0;
  game.clock=1;
  passer.aiGiveAndGoRun={receiverId:receiver.src.id,target,expires:game.clock+1.75};
  game.ball.owner=receiver;game.ball.attacker=0;game.ball.passTarget=null;
  const originalRandom=Math.random;
  try{Math.random=()=>.01;game.driveAI(receiver,.016);}
  finally{Math.random=originalRandom;}
  assert.equal(game.ball.passTarget,passer.src.id,'the receiver must release the return pass to the original passer');
  assert.equal(game.ball.owner,null,'the return pass must enter the existing live ball-flight system');
  assert.equal(receiver.aiGiveAndGoRun,undefined,'the receiver must not create a nested runtime intent');
 });

test('engine returns a safe give-and-go during the final first-touch beat in both directions',async()=>{
 const {ENGINE}=await loadModules();
 for(const team of [0,1]){
  const {game,receiver,runner,dir,events}=prepareOneTouchReturn(ENGINE,team);
  const originalRandom=Math.random;
  try{Math.random=()=>.01;game.driveAI(receiver,.016);}
  finally{Math.random=originalRandom;}
  const event=events.slice().reverse().find(item=>item?.type==='passIntent');
  assert.equal(event?.mode,'giveAndGoReturn','the final settling beat should permit the safe one-touch return');
  assert.equal(game.ball.passTarget,runner.src.id,'the return pass must target the original passer');
  assert.equal(game.ball.owner,null,'the return pass must use the existing live ball-flight system');
  assert.ok(dir*game.ball.vx>0,'the return pass must travel forward in both directions');
 }
});

test('one-touch give-and-go waits for the final touch and rejects blocked or missing return intents',async()=>{
 const {ENGINE}=await loadModules();
 const cases=[
  {name:'early settling window',timer:.12,intent:true,blocked:false},
  {name:'blocked return pocket',timer:.05,intent:true,blocked:true},
  {name:'missing runtime intent',timer:.05,intent:false,blocked:false}
 ];
 for(const scenario of cases)for(const team of [0,1]){
  const {game,receiver}=prepareOneTouchReturn(ENGINE,team,scenario);
  const originalRandom=Math.random;
  try{Math.random=()=>.01;game.driveAI(receiver,.016);}
  finally{Math.random=originalRandom;}
  assert.equal(game.ball.owner,receiver,scenario.name+' must retain the existing settling touch for team '+team);
  assert.equal(game.ball.passTarget,null,scenario.name+' must not release an unsafe/early return for team '+team);
 }
});

test('give-and-go return arrival accounts for an Agility-limited marker turn in both directions',async()=>{
 const {AI}=await loadModules();
 for(const team of [0,1]){
  const dir=team===0?1:-1,carrier=player('receiver-'+team,team,team===0?760:240,300);
  carrier.src={id:'receiver-'+team};
  const target={x:carrier.x+dir*132,y:404};
  const runner=player('passer-'+team,team,target.x,target.y);
  runner.src={id:'passer-'+team};
  runner.aiGiveAndGoRun={receiverId:carrier.src.id,target,expires:2};
  const gap=Math.hypot(62,90);
  const marker=player('marker-'+team,1-team,target.x-dir*62,target.y+90,{
   moveVX:dir*600,moveVY:0,dx:dir*62/gap,dy:-90/gap,src:{agility:100}
  });
  const players=[carrier,runner,marker];
  assert.equal(AI.attackingGiveAndGoReturnPass(players,team,carrier,bounds,1),null,
   'a high-Agility marker turning into the return pocket closes team '+team);
  marker.src.agility=1;
  const low=AI.attackingGiveAndGoReturnPass(players,team,carrier,bounds,1);
  assert.equal(low?.runner,runner,
   'a low-Agility marker retaining momentum does not falsely close team '+team);
  marker.dx=NaN;marker.dy=Infinity;marker.src.agility=100;
  const invalidHigh=AI.attackingGiveAndGoReturnPass(players,team,carrier,bounds,1);
  marker.src.agility=1;
  const invalidLow=AI.attackingGiveAndGoReturnPass(players,team,carrier,bounds,1);
  assert.deepEqual(invalidHigh,invalidLow,
   'invalid input preserves the same bounded linear fallback on team '+team);
 }
});


test('give-and-go return run uses defender Agility to reject only the lane they can turn into',async()=>{
 const {AI}=await loadModules();
 const markerGap=Math.hypot(12,114);
 for(const team of [0,1]){
  const dir=team===0?1:-1;
  const passer=player('passer-'+team,team,team===0?620:380,300);
  const receiver=player('receiver-'+team,team,passer.x+dir*160,300);
  const targetX=receiver.x+dir*132;
  const makeMarker=(agility,steering=true)=>player('marker-'+team+'-'+agility,1-team,
   targetX-dir*12,310,{
    moveVX:0,moveVY:180,
    dx:steering?dir*12/markerGap:0,
    dy:steering?-114/markerGap:0,
    src:{agility}
   });
  const high=AI.attackingGiveAndGoRun([passer,receiver,makeMarker(100)],team,passer,receiver,bounds);
  const low=AI.attackingGiveAndGoRun([passer,receiver,makeMarker(1)],team,passer,receiver,bounds);
  assert.equal(high?.target.y,404,'a high-Agility marker turning into the upper pocket must leave the lower return lane for team '+team);
  assert.equal(low?.target.y,196,'a low-Agility marker retaining downward momentum must leave the upper return lane for team '+team);
  const neutral=AI.attackingGiveAndGoRun([passer,receiver,makeMarker(100,false)],team,passer,receiver,bounds);
  const invalid=AI.attackingGiveAndGoRun([passer,receiver,player('invalid-'+team,1-team,
   targetX-dir*12,310,{moveVX:0,moveVY:180,dx:NaN,dy:Infinity,src:{agility:100}})],
   team,passer,receiver,bounds);
  assert.equal(neutral?.target.y,196,'neutral steering retains the previous linear projection for team '+team);
  assert.deepEqual(invalid,neutral,'invalid steering retains the exact linear fallback for team '+team);
 }
});

 
test('give-and-go return run prefers the passer momentum lane only when both pockets are safe',async()=>{
 const {AI}=await loadModules();
 for(const team of [0,1]){
  const dir=team===0?1:-1;
  const passer=player('passer-'+team,team,team===0?620:380,300);
  const receiver=player('receiver-'+team,team,passer.x+dir*160,300);
  passer.moveVX=0;passer.moveVY=-180;passer.dx=0;passer.dy=-1;
  const upper=AI.attackingGiveAndGoRun([passer,receiver],team,passer,receiver,bounds);
  assert.equal(upper?.target.y,196,'upward 2D momentum should favor the upper return lane for team '+team);
  passer.moveVY=180;passer.dy=1;
  const lower=AI.attackingGiveAndGoRun([passer,receiver],team,passer,receiver,bounds);
  assert.equal(lower?.target.y,404,'downward 2D momentum should favor the lower return lane for team '+team);
  passer.moveVY=40;
  const slow=AI.attackingGiveAndGoRun([passer,receiver],team,passer,receiver,bounds);
  assert.equal(slow?.target.y,196,'sub-threshold movement keeps the existing side order for team '+team);
  passer.moveVY=180;passer.dx=NaN;passer.dy=Infinity;
  const invalid=AI.attackingGiveAndGoRun([passer,receiver],team,passer,receiver,bounds);
  assert.equal(invalid?.target.y,196,'invalid direction keeps the existing side order for team '+team);
  passer.moveVY=-180;passer.dx=0;passer.dy=-1;
  const targetX=receiver.x+dir*132;
  const blocker=player('upper-blocker-'+team,1-team,targetX-dir*66,248);
  const safe=AI.attackingGiveAndGoRun([passer,receiver,blocker],team,passer,receiver,bounds);
  assert.equal(safe?.target.y,404,'an occupied upper pocket must override upward momentum for team '+team);
 }
});

 
test('give-and-go return pass leads through the returning runner Agility-limited turn',async()=>{
 const {AI}=await loadModules();
 for(const team of [0,1]){
  const dir=team===0?1:-1;
  const carrier=player('carrier-'+team,team,team===0?760:240,300);
  carrier.src={id:'carrier-'+team};
  const makeRunner=agility=>{
   const runner=player('runner-'+team,team,carrier.x+dir*132,404,{
    moveVX:dir*180,moveVY:0,dx:0,dy:1
   });
   runner.src={id:'runner-'+team,agility};
   runner.aiGiveAndGoRun={receiverId:carrier.src.id,
    target:{x:runner.x,y:runner.y},expires:2};
   return runner;
  };
  const highRunner=makeRunner(100),lowRunner=makeRunner(1);
  const high=AI.attackingGiveAndGoReturnPass([carrier,highRunner],team,carrier,bounds,1);
  const low=AI.attackingGiveAndGoReturnPass([carrier,lowRunner],team,carrier,bounds,1);
  assert.equal(high?.runner,highRunner,'high-Agility runner remains eligible for team '+team);
  assert.equal(low?.runner,lowRunner,'low-Agility runner remains eligible for team '+team);
  assert.ok(high.target.y>low.target.y+3,
   'high Agility leads farther into the live turn for team '+team);
  assert.ok(dir*(high.target.x-highRunner.x)<dir*(low.target.x-lowRunner.x),
   'high Agility gives up less stale forward momentum for team '+team);
  highRunner.dx=0;highRunner.dy=0;
  const neutral=AI.attackingGiveAndGoReturnPass([carrier,highRunner],team,carrier,bounds,1);
  assert.ok(Math.abs(neutral.target.x-(highRunner.x+dir*14.4))<1e-9);
  assert.equal(neutral.target.y,highRunner.y,
   'neutral input preserves the previous straight-line lead for team '+team);
  highRunner.dx=NaN;highRunner.dy=Infinity;
  const invalid=AI.attackingGiveAndGoReturnPass([carrier,highRunner],team,carrier,bounds,1);
  assert.deepEqual(invalid.target,neutral.target,
   'invalid input preserves the exact previous lead for team '+team);
 }
});


test('engine starts a safe midfield give-and-go from an ordinary support pass in both directions',async()=>{
 const {ENGINE}=await loadModules();
 for(const team of [0,1]){
  const game=new ENGINE.GameEngine({halfSeconds:120});
  game.init({home:0,away:1,mode:'quick',humans:0});
  game.cpuLevel=()=>4;
  const field=ENGINE.WORLD.field,dir=team===0?1:-1;
  const carrier=game.players.find(p=>p.t===team&&p.i===3);
  const receiver=game.players.find(p=>p.t===team&&p.i===4);
  assert.ok(carrier&&receiver,'canonical midfield players must exist');
  const center=field.y+field.h/2;
  const carrierX=team===0?field.x+field.w*.35:field.x+field.w*.65;
  for(const q of game.players){
   Object.assign(q,{down:q!==carrier&&q!==receiver,stun:0,invuln:0,z:0,action:'idle',actionTimer:0,
    slideTimer:0,shotImpactKnockdownPending:0,shotImpactKnockdownTimer:0,shotImpactRiseTimer:0,
    aiAssistTarget:null,aiGiveAndGoRun:null,firstTouchControlTimer:0});
   if(q!==carrier&&q!==receiver){
    q.x=team===0?field.x+field.w*.90:field.x+field.w*.10;
    q.y=field.y+70+(q.i%5)*34;
   }
  }
  Object.assign(carrier,{x:carrierX,y:center,down:false,stun:0,invuln:0,z:0,action:'idle',actionTimer:0,
   cd:0,aiTimer:0,aiTarget:null,aiAssistTarget:null,aiGiveAndGoRun:null,trickCd:10,fatigue:0,breath:1,
   firstTouchControlTimer:0,firstTouchOutletUntil:0,firstTouchOutletReadTimer:0,
   dx:dir,dy:0,face:dir,moveVX:0,moveVY:0});
  Object.assign(receiver,{x:carrierX+dir*160,y:center+112,down:false,stun:0,invuln:0,z:0,
   action:'idle',actionTimer:0,cd:0,aiTimer:1,aiTarget:null,aiAssistTarget:null,
   moveVX:0,moveVY:0,dx:0,dy:0,firstTouchControlTimer:0,
   homeX:carrierX+dir*160,homeY:center+112});
  Object.assign(game.ball,{owner:carrier,attacker:team,passTarget:null,x:carrier.x,y:carrier.y,z:0,
   vx:0,vy:0,vz:0,pass:false,shot:null,strike:null,ordinaryShot:false,age:0,canCollect:0});
  game.matchState='play';game.clock=10;game.cooldown=0;
  const events=[];game.onEvent=event=>events.push(event);
  const originalRandom=Math.random,rolls=[0,.5,.5];let rollIndex=0;
  try{Math.random=()=>rolls[rollIndex++]??.5;game.driveAI(carrier,1/60);}
  finally{Math.random=originalRandom;}
  const intent=carrier.aiGiveAndGoRun;
  const event=events.slice().reverse().find(item=>item?.type==='passIntent'&&item.player===carrier.src.id);
  assert.equal(game.ball.owner,null,'the ordinary support pass must enter live ball flight');
  assert.equal(game.ball.passTarget,receiver.src.id,'the support runner must receive the first pass');
  assert.ok(dir*game.ball.vx>0,'the first pass travels toward the receiver in both attack directions');
  assert.ok(Math.abs(game.ball.vy/game.ball.vx)>.3,'the first pass follows the receiver lane, not the separate return pocket');
  assert.equal(event?.mode,'giveAndGoStart','the pass must be marked as a midfield one-two');
  assert.equal(intent?.receiverId,receiver.src.id,'the original passer reserves the return receiver');
  assert.ok(dir*(intent.target.x-receiver.x)>=70,'the return run stays forward of the receiver');
  assert.ok(Math.abs(intent.target.y-receiver.y)>=60,'the return run uses a diagonal pocket');
  assert.ok(intent.expires>game.clock,'the runtime intent has a bounded live expiry');
 }
});
