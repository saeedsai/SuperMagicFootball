#!/usr/bin/env python3
"""Actual-GameEngine action-counter follow-through acceptance on desktop and simulated touch."""
from pathlib import Path
from playwright.sync_api import sync_playwright
ROOT=Path(__file__).resolve().parents[1]
fixture=ROOT/'tests/.generated/play.html'
assert fixture.exists(),'Build current modular browser fixture first'
fixture_text=fixture.read_text(encoding='utf-8')
html=fixture_text.split('<script type="module">',1)[0]+'</body></html>'
js=fixture_text.split('<script type="module">',1)[1].split('</script>',1)[0]
with sync_playwright() as pw:
 browser=pw.chromium.launch(headless=True,args=['--no-sandbox','--disable-dev-shm-usage'])
 for label,viewport,touch in [('desktop',{'width':1280,'height':720},False),('simulated-touch',{'width':844,'height':390},True)]:
  context=browser.new_context(viewport=viewport,is_mobile=touch,has_touch=touch)
  page=context.new_page();errors=[];page.on('pageerror',lambda exc:errors.append(str(exc)))
  page.set_content(html,wait_until='load')
  page.evaluate("""() => {const v=new Map();Object.defineProperty(window,'localStorage',{configurable:true,value:{getItem:k=>v.get(k)||null,setItem:(k,x)=>v.set(k,String(x)),removeItem:k=>v.delete(k),clear:()=>v.clear()}})}""")
  page.add_script_tag(content=js,type='module');page.wait_for_function('!!window.SupermagicFootball?.game',timeout=60000)
  result=page.evaluate("""() => {
   const g=SupermagicFootball.game;
   const cases=[
    {trick:'fireball',action:'jump'},{trick:'fireball',action:'slide'},
    {trick:'freeze',action:'jump'},{trick:'freeze',action:'slide'},
    {trick:'bat',action:'jump'},{trick:'bat',action:'slide'},
    {trick:'scream',action:'jump'},{trick:'scream',action:'slide'},
    {trick:'teleport',action:'jump'},{trick:'teleport',action:'slide'},
    {trick:'hideBall',action:'punch'}];
   function attempt(team,entry,human=false,offLane=false){
    delete g.inControl;g.init({home:0,away:1,mode:'quick',humans:0});g.matchState='paused';g.clock=10;g.events=[];
    const f={x:0,y:0,w:2400,h:1530};
    const dir=team===0 ? 1 : -1;
    const x=f.x+f.w/2;
    const y=f.y+f.h/2;
    const carrier=g.player(team,3);
    const defender=g.player(1-team,3);
    for(const q of g.players)if(q.t!==team&&q!==defender&&!q.keeper){q.down=true;q.stun=1;}
    Object.assign(carrier,{x,y,z:0,down:false,stun:0,invuln:0,action:'idle',actionTimer:0,
     face:dir,dx:dir,dy:0,moveVX:dir*180,moveVY:0,dribbleHold:1,magicReadyAt:0,
     firstTouchOutletReadTimer:0,firstTouchControlTimer:0,firstTouchPressure:0,hideBallTimer:0,fatigue:0});
    Object.assign(carrier.src,{magicTrick:entry.trick,dribbling:90});
    Object.assign(defender,{x:x+dir*50,y:y+(offLane?40:0),z:0,down:false,stun:0,invuln:0,
     action:entry.action,
     actionTimer:entry.action==='punch' ? 0.4 : (entry.action==='idle' ? 0 : 0.3),
     face:-dir,dx:-dir,dy:0,moveVX:-dir*120,moveVY:0,cd:0,slideTimer:0});
    if(entry.action==='jump')Object.assign(defender,{z:22,jumpCount:1});
    Object.assign(defender.src,{defence:20});
    Object.assign(g.ball,{owner:carrier,x:x+dir*17,y:y+12,z:0,vx:0,vy:0,vz:0,
     pass:false,passTarget:null,shot:null,strike:null,ordinaryShot:false,attacker:team,lastTouchTeam:team});
    if(human){g.inControl=t=>t===defender.t;g.controlled[defender.t]=defender.i;}
    const old=Math.random;
    Math.random=()=>0.999;
    let fired;
    let event;
    try{fired=g.tryMagicTrick(carrier);event=g.events.at(-1)||{};}finally{Math.random=old;}
    return {fired,countered:event.countered,timer:defender.magicReadCounterpressTimer||0,
     cue:defender.magicReadCueTimer||0,
     humanSelected:human&&g.controlled[defender.t]===defender.i,ownerRetained:g.ball.owner===carrier};
   }
   const cpu=[];
   const human=[];
   const idle=[];
   const teleportOutside=[];
   for(const team of [0,1])for(const entry of cases){
    cpu.push({team,...entry,...attempt(team,entry)});
    human.push({team,...entry,...attempt(team,entry,true)});
    const idleEntry={trick:entry.trick,action:'idle'};idle.push({team,...idleEntry,...attempt(team,idleEntry)});
   }
   for(const team of [0,1])teleportOutside.push({team,...attempt(team,{trick:'teleport',action:'slide'},false,true)});
   return {cpu,human,idle,teleportOutside,actionButtons:document.querySelectorAll('#touchButtons button[data-act]').length};
  }""")
  assert result['actionButtons']==4,(label,'gameplay action count changed',result)
  for case in result['cpu']:
   assert case['fired'] and case['countered'] is True and abs(case['timer']-.42)<1e-9 and abs(case['cue']-.48)<1e-9 and case['ownerRetained'],(label,'CPU counter follow-through',case)
  for case in result['human']:
   assert case['fired'] and case['countered'] is True and case['timer']==0 and abs(case['cue']-.48)<1e-9 and case['humanSelected'] and case['ownerRetained'],(label,'selected-human control',case)
  for case in result['idle']:
   assert case['fired'] and case['countered'] is False and case['timer']==0 and case['cue']==0,(label,'idle marker',case)
  for case in result['teleportOutside']:
   assert case['fired'] and case['countered'] is False and case['timer']==0 and case['cue']==0,(label,'off-lane Teleport slide',case)
  assert not errors,(label,errors)
  print('MAGIC_ACTION_COUNTERPRESS_BROWSER_PASS',label,result,flush=True)
  context.close()
 browser.close()
