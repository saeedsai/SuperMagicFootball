#!/usr/bin/env python3
"""Desktop and simulated-touch Chromium acceptance for first-touch possession retention."""
from pathlib import Path
from playwright.sync_api import sync_playwright
ROOT=Path(__file__).resolve().parents[1]
fixture=(ROOT/'tests/.generated/play.html').read_text(encoding='utf-8')
html=fixture.split('<script type="module">',1)[0]+'</body></html>'
js=fixture.split('<script type="module">',1)[1].split('</script>',1)[0]
with sync_playwright() as pw:
 browser=pw.chromium.launch(executable_path='/usr/bin/chromium',headless=True,args=['--no-sandbox','--disable-dev-shm-usage'])
 for kind in ('desktop','simulated-touch'):
  ctx=browser.new_context(viewport={'width':1280,'height':720} if kind=='desktop' else {'width':844,'height':390},is_mobile=kind!='desktop',has_touch=kind!='desktop')
  page=ctx.new_page();errors=[];page.on('pageerror',lambda exc:errors.append(str(exc)))
  page.set_content(html);page.evaluate("""() => {const v=new Map();Object.defineProperty(window,'localStorage',{configurable:true,value:{getItem:k=>v.get(k)||null,setItem:(k,x)=>v.set(k,String(x)),removeItem:k=>v.delete(k),clear:()=>v.clear()}})}""")
  page.add_script_tag(content=js,type='module');page.wait_for_function('!!window.SupermagicFootball?.game')
  result=page.evaluate("""() => {const g=SupermagicFootball.game,rows=[],field={x:0,y:0,w:2260.8,h:1530};for(const defendingTeam of [0,1]){const attackingTeam=1-defendingTeam,dir=attackingTeam===0?1:-1;g.init({home:0,away:1,mode:'quick',humans:0});const carrier=g.player(attackingTeam,3),runner=g.player(attackingTeam,4),primary=g.player(defendingTeam,3),support=g.player(defendingTeam,4),passer=g.player(defendingTeam,2),intended=g.player(defendingTeam,5),x=field.x+field.w*.52,y=field.y+field.h*.5,keep=new Set([carrier,runner,primary,support,passer,intended]);for(const q of g.players)if(!keep.has(q)&&!q.keeper){q.down=true;q.stun=0;q.z=0;}Object.assign(carrier,{x,y,down:false,stun:0,z:0,action:'idle',actionTimer:0,moveVX:0,moveVY:0,aiTimer:0,aiTarget:null,aiAssistTarget:null,aiGiveAndGoRun:null,cd:0,trickCd:1});Object.assign(runner,{x:x+dir*300,y:y+160,down:false,stun:0,z:0,action:'idle',actionTimer:0,moveVX:dir*24,moveVY:0,aiTimer:0,aiTarget:null});Object.assign(primary,{x:x+dir*55,y:y-78,down:false,stun:0,z:0,action:'idle',actionTimer:0,moveVX:0,moveVY:0,aiTimer:0,aiTarget:null,aiAssistTarget:null,cd:1});Object.assign(support,{x:x-dir*150,y:y+20,down:false,stun:0,z:0,action:'idle',actionTimer:0,moveVX:0,moveVY:0,aiTimer:0,aiTarget:null,aiAssistTarget:null,cd:1});Object.assign(passer,{x:x-dir*300,y:y-300,down:true,stun:0,z:0});Object.assign(intended,{x:x-dir*200,y:y+300,down:true,stun:0,z:0});Object.assign(g.ball,{owner:null,pass:true,passFrom:passer.src.id,passTeam:defendingTeam,passTarget:intended.src.id,attacker:defendingTeam,lastTouchTeam:defendingTeam,x,y,z:8,vx:-dir*600,vy:0,vz:0,age:.18,canCollect:0,shot:null,strike:null,ordinaryShot:false});g.clock=10;g.take(carrier);const readTimer=carrier.firstTouchOutletReadTimer;runner.down=true;carrier.firstTouchControlTimer=0;carrier.firstTouchPressure=.8;carrier.firstTouchOutletReadTimer=.92;carrier.aiFirstTouchTarget=null;carrier.aiFirstTouchOutletUntil=g.clock+.92;carrier.aiAssistTarget=null;carrier.aiGiveAndGoRun=null;carrier.aiTimer=0;carrier.aiTarget=null;carrier.cd=0;carrier.trickCd=1;let passAttempts=0;const originalPass=g.pass,originalRandom=Math.random,expiry=carrier.aiFirstTouchOutletUntil;g.pass=function(){passAttempts++;return false;};Math.random=()=>0;let hold;try{g.driveAI(carrier,.016);hold={passAttempts,owner:g.ball.owner===carrier,movement:Math.hypot(carrier.moveVX||0,carrier.moveVY||0)};carrier.x=x;carrier.y=y;carrier.moveVX=carrier.moveVY=0;carrier.aiTimer=0;carrier.aiTarget=null;carrier.cd=0;carrier.trickCd=1;g.clock=expiry+.02;g.driveAI(carrier,.016);rows.push({defendingTeam,readTimer,holdPassAttempts:hold.passAttempts,owner:hold.owner,movement:hold.movement,resumedPassAttempts:passAttempts});}finally{g.pass=originalPass;Math.random=originalRandom;}}return {rows,teams:SupermagicFootball.teams.length};}""")
  assert result['teams']>=223,(kind,result)
  for row in result['rows']:
   assert row['readTimer']>0,(kind,row)
   assert row['holdPassAttempts']==0,(kind,row)
   assert row['resumedPassAttempts']>0,(kind,row)
   assert row['owner'],(kind,row)
   assert row['movement']>0,(kind,row)
  assert not errors,(kind,errors)
  arrival=page.evaluate("""() => {
   const g=SupermagicFootball.game,field={x:150,y:155,w:2260.8,h:1220};
   g.init({home:0,away:1,mode:'quick',humans:1});
   const carrier=g.player(0,3),runner=g.player(0,4),pressure=g.player(1,3),blocker=g.player(1,4);
   const x=field.x+field.w*.52,y=field.y+field.h*.5,keep=new Set([carrier,runner,pressure,blocker]);
   for(const q of g.players)if(!keep.has(q)&&!q.keeper){q.down=true;q.stun=0;q.z=0;}
   Object.assign(carrier,{x,y,down:false,stun:0,z:0,action:'idle',actionTimer:0,moveVX:0,moveVY:0,
    aiTimer:0,aiTarget:null,aiAssistTarget:null,aiGiveAndGoRun:null,cd:0,trickCd:1});
   Object.assign(runner,{x:x+400,y,down:false,stun:0,z:0,action:'idle',actionTimer:0,
    moveVX:0,moveVY:400,aiTimer:0,aiTarget:null,aiAssistTarget:null});
   Object.assign(pressure,{x:x+55,y:y-78,down:false,stun:0,z:0,action:'idle',actionTimer:0,
    moveVX:0,moveVY:0,aiTimer:0,aiTarget:null,aiAssistTarget:null,cd:1});
   Object.assign(blocker,{x:x+370,y:y+115,down:false,stun:0,z:0,action:'idle',actionTimer:0,
    moveVX:0,moveVY:0,aiTimer:0,aiTarget:null,aiAssistTarget:null,cd:1});
   g.controlled[0]=runner.i;g.clock=14;g.take(carrier);g.controlled[0]=runner.i;
   Object.assign(carrier,{firstTouchControlTimer:0,firstTouchPressure:.8,firstTouchOutletReadTimer:.92,
    aiFirstTouchOutletUntil:g.clock+.92,aiFirstTouchTarget:null,aiAssistTarget:null,aiGiveAndGoRun:null,
    aiTimer:0,aiTarget:null,cd:0,trickCd:1});
   const staleGap=Math.hypot(blocker.x-runner.x,blocker.y-(runner.y+32));
   const releaseGap=Math.hypot(blocker.x-runner.x,blocker.y-(runner.y+65));
   const before=g.events.length,originalRandom=Math.random;let passIntents=[];
   try{Math.random=()=>0;g.driveAI(carrier,1/60);passIntents=g.events.slice(before).filter(e=>e.type==='passIntent');}
   finally{Math.random=originalRandom;}
   return {staleGap,releaseGap,passIntents:passIntents.length,owner:g.ball.owner===carrier,
    controlledRunner:g.controlledPlayer(0)===runner,buttons:document.querySelectorAll('#touchButtons button[data-act]').length,
    teams:SupermagicFootball.teams.length};
  }""")
  assert arrival['staleGap']>82 and arrival['releaseGap']<82,(kind,arrival)
  assert arrival['passIntents']==0 and arrival['owner'] and arrival['controlledRunner'],(kind,arrival)
  assert arrival['buttons']==4 and arrival['teams']>=223,(kind,arrival)

  turning=page.evaluate("""() => {
   const g=SupermagicFootball.game,rows=[],field={x:0,y:0,w:2260.8,h:1530};
   for(const team of [0,1])for(const profile of ['low','high','neutral','away']){
    g.init({home:0,away:1,mode:'quick',humans:0});
    const dir=team===0?1:-1,carrier=g.player(team,3),runner=g.player(team,4),primary=g.player(1-team,3),marker=g.player(1-team,4),
     x=field.x+field.w*.52,y=field.y+field.h*.5,keep=new Set([carrier,runner,primary,marker]);
    for(const q of g.players)if(!keep.has(q)&&!q.keeper){q.down=true;q.stun=0;q.z=0;}
    Object.assign(carrier,{x,y,down:false,stun:0,z:0,action:'idle',actionTimer:0,moveVX:0,moveVY:0,
     aiTimer:0,aiTarget:null,aiAssistTarget:null,aiGiveAndGoRun:null,cd:0,trickCd:1});
    Object.assign(runner,{x,y:y+400,down:false,stun:0,z:0,action:'idle',actionTimer:0,moveVX:dir*220,moveVY:0,
     dx:dir,dy:0,aiTimer:0,aiTarget:null,aiAssistTarget:null,aiGiveAndGoRun:null,firstTouchControlTimer:0});
    Object.assign(primary,{x:x+dir*55,y:y-160,down:false,stun:0,z:0,action:'idle',actionTimer:0,
     moveVX:0,moveVY:0,aiTimer:0,aiTarget:null,aiAssistTarget:null,cd:1});
    const lead=Math.max(.12,Math.min(.35,400/1400)),targetX=runner.x+Math.max(-65,Math.min(65,runner.moveVX*lead));
    const turnInput=profile==='neutral'?NaN:profile==='away'?dir:-dir;
    Object.assign(marker,{x:targetX+dir*110,y:runner.y-20,down:false,stun:0,z:0,action:'idle',actionTimer:0,
     moveVX:0,moveVY:150,dx:turnInput,dy:profile==='neutral'?NaN:0,aiTimer:0,aiTarget:null,aiAssistTarget:null,cd:1});
    marker.src.agility=profile==='low'?1:100;
    g.clock=10;g.take(carrier);
    Object.assign(carrier,{firstTouchControlTimer:0,firstTouchPressure:.8,firstTouchOutletReadTimer:.68,
     aiFirstTouchOutletUntil:g.clock+.68,aiFirstTouchTarget:null,aiAssistTarget:null,aiGiveAndGoRun:null,aiTimer:0,aiTarget:null,cd:0,trickCd:1});
    const before=g.events.length,originalRandom=Math.random;
    try{Math.random=()=>0;g.driveAI(carrier,1/60);}finally{Math.random=originalRandom;}
    const intents=g.events.slice(before).filter(e=>e.type==='passIntent');
    rows.push({team,profile,passIntents:intents.length,owner:g.ball.owner===carrier,target:intents[0]?.target??null,runner:runner.src.id});
   }
   return {rows,teams:SupermagicFootball.teams.length,buttons:document.querySelectorAll('#touchButtons button[data-act]').length};
  }""")
  assert turning['teams']>=223 and turning['buttons']==4,(kind,turning)
  for row in turning['rows']:
   if row['profile']=='high':assert row['passIntents']==0 and row['owner'],(kind,row)
   else:assert row['passIntents']>0 and row['target']==row['runner'],(kind,row)

  escapeTurns=page.evaluate("""() => {
   const g=SupermagicFootball.game,rows=[],x=1250,y=750;
   for(const team of [0,1])for(const profile of ['low','high','neutral','away']){
    g.init({home:0,away:1,mode:'quick',humans:0});
    const dir=team===0?1:-1,carrier=g.player(team,3),defender=g.player(1-team,3),passer=g.player(team,2);
    const keep=new Set([carrier,defender,passer]);
    for(const q of g.players)if(!keep.has(q)&&!q.keeper){q.down=true;q.stun=0;q.z=0;}
    Object.assign(carrier,{x,y,down:false,stun:0,z:0,action:'idle',actionTimer:0,
     moveVX:0,moveVY:0,aiTimer:0,aiTarget:null,aiAssistTarget:null,aiGiveAndGoRun:null});
    Object.assign(defender,{x:x+dir*93,y:y+6,down:false,stun:0,z:0,action:'idle',actionTimer:0,
     moveVX:-dir*180,moveVY:-146,dx:profile==='neutral'?NaN:profile==='away'?dir:-dir*.46,
     dy:profile==='neutral'?NaN:profile==='away'?0:.86,aiTimer:0,aiTarget:null,aiAssistTarget:null});
    defender.src.agility=profile==='low'?1:100;
    Object.assign(passer,{down:true,stun:0,z:0});
    Object.assign(g.ball,{owner:null,pass:true,passFrom:passer.src.id,passTeam:team,
     passTarget:carrier.src.id,attacker:team,lastTouchTeam:team,x:x-dir*70,y,z:8,
     vx:dir*600,vy:0,vz:0,age:.1,canCollect:0,shot:null,strike:null,ordinaryShot:false});
    g.clock=10;g.take(carrier);
    rows.push({team,profile,pressure:carrier.firstTouchPressure,control:carrier.firstTouchControlTimer,
     target:carrier.aiFirstTouchTarget?{x:carrier.aiFirstTouchTarget.x,y:carrier.aiFirstTouchTarget.y}:null});
   }
   return {rows,teams:SupermagicFootball.teams.length};
  }""")
  assert escapeTurns['teams']>=223,(kind,escapeTurns)
  for row in escapeTurns['rows']:
   assert row['pressure']>0 and row['control']>0,(kind,row)
   assert row['target'] is not None,(kind,row)
   if row['profile']=='high':assert row['target']['y']<750,(kind,row)
   else:assert row['target']['y']>750,(kind,row)

  room=page.evaluate("""() => {
   const g=SupermagicFootball.game,rows=[],field={x:0,y:0,w:2260.8,h:1530};
   for(const defendingTeam of [0,1]){
    g.init({home:0,away:1,mode:'quick',humans:0});
    const team=1-defendingTeam,dir=team===0?1:-1,carrier=g.player(team,3),runner=g.player(team,4),
     alternate=g.player(team,5),primary=g.player(defendingTeam,3),support=g.player(defendingTeam,4),
     extra=g.player(defendingTeam,2),unused=g.player(defendingTeam,5),x=field.x+field.w*.52,y=field.y+field.h*.5,
     targetA={x:x+dir*350,y:y-180},targetB={x:x+dir*350,y:y+180},
     keep=new Set([carrier,runner,alternate,primary,support,extra,unused]);
    for(const q of g.players)if(!keep.has(q)&&!q.keeper){q.down=true;q.stun=0;q.z=0;}
    const ready=(p,point)=>Object.assign(p,{x:point.x,y:point.y,down:false,stun:0,z:0,
     action:'idle',actionTimer:0,slideTimer:0,moveVX:0,moveVY:0,dx:0,dy:0,
     aiAssistTarget:null,firstTouchControlTimer:0,shotImpactKnockdownPending:0,
     shotImpactKnockdownTimer:0,shotImpactRiseTimer:0});
    ready(carrier,{x,y});ready(runner,targetA);ready(alternate,targetB);
    runner.src.dribbling=alternate.src.dribbling=50;runner.src.agility=alternate.src.agility=50;
    ready(primary,{x:x+dir*55,y:y+150});
    ready(support,{x:targetA.x+dir*50,y:targetA.y+70});
    ready(extra,{x:targetB.x+dir*50,y:targetB.y+70});
    ready(unused,{x:targetB.x+dir*50,y:targetB.y-70});
    g.clock=10;g.take(carrier);
    Object.assign(carrier,{firstTouchControlTimer:0,firstTouchPressure:.8,firstTouchOutletReadTimer:.68,
     aiFirstTouchOutletUntil:g.clock+.68,aiFirstTouchTarget:null,aiAssistTarget:null,aiGiveAndGoRun:null,
     aiTimer:0,aiTarget:null,cd:0,trickCd:1,comboCooldown:10});
    let picked=null;const originalPass=g.pass,originalRandom=Math.random;
    g.pass=function(p,longPass,cross,options){picked=options?.preferredTarget?.src?.id??null;return false;};
    try{Math.random=()=>0;g.driveAI(carrier,1/60);}
    finally{g.pass=originalPass;Math.random=originalRandom;}
    rows.push({defendingTeam,picked,expected:runner.src.id,alternate:alternate.src.id});
   }
   return {rows,teams:SupermagicFootball.teams.length,buttons:document.querySelectorAll('#touchButtons button[data-act]').length};
  }""")
  assert room['teams']>=223 and room['buttons']==4,(kind,room)
  for row in room['rows']:assert row['picked']==row['expected'] and row['picked']!=row['alternate'],(kind,row)


  outletCover=page.evaluate("""() => {
   const g=SupermagicFootball.game,rows=[],field={x:0,y:0,w:2260.8,h:1530};
   for(const defendingTeam of [0,1]){
    g.init({home:0,away:1,mode:'quick',humans:0});
    const attackingTeam=1-defendingTeam,dir=attackingTeam===0?1:-1,
     carrier=g.player(attackingTeam,3),runner=g.player(attackingTeam,4),
     primary=g.player(defendingTeam,3),support=g.player(defendingTeam,4),
     directBlocker=g.player(defendingTeam,2),upperBlocker=g.player(defendingTeam,5),
     x=field.x+field.w*.52,y=field.y+field.h*.5,keep=new Set([carrier,runner,primary,support,directBlocker,upperBlocker]);
    for(const q of g.players)if(!keep.has(q)&&!q.keeper){q.down=true;q.stun=0;q.z=0;}
    const ready=(p,point)=>Object.assign(p,{x:point.x,y:point.y,down:false,stun:0,z:0,
     action:'idle',actionTimer:0,slideTimer:0,moveVX:0,moveVY:0,dx:0,dy:0,
     aiAssistTarget:null,aiGiveAndGoRun:null,aiFirstTouchTarget:null,firstTouchControlTimer:0,
     shotImpactKnockdownPending:0,shotImpactKnockdownTimer:0,shotImpactRiseTimer:0,aiTimer:0,aiTarget:null});
    ready(carrier,{x,y});ready(runner,{x:x+dir*300,y});
    runner.src={...runner.src,dribbling:50};
    ready(primary,{x:x+dir*55,y:y-78});
    ready(support,{x:x+dir*90,y:y+180});
    const future={x:runner.x,y:runner.y};
    ready(directBlocker,{x:future.x+dir*88,y:future.y-41});
    ready(upperBlocker,{x:future.x+dir*72,y:future.y-78});
    g.clock=10;g.take(carrier);
    Object.assign(carrier,{firstTouchControlTimer:0,firstTouchPressure:.8,firstTouchOutletReadTimer:.68,
     hideBallTimer:0,aiFirstTouchTarget:null,aiFirstTouchOutletUntil:g.clock+.68,
     aiAssistTarget:null,aiGiveAndGoRun:null,aiTimer:0,aiTarget:null,cd:0,trickCd:1});
    support.aiTimer=0;support.aiTarget=null;
    g.driveAI(support,1/60);
    rows.push({defendingTeam,target:support.aiTarget,runner:{x:runner.x,y:runner.y}});
   }
   return {rows,teams:SupermagicFootball.teams.length,buttons:document.querySelectorAll('#touchButtons button[data-act]').length};
  }""")
  assert outletCover['teams']>=223 and outletCover['buttons']==4,(kind,outletCover)
  for row in outletCover['rows']:
   assert row['target'] is not None and row['target']['x'] is not None,(kind,row)
   assert (1 if row['defendingTeam']==1 else -1)*(row['target']['x']-row['runner']['x'])>20 and row['target']['y']>row['runner']['y']+20,(kind,row)

  one_touch=page.evaluate("""() => {
   const g=SupermagicFootball.game,rows=[],field={x:0,y:0,w:2260.8,h:1530};
   const run=(defendingTeam,timer,blocked=false)=>{
    const attackingTeam=1-defendingTeam,dir=attackingTeam===0?1:-1;
    g.init({home:0,away:1,mode:'quick',humans:0});
    const carrier=g.player(attackingTeam,3),runner=g.player(attackingTeam,4),primary=g.player(defendingTeam,3),
     support=g.player(defendingTeam,4),passer=g.player(defendingTeam,2),intended=g.player(defendingTeam,5),
     x=field.x+field.w*.52,y=field.y+field.h*.5,keep=new Set([carrier,runner,primary,support,passer,intended]);
    for(const q of g.players)if(!keep.has(q)&&!q.keeper){q.down=true;q.stun=0;q.z=0;}
    Object.assign(carrier,{x,y,down:false,stun:0,z:0,action:'idle',actionTimer:0,moveVX:0,moveVY:0,aiTimer:0,aiTarget:null,aiAssistTarget:null,aiGiveAndGoRun:null,cd:0,trickCd:1});
    Object.assign(runner,{x:x+dir*300,y:y+160,down:false,stun:0,z:0,action:'idle',actionTimer:0,moveVX:dir*24,moveVY:0,aiTimer:0,aiTarget:null,aiAssistTarget:null,firstTouchControlTimer:0});
    Object.assign(primary,{x:x+dir*55,y:y-78,down:false,stun:0,z:0,action:'idle',actionTimer:0,moveVX:0,moveVY:0,aiTimer:0,aiTarget:null,aiAssistTarget:null,cd:1});
    Object.assign(support,{x:x-dir*150,y:y+20,down:false,stun:0,z:0,action:'idle',actionTimer:0,moveVX:0,moveVY:0,aiTimer:0,aiTarget:null,aiAssistTarget:null,cd:1});
    Object.assign(passer,{x:x-dir*300,y:y-300,down:true,stun:0,z:0});Object.assign(intended,{x:x-dir*200,y:y+300,down:true,stun:0,z:0});
    Object.assign(g.ball,{owner:null,pass:true,passFrom:passer.src.id,passTeam:defendingTeam,passTarget:intended.src.id,attacker:defendingTeam,lastTouchTeam:defendingTeam,x,y,z:8,vx:-dir*600,vy:0,vz:0,age:.18,canCollect:0,shot:null,strike:null,ordinaryShot:false});
    g.clock=10;g.take(carrier);carrier.firstTouchControlTimer=timer;carrier.firstTouchControlDuration=.25;
    if(carrier.aiFirstTouchTarget)carrier.aiFirstTouchTarget.expires=g.clock+.25;
    carrier.aiFirstTouchOutletUntil=g.clock+.9;carrier.aiTimer=0;carrier.aiTarget=null;carrier.cd=0;carrier.trickCd=1;
    if(blocked)Object.assign(support,{x:x+dir*150,y:y+80,down:false,stun:0,z:0,action:'idle',actionTimer:0,moveVX:0,moveVY:0,aiAssistTarget:null});
    const start=g.events.length,original=Math.random;let intent=null;
    try{Math.random=()=>0;g.driveAI(carrier,1/60);intent=g.events.slice(start).find(e=>e.type==='passIntent')||null;}finally{Math.random=original;}
    return {target:intent?.target??null,owner:g.ball.owner===carrier,passTarget:g.ball.passTarget,runner:runner.src.id};
   };
   for(const team of [0,1])rows.push({team,safe:run(team,.05),early:run(team,.12),blocked:run(team,.05,true)});
   g.init({home:0,away:1,mode:'quick',humans:1});
   const human=g.player(0,3),mate=g.player(0,4),pressure=g.player(1,3);g.controlled[0]=human.i;
   Object.assign(human,{x:field.x+field.w*.52,y:field.y+field.h*.5,down:false,stun:0,z:0,firstTouchControlTimer:.05,firstTouchControlDuration:.25,firstTouchPressure:.8,aiFirstTouchTarget:{x:1200,y:800,expires:g.clock+.25},aiTimer:0,aiTarget:null,cd:0,trickCd:1});
   Object.assign(mate,{x:human.x+300,y:human.y+160,down:false,stun:0,z:0,firstTouchControlTimer:0});
   Object.assign(pressure,{x:human.x+55,y:human.y-78,down:false,stun:0,z:0,action:'idle',actionTimer:0});
   g.take(human);human.firstTouchControlTimer=.05;human.aiFirstTouchTarget={x:human.x+72,y:human.y+78,expires:g.clock+.25};
   const start=g.events.length,original=Math.random;let intent=null;
   try{Math.random=()=>0;g.driveAI(human,1/60);intent=g.events.slice(start).find(e=>e.type==='passIntent')||null;}finally{Math.random=original;}
   return {rows,human:{target:intent?.target??null,owner:g.ball.owner===human,controlled:g.controlledPlayer(0)===human},teams:SupermagicFootball.teams.length,buttons:document.querySelectorAll('#touchButtons button[data-act]').length};
  }""")
  assert one_touch['teams']>=223 and one_touch['buttons']==4,(kind,one_touch)
  for row in one_touch['rows']:
   assert row['safe']['target']==row['safe']['runner'] and row['safe']['passTarget']==row['safe']['runner'] and not row['safe']['owner'],(kind,row)
   assert row['early']['target'] is None and row['early']['owner'],(kind,row)
   assert row['blocked']['target'] is None and row['blocked']['owner'],(kind,row)
  assert one_touch['human']['target'] is None and one_touch['human']['owner'] and one_touch['human']['controlled'],(kind,one_touch)
  assert not errors,(kind,errors)
  print('PASS',kind,'first-touch outlet respects outfield Agility turn-in while preserving low/neutral/away fallback on both teams',flush=True)
  print('PASS',kind,'retains possession, rejects a future-lead blocked outlet, resumes ordinary passing after expiry, mirrored sides, no JavaScript errors',flush=True)
  through_ball=page.evaluate("""() => {
   const g=SupermagicFootball.game,rows=[],field={x:0,y:0,w:2260.8,h:1530};
   const setup=(defendingTeam,timer,humans=0)=>{
    const attackingTeam=1-defendingTeam,dir=attackingTeam===0?1:-1;
    g.init({home:0,away:1,mode:'quick',humans});
    const carrier=g.player(attackingTeam,3),runner=g.player(attackingTeam,4),
     primary=g.player(defendingTeam,3),support=g.player(defendingTeam,4),
     passer=g.player(defendingTeam,2),intended=g.player(defendingTeam,5),
     x=field.x+field.w*.52,y=field.y+field.h*.5,keep=new Set([carrier,runner,primary,support,passer,intended]);
    for(const q of g.players)if(!keep.has(q)&&!q.keeper){q.down=true;q.stun=0;q.z=0;}
    Object.assign(carrier,{x,y,down:false,stun:0,z:0,action:'idle',actionTimer:0,moveVX:0,moveVY:0,
     aiTimer:0,aiTarget:null,aiAssistTarget:null,aiGiveAndGoRun:null,cd:0,trickCd:1});
    Object.assign(runner,{x:x+dir*100,y:y+240,down:false,stun:0,z:0,action:'idle',actionTimer:0,
     slideTimer:0,moveVX:dir*200,moveVY:-160,dx:dir,dy:-.8,aiTimer:0,aiTarget:null,aiAssistTarget:null,
     firstTouchControlTimer:0});
    Object.assign(primary,{x:x+dir*55,y:y-78,down:false,stun:0,z:0,action:'idle',actionTimer:0,
     slideTimer:0,moveVX:0,moveVY:0,aiTarget:null,cd:1});
    Object.assign(support,{x:x-dir*150,y:y+20,down:false,stun:0,z:0,action:'idle',actionTimer:0,
     slideTimer:0,moveVX:0,moveVY:0,aiTarget:null,cd:1});
    Object.assign(passer,{x:x-dir*300,y:y-300,down:true,stun:0,z:0});
    Object.assign(intended,{x:x-dir*200,y:y+300,down:true,stun:0,z:0});
    g.clock=10;g.take(carrier);
    Object.assign(carrier,{firstTouchControlTimer:timer,firstTouchControlDuration:.25,firstTouchPressure:.8,
     firstTouchOutletReadTimer:.68,aiFirstTouchOutletUntil:g.clock+.68,
     aiFirstTouchTarget:{x:carrier.x+dir*72,y:carrier.y+78,expires:g.clock+.25},
     aiTimer:0,aiTarget:null,cd:0,trickCd:1});
    return {carrier,runner};
   };
   const run=(team,timer)=>{
    const f=setup(team,timer),start=g.events.length,original=Math.random;let intent=null;
    try{Math.random=()=>0;g.driveAI(f.carrier,1/60);intent=g.events.slice(start).find(e=>e.type==='passIntent')||null;}
    finally{Math.random=original;}
    return {mode:intent?.mode??null,target:intent?.target??null,loft:intent?.loft??null,
     passTarget:g.ball.passTarget,owner:g.ball.owner===f.carrier,runner:f.runner.src.id};
   };
   for(const team of [0,1])rows.push({team,safe:run(team,.05),early:run(team,.081)});
   const human=setup(1,.05,1);g.controlled[0]=human.carrier.i;
   const start=g.events.length,original=Math.random;let intent=null;
   try{Math.random=()=>0;g.driveAI(human.carrier,1/60);intent=g.events.slice(start).find(e=>e.type==='passIntent')||null;}
   finally{Math.random=original;}
   return {rows,human:{mode:intent?.mode??null,owner:g.ball.owner===human.carrier,
    controlled:g.controlledPlayer(0)===human.carrier},teams:SupermagicFootball.teams.length,
    buttons:document.querySelectorAll('#touchButtons button[data-act]').length};
  }""")
  assert through_ball['teams']>=223 and through_ball['buttons']==4,(kind,through_ball)
  for row in through_ball['rows']:
   assert row['safe']['mode']=='throughBall' and row['safe']['target']==row['safe']['runner'] and row['safe']['loft']=='through',(kind,row)
   assert row['safe']['passTarget']==row['safe']['runner'] and not row['safe']['owner'],(kind,row)
   assert row['early']['mode'] is None and row['early']['owner'],(kind,row)
  assert through_ball['human']['mode'] is None and through_ball['human']['owner'] and through_ball['human']['controlled'],(kind,through_ball)
  print('PASS',kind,'pressured first-touch one-touch through balls use the validated moving-runner pocket on both teams; early and selected-human control fall back',flush=True)

   facing=page.evaluate("""() => {
    const g=SupermagicFootball.game,rows=[],field={x:0,y:0,w:2260.8,h:1530};
    for(const defendingTeam of [0,1]){
     g.init({home:0,away:1,mode:'quick',humans:0});
     const attackingTeam=1-defendingTeam,dir=attackingTeam===0?1:-1,
      carrier=g.player(attackingTeam,3),runner=g.player(attackingTeam,4),
      alternate=g.player(attackingTeam,5),primary=g.player(defendingTeam,3),
      support=g.player(defendingTeam,4),x=field.x+field.w*.52,y=field.y+field.h*.5,
      target={x:x+dir*350,y:y+160},keep=new Set([carrier,runner,alternate,primary,support]);
     for(const q of g.players)if(!keep.has(q)&&!q.keeper){q.down=true;q.stun=0;q.z=0;}
     const ready=(p,face)=>Object.assign(p,{down:false,stun:0,z:0,action:'idle',actionTimer:0,
      slideTimer:0,moveVX:0,moveVY:0,dx:0,dy:0,aiTimer:0,aiTarget:null,
      aiAssistTarget:null,firstTouchControlTimer:0,face});
     Object.assign(carrier,{x,y,moveVX:0,moveVY:0,down:false,stun:0,z:0,action:'idle',
      actionTimer:0,aiTimer:0,aiTarget:null,aiAssistTarget:null,aiGiveAndGoRun:null,cd:0,trickCd:1});
     ready(runner,-dir);ready(alternate,dir);
     Object.assign(runner,{x:target.x,y:target.y});Object.assign(alternate,{x:target.x,y:target.y});
     runner.src.dribbling=alternate.src.dribbling=50;
     runner.src.agility=alternate.src.agility=50;
     Object.assign(primary,{x:x+dir*55,y:y-78,down:false,stun:0,z:0,action:'idle',actionTimer:0,
      slideTimer:0,moveVX:0,moveVY:0,face:-dir});
     Object.assign(support,{x:x-dir*150,y:y+20,down:false,stun:0,z:0,action:'idle',actionTimer:0,
      slideTimer:0,moveVX:0,moveVY:0,face:dir});
     g.clock=10;g.take(carrier);
     Object.assign(carrier,{firstTouchControlTimer:0,firstTouchPressure:.8,firstTouchOutletReadTimer:.68,
      aiFirstTouchOutletUntil:g.clock+.68,aiFirstTouchTarget:null,aiAssistTarget:null,
      aiGiveAndGoRun:null,aiTimer:0,aiTarget:null,cd:0,trickCd:1,comboCooldown:10});
     let picked=null;const originalPass=g.pass,originalRandom=Math.random;
     g.pass=function(p,longPass,cross,options){picked=options?.preferredTarget?.src?.id??null;return false;};
     try{Math.random=()=>0;g.driveAI(carrier,1/60);}
     finally{g.pass=originalPass;Math.random=originalRandom;}
     rows.push({defendingTeam,picked,expected:alternate.src.id,backward:runner.src.id,
      owner:g.ball.owner===carrier});
    }
    return {rows,teams:SupermagicFootball.teams.length,
     buttons:document.querySelectorAll('#touchButtons button[data-act]').length};
   }""")
   assert facing['teams']>=223 and facing['buttons']==4,(kind,facing)
   for row in facing['rows']:
    assert row['picked']==row['expected'] and row['picked']!=row['backward'] and row['owner'],(kind,row)
   print('PASS',kind,'first-touch outlet prefers the forward-facing equal-safety receiver on both teams',flush=True)
  ctx.close()
 browser.close()
