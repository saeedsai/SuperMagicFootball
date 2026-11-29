'use strict';
const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const mechanics=JSON.parse(fs.readFileSync('data/mechanics/gameplay.json','utf8'));
const engine=fs.readFileSync('src/modules/engine.js','utf8');
const F=mechanics.world.field;
function method(name,globals={}){
	const a=engine.indexOf(`\n ${name}(`),tail=a<0?-1:engine.slice(a+1).search(/\n [A-Za-z_$][\w$]*\(/);
	assert.ok(a>=0&&tail>=0,`extract ${name}`);
	const b=a+1+tail;
	return vm.runInNewContext('({'+engine.slice(a,b)+'})',globals)[name];
}
const fieldAbility=src=>src?.superAbility?.type==='defence'?mechanics.defensiveAbilities[src.superAbility.id]:null;
const stat=(p,key)=>p.src?.[key]??55;
const readyStart=engine.indexOf('function maceSweepTargetReady(');
const readyEnd=engine.indexOf('\n}',readyStart)+2;
assert.ok(readyStart>=0&&readyEnd>readyStart,'extract Mace Sweep target readiness helper');
const maceSweepTargetReady=vm.runInNewContext('('+engine.slice(readyStart,readyEnd)+')');
const facingStart=engine.indexOf('function defenderFacesCarrier2D(');
const facingEnd=engine.indexOf('\n}',facingStart)+2;
assert.ok(facingStart>=0&&facingEnd>facingStart,'extract shared 2D defender-facing helper');
const defenderFacesCarrier2D=vm.runInNewContext('('+engine.slice(facingStart,facingEnd)+')');
const helperStart=engine.indexOf('function maceSweepDefensiveRead(');
const helperEnd=engine.indexOf('\n}',helperStart)+2;
assert.ok(helperStart>=0&&helperEnd>helperStart,'extract Mace Sweep read helper');
const maceSweepDefensiveRead=vm.runInNewContext(engine.slice(helperStart,helperEnd)+'\nmaceSweepDefensiveRead',{stat,defenderFacesCarrier2D});
const clamp=(v,lo,hi)=>Math.max(lo,Math.min(hi,v));
const norm=(x,y)=>{const d=Math.hypot(x,y)||1;return{x:x/d,y:y/d};};
const distance=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
const resolve=method('resolveMaceSweep',{fieldAbility,stat,maceSweepDefensiveRead,clamp,norm,distance,
 F:mechanics.world.field,abilityLevel:()=>2,levelModifiers:()=>({stun:1}),maceSweepTargetReady,impactStun:()=>.8});
const react=method('reactToMaceSweep',{fieldAbility,maceSweepDefensiveRead,maceSweepTargetReady,defenderFacesCarrier2D,distance});
function backupSetup(side=0,patch={}){
 const face=side===0?1:-1,defendingTeam=1-side;
 const caster={t:side,i:2,x:1100,y:620,face,z:0,stun:0,invuln:0,cd:0,action:'defenceSuper',actionTimer:.24,
  maceSweepPending:null,src:{id:'mace-caster',name:'Mace caster',role:'DF',dribbling:55,
   superAbility:{type:'defence',id:'maceSweep',level:2}}};
 const human={t:defendingTeam,i:3,x:1100+face*58,y:620,face:-face,dx:0,dy:0,moveVX:0,moveVY:0,
  z:0,stun:0,invuln:0,cd:0,dashTimer:0,down:false,action:'run',actionTimer:0,
  src:{id:'human-marker',name:'Human marker',defence:40,dribbling:50}};
 const backup={t:defendingTeam,i:4,x:1100+face*28,y:620,face:-face,dx:0,dy:0,moveVX:0,moveVY:0,
  z:0,stun:0,invuln:0,cd:0,dashTimer:0,down:false,action:'run',actionTimer:0,
  src:{id:'cpu-backup',name:'CPU backup',defence:40}};
 Object.assign(human,patch.human||{});Object.assign(backup,patch.backup||{});
 caster.maceSweepPending={remaining:.24,target:human};
 let slides=0,jumps=0;
 const game={players:[caster,human,backup],controlled:[],inControl:t=>t===defendingTeam,
  ball:{owner:human,x:human.x,y:human.y,z:0,vx:0,vy:0,vz:0},events:[],
  tackle(player,slide){slides++;assert.equal(slide,true);player.action='slide';player.actionTimer=.48;player.cd=.68;return true;},
  jump(player){jumps++;player.action='jump';player.actionTimer=.28;player.z=22;return true;}};
 game.controlled[defendingTeam]=human.i;
 return{game,caster,human,backup,slides:()=>slides,jumps:()=>jumps};
}
function setup(side=0,patch={}){
 const face=side===0?1:-1;
 const defender={t:side,x:1100,y:620,face,keeper:false,stun:0,invuln:0,maceSweepPending:null,
  src:{id:'mace',role:'DF',dribbling:55,superAbility:{type:'defence',id:'maceSweep'}}};
 const cpu={t:1-side,x:1100+face*92,y:632,z:0,face:-face,dx:0,dy:0,moveVX:0,moveVY:0,
  stun:0,invuln:0,cd:0,dashTimer:0,action:'run',actionTimer:0,
  aiMaceSweepThreat:null,aiMaceSweepReaction:0,src:{id:'cpu',jumping:70,defence:70},...patch};
 defender.maceSweepPending={remaining:.24,target:cpu};
 let jumps=0;const events=[];
 const game={players:[defender,cpu],ball:{owner:cpu,x:cpu.x,y:cpu.y,z:0,vx:0,vy:0,vz:0},options:{},events,
  emit:(type,data)=>events.push({type,...data}),burst:()=>{},
  jump(p){jumps++;p.z=48;p.action='jump';return true;}};
 return{game,defender,cpu,jumps:()=>jumps,events};
}

test('AI reacts to the targeted Mace Sweep warning according to existing difficulty reaction times',()=>{
 for(const level of mechanics.aiLevels)for(const side of [0,1])for(const fps of [30,60,120]){
  const {game,cpu,jumps}=setup(side);let remaining=.24,frames=0;
  while(remaining>1e-9&&frames<fps){
   game.reactToMaceSweep=react;game.reactToMaceSweep(cpu,1/fps,level.reaction);
   remaining=Math.max(0,remaining-1/fps);frames++;
  }
  const expected=level.reaction<.24;
  assert.equal(jumps()>0,expected,`${level.name}, team ${side}, ${fps}Hz`);
  assert.equal(cpu.z>20,expected,`${level.name} evades with the existing jump`);
 }
});

test('close ready CPU defenders counter Mace Sweep with the existing SHOOT-slide after difficulty reaction',()=>{
 for(const side of [0,1])for(const fps of [30,60,120]){
  const face=side===0?1:-1,state=setup(side,{x:1100+face*48,y:620});
  let slides=0;state.game.tackle=(player,slide)=>{
   assert.equal(player,state.cpu);assert.equal(slide,true);slides++;
   player.action='slide';player.actionTimer=.48;player.cd=.68;return true;
  };
  let remaining=.24,frames=0;
  while(remaining>1e-9&&frames<fps&&state.cpu.action!=='slide'){
   react.call(state.game,state.cpu,1/fps,.09);remaining=Math.max(0,remaining-1/fps);frames++;
  }
  assert.equal(slides,1);assert.equal(state.cpu.action,'slide');assert.equal(state.cpu.actionTimer,.48);
  assert.equal(state.jumps(),0);assert.ok(remaining>0);
  assert.equal(resolve.call(state.game,state.defender),false);
  const outcome=state.events.at(-1);assert.equal(outcome?.countered,true);
  assert.equal(outcome?.counter,'slide');assert.equal(state.game.ball.owner,state.cpu);assert.equal(state.cpu.stun,0);
 }
});

test('Mace Sweep keeps JUMP outside close-slide range, on cooldown or after failed slide dispatch',()=>{
 for(const side of [0,1]){const face=side===0?1:-1;
  for(const patch of [{x:1100+face*65,y:620,cd:0},{x:1100+face*48,y:620,cd:.2}]){
   const state=setup(side,patch);let slides=0;state.game.tackle=()=>{slides++;return true;};
   assert.equal(react.call(state.game,state.cpu,.1,.09),true);assert.equal(slides,0);assert.equal(state.jumps(),1);
  }
  const failed=setup(side,{x:1100+face*48,y:620});let slides=0;failed.game.tackle=()=>{slides++;return false;};
  assert.equal(react.call(failed.game,failed.cpu,.1,.09),true);assert.equal(slides,1);assert.equal(failed.jumps(),1);
 }
});
test('Mace reaction only applies to the named target; existing jump, dash, and slide evade without another response',()=>{
 const noThreat=setup();noThreat.game.players[0].maceSweepPending=null;
 assert.equal(react.call(noThreat.game,noThreat.cpu,.02,.09),false);
 assert.equal(noThreat.cpu.aiMaceSweepThreat,null);assert.equal(noThreat.cpu.aiMaceSweepReaction,0);
 const wrongTarget=setup();wrongTarget.game.players[0].maceSweepPending.target={t:1};
 assert.equal(react.call(wrongTarget.game,wrongTarget.cpu,.02,.09),false);assert.equal(wrongTarget.jumps(),0);
 for(const patch of [{z:25},{dashTimer:.2},{action:'slide',actionTimer:.2}]){
  const state=setup(0,patch);
  assert.equal(react.call(state.game,state.cpu,.02,.09),false,JSON.stringify(patch));
  assert.equal(state.jumps(),0);assert.equal(state.cpu.aiMaceSweepReaction,0);
 }
});

test('an active low jump is preserved through the Mace telegraph without a second jump',()=>{
 for(const side of [0,1])for(const fps of [30,60,120])for(const level of mechanics.aiLevels){
  const state=setup(side,{z:12,action:'jump',actionTimer:.5,jumpCount:1});
  let jumps=0;state.game.jump=()=>{jumps++;return true;};
  let remaining=.24;
  while(remaining>1e-9){
   react.call(state.game,state.cpu,1/fps,level.reaction);
   assert.equal(jumps,0,`${level.name}, side ${side}, ${fps}Hz preserves the active jump`);
   state.cpu.actionTimer=Math.max(0,state.cpu.actionTimer-1/fps);
   remaining=Math.max(0,remaining-1/fps);
  }
 }
});

test('DriveAI routes the warning through difficulty reaction timing without changing input or save contracts',()=>{
 assert.match(engine,/this\.reactToMaceSweep\(p,dt,ai\.reaction\)/);
 assert.match(engine,/aiMaceSweepThreat/);assert.match(engine,/aiMaceSweepReaction/);
 const input=fs.readFileSync('src/modules/input.js','utf8');
 assert.match(input,/const REMAPPABLE_ACTIONS=\['pass','shoot','dribble','jump'\]/);
 assert.doesNotMatch(engine,/maceSweep.*(?:localStorage|save|schema)/i);
});


test('neutral input can still make a grounded Mace Sweep read from live closing momentum',()=>{
 for(const side of [0,1]){
  const face=side===0?1:-1;
  const state=setup(side,{face:-face,dx:0,dy:0,moveVX:-face*180,moveVY:0,
   src:{id:'cpu',jumping:70,defence:80}});
  assert.equal(react.call(state.game,state.cpu,.016,.09),false);
  assert.ok(state.cpu.magicReadCueTimer>=.48,'CPU read shows the existing READ cue during the tell');
  assert.equal(state.jumps(),0,'a defender already making the read must not waste its JUMP counter');
  assert.equal(state.cpu.action,'run');
  assert.equal(resolve.call(state.game,state.defender),false);
  assert.equal(state.cpu.stun,0);
  assert.equal(state.game.ball.owner,state.cpu,'a successful read preserves possession');
  assert.equal(state.events.at(-1)?.countered,true);
  assert.equal(state.events.at(-1)?.counter,'read');
 }
});

test('retreating movement and insufficient Defence still require the existing JUMP counter',()=>{
 for(const side of [0,1]){
  const face=side===0?1:-1;
  const cases=[
   {face:-face,moveVX:face*180,src:{id:'cpu',jumping:70,defence:80}},
   {face:-face,moveVX:-face*180,src:{id:'cpu',jumping:70,defence:30}}
  ];
  for(const patch of cases){
   const state=setup(side,{dx:0,dy:0,moveVY:0,...patch});
   assert.equal(react.call(state.game,state.cpu,0,0),true);
   assert.equal(state.jumps(),1,'the existing JUMP response remains when no read is valid');
  }
 }
});


test('live vertical approach can read Mace Sweep despite stale horizontal facing',()=>{
 for(const side of [0,1]){
  const face=side===0?1:-1;
  const state=setup(side,{x:1100+face*60,y:650,face,dx:0,dy:-1,moveVX:0,moveVY:-180,
   src:{id:'cpu',jumping:70,defence:80}});
  assert.equal(maceSweepDefensiveRead(state.cpu,state.defender),true,'live vertical heading faces and closes on the caster');
  assert.equal(react.call(state.game,state.cpu,.016,.18),false,'CPU does not waste JUMP when its 2D read already qualifies');
  assert.equal(state.jumps(),0);
  assert.equal(resolve.call(state.game,state.defender),false);
  assert.equal(state.events.at(-1)?.countered,true);
  assert.equal(state.events.at(-1)?.counter,'read');
  assert.equal(state.game.ball.owner,state.cpu,'successful read preserves possession');
  assert.equal(state.cpu.stun,0);
 }
});

test('vertical retreat cannot earn a Mace Sweep read from stale horizontal facing',()=>{
 for(const side of [0,1]){
  const face=side===0?1:-1;
  const state=setup(side,{x:1100+face*60,y:650,face:-face,dx:0,dy:1,moveVX:0,moveVY:180,
   src:{id:'cpu',jumping:70,defence:80}});
  assert.equal(maceSweepDefensiveRead(state.cpu,state.defender),false,'live retreat is not a read even if face points toward caster');
  assert.equal(react.call(state.game,state.cpu,0,0),true,'CPU uses the existing JUMP counter when retreating');
  assert.equal(state.jumps(),1);
  assert.equal(state.cpu.action,'jump');
 }
});

test('a human Mace Sweep read receives the existing READ cue at resolution',()=>{
 for(const side of [0,1]){
  const face=side===0?1:-1;
  const state=setup(side,{face:-face,dx:0,dy:0,moveVX:-face*180,moveVY:0,
   src:{id:'cpu',jumping:70,defence:80}});
  assert.equal(state.cpu.magicReadCueTimer||0,0);
  assert.equal(resolve.call(state.game,state.defender),false);
  assert.ok(state.cpu.magicReadCueTimer>=.48,'resolver exposes a successful read to the player');
  assert.equal(state.events.at(-1)?.counter,'read');
  assert.equal(state.game.ball.owner,state.cpu,'read cue does not change possession');
 }
});

test('Mace Sweep revalidates downed and shot-recovering targets at impact',()=>{
 const unavailable=[
  {down:true},
  {action:'shotDown',actionTimer:.4},
  {action:'shotGetUp',actionTimer:.4},
  {action:'hurt',actionTimer:.25},
  {shotImpactKnockdownPending:.2},
  {shotImpactKnockdownTimer:.2},
  {shotImpactRiseTimer:.2}
 ];
 for(const side of [0,1])for(const patch of unavailable){
  const state=setup(side);
  Object.assign(state.cpu,patch);
  assert.equal(resolve.call(state.game,state.defender),false,JSON.stringify({side,patch}));
  const outcome=state.events.at(-1);
  assert.equal(outcome?.type,'maceSweepResolved');
  assert.equal(outcome.hit,false);
  assert.equal(outcome.countered,false);
  assert.equal(state.cpu.stun,0);
  assert.equal(state.game.ball.owner,state.cpu,'recovery protection preserves possession');
  assert.equal(state.game.ball.vx,0,'a rejected sweep does not release the ball');
 }
});

test('a selected human Mace Sweep marker gets one close CPU SHOOT-slide backup',()=>{
 for(const side of [0,1])for(const fps of [30,60,120]){
  const state=backupSetup(side);let remaining=.24,frames=0;
  while(remaining>1e-9&&frames<fps&&state.backup.action!=='slide'){
   react.call(state.game,state.backup,1/fps,.09);
   remaining=Math.max(0,remaining-1/fps);frames++;
  }
  assert.equal(state.backup.action,'slide',`team ${side}, ${fps}Hz`);
  assert.equal(state.slides(),1);assert.equal(state.jumps(),0);
  assert.equal(state.human.action,'run');assert.equal(state.human.stun,0);
  assert.equal(state.game.ball.owner,state.human,'backup does not take human control or possession');
  assert.ok(remaining>0,'backup must start before the .24-second Mace tell expires');
 }
});

test('Mace Sweep CPU backup yields to a human read, active counter, or selected marker authority',()=>{
 for(const side of [0,1]){
  const face=side===0?1:-1;
  const cases=[
   {human:{dx:-face,dy:0,moveVX:-face*180,moveVY:0,src:{id:'human-marker',name:'Human marker',defence:80,dribbling:50}}},
   {human:{action:'slide',actionTimer:.2}},
   {human:{action:'jump',actionTimer:.2,z:22}},
   {human:{dashTimer:.2}}
  ];
  for(const patch of cases){
   const state=backupSetup(side,patch);
   assert.equal(react.call(state.game,state.backup,.1,.09),false,JSON.stringify(patch));
   assert.equal(state.slides(),0);assert.equal(state.backup.action,'run');
  }
  const notSelected=backupSetup(side);
  notSelected.game.controlled[1-side]=99;
  assert.equal(react.call(notSelected.game,notSelected.backup,.1,.09),false);
  assert.equal(notSelected.slides(),0);
 }
});

test('Mace Sweep CPU backup requires a ready forward-lane defender and selects only the nearest teammate',()=>{
 for(const side of [0,1]){
  const face=side===0?1:-1;
  for(const patch of [{backup:{x:1100+face*65,y:620}},{backup:{cd:.2}},{backup:{face:face}}]){
   const state=backupSetup(side,patch);
   assert.equal(react.call(state.game,state.backup,.1,.09),false,JSON.stringify(patch));
   assert.equal(state.slides(),0);
  }
  const state=backupSetup(side);
  const closer={...state.backup,i:5,x:1100+face*12,action:'run',actionTimer:0,cd:0,
   src:{id:'closer-cpu',name:'Closer CPU',defence:40}};
  state.game.players.push(closer);
  assert.equal(react.call(state.game,state.backup,.1,.09),false,'farther CPU must not duplicate the backup');
  assert.equal(state.slides(),0);
  assert.equal(react.call(state.game,closer,.1,.09),true,'nearest CPU starts the one backup slide');
  assert.equal(state.slides(),1);
 }
});
