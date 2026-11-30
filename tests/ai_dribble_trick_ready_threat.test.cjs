'use strict';
const {test}=require('node:test');
const assert=require('node:assert/strict');
let ENGINE,DRIBBLES;
test.before(async()=>{
 const {loadAssetsFromNode}=await import('../src/assets.js');
 await loadAssetsFromNode();
 const {ENGINE:engine}=await import('../src/modules/engine.js');
 const {DRIBBLES:dribbles}=await import('../src/modules/dribbles.js');
 ENGINE=engine;DRIBBLES=dribbles;
});
function attempt(team,{nearestPatch={},farPatch={},nearestSrcPatch={},carrierSrcPatch={},style='stepovers',byAI=true,random=.4,multiDefender=false,carrierPatch={}}={}){
 const game=new ENGINE.GameEngine({halfSeconds:120});
 game.init({home:0,away:1,mode:'quick',humans:0});
 const carrier=game.player(team,3),nearest=game.player(1-team,3),far=game.player(1-team,4);
 const field=ENGINE.WORLD.field,dir=team===0?1:-1,x=field.x+field.w*.5,y=field.y+field.h*.5;
 for(const q of game.players)if(q!==carrier&&q!==nearest&&q!==far)
  Object.assign(q,{down:true,stun:1,z:0,action:'idle',actionTimer:0});
 Object.assign(carrier,{x,y,z:0,down:false,stun:0,invuln:0,action:'run',actionTimer:0,
  dx:dir,dy:0,face:dir,moveVX:0,moveVY:0,cd:0,trickCd:0,dribbleCooldown:0,fatigue:0,breath:1});
 Object.assign(carrier.src,{dribbleType:style,dribbling:10,agility:10,stamina:80,...carrierSrcPatch});
  Object.assign(carrier,carrierPatch);
 Object.assign(nearest,{x:multiDefender?x+dir*48:x+dir*40,y:multiDefender?y-dir*50:y-50,z:0,down:false,stun:0,invuln:0,action:'idle',actionTimer:0,
  dx:0,dy:0,face:-dir,moveVX:0,moveVY:0});
 Object.assign(nearest.src,{defence:100,aggression:100,...nearestSrcPatch});
 Object.assign(far,{x:multiDefender?x+dir*13:x+dir*80,y:multiDefender?y+dir*70:y+40,z:0,down:false,stun:0,invuln:0,action:'idle',actionTimer:0,
  dx:0,dy:0,face:-dir,moveVX:0,moveVY:0});
 Object.assign(far.src,{defence:1,aggression:1});
 Object.assign(nearest,nearestPatch);Object.assign(far,farPatch);
 game.take(carrier);
 Object.assign(game.ball,{owner:carrier,x,y,z:0,vx:0,vy:0,vz:0,pass:false,shot:null,strike:null,ordinaryShot:false});
 game.clock=1;
 const start=game.events.length,originalRandom=Math.random;
 try{Math.random=()=>random;assert.equal(game.tryDribbleTrick(carrier,byAI),true);}
 finally{Math.random=originalRandom;}
 const event=game.events.slice(start).find(e=>e.type==='dribbleTrick');
 assert.ok(event,'the real engine should emit the dribble-trick result');
 return {event,yDelta:carrier.y-y,owner:game.ball.owner===carrier};
}
test('CPU trick duel ignores downed, invulnerable and recovery-state nearest opponents on both sides',()=>{
 const unavailable=[['downed',{down:true}],['invulnerable',{invuln:.4}],['shot-down',{action:'shotDown',actionTimer:.3}],
  ['getting-up',{action:'shotGetUp',actionTimer:.3}],['hurt-recovery',{action:'hurt',actionTimer:.3}],
  ['pending-impact',{shotImpactKnockdownPending:.3}],['impact-knockdown',{shotImpactKnockdownTimer:.3}],
  ['impact-rise',{shotImpactRiseTimer:.3}]];
 for(const team of [0,1])for(const [name,patch] of unavailable){
  const row=attempt(team,{nearestPatch:patch});
  assert.equal(row.event.ai,true,JSON.stringify({team,name,row}));
  assert.equal(row.event.success,true,JSON.stringify({team,name,row}));
  assert.ok(row.yDelta<0,JSON.stringify({team,name,row}));
  assert.equal(row.owner,true,JSON.stringify({team,name,row}));
 }
});
test('CPU still respects the nearest active defender and an active slide remains a real threat',()=>{
 for(const team of [0,1]){
  const active=attempt(team);
  assert.equal(active.event.success,false,JSON.stringify({team,active}));
  assert.ok(active.yDelta>0,JSON.stringify({team,active}));
  const slide=attempt(team,{nearestPatch:{action:'slide',actionTimer:.3,slideTimer:.3,slideRemaining:120}});
  assert.equal(slide.event.success,false,JSON.stringify({team,slide}));
  assert.ok(slide.yDelta>0,JSON.stringify({team,slide}));
 }
});
test('human and CPU tricks ignore unavailable nearest rivals but retain active alternatives',()=>{
 const unavailable=[['downed',{down:true}],['invulnerable',{invuln:.4}],['shot-down',{action:'shotDown',actionTimer:.3}],
  ['getting-up',{action:'shotGetUp',actionTimer:.3}],['hurt-recovery',{action:'hurt',actionTimer:.3}],
  ['pending-impact',{shotImpactKnockdownPending:.3}],['impact-knockdown',{shotImpactKnockdownTimer:.3}],
  ['impact-rise',{shotImpactRiseTimer:.3}]];
 for(const team of [0,1]){
  const dir=team===0?1:-1;
  for(const [name,patch] of unavailable){
   const human=attempt(team,{nearestPatch:patch,byAI:false});
   assert.equal(human.event.ai,false,JSON.stringify({team,name,human}));
   assert.equal(human.event.success,true,JSON.stringify({team,name,human}));
   assert.ok(human.yDelta<0,JSON.stringify({team,name,human}));
   assert.equal(human.owner,true,JSON.stringify({team,name,human}));
  }
  const freeCpu=attempt(team,{nearestPatch:{down:true},farPatch:{down:true}});
  assert.equal(freeCpu.event.success,true,JSON.stringify({team,freeCpu}));
  assert.equal(freeCpu.owner,true,JSON.stringify({team,freeCpu}));
  const freeHuman=attempt(team,{nearestPatch:{down:true},farPatch:{down:true},byAI:false});
  assert.equal(freeHuman.event.ai,false,JSON.stringify({team,freeHuman}));
  assert.equal(freeHuman.event.success,true,JSON.stringify({team,freeHuman}));
  assert.ok(freeHuman.yDelta*dir>0,JSON.stringify({team,freeHuman}));
  const activeHuman=attempt(team,{byAI:false});
  assert.equal(activeHuman.event.success,false,JSON.stringify({team,activeHuman}));
  assert.ok(activeHuman.yDelta>0,JSON.stringify({team,activeHuman}));
 }
});

