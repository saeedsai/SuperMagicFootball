'use strict';
const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const source=fs.readFileSync('src/modules/engine.js','utf8');
const distance=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
const clamp=(v,min,max)=>Math.max(min,Math.min(max,v));
const start=source.indexOf('function keeperOutletScore('),end=source.indexOf('\n}',start)+2;
assert.ok(start>=0&&end>start,'production keeperOutletScore exists');
const keeperOutletScore=vm.runInNewContext('('+source.slice(start,end)+')',{
 distance,clamp,stat:()=>50
});
function fixture(team){
 const dir=team===0?1:-1,keeper={x:team===0?216:2344.8,y:765};
 const receiver={x:keeper.x+dir*430,y:765,dx:0,dy:0,src:{stats:{dribbling:50,agility:50}}};
 const lane={pressure:0,interception:170};
 return {dir,keeper,receiver,lane,score:q=>keeperOutletScore(keeper,q,lane)};
}
for(const team of [0,1]){
 test('team '+team+' neutral-input keeper outlet orientation follows real movement momentum before stale facing',()=>{
  const f=fixture(team),{dir,receiver,score}=f;
  const toward={...receiver,face:dir,moveVX:-dir*110,moveVY:0,vx:-dir*110,vy:0};
  const away={...receiver,face:-dir,moveVX:dir*110,moveVY:0,vx:dir*110,vy:0};
  assert.ok(score(toward)<score(away),'momentum toward the keeper must beat stale facing toward the keeper');
  assert.ok(Math.abs((score(away)-score(toward))-43.2)<1e-6,'the existing bounded reception penalty is unchanged');
  const liveInput={...toward,dx:-dir,dy:0,moveVX:dir*110,moveVY:0,vx:dir*110,vy:0};
  assert.equal(score(liveInput),score(toward),'live input remains authoritative over opposing residual momentum');
  const slow={...toward,moveVX:-dir*74.99,moveVY:0,vx:-dir*74.99,vy:0};
  const faceFallback={...receiver,face:dir,moveVX:0,moveVY:0,vx:0,vy:0};
  assert.equal(score(slow),score(faceFallback),'sub-75 movement retains stationary facing fallback');
  const invalid={...receiver,face:dir,moveVX:NaN,moveVY:NaN,vx:NaN,vy:NaN};
  assert.equal(score(invalid),score(faceFallback),'invalid movement retains stationary facing fallback');
  const stationaryToward={...receiver,face:-dir,moveVX:0,moveVY:0,vx:0,vy:0};
  assert.ok(score(stationaryToward)<score(faceFallback),'stationary horizontal facing remains the final fallback');
  assert.equal(score({x:receiver.x,y:receiver.y}),430,'point-only rollout targets retain a neutral orientation contribution');
 });
}
