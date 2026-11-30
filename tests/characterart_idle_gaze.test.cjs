'use strict';
const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');

const characterSource=fs.readFileSync('src/modules/characterart.js','utf8').replace(/export \{CHARACTER_ART\};?\s*$/,'');
const renderSource=fs.readFileSync('src/modules/render.js','utf8');
const artposeSource=fs.readFileSync('src/modules/artpose.js','utf8').replace('export {ARTPOSE};','');
const CHARACTER_ART=vm.runInNewContext(characterSource+'\nCHARACTER_ART',{});
const ARTPOSE=vm.runInNewContext(artposeSource+'\nARTPOSE',{});

test('idle gaze is deterministic, staggered, bounded and returns to center',()=>{
 const gaze=CHARACTER_ART.idleGaze;
 assert.deepEqual(JSON.parse(JSON.stringify(gaze(0,0))),{x:0,y:0});
 assert.ok(gaze(2.8,0).x>.89,'first glance reaches a small rightward offset');
 assert.ok(gaze(4.65,0).x<-.89,'second glance reaches a small leftward offset');
 assert.deepEqual(JSON.parse(JSON.stringify(gaze(3.8,0))),{x:0,y:0},'gaze returns to center between glances');
 assert.deepEqual(JSON.parse(JSON.stringify(gaze(7.2,0))),JSON.parse(JSON.stringify(gaze(0,0))),'schedule repeats on its deterministic cycle');
 assert.notDeepEqual(JSON.parse(JSON.stringify(gaze(2.8,0))),JSON.parse(JSON.stringify(gaze(2.8,1))),'players look at staggered times');
 for(const index of [0,1,8,22])for(let t=0;t<30;t+=.13){
  const pose=gaze(t,index);assert.ok(Number.isFinite(pose.x)&&Number.isFinite(pose.y));
  assert.ok(Math.abs(pose.x)<=.9&&Math.abs(pose.y)<=.55);
 }
 for(const time of [NaN,Infinity,-Infinity,-1])assert.deepEqual(JSON.parse(JSON.stringify(gaze(time,0))),{x:0,y:0});
});

test('gaze moves only pupils and is gated off during reduced-flash, action, hurt and cry poses',()=>{
 assert.match(characterSource,/const idleGazePose=idleBreath&&!opt\.hurt&&!opt\.cry&&!opt\.reducedFlash\?idleGaze\(opt\.time,p\.i\):\{x:0,y:0\}/);
 assert.match(characterSource,/const receiveGaze=opt\.receiveGaze&&Number\.isFinite\(opt\.receiveGaze\.x\)/);
 assert.match(characterSource,/const ballGaze=opt\.ballGaze&&Number\.isFinite\(opt\.ballGaze\.x\)/);
 assert.match(characterSource,/const gaze=receiveGaze\|\|ballGaze\|\|idleGazePose/);
 assert.match(characterSource,/Only the iris\/pupil move; the sclera, eyelids, brows and face remain fixed/);
 assert.match(characterSource,/face\(c,k,av,colors\.skin,colors\.hair,\{\.\.\.opt,headCounterLean:headLean,blink,gazeX:gaze\.x,gazeY:gaze\.y\}\)/);
 assert.match(renderSource,/const ballGaze=game\.options\?\.reducedFlash\?null:ARTPOSE\.offBallGaze\(p,game\.ball,view\)/);
 assert.match(renderSource,/reducedFlash:\!\!game\.options\?\.reducedFlash/);
});


test('off-ball ball gaze follows slow walking with a softer offset and yields to faster movement',()=>{
 const player={x:0,y:0,action:'idle',moveVX:0,moveVY:0,dx:0,dy:0,face:1};
 const ball={x:160,y:12,z:18,vx:120,vy:0,vz:12,owner:null};
 const before=JSON.stringify({player,ball});
 const stationary=ARTPOSE.offBallGaze(player,ball,{side:1});
 const walking=ARTPOSE.offBallGaze({...player,moveVX:60,dx:1},ball,{side:1});
 const brisk=ARTPOSE.offBallGaze({...player,moveVX:92,dx:1},ball,{side:1});
 assert.ok(stationary&&stationary.x>0,'stationary off-ball player tracks the ball');
 assert.ok(walking&&walking.x>0&&walking.x<stationary.x,'walking gaze remains visible but is softened');
 assert.ok(brisk&&brisk.x>0&&brisk.x<walking.x,'faster walk further reduces the pupil offset');
 assert.equal(ARTPOSE.offBallGaze({...player,moveVX:93,dx:1},ball,{side:1}),null,'sprinting stays neutral');
 assert.equal(ARTPOSE.offBallGaze({...player,moveVX:60,dx:1,action:'run'},ball,{side:1}),null,'action poses stay neutral');
 assert.equal(ARTPOSE.offBallGaze({...player,moveVX:60,dx:1,preview:true},ball,{side:1}),null,'previews stay neutral');
 assert.equal(ARTPOSE.offBallGaze({...player,dx:.21},ball,{side:1}),null,'stationary deliberate input keeps the old neutral gate');
 const carrier={...player,moveVX:60,dx:1};
 assert.equal(ARTPOSE.offBallGaze(carrier,{...ball,owner:carrier},{side:1}),null,'the carrier does not gaze at its own ball');
 assert.equal(ARTPOSE.offBallGaze({...player,moveVX:60,dx:1},{...ball,x:520},{side:1}),null,'distant balls remain outside the focus envelope');
 const mirrored=ARTPOSE.offBallGaze({...player,moveVX:-60,dx:-1},{...ball,x:-160,vx:-120},{side:-1});
 assert.ok(mirrored&&mirrored.x>0,'left-facing projection preserves positive local-forward gaze');
 const high=ARTPOSE.offBallGaze({...player,moveVX:60,dx:1},{...ball,y:-60,z:80,vz:4},{side:1});
 assert.ok(high&&high.y<walking.y,'ball height changes the vertical pupil target');
 assert.equal(JSON.stringify({player,ball}),before,'gaze projection never mutates live player or ball state');
});

test('walking ball gaze is speed-scaled and remains behind receive gaze and reduced-flash gates',()=>{
 assert.match(artposeSource,/movementSpeed>92\|\|\(movementSpeed<=34&&inputMagnitude>\.2\)/);
 assert.match(artposeSource,/const walkBlend=clamp\(\(movementSpeed-34\)\/58,0,1\),movementScale=1-walkBlend\*\.42/);
 assert.match(characterSource,/const gaze=receiveGaze\|\|ballGaze\|\|idleGazePose/);
 assert.match(renderSource,/const ballGaze=game\.options\?\.reducedFlash\?null:ARTPOSE\.offBallGaze\(p,game\.ball,view\)/);
});