test('CPU trick redirects away from a second defender closing the nearest-away exit, while human movement stays unchanged',()=>{
 for(const team of [0,1]){
  const dir=team===0?1:-1;
  const ai=attempt(team,{multiDefender:true,nearestPatch:{moveVY:-dir*220},farPatch:{moveVY:-dir*300}});
  assert.equal(ai.event.success,false,JSON.stringify({team,ai}));
  assert.ok(ai.yDelta*dir<0,JSON.stringify({team,ai}));
  assert.equal(ai.owner,true,JSON.stringify({team,ai}));
  const human=attempt(team,{multiDefender:true,nearestPatch:{moveVY:-dir*220},farPatch:{moveVY:-dir*300},byAI:false});
  assert.equal(human.event.success,false,JSON.stringify({team,human}));
  assert.ok(human.yDelta*dir>0,JSON.stringify({team,human}));
 }
});


test('dribble duel reads residual world velocity after directional input is released',()=>{
 for(const team of [0,1]){
  const dir=team===0?1:-1,field=ENGINE.WORLD.field;
  const x=field.x+field.w*.5,y=field.y+field.h*.5;
  const style=DRIBBLES.dribbleStyle('rainbow');
  const carrier={dribbling:95,agility:90,fatigue:0,x,y};
  const marker={defence:80,aggression:80,fatigue:0,x:x+dir*48,y:y-dir*50,face:-dir};
  const stillOdds=DRIBBLES.dribbleOdds(carrier,{...marker,vx:0,vy:0},style);
  const closingThreat={...marker,vx:-dir*220,vy:dir*220};
  const closingOdds=DRIBBLES.dribbleOdds(carrier,closingThreat,style);
  assert.ok(closingOdds<stillOdds,JSON.stringify({team,stillOdds,closingOdds}));
  const random=(stillOdds+closingOdds)/2;
  const setup={style:'rainbow',carrierSrcPatch:{dribbling:95,agility:90},
   nearestSrcPatch:{defence:80,aggression:80},random,multiDefender:true};
  const stationary=attempt(team,setup);
  const closing=attempt(team,{...setup,nearestPatch:{moveVX:-dir*220,moveVY:dir*220}});
  assert.equal(stationary.event.success,true,JSON.stringify({team,stillOdds,closingOdds,stationary}));
  assert.equal(closing.event.success,false,JSON.stringify({team,stillOdds,closingOdds,closing}));
  assert.equal(closing.owner,true,JSON.stringify({team,closing}));
 }
});

