'use strict';
const {test}=require('node:test');
const assert=require('node:assert/strict');
async function loadEngine(){const {loadAssetsFromNode}=await import('../src/assets.js');await loadAssetsFromNode();return (await import('../src/modules/engine.js')).ENGINE;}
const CASES=[
 {trick:'fireball',action:'jump'},{trick:'fireball',action:'slide'},
 {trick:'freeze',action:'jump'},{trick:'freeze',action:'slide'},
 {trick:'bat',action:'jump'},{trick:'bat',action:'slide'},
 {trick:'scream',action:'jump'},{trick:'scream',action:'slide'},
 {trick:'teleport',action:'jump'},{trick:'teleport',action:'slide'},
 {trick:'hideBall',action:'punch'}
];
async function scenario(ENGINE,team,{trick,action,selectedHuman=false,offLane=false}={}){
 const game=new ENGINE.GameEngine({halfSeconds:120});game.init({home:0,away:1,mode:'quick',humans:0});
 game.matchState='paused';game.clock=10;game.events=[];
 const f=ENGINE.WORLD.field,dir=team===0?1:-1,x=f.x+f.w/2,y=f.y+f.h/2;
 const carrier=game.player(team,3),defender=game.player(1-team,3);
 for(const q of game.players)if(q.t!==team&&q!==defender&&!q.keeper){q.down=true;q.stun=1;}
 Object.assign(carrier,{x,y,z:0,down:false,stun:0,invuln:0,action:'idle',actionTimer:0,
  face:dir,dx:dir,dy:0,moveVX:dir*180,moveVY:0,dribbleHold:1,magicReadyAt:0,
  firstTouchOutletReadTimer:0,firstTouchControlTimer:0,firstTouchPressure:0,hideBallTimer:0,fatigue:0});
 Object.assign(carrier.src,{magicTrick:trick,dribbling:90});
 Object.assign(defender,{x:x+dir*50,y:y+(offLane?40:0),z:0,down:false,stun:0,invuln:0,
  action,actionTimer:action==='punch'?.4:action==='idle'?0:.3,face:-dir,dx:-dir,dy:0,
  moveVX:-dir*120,moveVY:0,cd:0,slideTimer:0});
 if(action==='jump')Object.assign(defender,{z:22,jumpCount:1});
 Object.assign(defender.src,{defence:20});
 Object.assign(game.ball,{owner:carrier,x:x+dir*17,y:y+12,z:0,vx:0,vy:0,vz:0,
  pass:false,passTarget:null,shot:null,strike:null,ordinaryShot:false,attacker:team,lastTouchTeam:team});
 if(selectedHuman){game.inControl=t=>t===defender.t;game.controlled[defender.t]=defender.i;}
 return {game,carrier,defender};
}
function activate(game,carrier){const old=Math.random;Math.random=()=>.999;try{return game.tryMagicTrick(carrier);}finally{Math.random=old;}}
test('successful active Magic Trick JUMP/slide/PASS-poke counterers receive bounded CPU follow-through',async()=>{
 const ENGINE=await loadEngine();
 for(const team of [0,1])for(const entry of CASES){
  const {game,carrier,defender}=await scenario(ENGINE,team,entry);
  assert.equal(activate(game,carrier),true,JSON.stringify({team,...entry}));
  assert.equal(game.events.at(-1)?.countered,true,JSON.stringify({team,...entry,event:game.events.at(-1)}));
  assert.equal(defender.magicReadCounterpressTimer,.42,JSON.stringify({team,...entry,timer:defender.magicReadCounterpressTimer}));
  assert.equal(defender.magicReadCueTimer,.48,JSON.stringify({team,...entry,cue:defender.magicReadCueTimer}));
  assert.equal(game.ball.owner,carrier);
  assert.equal(game.updateMagicReadCounterpress(defender,.12),true);
  assert.ok(Math.abs(defender.magicReadCounterpressTimer-.30)<1e-9);
  game.updateMagicReadCounterpress(defender,.5);assert.equal(defender.magicReadCounterpressTimer,0);
 }
});
test('selected-human action counters retain direct control and receive no AI timer',async()=>{
 const ENGINE=await loadEngine();
 for(const team of [0,1])for(const entry of CASES){
  const {game,carrier,defender}=await scenario(ENGINE,team,{...entry,selectedHuman:true});
  assert.equal(activate(game,carrier),true);assert.equal(game.events.at(-1)?.countered,true);
  assert.equal(game.controlled[defender.t],defender.i);assert.equal(game.inControl(defender.t),true);
  assert.equal(defender.magicReadCounterpressTimer||0,0,JSON.stringify({team,...entry}));
  assert.equal(defender.magicReadCueTimer,.48,JSON.stringify({team,...entry,cue:defender.magicReadCueTimer}));
 }
});
test('idle markers and off-lane Teleport slides do not earn counterpress',async()=>{
 const ENGINE=await loadEngine();
 for(const team of [0,1])for(const trick of ['fireball','freeze','bat','scream','teleport','hideBall']){
  const {game,carrier,defender}=await scenario(ENGINE,team,{trick,action:'idle'});
  assert.equal(activate(game,carrier),true);assert.equal(game.events.at(-1)?.countered,false);
  assert.equal(defender.magicReadCounterpressTimer||0,0);
  assert.equal(defender.magicReadCueTimer||0,0);
 }
 for(const team of [0,1]){
  const {game,carrier,defender}=await scenario(ENGINE,team,{trick:'teleport',action:'slide',offLane:true});
  assert.equal(activate(game,carrier),true);assert.equal(game.events.at(-1)?.countered,false);
  assert.equal(defender.magicReadCounterpressTimer||0,0);
  assert.equal(defender.magicReadCueTimer||0,0);
 }
 const {game,carrier,defender}=await scenario(ENGINE,0,{trick:'hideBall',action:'punch'});
 defender.dx=1;defender.moveVX=0;defender.moveVY=0;defender.face=1;
 assert.equal(activate(game,carrier),true);assert.equal(game.events.at(-1)?.countered,false);
 assert.equal(defender.magicReadCounterpressTimer||0,0);
 assert.equal(defender.magicReadCueTimer||0,0);
});
