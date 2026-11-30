#!/usr/bin/env python3
"""Actual-renderer gaze samples for existing players at front/quarter views."""
from pathlib import Path
from playwright.sync_api import sync_playwright

ROOT=Path(__file__).resolve().parents[1]
HTML=ROOT/'tests/.generated/play.html'
PREVIEW=ROOT/'tests/.generated/characterart_offball_gaze.png'

JS=r"""() => {
 const api=window.SupermagicFootball,game=api?.game,renderer=api?.renderer;
 if(!game||!renderer?.drawPlayer)throw Error('actual player renderer unavailable');
 const source=game.player(0,3);if(!source?.src)throw Error('existing player fixture unavailable');
 const views=[['front',{kind:'front',side:1},1],['quarter-front-left',{kind:'quarterFront',side:-1},-1]];
 const cellW=196,cellH=146,columns=3,rows=views.length*2,sheet=document.createElement('canvas');
 sheet.width=cellW*columns;sheet.height=cellH*rows;
 const sc=sheet.getContext('2d'),probe=document.createElement('canvas');probe.width=112;probe.height=144;
 const pc=probe.getContext('2d');
 const state=()=>JSON.stringify({players:game.players.map(p=>[p.x,p.y,p.z,p.action,p.actionTimer,p.anim,p.moveVX,p.moveVY,p.fatigue,p.breath,p.stun,p.cryTimer]),
  ball:[game.ball?.x,game.ball?.y,game.ball?.z,game.ball?.vx,game.ball?.vy,game.ball?.vz,game.ball?.age,game.ball?.owner?.src?.id,game.ball?.shot?.id]});
 const before=state(),prior={time:renderer.time,match:renderer.inMatchDraw,delta:renderer.frameDelta,flash:game.options?.reducedFlash};
 function capture(view,playerOptions,reduced,ball=null,time=2.8){
  const originalBall=game.ball;
  try{
   if(ball)game.ball=ball;
   if(!game.options)throw Error('game options unavailable');
   game.options.reducedFlash=reduced;renderer.time=time;pc.fillStyle='#101b28';pc.fillRect(0,0,112,144);
   const p={...source,src:{...source.src,appearance:{...(source.src.appearance||{})}},x:0,y:0,z:0,
    controlled:false,action:'idle',actionTimer:0,stun:0,cryTimer:0,moveVX:0,moveVY:0,dx:0,dy:0,face:1,
    preview:true,visualFacing:view,...playerOptions};
   pc.save();pc.translate(56,134);renderer.drawPlayer(pc,p,game);pc.restore();
   const image=pc.getImageData(30,52,52,38),pixels=image.data;let whites=0;
   for(let i=0;i<pixels.length;i+=4)if(pixels[i]>215&&pixels[i+1]>205&&pixels[i+2]>190)whites++;
   return {pixels:Array.from(pixels),whites};
  }finally{game.ball=originalBall;}
 }
 function renderIdle(view,time,reduced){
  return capture(view,{preview:true,moveVX:0,moveVY:0,dx:0,dy:0,face:1},reduced,null,time);
 }
 function renderWalk(view,direction,reduced,kind='near'){
  const ball=kind==='far'
   ?{x:direction*520,y:12,z:18,vx:0,vy:0,vz:0,owner:null,age:0,pass:false,shot:null,strike:null,ordinaryShot:false,canCollect:0}
   :kind==='high'
    ?{x:direction*160,y:-60,z:80,vx:direction*120,vy:0,vz:4,owner:null,age:0,pass:false,shot:null,strike:null,ordinaryShot:false,canCollect:0}
    :{x:direction*160,y:12,z:18,vx:direction*120,vy:0,vz:12,owner:null,age:0,pass:false,shot:null,strike:null,ordinaryShot:false,canCollect:0};
  return capture(view,{preview:false,moveVX:direction*60,moveVY:0,dx:direction,dy:0,face:direction},reduced,ball,2.8);
 }
 function difference(a,b){let count=0;for(let i=0;i<a.length;i+=4)if(a[i]!==b[i]||a[i+1]!==b[i+1]||a[i+2]!==b[i+2])count++;return count;}
 function paint(row,col,label,sample){
  const x=col*cellW,y=row*cellH;sc.fillStyle='#101b28';sc.fillRect(x,y,cellW,cellH);
  sc.fillStyle='#edf8ff';sc.font='bold 13px sans-serif';sc.fillText(label,x+8,y+18);
  const image=pc.createImageData(52,38);image.data.set(sample.pixels);const scratch=document.createElement('canvas');
  scratch.width=52;scratch.height=38;scratch.getContext('2d').putImageData(image,0,0);sc.drawImage(scratch,x+72,y+46,52,38);
 }
 const results=[];renderer.inMatchDraw=false;renderer.frameDelta=1/60;
 try{
  for(let index=0;index<views.length;index++){
   const [name,view,direction]=views[index];let idleActive=null,idleNeutral=null;
   for(let step=0;step<=180;step++){
    const time=step*.08,normal=renderIdle(view,time,false),quiet=renderIdle(view,time,true),diff=difference(normal.pixels,quiet.pixels);
    if(normal.whites>=2&&diff===0&&!idleNeutral)idleNeutral={time,normal,quiet,diff};
    if(normal.whites>=2&&diff>(idleActive?.diff||0))idleActive={time,normal,quiet,diff};
   }
   if(!idleActive||idleActive.diff<3)throw Error(name+' idle gaze did not visibly move open-eye pixels: '+JSON.stringify({active:idleActive?.diff}));
   if(!idleNeutral)throw Error(name+' idle gaze did not return to a neutral open-eye sample');
   const walking=renderWalk(view,direction,false,'near'),quietWalk=renderWalk(view,direction,true,'near');
   const distant=renderWalk(view,direction,false,'far'),high=renderWalk(view,direction,false,'high');
   const flashDiff=difference(walking.pixels,quietWalk.pixels),farDiff=difference(walking.pixels,distant.pixels);
   const heightDiff=difference(walking.pixels,high.pixels);
   if(walking.whites<2||flashDiff<3)throw Error(name+' walking ball gaze not visible/reduced-flash safe: '+JSON.stringify({openEyePixels:walking.whites,flashDiff}));
   if(farDiff<3)throw Error(name+' distant ball did not restore neutral walking gaze: '+farDiff);
   if(heightDiff<1)throw Error(name+' high ball did not alter vertical gaze pixels');
   results.push({name,idleActiveTime:idleActive.time,idleActiveChangedPixels:idleActive.diff,idleNeutralTime:idleNeutral.time,
    walkingOpenEyePixels:walking.whites,walkingFlashChangedPixels:flashDiff,distantFallbackChangedPixels:farDiff,highBallChangedPixels:heightDiff});
   const row=index*2;
   paint(row,0,name+' idle gaze',idleActive.normal);paint(row,1,'idle reduced flash',idleActive.quiet);paint(row,2,'idle center',idleNeutral.normal);
   paint(row+1,0,name+' walking gaze',walking);paint(row+1,1,'walk reduced flash',quietWalk);paint(row+1,2,'walk distant fallback',distant);
  }
 }finally{
  renderer.time=prior.time;renderer.inMatchDraw=prior.match;renderer.frameDelta=prior.delta;
  if(prior.flash===undefined)delete game.options.reducedFlash;else game.options.reducedFlash=prior.flash;
 }
 if(before!==state())throw Error('gaze rendering mutated live player or ball state');
 sheet.id='characterart-offball-gaze-preview';sheet.style.cssText='position:fixed;left:8px;top:8px;width:588px;height:584px;z-index:99999';
 document.body.append(sheet);
 return {samples:results,liveStateUnchanged:true};
}"""

def main():
    assert HTML.exists(),'Run scripts/build.py first to generate the browser fixture'
    PREVIEW.parent.mkdir(parents=True,exist_ok=True)
    with sync_playwright() as pw:
        browser=pw.chromium.launch(headless=True,args=['--no-sandbox','--disable-dev-shm-usage'])
        page=browser.new_page(viewport={'width':820,'height':650})
        errors=[];page.on('pageerror',lambda error:errors.append(str(error)))
        page.goto(HTML.as_uri());page.wait_for_function('!!window.SupermagicFootball?.renderer?.drawPlayer')
        result=page.evaluate(JS)
        page.locator('#characterart-offball-gaze-preview').screenshot(path=str(PREVIEW),timeout=15000)
        if errors:raise AssertionError(f'Browser errors: {errors}')
        browser.close()
        print({**result,'preview':str(PREVIEW),'pageErrors':errors})

if __name__=='__main__':main()