test('DRIBBLE-COUNTER-2D-FACING-READ-01: Rainbow counter follows live two-dimensional facing for both teams',()=>{
 for(const team of [0,1]){
  const dir=team===0?1:-1,field=ENGINE.WORLD.field,x=field.x+field.w*.5,y=field.y+field.h*.5;
  const carrier={dribbling:95,agility:90,fatigue:0,x,y};
  const marker={defence:80,aggression:80,fatigue:0,x:x+dir*90,y,face:-dir,
   vx:-dir*220,vy:0};
  const style=DRIBBLES.dribbleStyle('rainbow');
  const awayOdds=DRIBBLES.dribbleOdds(carrier,{...marker,dx:0,dy:-1},style);
  const towardOdds=DRIBBLES.dribbleOdds(carrier,{...marker,dx:-dir,dy:1},style);
  assert.ok(awayOdds>towardOdds,JSON.stringify({team,awayOdds,towardOdds}));
  const random=(awayOdds+towardOdds)/2;
  const away=attempt(team,{style:'rainbow',carrierSrcPatch:{dribbling:95,agility:90},
   nearestSrcPatch:{defence:80,aggression:80},nearestPatch:{x:x+dir*90,y,moveVX:-dir*220,moveVY:0,dx:0,dy:-1},
   farPatch:{stun:1},random});
  const toward=attempt(team,{style:'rainbow',carrierSrcPatch:{dribbling:95,agility:90},
   nearestSrcPatch:{defence:80,aggression:80},nearestPatch:{x:x+dir*90,y,moveVX:-dir*220,moveVY:0,dx:-dir,dy:1},
   farPatch:{stun:1},random});
  assert.equal(away.event.success,true,JSON.stringify({team,away,awayOdds,towardOdds}));
  assert.equal(toward.event.success,false,JSON.stringify({team,toward,awayOdds,towardOdds}));
  assert.equal(away.owner,true);assert.equal(toward.owner,true);
 }
});
test('CPU trick treats a live second-defender slide as an arriving exit-lane threat',()=>{
 for(const team of [0,1]){
  const dir=team===0?1:-1;
  const row=attempt(team,{multiDefender:true,nearestPatch:{moveVY:-dir*220},
   farPatch:{action:'slide',actionTimer:.05,slideTimer:.05,slideRemaining:120,
    slideSpeed:600,slideDX:0,slideDY:-dir}});
  assert.equal(row.event.success,false,JSON.stringify({team,row}));
  assert.ok(row.yDelta*dir<0,JSON.stringify({team,row}));
 }
});


test('AI-DRIBBLE-PRIMARY-SLIDE-ESCAPE-READ-01: CPU avoids a committed primary slide while human feints stay deliberate',()=>{
 for(const team of [0,1]){
  const slide={action:'slide',actionTimer:.3,slideTimer:.3,slideRemaining:120,
   slideSpeed:720,slideDX:0,slideDY:1,z:0};
  const common={nearestPatch:slide,carrierSrcPatch:{dribbling:96,agility:96},random:0};
  const cpu=attempt(team,common);
  assert.equal(cpu.event.success,true,JSON.stringify({team,cpu}));
  assert.ok(cpu.yDelta<0,JSON.stringify({team,cpu}));
  const human=attempt(team,{...common,byAI:false});
  assert.equal(human.event.success,true,JSON.stringify({team,human}));
  assert.ok(human.yDelta>0,JSON.stringify({team,human}));
  const expired=attempt(team,{...common,nearestPatch:{...slide,actionTimer:0,slideTimer:0}});
  assert.equal(expired.event.success,true,JSON.stringify({team,expired}));
  assert.ok(expired.yDelta>0,JSON.stringify({team,expired}));
  const retreating=attempt(team,{...common,nearestPatch:{...slide,slideDY:-1}});
  assert.equal(retreating.event.success,true,JSON.stringify({team,retreating}));
  assert.ok(retreating.yDelta>0,JSON.stringify({team,retreating}));
 }
});


