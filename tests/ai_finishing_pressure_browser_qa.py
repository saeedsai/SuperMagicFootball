#!/usr/bin/env python3
"""Desktop and simulated-touch actual-GameEngine acceptance for live CPU shot pressure."""
from pathlib import Path
from playwright.sync_api import sync_playwright

ROOT=Path(__file__).resolve().parents[1]
fixture=ROOT/'tests/.generated/play.html'
assert fixture.exists(),'Build the current modular browser fixture first'
html=fixture.read_text(encoding='utf-8')
with sync_playwright() as pw:
 browser=pw.chromium.launch(headless=True,args=['--no-sandbox','--disable-dev-shm-usage'])
 for label,viewport,touch in [('desktop',{'width':1280,'height':720},False),
                              ('simulated-touch',{'width':844,'height':390},True)]:
  context=browser.new_context(viewport=viewport,is_mobile=touch,has_touch=touch)
  page=context.new_page();errors=[]
  page.on('pageerror',lambda error:errors.append(str(error)))
  page.set_content(html,wait_until='load')
  page.wait_for_function('!!window.SupermagicFootball?.game',timeout=60000)
  result=page.evaluate('''() => {
   const g=SupermagicFootball.game,field={x:150,y:155,w:2260.8,h:1220},middle=765;
   function run(team,agility,steer){
    g.init({home:0,away:1,mode:'quick',humans:0});g.weather='Clear';g.options.difficulty=4;
    const dir=team===0?1:-1,goalX=dir===1?field.x+field.w:field.x;
    const shooter=g.player(team,3),defender=g.player(1-team,3);
    for(const q of g.players)if(q!==shooter&&q!==defender){q.down=true;q.stun=1;q.aiTarget=null;}
    Object.assign(shooter,{x:goalX-dir*400,y:middle,z:0,down:false,stun:0,cd:0,aiTimer:0,aiTarget:null,
     action:'idle',actionTimer:0,trickCd:99,firstTouchControlTimer:0,firstTouchPressure:0,
     aiAssistTarget:null,aiFirstTouchTarget:null,aiFirstTouchOutletUntil:0,moveVX:0,moveVY:0,dx:0,dy:0,face:dir,fatigue:0});
    shooter.src={...shooter.src,shootAccuracy:100};
    Object.assign(defender,{x:shooter.x+dir*150,y:middle,z:0,down:false,stun:0,cd:0,
     action:'run',actionTimer:0,slideTimer:0,moveVX:0,moveVY:220,dx:steer*dir,dy:0,
     shotImpactKnockdownPending:0,shotImpactKnockdownTimer:0,shotImpactRiseTimer:0});
    defender.src={...defender.src,agility};
    Object.assign(g.ball,{owner:shooter,x:shooter.x,y:shooter.y,z:0,vx:0,vy:0,vz:0,
     pass:false,passTeam:null,passTarget:null,shot:null,strike:null,ordinaryShot:false,age:0,canCollect:0});
    g.clock=.2;g.driveAiCombo=()=>false;g.pass=()=>false;g.tryDribbleTrick=()=>false;
    const originalShoot=g.shoot;let shots=0;g.shoot=()=>{shots++;return true;};
    const oldRandom=Math.random;Math.random=()=>.8;
    try{g.driveAI(shooter,.016);}finally{Math.random=oldRandom;g.shoot=originalShoot;}
    return {team,agility,steer,shots,action:shooter.action};
   }

   function runLane(team,blocked){
    g.init({home:0,away:1,mode:'quick',humans:0});g.weather='Clear';g.options.difficulty=4;
    const dir=team===0?1:-1,goalX=dir===1?field.x+field.w:field.x;
    const shooter=g.player(team,3),screens=[g.player(1-team,3),g.player(1-team,4),g.player(1-team,5)];
    for(const q of g.players)if(q!==shooter&&!screens.includes(q)){q.down=true;q.stun=1;q.aiTarget=null;}
    Object.assign(shooter,{x:goalX-dir*400,y:middle,z:0,down:false,stun:0,cd:0,aiTimer:0,aiTarget:null,
     action:'idle',actionTimer:0,trickCd:99,firstTouchControlTimer:0,firstTouchPressure:0,
     aiAssistTarget:null,aiFirstTouchTarget:null,aiFirstTouchOutletUntil:0,moveVX:0,moveVY:0,dx:0,dy:0,face:dir,fatigue:0});
    shooter.src={...shooter.src,shootAccuracy:100};
    const ys=blocked?[632,middle,898]:[632,898];
    screens.forEach((q,index)=>{
     if(index>=ys.length){q.down=true;q.stun=1;return;}
     Object.assign(q,{x:shooter.x+dir*150,y:ys[index],z:0,down:false,stun:0,cd:0,
      action:'idle',actionTimer:0,moveVX:0,moveVY:0,dx:0,dy:0});
    });
    Object.assign(g.ball,{owner:shooter,x:shooter.x,y:shooter.y,z:0,vx:0,vy:0,vz:0,
     pass:false,passTeam:null,passTarget:null,shot:null,strike:null,ordinaryShot:false,age:0,canCollect:0});
    g.clock=.2;g.driveAiCombo=()=>false;g.pass=()=>false;g.tryDribbleTrick=()=>false;
    const originalShoot=g.shoot;let shots=0;g.shoot=()=>{shots++;return true;};
    const oldRandom=Math.random;Math.random=()=>.8;
    try{g.driveAI(shooter,.016);}finally{Math.random=oldRandom;g.shoot=originalShoot;}
    return {team,blocked,shots};
   }
   const rows=[];
   for(const team of [0,1]){
    rows.push(run(team,100,-1));
    rows.push(run(team,1,-1));
    rows.push(run(team,100,1));
    rows.push(run(team,100,0));
   }
   function runFirstTouch(team,blocked,distance=400){
    g.init({home:0,away:1,mode:'quick',humans:0});g.weather='Clear';g.options.difficulty=4;g.cpuLevel=()=>4;
    const dir=team===0?1:-1,goalX=dir===1?field.x+field.w:field.x;
    const shooter=g.player(team,3),passer=g.player(team,4),marker=g.player(1-team,3),
     keeper=g.player(1-team,0),screens=[g.player(1-team,2),g.player(1-team,4),g.player(1-team,5)];
    const y=middle,x=goalX-dir*distance,keep=new Set([shooter,passer,marker,keeper,...(blocked?screens:[])]);
    for(const q of g.players)if(!keep.has(q)){q.down=true;q.stun=1;q.aiTarget=null;}
    Object.assign(shooter,{x,y,z:0,down:false,stun:0,cd:0,aiTimer:0,aiTarget:null,action:'idle',actionTimer:0,
     trickCd:99,firstTouchControlTimer:0,firstTouchPressure:0,aiAssistTarget:null,aiFirstTouchTarget:null,
     aiFirstTouchOutletUntil:0,aiGiveAndGoRun:null,moveVX:0,moveVY:0,dx:dir,dy:0,face:dir,fatigue:0});
    shooter.src={...shooter.src,shootAccuracy:100,superAbility:null,shot:null};
    Object.assign(passer,{x:x-dir*180,y:y+120,z:0,down:true,stun:0,action:'idle',actionTimer:0});
    Object.assign(marker,{x:x+dir*55,y:y+50,z:0,down:false,stun:0,action:'idle',actionTimer:0,
     moveVX:0,moveVY:0,dx:0,dy:0});
    if(blocked)screens.forEach((q,index)=>Object.assign(q,{x:x+dir*200,y:[632,middle,898][index],z:0,
     down:false,stun:0,cd:0,action:'idle',actionTimer:0,moveVX:0,moveVY:0,dx:0,dy:0}));
    Object.assign(g.ball,{owner:null,pass:true,passFrom:passer.src.id,passTeam:team,passTarget:shooter.src.id,
     attacker:team,lastTouchTeam:team,x,y,z:12,vx:dir*420,vy:0,vz:0,age:.18,canCollect:0,
     shot:null,strike:null,ordinaryShot:false});
    g.clock=10;g.take(shooter);
    const firstTouch=shooter.firstTouchControlTimer>0,escape=!!shooter.aiFirstTouchTarget;
    const eventStart=g.events.length,oldRandom=Math.random;Math.random=()=>0;
    try{g.driveAI(shooter,.016);}finally{Math.random=oldRandom;}
    return {team,blocked,distance,firstTouch,escape,owner:g.ball.owner===shooter,
     ordinaryShot:g.ball.ordinaryShot,action:shooter.action,
     shotRelease:g.events.slice(eventStart).some(event=>event.type==='shotRelease')};
   }
   const laneRows=[];for(const team of [0,1]){laneRows.push(runLane(team,false));laneRows.push(runLane(team,true));}
   const firstTouchRows=[];for(const team of [0,1]){
    firstTouchRows.push(runFirstTouch(team,false,400));
    firstTouchRows.push(runFirstTouch(team,true,400));
    firstTouchRows.push(runFirstTouch(team,false,650));
   }
   return {rows,laneRows,firstTouchRows,buttons:document.querySelectorAll('#touchButtons button[data-act]').length,
    teams:SupermagicFootball.teams.length};
  }''')
  assert result['buttons']==4,(label,result)
  assert result['teams']>=223,(label,result)
  for team in [0,1]:
   rows=[row for row in result['rows'] if row['team']==team]
   high_in=next(row for row in rows if row['agility']==100 and row['steer']==-1)
   low_in=next(row for row in rows if row['agility']==1 and row['steer']==-1)
   high_away=next(row for row in rows if row['agility']==100 and row['steer']==1)
   neutral=next(row for row in rows if row['agility']==100 and row['steer']==0)
   assert high_in['shots']==0,(label,high_in)
   assert low_in['shots']==1,(label,low_in)
   assert high_away['shots']==1,(label,high_away)
   assert neutral['shots']==1,(label,neutral)
  for team in [0,1]:
   lanes=[row for row in result['laneRows'] if row['team']==team]
   open_lane=next(row for row in lanes if not row['blocked'])
   covered=next(row for row in lanes if row['blocked'])
   assert open_lane['shots']==1,(label,open_lane)
   assert covered['shots']==0,(label,covered)
  for team in [0,1]:
   first=[row for row in result['firstTouchRows'] if row['team']==team]
   open_row=next(row for row in first if not row['blocked'] and row['distance']==400)
   blocked_row=next(row for row in first if row['blocked'])
   far_row=next(row for row in first if not row['blocked'] and row['distance']==650)
   assert open_row['firstTouch'] and open_row['escape'],(label,open_row)
   assert not open_row['owner'] and open_row['ordinaryShot'] and open_row['action']=='kick' and open_row['shotRelease'],(label,open_row)
   assert blocked_row['firstTouch'] and blocked_row['escape'],(label,blocked_row)
   assert blocked_row['owner'] and not blocked_row['ordinaryShot'] and not blocked_row['shotRelease'],(label,blocked_row)
   assert far_row['firstTouch'] and far_row['escape'],(label,far_row)
   assert far_row['owner'] and not far_row['ordinaryShot'] and not far_row['shotRelease'],(label,far_row)
  assert not errors,(label,errors)
  print('AI_FINISHING_PRESSURE_BROWSER_PASS',label,result,flush=True)
  context.close()
 browser.close()
