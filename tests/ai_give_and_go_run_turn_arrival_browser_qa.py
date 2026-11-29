#!/usr/bin/env python3
"""Actual GameEngine acceptance for Agility-aware give-and-go return-run lanes."""
from pathlib import Path
from playwright.sync_api import sync_playwright

ROOT=Path(__file__).resolve().parents[1]
fixture=(ROOT/'tests/.generated/play.html').read_text(encoding='utf-8')
html=fixture.split('<script type="module">',1)[0]+'</body></html>'
js=fixture.split('<script type="module">',1)[1].split('</script>',1)[0]

SCENARIO=r"""() => {
 const app=window.SupermagicFootball,g=app?.game;
 if(!g||!Array.isArray(g.players)||!g.driveAI)throw Error('live GameEngine unavailable');
 const F={x:150,y:155,w:2260.8,h:1220},center=F.y+F.h*.5,rows=[],momentumRows=[],midfieldRows=[],oneTouchRows=[];
 for(const team of [0,1])for(const agility of [100,1]){
  g.init({home:0,away:1,mode:'quick',humans:0,options:{weather:'Clear'}});
  g.cpuLevel=()=>4;
  const dir=team===0?1:-1,goalX=team===0?F.x+F.w:F.x;
  const carrier=g.players.find(p=>p.t===team&&p.i===3);
  const receiver=g.players.find(p=>p.t===team&&p.i===4);
  const marker=g.players.find(p=>p.t===1-team&&!p.keeper&&p.i===3);
  if(!carrier||!receiver||!marker)throw Error('required give-and-go players unavailable');
  const targetX=goalX-dir*410+dir*132,markerGap=Math.hypot(12,114);
  for(const p of g.players)if(![carrier,receiver,marker].includes(p)){
   Object.assign(p,{down:true,stun:0,z:0,action:'idle',actionTimer:0,slideTimer:0,
    moveVX:0,moveVY:0,aiAssistTarget:null});
  }
  Object.assign(carrier,{x:goalX-dir*620,y:center,down:false,stun:0,invuln:0,z:0,
   action:'idle',actionTimer:0,cd:0,aiTimer:0,aiTarget:null,aiAssistTarget:null,
   trickCd:10,breath:1,firstTouchControlTimer:0,firstTouchOutletUntil:0,
   firstTouchOutletReadTimer:0,dx:dir,dy:0,face:dir});
  carrier.src={...(carrier.src||{}),shootAccuracy:1,shootPower:1};
  Object.assign(receiver,{x:goalX-dir*410,y:center,down:false,stun:0,invuln:0,z:0,
   action:'idle',actionTimer:0,cd:0,aiAssistTarget:null,moveVX:0,moveVY:0,dx:0,dy:0});
  Object.assign(marker,{x:targetX-dir*12,y:center+10,down:false,stun:0,invuln:0,z:0,
   action:'idle',actionTimer:0,slideTimer:0,moveVX:0,moveVY:180,
   dx:dir*12/markerGap,dy:-114/markerGap});
  marker.src={...(marker.src||{}),agility};
  Object.assign(g.ball,{owner:carrier,x:carrier.x,y:carrier.y,z:0,vx:0,vy:0,vz:0,
   pass:false,passTeam:null,passTarget:null,attacker:team,lastTouchTeam:team,
   shot:null,strike:null,ordinaryShot:false,age:0,canCollect:0});
  g.clock=1;g.matchState='play';
  const eventStart=g.events.length,originalRandom=Math.random;let calls=0;
  try{
   Math.random=()=>calls++===0?.99:.01;
   g.driveAI(carrier,1/60);
  }finally{Math.random=originalRandom;}
  const event=g.events.slice(eventStart).reverse().find(e=>e?.type==='passIntent');
  rows.push({team,agility,mode:event?.mode||null,passTarget:g.ball.passTarget,
   expected:receiver.src.id,run:carrier.aiGiveAndGoRun||null,center});
 }

 for(const team of [0,1])for(const momentum of [-1,1]){
  g.init({home:0,away:1,mode:'quick',humans:0,options:{weather:'Clear'}});
  g.cpuLevel=()=>4;
  const dir=team===0?1:-1,goalX=team===0?F.x+F.w:F.x;
  const carrier=g.players.find(p=>p.t===team&&p.i===3);
  const receiver=g.players.find(p=>p.t===team&&p.i===4);
  if(!carrier||!receiver)throw Error('momentum give-and-go players unavailable');
  for(const p of g.players)if(p!==carrier&&p!==receiver){
   Object.assign(p,{down:true,stun:0,z:0,action:'idle',actionTimer:0,slideTimer:0,
    moveVX:0,moveVY:0,aiAssistTarget:null});
  }
  Object.assign(carrier,{x:goalX-dir*620,y:center,down:false,stun:0,invuln:0,z:0,
   action:'idle',actionTimer:0,cd:0,aiTimer:0,aiTarget:null,aiAssistTarget:null,
   trickCd:10,breath:1,firstTouchControlTimer:0,firstTouchOutletUntil:0,
   firstTouchOutletReadTimer:0,dx:0,dy:momentum,face:dir,moveVX:0,moveVY:momentum*180});
  carrier.src={...(carrier.src||{}),shootAccuracy:1,shootPower:1};
  Object.assign(receiver,{x:goalX-dir*410,y:center,down:false,stun:0,invuln:0,z:0,
   action:'idle',actionTimer:0,cd:0,aiAssistTarget:null,moveVX:0,moveVY:0,dx:0,dy:0});
  Object.assign(g.ball,{owner:carrier,x:carrier.x,y:carrier.y,z:0,vx:0,vy:0,vz:0,
   pass:false,passTeam:null,passTarget:null,attacker:team,lastTouchTeam:team,
   shot:null,strike:null,ordinaryShot:false,age:0,canCollect:0});
  g.clock=1;g.matchState='play';
  const eventStart=g.events.length,originalRandom=Math.random;let calls=0;
  try{Math.random=()=>calls++===0?.99:.01;g.driveAI(carrier,1/60);}
  finally{Math.random=originalRandom;}
  const event=g.events.slice(eventStart).reverse().find(e=>e?.type==='passIntent');
  momentumRows.push({team,momentum,mode:event?.mode||null,passTarget:g.ball.passTarget,
   expected:receiver.src.id,run:carrier.aiGiveAndGoRun||null,center});
 }

 for(const team of [0,1]){
  g.init({home:0,away:1,mode:'quick',humans:0,options:{weather:'Clear'}});
  g.cpuLevel=()=>4;
  const dir=team===0?1:-1,carrier=g.players.find(p=>p.t===team&&p.i===3),
   receiver=g.players.find(p=>p.t===team&&p.i===4),carrierX=team===0?F.x+F.w*.35:F.x+F.w*.65;
  if(!carrier||!receiver)throw Error('midfield give-and-go players unavailable');
  for(const p of g.players)if(p!==carrier&&p!==receiver){
   Object.assign(p,{down:true,stun:0,invuln:0,z:0,action:'idle',actionTimer:0,slideTimer:0,
    moveVX:0,moveVY:0,aiAssistTarget:null,aiGiveAndGoRun:null});
   p.x=team===0?F.x+F.w*.90:F.x+F.w*.10;p.y=F.y+70+(p.i%5)*34;
  }
  Object.assign(carrier,{x:carrierX,y:center,down:false,stun:0,invuln:0,z:0,action:'idle',actionTimer:0,
   cd:0,aiTimer:0,aiTarget:null,aiAssistTarget:null,aiGiveAndGoRun:null,trickCd:10,fatigue:0,breath:1,
   firstTouchControlTimer:0,firstTouchOutletUntil:0,firstTouchOutletReadTimer:0,
   dx:dir,dy:0,face:dir,moveVX:0,moveVY:0});
  Object.assign(receiver,{x:carrierX+dir*160,y:center+112,down:false,stun:0,invuln:0,z:0,
   action:'idle',actionTimer:0,cd:0,aiTimer:1,aiTarget:null,aiAssistTarget:null,
   moveVX:0,moveVY:0,dx:0,dy:0,firstTouchControlTimer:0});
  Object.assign(g.ball,{owner:carrier,attacker:team,passTarget:null,x:carrier.x,y:carrier.y,z:0,
   vx:0,vy:0,vz:0,pass:false,passTeam:null,shot:null,strike:null,ordinaryShot:false,age:0,canCollect:0});
  g.matchState='play';g.clock=10;g.cooldown=0;
  const eventStart=g.events.length,originalRandom=Math.random,rolls=[0,.5,.5];let rollIndex=0;
  try{Math.random=()=>rolls[rollIndex++]??.5;g.driveAI(carrier,1/60);}
  finally{Math.random=originalRandom;}
  const event=g.events.slice(eventStart).reverse().find(e=>e?.type==='passIntent');
  midfieldRows.push({team,mode:event?.mode||null,passTarget:g.ball.passTarget,expected:receiver.src.id,
   run:carrier.aiGiveAndGoRun||null,receiverX:receiver.x,receiverY:receiver.y,ballVX:g.ball.vx,ballVY:g.ball.vy,ballOwner:g.ball.owner===null,center});
 }
 for(const team of [0,1])for(const scenario of ['safe','late','blocked']){
  g.init({home:0,away:1,mode:'quick',humans:0,options:{weather:'Clear'}});
  g.cpuLevel=()=>4;
  const dir=team===0?1:-1,goalX=team===0?F.x+F.w:F.x;
  const receiver=g.players.find(p=>p.t===team&&p.i===4);
  const runner=g.players.find(p=>p.t===team&&p.i===3);
  const marker=g.players.find(p=>p.t===1-team&&!p.keeper&&p.i===3);
  if(!receiver||!runner||!marker)throw Error('one-touch give-and-go players unavailable');
  const receiverX=goalX-dir*850,runnerX=receiverX+dir*132,runnerY=center+104;
  for(const p of g.players){
   const active=p===receiver||p===runner||(scenario==='blocked'&&p===marker);
   Object.assign(p,{down:!active,stun:0,invuln:0,z:0,action:'idle',actionTimer:0,slideTimer:0,
    shotImpactKnockdownPending:0,shotImpactKnockdownTimer:0,shotImpactRiseTimer:0,
    aiAssistTarget:null,aiGiveAndGoRun:null});
   if(!active){p.x=F.x+F.w*.10;p.y=F.y+70+(p.i%5)*34;}
  }
  Object.assign(receiver,{x:receiverX,y:center,down:false,stun:0,invuln:0,z:0,
   action:'idle',actionTimer:0,cd:0,aiTimer:0,aiTarget:null,aiAssistTarget:null,
   firstTouchControlTimer:scenario==='late' ? .12 : .05,firstTouchPressure:1,
   aiFirstTouchTarget:{x:receiverX+dir*25,y:center+8,expires:1.2},
   aiFirstTouchOutletUntil:0,aiFirstTouchOutletReadTimer:0,trickCd:10,fatigue:0,breath:1});
  Object.assign(runner,{x:runnerX,y:runnerY,down:false,stun:0,invuln:0,z:0,
   action:'idle',actionTimer:0,cd:0,aiAssistTarget:null,aiGiveAndGoRun:null,moveVX:0,moveVY:0});
  g.clock=1;g.matchState='play';
  runner.aiGiveAndGoRun={receiverId:receiver.src.id,target:{x:runner.x,y:runner.y},expires:g.clock+1.75};
  if(scenario==='blocked')Object.assign(marker,{x:runner.x,y:runner.y,down:false,stun:0,invuln:0,z:0,
   action:'idle',actionTimer:0,slideTimer:0});
  Object.assign(g.ball,{owner:receiver,attacker:team,passTarget:null,x:receiver.x,y:receiver.y,z:0,
   vx:0,vy:0,vz:0,pass:false,shot:null,strike:null,ordinaryShot:false,age:0,canCollect:0});
  const eventStart=g.events.length,originalRandom=Math.random;
  try{Math.random=()=>.01;g.driveAI(receiver,1/60);}
  finally{Math.random=originalRandom;}
  const event=g.events.slice(eventStart).reverse().find(e=>e?.type==='passIntent');
  oneTouchRows.push({team,scenario,mode:event?.mode||null,passTarget:g.ball.passTarget,
   expected:runner.src.id,ownerIsReceiver:g.ball.owner===receiver,ownerNull:g.ball.owner===null,
   ballVX:g.ball.vx});
 }
 return {rows,momentumRows,midfieldRows,oneTouchRows,buttons:document.querySelectorAll('[data-act="pass"],[data-act="shoot"],[data-act="dribble"],[data-act="jump"]').length,
  teams:app.teams?.filter(t=>!['concept_demo','crown_royals_reference'].includes(t.group)).length};
}"""