test('AI-DRIBBLE-STATIC-EXIT-COVER-01: a stationary second marker occupying the exit pocket is still counterplay',()=>{
 const field=ENGINE.WORLD.field;
 for(const team of [0,1]){
  const dir=team===0?1:-1,x=field.x+field.w*.5,y=field.y+field.h*.5;
  const nearestPatch={x:x+dir*35,y:y-dir*35};
  const blockerPatch={x:x+dir*70,y:y+dir*50,moveVX:0,moveVY:0};
  const common={style:'lightningCut',carrierSrcPatch:{dribbling:95,agility:95},
   nearestSrcPatch:{defence:1,aggression:1},nearestPatch,random:.9};
  const clearHuman=attempt(team,{...common,byAI:false,farPatch:{down:true}});
  assert.equal(clearHuman.event.success,true,JSON.stringify({team,clearHuman}));
  assert.ok(clearHuman.yDelta*dir>0,JSON.stringify({team,clearHuman}));
  const blockedHuman=attempt(team,{...common,byAI:false,farPatch:blockerPatch});
  assert.equal(blockedHuman.event.success,false,JSON.stringify({team,blockedHuman}));
   assert.equal(blockedHuman.owner,false,JSON.stringify({team,blockedHuman}));
  assert.ok(blockedHuman.yDelta*dir>0,JSON.stringify({team,blockedHuman}));
  const blockedCpu=attempt(team,{...common,byAI:true,random:.4,farPatch:blockerPatch});
  assert.equal(blockedCpu.event.success,true,JSON.stringify({team,blockedCpu}));
  assert.ok(blockedCpu.yDelta*dir<0,JSON.stringify({team,blockedCpu}));
  const offLaneCpu=attempt(team,{...common,byAI:true,random:.4,
   farPatch:{x:x+dir*70,y:y-dir*50,moveVX:0,moveVY:0}});
  assert.equal(offLaneCpu.event.success,true,JSON.stringify({team,offLaneCpu}));
  assert.ok(offLaneCpu.yDelta*dir>0,JSON.stringify({team,offLaneCpu}));
 }
});


test('AI-DRIBBLE-PRIMARY-CLOSING-EXIT-READ-01: CPU redirects only when the primary closes a clear preferred exit',()=>{
 const field=ENGINE.WORLD.field;
 for(const team of [0,1]){
  const dir=team===0?1:-1,x=field.x+field.w*.5,y=field.y+field.h*.5;
  const primaryBase={x:x+dir*80,y:y+50};
  const common={nearestPatch:primaryBase,farPatch:{down:true},carrierSrcPatch:{dribbling:95,agility:95},
   nearestSrcPatch:{defence:1,aggression:1},random:0};
  const stationary=attempt(team,common);
  assert.equal(stationary.event.success,true,JSON.stringify({team,stationary}));
  assert.ok(stationary.yDelta<0,JSON.stringify({team,stationary}));
  assert.equal(stationary.owner,true,JSON.stringify({team,stationary}));
  const retreating=attempt(team,{...common,nearestPatch:{...primaryBase,moveVY:300}});
  assert.ok(retreating.yDelta<0,JSON.stringify({team,retreating}));
  const closing=attempt(team,{...common,nearestPatch:{...primaryBase,moveVY:-300}});
  assert.equal(closing.event.ai,true,JSON.stringify({team,closing}));
  assert.ok(closing.yDelta>0,JSON.stringify({team,closing}));
  assert.equal(closing.owner,true,JSON.stringify({team,closing}));
  const human=attempt(team,{...common,nearestPatch:{...primaryBase,moveVY:-300},byAI:false});
  assert.equal(human.event.ai,false,JSON.stringify({team,human}));
  assert.ok(human.yDelta<0,JSON.stringify({team,human}));
 }
});


test('AI-DRIBBLE-PRIMARY-STATIC-EXIT-BLOCK-01: a human-selected lane is countered by a primary already occupying it',()=>{
 for(const team of [0,1]){
  const dir=team===0?1:-1,field=ENGINE.WORLD.field,x=field.x+field.w*.5,y=field.y+field.h*.5;
  const common={style:'lightningCut',carrierSrcPatch:{dribbling:95,agility:95},nearestSrcPatch:{defence:1,aggression:1},
   carrierPatch:{dx:0,dy:1,face:dir},byAI:false,random:.9};
  const blocked=attempt(team,{...common,nearestPatch:{x:x+dir*70,y:y+53},farPatch:{down:true}});
  assert.equal(blocked.event.success,false,JSON.stringify({team,blocked}));
  assert.ok(blocked.yDelta>0,JSON.stringify({team,blocked}));assert.equal(blocked.owner,false,JSON.stringify({team,blocked}));
  const clear=attempt(team,{...common,nearestPatch:{down:true},farPatch:{down:true}});
  assert.equal(clear.event.success,true,JSON.stringify({team,clear}));assert.ok(clear.yDelta>0,JSON.stringify({team,clear}));
  assert.equal(clear.owner,true,JSON.stringify({team,clear}));
  const offLane=attempt(team,{...common,nearestPatch:{x:x+dir*70,y:y-53},farPatch:{down:true}});
  assert.equal(offLane.event.success,true,JSON.stringify({team,offLane}));assert.ok(offLane.yDelta>0,JSON.stringify({team,offLane}));
  assert.equal(offLane.owner,true,JSON.stringify({team,offLane}));
 }
});
