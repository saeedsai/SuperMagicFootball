'use strict';
const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const mechanics=JSON.parse(fs.readFileSync('data/mechanics/gameplay.json','utf8'));
const engine=fs.readFileSync('src/modules/engine.js','utf8');
function method(name,globals={}){
	const a=engine.indexOf(`\n ${name}(`),tail=a<0?-1:engine.slice(a+1).search(/\n [A-Za-z_$][\w$]*\(/);
	assert.ok(a>=0&&tail>=0,`extract ${name}`);
	const b=a+1+tail;
	return vm.runInNewContext('({'+engine.slice(a,b)+'})',globals)[name];
}
const distance=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
const stat=(p,k)=>p.src?.[k]??0;
const face2d=(d,a)=>{
 if(!d||!a||!Number.isFinite(d.x)||!Number.isFinite(d.y)||!Number.isFinite(a.x)||!Number.isFinite(a.y))return false;
 let x=Number.isFinite(d.dx)?d.dx:0,y=Number.isFinite(d.dy)?d.dy:0,n=Math.hypot(x,y);
 if(n<=.1){x=Number.isFinite(d.moveVX)?d.moveVX:0;y=Number.isFinite(d.moveVY)?d.moveVY:0;n=Math.hypot(x,y);}
 if(n<=.1){x=d.face===-1?-1:1;y=0;n=1;}
 return (x/n)*(a.x-d.x)+(y/n)*(a.y-d.y)>0;
};
const readyStart=engine.indexOf('function lightningTargetReady('),readyEnd=engine.indexOf('\n}',readyStart)+2;
assert.ok(readyStart>=0&&readyEnd>readyStart,'Lightning shared target-readiness helper exists');
const lightningTargetReady=vm.runInNewContext('('+engine.slice(readyStart,readyEnd)+')');
const helperStart=engine.indexOf('function lightningDefenderCounters('),helperEnd=engine.indexOf('\n}',helperStart)+2;
assert.ok(helperStart>=0&&helperEnd>helperStart,'Lightning shared counter helper exists');
const lightningDefenderCounters=vm.runInNewContext('('+engine.slice(helperStart,helperEnd)+')',{defenderFacesCarrier2D:face2d,stat});
const react=method('reactToLightningTrick',{distance,lightningDefenderCounters,lightningTargetReady});
const readStart=engine.indexOf('function lightningDefenderRead('),readEnd=readStart<0?-1:engine.indexOf('\n}',readStart)+2;
assert.ok(readStart>=0&&readEnd>readStart,'Lightning grounded-read helper exists');
const lightningDefenderRead=vm.runInNewContext('('+engine.slice(readStart,readEnd)+')',{defenderFacesCarrier2D:face2d,stat});
const resolve=method('resolveLightningTrick',{distance,lightningTargetReady,lightningDefenderRead,lightningDefenderCounters});
const updateStart=engine.indexOf('\n  updateMagicReadCounterpress('),updateEnd=updateStart<0?-1:engine.indexOf('\n  }',updateStart)+4;
assert.ok(updateStart>=0&&updateEnd>updateStart,'extract updateMagicReadCounterpress');
const updateCounterpress=vm.runInNewContext('({'+engine.slice(updateStart+3,updateEnd)+'})').updateMagicReadCounterpress;
function setup(side=0,patch={}){
 const caster={t:1-side,keeper:false,x:1080,y:620,lightningPending:null};
 const cpu={t:side,x:1120,y:620,z:0,stun:0,action:'run',actionTimer:0,
  aiLightningThreat:null,aiLightningReaction:0,magicReadCueTimer:0,src:{id:'cpu',jumping:70},...patch};
 caster.lightningPending={remaining:.32,target:cpu};
 let jumps=0;const game={players:[caster,cpu],jump(p){jumps++;p.z=48;p.action='jump';p.actionTimer=.5;return true;}};
 return{game,caster,cpu,jumps:()=>jumps};
}

test('CPU reacts to the named Lightning warning at its existing difficulty timing across teams and rates',()=>{
 for(const level of mechanics.aiLevels)for(const side of [0,1])for(const hz of [30,60,120]){
  const {game,cpu,jumps}=setup(side);let warning=.32,frames=0;
  while(warning>1e-9&&frames<hz){
   warning=Math.max(0,warning-1/hz);game.players[0].lightningPending.remaining=warning;
   game.reactToLightningTrick=react;game.reactToLightningTrick(cpu,1/hz,level.reaction);
   frames++;
  }
  const expected=level.reaction<.32;
  assert.equal(jumps()>0,expected,`${level.name}, team ${side}, ${hz}Hz`);
  assert.equal(cpu.z>20,expected,`${level.name} uses the existing Jump counter`);
  assert.equal((Number(cpu.magicReadCueTimer)||0)>.0,expected,`${level.name}, team ${side}, ${hz}Hz: READ cue follows only a successful JUMP`);
 }
});

test('Lightning CPU response ignores a synthetic target outside the existing 95-unit cast radius',()=>{
 const state=setup();state.cpu.x=1176;
 assert.equal(react.call(state.game,state.cpu,.02,.09),false);
 assert.equal(state.jumps(),0);
});

test('Lightning reaction ignores other targets and avoids interrupting existing jump, slide, stun, or keeper states',()=>{
 const absent=setup();absent.caster.lightningPending=null;
 assert.equal(react.call(absent.game,absent.cpu,.02,.09),false);
 assert.equal(absent.cpu.aiLightningThreat,null);assert.equal(absent.jumps(),0);
 const expired=setup();expired.caster.lightningPending.remaining=0;
 assert.equal(react.call(expired.game,expired.cpu,.02,.09),false);assert.equal(expired.jumps(),0);
 const wrong=setup();wrong.caster.lightningPending.target={t:wrong.cpu.t};
 assert.equal(react.call(wrong.game,wrong.cpu,.02,.09),false);assert.equal(wrong.jumps(),0);
 for(const patch of [{action:'jump',actionTimer:.2},{action:'slide',actionTimer:.2},{stun:.1},{keeper:true},{z:25}]){
  const state=setup(0,patch);
  assert.equal(react.call(state.game,state.cpu,.02,.09),false,JSON.stringify(patch));
  assert.equal(state.jumps(),0);
 }
});

test('A selected human Lightning marker keeps control while a ready CPU teammate backs them up',()=>{
 for(const side of [0,1])for(const hz of [30,60,120]){
  const caster={t:1-side,x:100,y:100,src:{dribbling:60},lightningPending:null};
  const target={t:side,i:3,x:150,y:100,z:0,stun:0,down:false,invuln:0,action:'idle',actionTimer:0,
   face:-1,dx:0,dy:0,moveVX:0,moveVY:0,src:{defence:20}};
  const backup={t:side,i:4,x:170,y:100,z:0,stun:0,down:false,invuln:0,action:'idle',actionTimer:0,
   face:-1,dx:0,dy:0,moveVX:0,moveVY:0,aiLightningThreat:null,aiLightningReaction:0,src:{defence:20}};
  caster.lightningPending={remaining:.32,target,backup};
  let jumps=0;const game={players:[caster,target,backup],jump(p){jumps++;p.z=4;p.vz=420;p.action='jump';p.actionTimer=.5;return true;}};
  let remaining=.32,frames=0;
  while(remaining>1e-9&&frames<hz&&backup.action!=='jump'){
   remaining=Math.max(0,remaining-1/hz);caster.lightningPending.remaining=remaining;
   react.call(game,backup,1/hz,.18);frames++;
  }
  assert.equal(backup.action,'jump',`side ${side}, ${hz}Hz: backup responds`);
  assert.ok(remaining>0,'backup starts before the warning expires');
  assert.equal(target.action,'idle','the selected human retains direct control');
  assert.equal(jumps,1);
  assert.ok(backup.magicReadCueTimer>=.48,'the successful CPU backup receives the visible READ cue');
 }
});
test('Lightning backup yields when the selected human has already started an effective counter',()=>{
 for(const side of [0,1])for(const patch of [
  {action:'jump',actionTimer:.3,z:20},
  {action:'slide',actionTimer:.2,z:0},
  {action:'idle',actionTimer:0,z:0,face:-1,dx:-1,dy:0,src:{defence:80}}
 ]){
  const caster={t:1-side,x:100,y:100,src:{dribbling:60},lightningPending:null};
  const target={t:side,i:3,x:150,y:100,z:0,stun:0,down:false,invuln:0,action:'idle',actionTimer:0,
   face:-1,dx:0,dy:0,moveVX:0,moveVY:0,src:{defence:20},...patch};
  const backup={t:side,i:4,x:170,y:100,z:0,stun:0,down:false,invuln:0,action:'idle',actionTimer:0,
   face:-1,dx:0,dy:0,moveVX:0,moveVY:0,aiLightningThreat:null,aiLightningReaction:0,src:{defence:20}};
  caster.lightningPending={remaining:.32,target,backup};
  let jumps=0;const game={players:[caster,target,backup],jump(){jumps++;return true;}};
  assert.equal(react.call(game,backup,1/60,.08),false);
  assert.equal(jumps,0);
  assert.equal(Number(backup.magicReadCueTimer)||0,0,'an already-effective human counter suppresses a duplicate CPU cue');
 }
});
test('DriveAI dispatches the CPU response through the existing difficulty profile and controls remain unchanged',()=>{
 assert.match(engine,/this\.reactToLightningTrick\(p,dt,ai\.reaction\)/);
 const input=fs.readFileSync('src/modules/input.js','utf8');
 assert.match(input,/const REMAPPABLE_ACTIONS=\['pass','shoot','dribble','jump'\]/);
 assert.doesNotMatch(engine,/aiLightning(?:Threat|Reaction).*(?:localStorage|save|schema)/i);
});

test('Lightning CPU backup inherits the warning when the selected human begins an incomplete low jump',()=>{
 for(const side of [0,1]){
  const caster={t:1-side,x:100,y:100,src:{dribbling:60},lightningPending:null};
  const target={t:side,i:3,x:150,y:100,z:8,stun:0,down:false,invuln:0,action:'jump',actionTimer:.3,
   face:-1,dx:0,dy:0,moveVX:0,moveVY:0,src:{defence:20}};
  const backup={t:side,i:4,x:170,y:100,z:0,stun:0,down:false,invuln:0,action:'idle',actionTimer:0,
   face:-1,dx:0,dy:0,moveVX:0,moveVY:0,aiLightningThreat:null,aiLightningReaction:0,src:{defence:20}};
  caster.lightningPending={remaining:.32,target,backup};
  let jumps=0;const game={players:[caster,target,backup],jump(p){jumps++;p.z=48;p.action='jump';p.actionTimer=.5;return true;}};
  let remaining=.32,frames=0;
  while(remaining>1e-9&&frames<60&&backup.action!=='jump'){
   const dt=1/60;remaining=Math.max(0,remaining-dt);caster.lightningPending.remaining=remaining;
   react.call(game,backup,dt,.09);frames++;
  }
  assert.equal(backup.action,'jump','ready CPU teammate inherits the warning on side '+side);
  assert.equal(target.action,'jump','selected human keeps their incomplete jump animation');
  assert.equal(jumps,1);
  assert.ok(backup.magicReadCueTimer>=.48,'the successful backup jump receives the READ cue');
 }
});


test('Lightning READ cue is emitted only after a successful JUMP dispatch',()=>{
 const successful=setup();
 assert.equal(react.call(successful.game,successful.cpu,0,0),true);
 assert.equal(successful.cpu.magicReadCueTimer,.48);
 const failed=setup();failed.game.jump=()=>false;
 assert.equal(react.call(failed.game,failed.cpu,0,0),false);
 assert.equal(Number(failed.cpu.magicReadCueTimer)||0,0);
});

test('the existing READ cue remains visible during an active airborne JUMP but not unrelated airborne states',()=>{
 const render=fs.readFileSync('src/modules/render.js','utf8');
 const start=render.indexOf('function drawMagicReadCue('),end=start<0?-1:render.indexOf(String.fromCharCode(10)+'}',start)+2;
 assert.ok(start>=0&&end>start,'extract the production READ cue renderer');
 const draw=vm.runInNewContext('('+render.slice(start,end)+')');
 const labels=[],ctx={save(){},restore(){},beginPath(){},ellipse(){},stroke(){},translate(){},scale(){},
  strokeText(value){labels.push(value);},fillText(){}};
 draw(ctx,{magicReadCueTimer:.48,action:'jump',actionTimer:.5,z:48},false,1,1);
 assert.ok(labels.includes('READ!'),'active airborne JUMP keeps the player-facing read label');
 labels.length=0;
 draw(ctx,{magicReadCueTimer:.48,action:'run',actionTimer:0,z:48},false,1,1);
 assert.equal(labels.length,0,'unrelated airborne states keep the grounded cue suppression');
 labels.length=0;
 draw(ctx,{magicReadCueTimer:.48,action:'doubleJump',actionTimer:.5,z:62},false,1,1);
 assert.ok(labels.includes('READ!'),'active double jump keeps the read label');
});


function lightningResolutionState({targetAction='jump',targetSelected=false,targetRead=false,backupAction=null}={}){
 const caster={t:0,x:100,y:100,src:{name:'Caster',dribbling:50},lightningPending:null};
 const target={t:1,i:3,x:150,y:100,z:targetAction==='jump'?48:0,stun:0,down:false,invuln:0,
  action:targetAction,actionTimer:['jump','slide'].includes(targetAction)?.2:0,
  face:targetRead?-1:1,dx:targetRead?-1:1,dy:0,moveVX:0,moveVY:0,
  src:{name:'Target',defence:targetRead?70:20},magicReadCueTimer:0,magicReadCounterpressTimer:0};
 const backup=backupAction?{t:1,i:4,x:170,y:100,z:backupAction==='jump'?48:0,stun:0,down:false,invuln:0,
  action:backupAction,actionTimer:backupAction==='jump'||backupAction==='slide'?.2:0,
  face:1,dx:1,dy:0,moveVX:0,moveVY:0,src:{name:'Backup',defence:70},
  magicReadCueTimer:0,magicReadCounterpressTimer:0}:null;
 caster.lightningPending={remaining:.1,target,backup};
 const game={players:[caster,target,...(backup?[backup]:[])],controlled:[3,targetSelected?3:2],events:[],
  inControl(){return true;},emit(type,payload){this.events.push({type,...payload});}};
 return{game,caster,target,backup};
}

test('Lightning counter resolution gives a CPU JUMP counter a bounded press follow-through',()=>{
 const state=lightningResolutionState({targetAction:'jump'});
 assert.equal(resolve.call(state.game,state.caster),false);
 assert.equal(state.game.events.at(-1)?.countered,true);
 assert.equal(state.target.magicReadCounterpressTimer,.42);
 assert.equal(state.target.magicReadCueTimer,.48,'the resolved CPU JUMP counter receives the READ cue');
 assert.equal(updateCounterpress.call(state.game,state.target,.12),true);
 assert.ok(Math.abs(state.target.magicReadCounterpressTimer-.30)<1e-9);
 assert.equal(updateCounterpress.call(state.game,state.target,.31),false);
 assert.equal(state.target.magicReadCounterpressTimer,0);
});

test('Lightning grounded SHOOT-slide counters show READ cue for CPU, selected-human and CPU backup responders',()=>{
 const cpu=lightningResolutionState({targetAction:'slide'});
 assert.equal(resolve.call(cpu.game,cpu.caster),false);
 assert.equal(cpu.game.events.at(-1)?.countered,true);
 assert.equal(cpu.target.magicReadCueTimer,.48);
 assert.equal(cpu.target.magicReadCounterpressTimer,.42);
 const human=lightningResolutionState({targetAction:'slide',targetSelected:true});
 assert.equal(resolve.call(human.game,human.caster),false);
 assert.equal(human.game.events.at(-1)?.countered,true);
 assert.equal(human.target.magicReadCueTimer,.48);
 assert.equal(human.target.magicReadCounterpressTimer,0,'selected human retains direct control');
 const backup=lightningResolutionState({targetAction:'idle',targetSelected:true,backupAction:'slide'});
 assert.equal(resolve.call(backup.game,backup.caster),false);
 assert.equal(backup.game.events.at(-1)?.countered,true);
 assert.equal(backup.target.magicReadCueTimer,0,'non-countering selected marker receives no cue');
 assert.equal(backup.backup.magicReadCueTimer,.48,'the active CPU backup slide receives the cue');
 assert.equal(backup.backup.magicReadCounterpressTimer,.42);
});

test('Lightning grounded reads and selected-human CPU backup assign follow-through to the actual CPU counter',()=>{
 const read=lightningResolutionState({targetAction:'run',targetRead:true});
 assert.equal(resolve.call(read.game,read.caster),false);
 assert.equal(read.game.events.at(-1)?.countered,true);
 assert.equal(read.target.magicReadCueTimer,.48);
 assert.equal(read.target.magicReadCounterpressTimer,.42);

 const backup=lightningResolutionState({targetAction:'idle',targetSelected:true,backupAction:'jump'});
 assert.equal(resolve.call(backup.game,backup.caster),false);
 assert.equal(backup.game.events.at(-1)?.countered,true);
 assert.equal(backup.target.magicReadCounterpressTimer,0,'selected human keeps direct control');
 assert.equal(backup.backup.magicReadCounterpressTimer,.42,'CPU backup that actually countered receives follow-through');
 assert.equal(backup.backup.magicReadCueTimer,.48,'CPU backup JUMP receives the READ cue');
});

test('Lightning misses and selected-human counters do not grant CPU counterpress',()=>{
 const miss=lightningResolutionState({targetAction:'run'});
 assert.equal(resolve.call(miss.game,miss.caster),true);
 assert.equal(miss.game.events.at(-1)?.hit,true);
 assert.equal(miss.target.magicReadCounterpressTimer,0);
 assert.equal(miss.target.magicReadCueTimer,0,'a Lightning hit must not show a counter cue');

 const human=lightningResolutionState({targetAction:'jump',targetSelected:true});
 assert.equal(resolve.call(human.game,human.caster),false);
 assert.equal(human.game.events.at(-1)?.countered,true);
 assert.equal(human.target.magicReadCounterpressTimer,0,'selected human is not given an AI-only timer');
 assert.equal(human.target.magicReadCueTimer,.48,'selected-human JUMP counter still receives player feedback');
});