with sync_playwright() as pw:
 browser=pw.chromium.launch(executable_path='/usr/bin/chromium',headless=True,
  args=['--no-sandbox','--disable-dev-shm-usage'])
 results=[]
 for kind in ('desktop','simulated-touch'):
  context=browser.new_context(viewport={'width':1280,'height':720} if kind=='desktop' else {'width':844,'height':390},
   is_mobile=kind!='desktop',has_touch=kind!='desktop')
  page=context.new_page();errors=[]
  page.on('pageerror',lambda exc:errors.append(str(exc)))
  page.set_content(html)
  page.evaluate("""() => {const v=new Map();Object.defineProperty(window,'localStorage',{configurable:true,
   value:{getItem:k=>v.get(k)||null,setItem:(k,x)=>v.set(k,String(x)),removeItem:k=>v.delete(k),clear:()=>v.clear()}})}""")
  page.add_script_tag(content=js,type='module')
  page.wait_for_function('!!window.SupermagicFootball?.game',timeout=60000)
  result=page.evaluate(SCENARIO)
  assert result['teams']==223,(kind,result)
  assert result['buttons']==4,(kind,result)
  for row in result['rows']:
   assert row['mode']=='goalmouth' and row['passTarget']==row['expected'],(kind,row)
   assert row['run'] and row['run']['target'],(kind,row)
   expectedY=row['center']+104 if row['agility']==100 else row['center']-104
   assert abs(row['run']['target']['y']-expectedY)<1e-6,(kind,row,expectedY)
  for row in result['midfieldRows']:
   direction=1 if row['team']==0 else -1
   assert row['mode']=='giveAndGoStart' and row['passTarget']==row['expected'],(kind,row)
   assert row['run'] and row['run']['target'],(kind,row)
   assert row['ballOwner'],(kind,row)
   assert direction*row['ballVX']>0,(kind,row)
   assert abs(row['ballVY']/row['ballVX'])>.3,(kind,row)
   assert direction*(row['run']['target']['x']-row['receiverX'])>=70,(kind,row)
   assert 60<=abs(row['run']['target']['y']-row['receiverY'])<=104.001,(kind,row)
  for(const row of result['oneTouchRows']):
   direction=1 if row['team']==0 else -1
   if row['scenario']=='safe':
    assert row['mode']=='giveAndGoReturn' and row['passTarget']==row['expected'] and row['ownerNull'],(kind,row)
    assert direction*row['ballVX']>0,(kind,row)
   else:
    assert row['mode'] is None and row['passTarget'] is None and row['ownerIsReceiver'],(kind,row)
  for row in result['momentumRows']:
   assert row['mode']=='goalmouth' and row['passTarget']==row['expected'],(kind,row)
   assert row['run'] and row['run']['target'],(kind,row)
   expectedY=row['center']+row['momentum']*104
   assert abs(row['run']['target']['y']-expectedY)<1e-6,(kind,row,expectedY)
  assert not errors,(kind,errors)
  results.append({'profile':kind,**result,'pageErrors':errors})
  context.close()
 browser.close()
 print({'profiles':results})
