#!/usr/bin/env python3
"""Actual-renderer desktop/touch QA for existing players tracking the live ball off the ball."""
from pathlib import Path
from playwright.sync_api import sync_playwright

ROOT=Path(__file__).resolve().parents[1]
HTML=ROOT/'tests/.generated/play.html'
OUT=ROOT/'docs/qa_runs_full_regression'
OUT.mkdir(parents=True,exist_ok=True)
JS=r"""() => {
 const api=window.SupermagicFootball,game=api?.game,renderer=api?.renderer;
 if(!game||!renderer?.drawPlayer)throw Error('actual player renderer unavailable');
 const source=game.player(0,3),ballRef=game.ball;
 if(!source?.src||!ballRef)throw Error('existing player or live ball unavailable');
 if(!game.options)throw Error('game options unavailable');
 const ballSnapshot={...ballRef};
 const playersBefore=JSON.stringify(game.players.map(p=>[p.x,p.y,p.z,p.action,p.actionTimer,p.anim,p.moveVX,p.moveVY,p.fatigue,p.breath,p.stun,p.cryTimer]));
 const ballState=()=>JSON.stringify([ballRef.x,ballRef.y,ballRef.z,ballRef.vx,ballRef.vy,ballRef.vz,ballRef.owner?.src?.id||null,ballRef.age]);
 const ballBefore=ballState();
 const prior={time:renderer.time,match:renderer.inMatchDraw,delta:renderer.frameDelta,flash:game.options.reducedFlash};
 const views=[['front',{kind:'front',side:1}],['quarter-front',{kind:'quarterFront',side:1}],
  ['front-mirrored',{kind:'front',side:-1}],['quarter-front-mirrored',{kind:'quarterFront',side:-1}]];
 function render(view,ballX,ballY=0,reduced=false){
  game.options.reducedFlash=reduced;renderer.time=0;
  Object.assign(ballRef,{owner:null,x:ballX,y:ballY,z:0,vx:0,vy:0,vz:0,shot:null,strike:null,ordinaryShot:false});
  const canvas=document.createElement('canvas');canvas.width=112;canvas.height=144;
  const ctx=canvas.getContext('2d');ctx.fillStyle='#101b28';ctx.fillRect(0,0,112,144);
  const p={...source,src:{...source.src,appearance:{...(source.src.appearance||{})}},x:0,y:0,z:0,
   preview:false,controlled:false,action:'idle',actionTimer:0,stun:0,down:false,cryTimer:0,
   moveVX:0,moveVY:0,dx:0,dy:0,face:1,visualFacing:view,anim:0};
  ctx.save();ctx.translate(56,134);renderer.drawPlayer(ctx,p,game);ctx.restore();
  const pixels=ctx.getImageData(30,52,52,38).data;let whites=0;
  for(let i=0;i<pixels.length;i+=4)if(pixels[i]>215&&pixels[i+1]>205&&pixels[i+2]>190)whites++;
  return {canvas,pixels:Array.from(pixels),whites};
 }
 const difference=(a,b)=>{let count=0;for(let i=0;i<Math.min(a.length,b.length);i+=4)
  if(a[i]!==b[i]||a[i+1]!==b[i+1]||a[i+2]!==b[i+2])count++;return count;};
 const samples=[],gallery=document.createElement('canvas');gallery.id='offball-ball-gaze-gallery';
 gallery.width=640;gallery.height=views.length*190;
 const sheet=gallery.getContext('2d');sheet.fillStyle='#10283a';sheet.fillRect(0,0,gallery.width,gallery.height);
 renderer.inMatchDraw=false;renderer.frameDelta=0;renderer.time=0;
 try{
  for(const [name,view] of views){
   const right=render(view,180,0,false),left=render(view,-180,0,false);
   const quiet=render(view,180,0,true),high=render(view,0,-160,false);
   const directionPixels=difference(right.pixels,left.pixels);
   const reducedFlashPixels=difference(right.pixels,quiet.pixels);
   const heightPixels=difference(right.pixels,high.pixels);
   if(right.whites<2)throw Error(name+' has no open eye pixels for gaze QA');
   if(directionPixels<1)throw Error(name+' did not track left versus right ball position');
   if(reducedFlashPixels<1)throw Error(name+' did not suppress off-ball gaze under reduced flash');
   if(heightPixels<1)throw Error(name+' did not track ball height');
   samples.push({name,openEyePixels:right.whites,directionPixels,reducedFlashPixels,heightPixels});
   for(const [column,item,label] of [[0,right,'BALL RIGHT'],[1,left,'BALL LEFT'],[2,quiet,'REDUCED FLASH'],[3,high,'HIGH BALL']]){
    const x=column*160,y=views.findIndex(v=>v[0]===name)*190;
    sheet.fillStyle='#10283a';sheet.fillRect(x,y,160,190);
    sheet.fillStyle='#f2f6ff';sheet.font='bold 11px Arial';sheet.fillText(name+' · '+label,x+5,y+16);
    sheet.drawImage(item.canvas,x+24,y+28,112,144);
   }
  }
 }finally{
  Object.assign(ballRef,ballSnapshot);
  renderer.time=prior.time;renderer.inMatchDraw=prior.match;renderer.frameDelta=prior.delta;
  if(prior.flash===undefined)delete game.options.reducedFlash;else game.options.reducedFlash=prior.flash;
 }
 const playersAfter=JSON.stringify(game.players.map(p=>[p.x,p.y,p.z,p.action,p.actionTimer,p.anim,p.moveVX,p.moveVY,p.fatigue,p.breath,p.stun,p.cryTimer]));
 if(playersBefore!==playersAfter)throw Error('off-ball gaze mutated live player state');
 if(game.ball!==ballRef||ballState()!==ballBefore)throw Error('off-ball gaze mutated live ball state');
 document.body.append(gallery);
 return {samples,liveStateUnchanged:true};
}"""

def main():
    if not HTML.exists():
        raise SystemExit('Run scripts/build.py first to generate the browser fixture')
    with sync_playwright() as pw:
        browser=pw.chromium.launch(executable_path='/usr/bin/chromium',headless=True,
            args=['--no-sandbox','--disable-dev-shm-usage'])
        for kind,viewport in [('desktop',{'width':1280,'height':720}),
                              ('simulated-touch',{'width':844,'height':390})]:
            context=browser.new_context(viewport=viewport,is_mobile=kind!='desktop',has_touch=kind!='desktop')
            page=context.new_page();errors=[];page.on('pageerror',lambda error:errors.append(str(error)))
            page.goto(HTML.as_uri());page.wait_for_function('!!window.SupermagicFootball?.renderer?.drawPlayer')
            result=page.evaluate(JS)
            assert len(result['samples'])==4,(kind,result)
            assert result['liveStateUnchanged'],(kind,result)
            assert not errors,(kind,errors)
            preview=OUT/f'characterart-offball-ball-gaze-{kind}.png'
            page.locator('#offball-ball-gaze-gallery').screenshot(path=str(preview),timeout=15000)
            print('PASS',kind,'actual-renderer off-ball gaze, ball direction/height, reduced-flash and no-state-mutation',result,flush=True)
            context.close()
        browser.close()

if __name__=='__main__':
    main()
