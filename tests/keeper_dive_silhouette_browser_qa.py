"""Actual renderer preview for vector-aware keeper dive, catch closure, both lanes and five projections."""
from pathlib import Path
import shutil
from playwright.sync_api import sync_playwright

ROOT=Path(__file__).resolve().parents[1]
FIXTURE=ROOT/'tests/.generated/play.html'
OUT=ROOT/'tests/.generated/keeper_dive_vector_gallery.png'
assert FIXTURE.exists(),'Run python -X utf8 scripts/build.py first'
html=FIXTURE.read_text(encoding='utf-8')
JS=r'''() => {
 const e=window.SupermagicFootball,g=e?.game,r=e?.renderer;
 if(!g||!r?.drawPlayer)throw Error('live game/player renderer unavailable');
 const base=g.players.find(p=>p?.keeper);if(!base)throw Error('keeper player unavailable');
 const views=['front','quarterFront','side','quarterBack','back'];
 const lanes=[['DIVE UP',-1],['DIVE DOWN',1]],depths=[['CENTER',0],['FORWARD',.9],['REARWARD',-.9]];
 const phases=[
  {label:'TAKEOFF',action:'keeperDive',elapsed:0},
  {label:'EARLY',action:'keeperDive',elapsed:.15},
  {label:'MID',action:'keeperDive',elapsed:.30},
  {label:'FULL REACH',action:'keeperDive',elapsed:.60},
  {label:'CATCH',action:'keeperDiveCatch',elapsed:.30},
  {label:'CATCH SETTLE',action:'keeperDiveCatch',elapsed:.60},
  {label:'RECOVER',action:'keeperRecover',elapsed:0}
 ];
 const canvas=document.createElement('canvas');canvas.width=phases.length*320;canvas.height=views.length*lanes.length*depths.length*220;canvas.id='keeper-dive-gallery';
 canvas.style.cssText='position:fixed;left:10px;top:10px;width:'+canvas.width+'px;height:'+canvas.height+'px;z-index:999999;background:#e8eef3';
 const c=canvas.getContext('2d',{willReadFrequently:true});c.fillStyle='#e8eef3';c.fillRect(0,0,canvas.width,canvas.height);
 const original={time:r.time,ball:JSON.stringify({x:g.ball.x,y:g.ball.y,z:g.ball.z,vx:g.ball.vx,vy:g.ball.vy,vz:g.ball.vz}),player:JSON.stringify({x:base.x,y:base.y,z:base.z,action:base.action,actionTimer:base.actionTimer,diveElapsed:base.diveElapsed,diveDy:base.diveDy})};
 const hashes=[];let samples=0;
 try {
  for(let vi=0;vi<views.length;vi++)for(let li=0;li<lanes.length;li++)for(let di=0;di<depths.length;di++)for(let pi=0;pi<phases.length;pi++){
   const view=views[vi],[lane,diveDy]=lanes[li],[depthLabel,depth]=depths[di],phase=phases[pi];
   const x=pi*320,y=(vi*lanes.length*depths.length+li*depths.length+di)*220;
   c.fillStyle='#e8eef3';c.fillRect(x,y,320,220);
   c.fillStyle='#203244';c.font='bold 11px system-ui';c.textAlign='center';c.fillText(view+' · '+lane+' · '+depthLabel+' · '+phase.label,x+160,y+16);
   c.save();c.beginPath();c.rect(x,y,320,220);c.clip();c.translate(x+160,y+144);r.time=.31;
   const face=base.t===0?1:-1;
   const p={...base,x:0,y:0,z:0,face,dx:0,dy:0,diveDx:face*depth,visualFacing:{kind:view,side:face},
    action:phase.action,actionTimer:phase.action==='keeperRecover'?.34:.60-phase.elapsed,
    diveElapsed:phase.elapsed,diveDy,controlled:false,preview:true,keeper:true,stun:0,cryTimer:0};
   r.drawPlayer(c,p,{getTeam:()=>g.getTeam(base.t),options:{showNames:false,reducedFlash:false}});c.restore();
   const d=c.getImageData(x,y,320,220).data;let h=2166136261,lowerHash=2166136261,opaque=0,lowerOpaque=0,minX=320,minY=220,maxX=-1,maxY=-1;
   for(let q=0;q<d.length;q+=4){
    const pixel=q>>2,px=pixel%320,py=(pixel/320)|0,bg=d[q]===232&&d[q+1]===238&&d[q+2]===243;
    if(d[q+3]>16&&!bg&&py>=23){opaque++;minX=Math.min(minX,px);maxX=Math.max(maxX,px);minY=Math.min(minY,py);maxY=Math.max(maxY,py);}
    if(d[q+3]>16&&!bg&&px>=70&&px<=250&&py>=126&&py<=219){
     lowerOpaque++;lowerHash=Math.imul(lowerHash^d[q]^d[q+1]<<8^d[q+2]<<16^d[q+3],16777619)>>>0;
    }
    h=Math.imul(h^d[q]^d[q+1]<<8^d[q+2]<<16^d[q+3],16777619)>>>0;
   }
   if(opaque<650||minX<5||maxX>314||minY<12||maxY>214)throw Error('blank/clipped '+view+' '+lane+' '+depthLabel+' '+phase.label+' '+[minX,minY,maxX,maxY]+' px '+opaque);
   if(lowerOpaque<40)throw Error('lower-body sample missing '+view+' '+lane+' '+depthLabel+' '+phase.label+' px '+lowerOpaque);
   hashes.push({view,lane,depth:depthLabel,label:phase.label,action:phase.action,hash:h,lowerHash,lowerOpaque,bounds:[minX,minY,maxX,maxY]});samples++;
  }
 } finally {r.time=original.time;}
 document.body.append(canvas);
 const profiles=[];
 for(const view of views)for(const [lane] of lanes)for(const [depthLabel] of depths){
  const sequence=hashes.filter(v=>v.view===view&&v.lane===lane&&v.depth===depthLabel);
  const diveFrames=sequence.filter(v=>v.action==='keeperDive');
  const distinct=new Set(diveFrames.map(v=>v.hash)).size;
  const lowerDistinct=new Set(diveFrames.map(v=>v.lowerHash)).size;
  const catchFrames=sequence.filter(v=>v.action==='keeperDiveCatch');
  const catchDistinct=new Set(catchFrames.map(v=>v.hash)).size;
  if(distinct<4)throw Error('dive phases do not visibly animate '+view+' '+lane+' '+depthLabel);
  if(lowerDistinct<3)throw Error('lower-body scissor is not visible '+view+' '+lane+' '+depthLabel);
  if(catchDistinct<2)throw Error('caught-dive gloves do not close '+view+' '+lane+' '+depthLabel);
  profiles.push({view,lane,depth:depthLabel,distinct,lowerDistinct,catchDistinct});
 }
 for(const view of views)for(const [lane] of lanes){
  const full=depth=>hashes.find(v=>v.view===view&&v.lane===lane&&v.depth===depth&&v.label==='FULL REACH');
  const center=full('CENTER'),forward=full('FORWARD'),rearward=full('REARWARD');
  const centerX=v=>(v.bounds[0]+v.bounds[2])*.5;
  if(!center||!forward||!rearward||Math.abs(centerX(forward)-centerX(center))<3||
   Math.abs(centerX(rearward)-centerX(center))<3)throw Error('depth vector is not visible '+view+' '+lane);
 }
 const sameBall=JSON.stringify({x:g.ball.x,y:g.ball.y,z:g.ball.z,vx:g.ball.vx,vy:g.ball.vy,vz:g.ball.vz})===original.ball;
 const samePlayer=JSON.stringify({x:base.x,y:base.y,z:base.z,action:base.action,actionTimer:base.actionTimer,diveElapsed:base.diveElapsed,diveDy:base.diveDy})===original.player;
 if(!sameBall||!samePlayer)throw Error('visual preview mutated physics/keeper state');
 return {views,lanes:lanes.map(v=>v[0]),depths:depths.map(v=>v[0]),phases:phases.map(v=>v.label),samples,profiles,physicsAndKeeperStateUnchanged:true};
}'''
with sync_playwright() as pw:
 browser=pw.chromium.launch(executable_path=shutil.which('chromium') or None,headless=True,args=['--no-sandbox','--disable-dev-shm-usage'])
 results=[]
 for label,options in [('desktop',{'viewport':{'width':1040,'height':390}}),('touch',{'viewport':{'width':844,'height':390},'is_mobile':True,'has_touch':True})]:
  context=browser.new_context(**options);page=context.new_page();errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
  page.set_content(html,wait_until='load');page.wait_for_function('!!window.SupermagicFootball?.renderer?.drawPlayer',timeout=60000)
  result=page.evaluate(JS);preview=OUT.with_name('keeper_dive_vector_gallery_'+label+'.png')
  page.locator('#keeper-dive-gallery').screenshot(path=str(preview),timeout=30000)
  assert result['samples']==210 and len(result['profiles'])==30,result
  assert all(v['distinct']>=4 and v['lowerDistinct']>=3 and v['catchDistinct']>=2 for v in result['profiles']),result
  assert not errors,errors
  results.append({'deviceProfile':label,**result,'preview':str(preview),'pageErrors':errors});context.close()
 browser.close();print({'profiles':results})
