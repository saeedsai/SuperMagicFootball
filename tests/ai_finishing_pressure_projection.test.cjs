'use strict';
const {test}=require('node:test');
const assert=require('node:assert/strict');

async function loadAI(){
 const {loadAssetsFromNode}=await import('../src/assets.js');
 await loadAssetsFromNode();
 const {AI}=await import('../src/modules/ai.js');
 return AI;
}
function defender(team,shooter,agility,dx,dy=0,moveVX=0,moveVY=220){
 const dir=team===0?1:-1;
 return {t:1-team,x:shooter.x+dir*150,y:shooter.y,moveVX,moveVY,dx,dy,src:{agility}};
}

test('near-goal shot pressure follows a defender turning into or away from the shooter on both sides',async()=>{
 const AI=await loadAI();
 for(const team of [0,1]){
  const dir=team===0?1:-1,shooter={t:team,x:1000,y:500};
  const highTurnIn=AI.attackingShotPressureDistance(shooter,[defender(team,shooter,100,-dir)]);
  const lowTurnIn=AI.attackingShotPressureDistance(shooter,[defender(team,shooter,1,-dir)]);
  const highTurnAway=AI.attackingShotPressureDistance(shooter,[defender(team,shooter,100,dir)]);
  const neutral=AI.attackingShotPressureDistance(shooter,[defender(team,shooter,100,0)]);
  assert.ok(highTurnIn<lowTurnIn,JSON.stringify({team,highTurnIn,lowTurnIn}));
  assert.ok(lowTurnIn<neutral,JSON.stringify({team,lowTurnIn,neutral}));
  assert.ok(highTurnAway>neutral,JSON.stringify({team,highTurnAway,neutral}));
  assert.equal(neutral,150,'neutral steering retains the exact current gap');
 }
});

test('aligned live movement is projected with a per-axis cap while neutral, invalid, slow and legacy movement stay unchanged',async()=>{
 const AI=await loadAI();
 for(const team of [0,1]){
  const dir=team===0?1:-1,shooter={x:1000,y:500};
  const aligned=defender(team,shooter,100,-dir,0,-dir*1000,0);
  assert.equal(AI.attackingShotPressureDistance(shooter,[aligned]),114,
   '120ms lead is capped at 36 units on each axis');
  for(const candidate of [
   defender(team,shooter,100,0,0),
   defender(team,shooter,100,NaN,Infinity),
   defender(team,shooter,100,-dir,0,0,60),
   {t:1-team,x:shooter.x+dir*150,y:shooter.y,vx:-dir*220,vy:0,dx:-dir,dy:0,src:{agility:100}}
  ]){
   assert.equal(AI.attackingShotPressureDistance(shooter,[candidate]),150,
    'fallback state must retain the previous current-distance read');
  }
 }
});

test('keepers, downed, airborne, sliding and recovery defenders retain current-distance pressure',async()=>{
 const AI=await loadAI();
 for(const team of [0,1]){
  const dir=team===0?1:-1,shooter={x:1000,y:500};
  for(const state of [
   {keeper:true},
   {down:true},
   {z:30,action:'jump'},
   {action:'slide',actionTimer:.24},
   {action:'shotDown',actionTimer:.24},
   {action:'shotGetUp',actionTimer:.24},
   {action:'hurt',actionTimer:.24},
   {action:'keeperDive',actionTimer:.24}
  ]){
   const candidate={...defender(team,shooter,100,-dir),...state};
   assert.equal(AI.attackingShotPressureDistance(shooter,[candidate]),150,
    'locked or goalkeeper state must not receive an outfield turn projection: '+JSON.stringify(state));
  }
 }
});

test('malformed defenders are ignored and empty or invalid pressure inputs fail open',async()=>{
 const AI=await loadAI(),shooter={x:1000,y:500};
 const valid={x:1150,y:500,moveVX:0,moveVY:0,dx:0,dy:0};
 assert.equal(AI.attackingShotPressureDistance(shooter,[{x:NaN,y:500},valid]),150);
 assert.equal(AI.attackingShotPressureDistance(shooter,[{x:NaN,y:500}]),Infinity);
 assert.equal(AI.attackingShotPressureDistance(shooter,[]),Infinity);
 assert.equal(AI.attackingShotPressureDistance(null,[valid]),Infinity);
 assert.equal(AI.attackingShotPressureDistance(shooter,null),Infinity);
});

test('GameEngine feeds the projected pressure gap into the existing finishing priority without changing its candidate radius',()=>{
 const fs=require('node:fs');
 const engine=fs.readFileSync('src/modules/engine.js','utf8');
 assert.match(engine,/const defenders=this\.players\.filter\(q=>q\.t!==t&&!q\.stun&&distance\(p,q\)<230\)/);
 assert.match(engine,/attackingShotPressureDistance\(p,defenders\)/);
 assert.match(engine,/attackingShotLanePressureDistance\(p,this\.players,t===0\?F\.x\+F\.w:F\.x,WORLD\.goalTop,WORLD\.goalBottom\)/);
 assert.match(engine,/const finishingPressure=Math\.min\(nearestDefender,lanePressure\)/);
 assert.match(engine,/SHOTFEEL\.aiFinishingPriority\(goalDistance,finishingPressure,stat\(p,'shootAccuracy'\),ai\.shootRate\)\*tactical\.shoot/);
});

test('near-goal finishing adds pressure only when every candidate goalmouth lane is screened',async()=>{
 const AI=await loadAI();
 for(const team of [0,1]){
  const dir=team===0?1:-1,shooter={t:team,x:1000,y:765},goalX=shooter.x+dir*400;
  const blocker=(y)=>({t:1-team,x:shooter.x+dir*150,y,keeper:false,stun:0,z:0,
   action:'idle',moveVX:0,moveVY:0,dx:0,dy:0});
  const edgeScreens=[blocker(632),blocker(898)];
  assert.equal(AI.attackingShotLanePressureDistance(shooter,[blocker(765)],goalX,620,910),Infinity,
   'one central marker leaves viable far-post lanes open');
  const openLane=AI.attackingShotLanePressureDistance(shooter,edgeScreens,goalX,620,910);
  assert.ok(openLane>=145,JSON.stringify({team,openLane}));
  const covered=AI.attackingShotLanePressureDistance(shooter,[...edgeScreens,blocker(765)],goalX,620,910);
  assert.ok(covered<85,JSON.stringify({team,covered}));
  assert.ok(covered<openLane,JSON.stringify({team,covered,openLane}));
  const offLane=AI.attackingShotLanePressureDistance(shooter,
   [...edgeScreens,{...blocker(620),x:shooter.x+dir*150}],goalX,620,910);
  assert.ok(offLane>=145,JSON.stringify({team,offLane}));
  const behind=AI.attackingShotLanePressureDistance(shooter,
   [{...blocker(765),x:shooter.x-dir*50}],goalX,620,910);
  assert.equal(behind,Infinity,'players behind the shooter do not screen a goal lane');
  const keeper=AI.attackingShotLanePressureDistance(shooter,
   [{...blocker(765),keeper:true}],goalX,620,910);
  assert.equal(keeper,Infinity,'the keeper remains handled by the existing shot-lane read');
  assert.equal(AI.attackingShotLanePressureDistance(shooter,[blocker(765)],NaN,620,910),Infinity);
 }
});
