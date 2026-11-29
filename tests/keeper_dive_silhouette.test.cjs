'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const source=fs.readFileSync('src/modules/artpose.js','utf8').replace(/export \{ARTPOSE\};?\s*$/,'');
const ARTPOSE=vm.runInNewContext(source+'\nARTPOSE',{});

test('keeper dive adds a bounded whole-body lean in both directions and goal-side facings',()=>{
 for(const face of [-1,1])for(const diveDy of [-1,1]){
  const start=ARTPOSE.keeperPose('keeperDive',0,.6,diveDy,face);
  const peak=ARTPOSE.keeperPose('keeperDive',.6,.1,diveDy,face);
  assert.ok(Number.isFinite(peak.angle));
  assert.ok(Math.abs(peak.angle)>.70&&Math.abs(peak.angle)<1.2,JSON.stringify({face,diveDy,peak}));
  assert.equal(Math.sign(peak.angle),diveDy,'torso and legs lean toward the saved lane');
  assert.ok(Math.abs(start.angle)<Math.abs(peak.angle),'lean grows through existing dive phase');
  assert.equal(peak.x,face*28);
  assert.ok(Math.abs(peak.y-(diveDy*(8+30*Math.sin(Math.PI*.72))+4))<1e-9);
  const recover=ARTPOSE.keeperPose('keeperRecover',0,.34,diveDy,face);
  assert.ok(Math.abs(recover.x-peak.x)<1e-9&&Math.abs(recover.y-peak.y)<1e-9&&Math.abs(recover.angle-peak.angle)<1e-9,'dive and recovery endpoints coincide');
 }
});

test('keeper dive vector scales the torso to lateral and forward shot offset in both directions',()=>{
 for(const face of [-1,1]){
  const forward=ARTPOSE.keeperPose('keeperDive',.6,.1,1,face,face);
  const centered=ARTPOSE.keeperPose('keeperDive',.6,.1,1,face,0);
  const rearward=ARTPOSE.keeperPose('keeperDive',.6,.1,1,face,-face);
  assert.equal(forward.x,face*28);
  assert.ok(Math.abs(centered.x)<Math.abs(forward.x));
  assert.ok(Math.abs(rearward.x)<Math.abs(centered.x));
  const narrow=ARTPOSE.keeperPose('keeperDive',.6,.1,.2,face,face);
  assert.ok(Math.abs(narrow.y-4)<Math.abs(forward.y-4),'central saves use a more compact lateral lean');
  assert.ok(Math.abs(rearward.angle-centered.angle)>.1);
  assert.equal(Math.sign(rearward.angle-centered.angle),-Math.sign(face),
   'mirrored goal facings reverse the forward/rearward lean delta');
  const recover=ARTPOSE.keeperPose('keeperRecover',0,.34,1,face,face);
  assert.ok(Math.abs(recover.x-forward.x)<1e-9&&Math.abs(recover.y-forward.y)<1e-9&&
   Math.abs(recover.angle-forward.angle)<1e-9,'recovery begins at the exact vector-aware dive endpoint');
 }
});

test('keeper glove reach extends with the dive, scales by shot offset and closes after a catch',()=>{
 const early=ARTPOSE.keeperDiveReach('keeperDive',0,1);
 const middle=ARTPOSE.keeperDiveReach('keeperDive',.30,1);
 const full=ARTPOSE.keeperDiveReach('keeperDive',.60,1);
 assert.ok(early>0&&early<middle&&middle<full,JSON.stringify({early,middle,full}));
 assert.ok(ARTPOSE.keeperDiveReach('keeperDive',.60,.2)<full,
  'a central shot uses less glove extension than a wide shot');
 const catchOpen=ARTPOSE.keeperDiveReach('keeperDiveCatch',.30,1);
 const catchSettle=ARTPOSE.keeperDiveReach('keeperDiveCatch',.60,1);
 assert.ok(catchOpen>catchSettle,JSON.stringify({catchOpen,catchSettle}));
 assert.equal(ARTPOSE.keeperDiveReach('keeperRecover',.60,1),0);
 assert.equal(ARTPOSE.keeperDiveReach('keeperSuper',.60,0),17,
  'the existing special keeper animation keeps its established reach');
});

test('existing dive duration, direction sign, and neutral fallback are unchanged',()=>{
 for(const diveDy of [-1,1]){
  assert.equal(ARTPOSE.keeperPose('keeperDive',.30,0,diveDy,1).x,17.5);
  assert.equal(Math.sign(ARTPOSE.keeperPose('keeperDive',.30,0,diveDy,1).y),diveDy);
 }
 assert.deepEqual({...ARTPOSE.keeperPose('idle',.6,.2,1,1)},{x:0,y:0,angle:0});
});
