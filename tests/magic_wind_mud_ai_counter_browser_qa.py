#!/usr/bin/env python3
"""Actual GameEngine Wind/Mud counter selection in desktop and simulated-touch Chromium."""
from pathlib import Path
from playwright.sync_api import sync_playwright

ROOT=Path(__file__).resolve().parents[1]
fixture=ROOT/'tests/.generated/play.html'
assert fixture.exists(),'Build current modular browser fixture first'
html=fixture.read_text(encoding='utf8')

with sync_playwright() as pw:
 browser=pw.chromium.launch(headless=True,args=['--no-sandbox','--disable-dev-shm-usage'])
 for label,viewport,touch in [('desktop',{'width':1280,'height':720},False),
                              ('simulated-touch',{'width':844,'height':390},True)]:
  context=browser.new_context(viewport=viewport,is_mobile=touch,has_touch=touch)
  page=context.new_page();errors=[]
  page.on('pageerror',lambda error:errors.append(str(error)))
  page.set_content(html,wait_until='load')
  page.wait_for_function('!!window.SupermagicFootball?.game',timeout=60000)
  result=page.evaluate("""() => {
   const g=SupermagicFootball.game,out=[];
   for(const trick of ['wind','mud'])for(const team of [0,1])
    for(const mode of ['unavailable','turned-away','active-slide']){
     g.init({home:0,away:9,humans:0,mode:'quick',difficulty:3});
     g.options.difficulty=3;
     const carrier=g.player(team,4),target=g.player(1-team,3),
      backup=g.player(1-team,4),third=g.player(1-team,5),dir=team===0?1:-1;
     if(!carrier||!target||!backup||!third)throw Error('Missing Wind/Mud counter participants');
     Object.assign(carrier,{x:640,y:360,down:false,stun:0,z:0,action:'idle',actionTimer:0,
      dribbleHold:.72,face:dir,dx:dir,dy:0,moveVX:0,moveVY:0});
     carrier.src={...carrier.src,magicTrick:trick};
     for(const q of g.players)if(q.t!==team&&!q.keeper&&q!==target&&q!==backup&&q!==third)
      Object.assign(q,{x:dir===1?2200:300,y:700,down:true,stun:1,z:0,action:'idle',actionTimer:0});
     const place=(q,offset)=>Object.assign(q,{x:carrier.x+dir*offset,y:carrier.y,down:false,
      stun:0,z:0,action:'idle',actionTimer:0,face:-dir,dx:0,dy:0,moveVX:0,moveVY:0,
      fatigue:0,breath:1,jumpCount:0,aiWindMudThreat:null,aiWindMudReaction:0});
     place(target,45);place(backup,55);place(third,65);
     if(mode==='unavailable'){
      target.down=true;backup.action='hurt';backup.actionTimer=.3;
     }else if(mode==='turned-away'){
      target.face=dir;backup.face=dir;
     }else{
      target.action='slide';target.actionTimer=.3;target.face=dir;
     }
     g.ball.owner=carrier;g.ball.x=carrier.x;g.ball.y=carrier.y;g.ball.z=0;g.clock=10;g.matchState='play';
     let steps=0;const dt=1/60;
     while(steps<30&&target.action!=='jump'&&backup.action!=='jump'&&third.action!=='jump'){
      for(const defender of [target,backup,third])g.reactToWindMudTrick(defender,dt,.18);
      steps++;
     }
     const jumped=[target,backup,third].filter(q=>q.action==='jump'&&q.jumpCount===1);
     out.push({team,trick,mode,steps,jumped:jumped.map(q=>q.i),
      targetAction:target.action,backupAction:backup.action,thirdAction:third.action});
    }
   return {out,canonicalTeams:SupermagicFootball.teams.filter(t=>!['demo_concept_royals','demo_crown_royals_reference'].includes(t.id)).length,
    buttons:document.querySelectorAll('#touchButtons button[data-act]').length};
  }""")
  assert len(result['out'])==12,(label,result)
  assert result['canonicalTeams']==223 and result['buttons']==4,(label,result)
  for case in result['out']:
   expected=4 if case['mode']=='active-slide' else 5
   assert case['jumped']==[expected],(label,'wrong counter selected or reaction budget expanded',case)
   if case['mode']=='active-slide':
    assert case['targetAction']=='slide' and case['backupAction']=='jump' and case['thirdAction']=='idle',(label,case)
   else:
    assert case['targetAction']!='jump' and case['backupAction']!='jump' and case['thirdAction']=='jump',(label,case)
  assert not errors,(label,errors)
  slide_result=page.evaluate("""() => {
   const g=SupermagicFootball.game,out=[],dt=1/60;
   for(const trick of ['wind','mud'])for(const team of [0,1]){
    g.init({home:0,away:9,humans:0,mode:'quick',difficulty:3});g.options.difficulty=3;
    const carrier=g.player(team,4),target=g.player(1-team,3),
     backup=g.player(1-team,4),third=g.player(1-team,5),dir=team===0?1:-1;
    if(!carrier||!target||!backup||!third)throw Error('Missing close Wind/Mud slide participants');
    Object.assign(carrier,{x:640,y:360,down:false,stun:0,invuln:1.1,z:0,action:'idle',actionTimer:0,
     dribbleHold:.35,face:dir,dx:dir,dy:0,moveVX:0,moveVY:0,fatigue:0,magicReadyAt:0});
    carrier.src={...carrier.src,magicTrick:trick,statsVerified:true,role:'FW',
     shootAccuracy:100,shootPower:100,dribbling:100,speedRating:100,agility:100,heading:100};
    for(const q of g.players)if(q.t!==team&&!q.keeper&&q!==target&&q!==backup&&q!==third)
     Object.assign(q,{x:dir===1?2200:300,y:700,down:true,stun:1,z:0,action:'idle',actionTimer:0});
    const place=(q,offset)=>Object.assign(q,{x:carrier.x+dir*offset,y:carrier.y,down:false,
     stun:0,z:0,action:'idle',actionTimer:0,face:-dir,dx:0,dy:0,moveVX:0,moveVY:0,
     fatigue:0,breath:1,jumpCount:0,cd:0,aiWindMudThreat:null,aiWindMudReaction:0});
    place(target,45);place(backup,55);place(third,65);
    g.players=[carrier,target,backup,third];g.ball.owner=carrier;g.ball.x=carrier.x;g.ball.y=carrier.y;g.ball.z=0;
    g.clock=10;g.matchState='play';g.fatigueLedger[team][carrier.src.id]=0;
    const events=[];g.emit=(type,data)=>events.push({type,...data});
    let hold=.35,steps=0;
    while(hold<1&&steps<50){
     carrier.dribbleHold=hold;
     for(const defender of [target,backup,third]){
      if(defender.actionTimer>0)defender.actionTimer=Math.max(0,defender.actionTimer-dt);
      g.reactToWindMudTrick(defender,dt,.18);
     }
     hold=Math.min(1,hold+dt);steps++;
    }
    carrier.dribbleHold=1;
    const accepted=g.tryMagicTrick(carrier),event=events.find(item=>item.type==='magicTrick');
    out.push({team,trick,steps,targetAction:target.action,backupAction:backup.action,
     targetTimer:target.actionTimer,accepted,countered:event?.countered,ballRetained:g.ball.owner===carrier,
     targetStun:target.stun,backupJump:backup.action==='jump'&&backup.jumpCount===1});
   }
   return {out,buttons:document.querySelectorAll('#touchButtons button[data-act]').length};
  }""")
  assert len(slide_result['out'])==4 and slide_result['buttons']==4,(label,slide_result)
  for case in slide_result['out']:
   assert case['targetAction']=='slide' and case['targetTimer']>0,(label,'primary close responder did not keep slide active at Wind/Mud resolution',case)
   assert case['backupAction']=='jump' and case['backupJump'],(label,'second defender must retain its JUMP backup',case)
   assert case['accepted'] and case['countered'] and case['ballRetained'] and case['targetStun']==0,(label,'actual Wind/Mud resolver did not recognize the active slide',case)
  human_backup_result=page.evaluate("""() => {
   const g=SupermagicFootball.game,out=[],dt=1/60;
   for(const trick of ['wind','mud'])for(const team of [0,1]){
    const defenderTeam=1-team;
    g.init({home:0,away:9,humans:defenderTeam+1,mode:'quick',difficulty:3});g.options.difficulty=3;
    const carrier=g.player(team,4),human=g.player(defenderTeam,3),
     backup=g.player(defenderTeam,4),third=g.player(defenderTeam,5),dir=team===0?1:-1;
    if(!carrier||!human||!backup||!third)throw Error('Missing selected-human Wind/Mud backup participants');
    Object.assign(carrier,{x:640,y:360,down:false,stun:0,invuln:1.1,z:0,action:'idle',actionTimer:0,
     dribbleHold:.35,abilityCd:0,cd:0,face:dir,dx:dir,dy:0,moveVX:0,moveVY:0,fatigue:0,breath:1,magicReadyAt:0});
    carrier.src={...carrier.src,magicTrick:trick,statsVerified:true,role:'FW',
     shootAccuracy:100,shootPower:100,dribbling:100,speedRating:100,agility:100,heading:100};
    const place=(q,offset)=>Object.assign(q,{x:carrier.x+dir*offset,y:carrier.y,down:false,
     stun:0,invuln:0,z:0,vz:0,cd:0,dashTimer:0,action:'idle',actionTimer:0,
     face:-dir,dx:0,dy:0,moveVX:0,moveVY:0,fatigue:0,breath:1,jumpCount:0,
     aiWindMudThreat:null,aiWindMudReaction:0});
    place(human,45);place(backup,55);place(third,65);
    g.players=[carrier,human,backup,third];g.controlled[defenderTeam]=human.i;
    g.ball.owner=carrier;g.ball.x=carrier.x;g.ball.y=carrier.y;g.ball.z=0;g.ball.vx=0;g.ball.vy=0;g.ball.vz=0;
    g.clock=10;g.matchState='play';g.fatigueLedger[team][carrier.src.id]=0;
    const events=[];g.emit=(type,data)=>events.push({type,...data});
    let hold=.35,steps=0;
    while(hold<1&&steps<60){
     carrier.dribbleHold=hold;
     for(const defender of [backup,third]){
      if(defender.actionTimer>0)defender.actionTimer=Math.max(0,defender.actionTimer-dt);
      g.reactToWindMudTrick(defender,dt,.18);
     }
     hold=Math.min(1,hold+dt);steps++;
    }
    carrier.dribbleHold=1;
    const accepted=g.tryMagicTrick(carrier),event=events.find(item=>item.type==='magicTrick');
    out.push({team,trick,steps,humanAction:human.action,backupAction:backup.action,
     backupTimer:backup.actionTimer,thirdAction:third.action,accepted,countered:event?.countered,
     ballRetained:g.ball.owner===carrier});
   }
   return {out,buttons:document.querySelectorAll('#touchButtons button[data-act]').length};
  }""")
  assert len(human_backup_result['out'])==4 and human_backup_result['buttons']==4,(label,human_backup_result)
  for case in human_backup_result['out']:
   assert case['humanAction']=='idle' and case['backupAction']=='slide' and case['backupTimer']>0 and case['thirdAction']=='idle',(label,'selected-human backup did not use one close CPU slide',case)
   assert case['accepted'] and case['countered'] and case['ballRetained'],(label,'Wind/Mud resolver did not recognize selected-human backup slide',case)

  print('MAGIC_WIND_MUD_AI_COUNTER_BROWSER_PASS',label,result,flush=True)
  print('MAGIC_WIND_MUD_CLOSE_SLIDE_RESOLVER_BROWSER_PASS',label,slide_result,flush=True)
  context.close()
 browser.close()
