#!/usr/bin/env python3
"""Exercise the shipped CPU Lightning response in desktop and touch browser fixtures."""
from pathlib import Path
from playwright.sync_api import sync_playwright

ROOT=Path(__file__).resolve().parents[1]
fixture=ROOT/'tests/.generated/play.html'
assert fixture.exists(),'Build the current modular browser fixture first'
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
  result=page.evaluate('''() => {
   const g=SupermagicFootball.game;
   g.init({home:0,away:9,humans:1,mode:'quick'});g.matchState='paused';
   const roster=g.players.slice();
   const cases=[];
   for(const side of [0,1])for(const hz of [30,60,120]){
    const caster=roster.find(p=>p.t===1-side&&!p.keeper),cpu=roster.find(p=>p.t===side&&!p.keeper&&p!==caster);
    Object.assign(cpu,{t:side,keeper:false,x:640+(side===0?40:-40),y:360,z:0,stun:0,action:'run',actionTimer:0,
     aiLightningThreat:null,aiLightningReaction:0,magicReadCueTimer:0,magicReadCounterpressTimer:0});
    Object.assign(caster,{t:1-side,x:640+(side===0?-40:40),y:360,
     lightningPending:{remaining:.32,target:cpu}});
    g.players=[caster,cpu];let warning=.32,frames=0;
    while(warning>1e-9&&frames<hz&&cpu.action!=='jump'){
     warning=Math.max(0,warning-1/hz);caster.lightningPending.remaining=warning;
     g.reactToLightningTrick(cpu,1/hz,.18);
     frames++;
    }
    let z=cpu.z,vz=cpu.vz,left=warning;
    while(left>1e-9){const dt=Math.min(1/hz,left);z+=vz*dt;vz-=1080*dt;left-=dt;}
    if((cpu.magicReadCounterpressTimer||0)>0)throw Error('Lightning counterpress started before resolution');
    cpu.z=z;g.resolveLightningTrick(caster);
    const resolved=g.events.at(-1);
    if(resolved?.countered!==true||!(cpu.magicReadCounterpressTimer>=.42))
     throw Error('Successful primary CPU Lightning counter did not start follow-through '+JSON.stringify({side,hz,resolved,timer:cpu.magicReadCounterpressTimer}));
    cases.push({side,hz,frames,z:cpu.z,zAtResolve:z,action:cpu.action,cueTimer:cpu.magicReadCueTimer||0,
     counterpressTimer:cpu.magicReadCounterpressTimer,warning,resolved:resolved.countered,
     distance:Math.hypot(caster.x-cpu.x,caster.y-cpu.y)});
   }
   const backupCases=[];
   for(const side of [0,1])for(const fps of [30,60,120]){
    g.init({home:0,away:9,humans:2,mode:'quick'});
    const caster=g.players.find(v=>v.t===side&&!v.keeper);
    const defenders=g.players.filter(v=>v.t===1-side&&!v.keeper);
    const target=defenders.find(v=>v.i===3),backup=defenders.find(v=>v.i===4);
    if(!caster||!target||!backup)throw Error('Missing selected-human Lightning backup participants');
    for(const other of defenders)if(other!==target&&other!==backup){other.x=1000;other.y=1000;other.z=0;}
    Object.assign(caster,{x:640,y:360,dx:side===0?1:-1,dy:0,face:side===0?1:-1,z:0,stun:0,fatigue:0,magicReadyAt:0,lightningPending:null});
    caster.src={...caster.src,role:'FW',magicTrick:'lightning',statsVerified:true};
    for(const key of ['shootAccuracy','shootPower','dribbling','speedRating','agility','heading'])caster.src[key]=85;
    Object.assign(target,{x:640+(side===0?50:-50),y:360,z:0,stun:0,down:false,invuln:0,action:'idle',actionTimer:0,
     face:side===0?-1:1,dx:0,dy:0,moveVX:0,moveVY:0,shotImpactKnockdownPending:0,shotImpactKnockdownTimer:0,shotImpactRiseTimer:0});
    Object.assign(target.src,{defence:20});
    Object.assign(backup,{x:640+(side===0?70:-70),y:360,z:0,stun:0,down:false,invuln:0,action:'idle',actionTimer:0,
     face:side===0?-1:1,dx:0,dy:0,moveVX:0,moveVY:0,shotImpactKnockdownPending:0,shotImpactKnockdownTimer:0,shotImpactRiseTimer:0});
    Object.assign(backup.src,{defence:20});
    g.controlled[1-side]=target.i;g.ball.owner=caster;g.ball.x=caster.x;g.ball.y=caster.y;g.ball.z=0;g.clock=4;
    if(!g.tryMagicTrick(caster)||caster.lightningPending?.target!==target||caster.lightningPending?.backup!==backup)
     throw Error('Lightning did not preserve the selected human marker and assign its nearest CPU backup');
    if(target.lightningMark!==.32||backup.lightningMark)throw Error('Lightning warning mark moved off the selected human target');
    let warning=.32,frames=0;
    while(warning>1e-9&&frames<fps&&backup.action!=='jump'){
     const dt=1/fps;warning=Math.max(0,warning-dt);caster.lightningPending.remaining=warning;
     g.reactToLightningTrick(backup,dt,.18);frames++;
    }
    let z=backup.z,vz=backup.vz,left=warning;
    while(left>1e-9){const dt=Math.min(1/fps,left);z+=vz*dt;vz-=1080*dt;left-=dt;}
    backup.z=z;g.resolveLightningTrick(caster);
    const event=g.events.at(-1);
    if(backup.action!=='jump'||z<20||target.stun!==0||event?.countered!==true)
     throw Error('Lightning CPU backup failed to counter at '+fps+' Hz on side '+side+': '+JSON.stringify({z,action:backup.action,stun:target.stun,event}));
    if(!(backup.magicReadCueTimer>=.48))throw Error('Successful Lightning backup JUMP did not show READ cue '+JSON.stringify({side,fps,cue:backup.magicReadCueTimer}));
    if(!(backup.magicReadCounterpressTimer>=.42)||(Number(target.magicReadCounterpressTimer)||0)>0)
     throw Error('Lightning follow-through was not assigned exclusively to the CPU backup '+JSON.stringify({side,fps,backup:backup.magicReadCounterpressTimer,target:target.magicReadCounterpressTimer}));
    backupCases.push({side,fps,frames,z,cueTimer:backup.magicReadCueTimer,counterpressTimer:backup.magicReadCounterpressTimer,
     targetWasMarked:true,countered:event.countered});
   }
   const humanActionCases=[];
   for(const side of [0,1])for(const action of ['jump','slide']){
    g.init({home:0,away:9,humans:2,mode:'quick'});g.matchState='paused';
    const caster=g.players.find(v=>v.t===side&&!v.keeper),target=g.players.find(v=>v.t===1-side&&v.i===3&&!v.keeper);
    if(!caster||!target)throw Error('Missing selected-human Lightning counter participants');
    for(const other of g.players)if(other.t===target.t&&other!==target&&!other.keeper){other.x=1000;other.y=1000;other.z=0;}
    const dir=side===0?1:-1;
    Object.assign(caster,{x:640,y:360,dx:dir,dy:0,face:dir,z:0,stun:0,fatigue:0,magicReadyAt:0,lightningPending:null});
    caster.src={...caster.src,role:'FW',magicTrick:'lightning',statsVerified:true,dribbling:85};
    // Lightning requires a verified FW tier; match the complete six-stat profile above.
    for(const key of ['shootAccuracy','shootPower','dribbling','speedRating','agility','heading'])caster.src[key]=85;
    Object.assign(target,{x:640+dir*50,y:360,z:action==='jump'?48:0,stun:0,down:false,invuln:0,action,actionTimer:.3,
     face:-dir,dx:-dir,dy:0,moveVX:-dir*120,moveVY:0,shotImpactKnockdownPending:0,shotImpactKnockdownTimer:0,shotImpactRiseTimer:0,
     magicReadCueTimer:0,magicReadCounterpressTimer:0});
    Object.assign(target.src,{defence:20});g.controlled[1-side]=target.i;g.ball.owner=caster;g.ball.x=caster.x;g.ball.y=caster.y;g.ball.z=0;g.clock=4;
    const started=g.tryMagicTrick(caster);
    if(!started||caster.lightningPending?.target!==target||caster.lightningPending?.backup){
     const pending=caster.lightningPending;
     const nearby=g.players.filter(v=>v.t===target.t&&!v.keeper).map(v=>({id:v.src?.id,i:v.i,x:v.x,y:v.y,
      distance:Math.hypot(v.x-caster.x,v.y-caster.y),action:v.action,actionTimer:v.actionTimer,z:v.z,
      stun:v.stun,down:v.down,invuln:v.invuln,magicReadCueTimer:v.magicReadCueTimer}));
     throw Error('Lightning did not retain the already-countering selected human '+JSON.stringify({
      side,action,started,matchState:g.matchState,clock:g.clock,ownerIsCaster:g.ball.owner===caster,
      caster:{team:caster.t,id:caster.src?.id,magicTrick:caster.src?.magicTrick,stun:caster.stun,
       magicReadyAt:caster.magicReadyAt,pending:!!caster.lightningPending},
      expectedTarget:{team:target.t,id:target.src?.id,i:target.i,action:target.action,
       actionTimer:target.actionTimer,z:target.z,stun:target.stun,invuln:target.invuln},
      pendingTarget:pending?.target?.src?.id||null,pendingBackup:pending?.backup?.src?.id||null,nearby
     }));
    }
    caster.lightningPending.remaining=0;g.resolveLightningTrick(caster);const event=g.events.at(-1);
    if(event?.countered!==true||target.magicReadCueTimer<.48||(Number(target.magicReadCounterpressTimer)||0)>0||g.ball.owner!==caster)throw Error('Selected-human Lightning '+action+' counter cue failed '+JSON.stringify({side,action,event,cue:target.magicReadCueTimer,timer:target.magicReadCounterpressTimer}));
    humanActionCases.push({side,action,cue:target.magicReadCueTimer,counterpress:target.magicReadCounterpressTimer,countered:event.countered});
   }
   return {cases,backupCases,humanActionCases,actionButtons:document.querySelectorAll('#touchButtons button[data-act]').length};
  }''')
  assert len(result['cases'])==6 and len(result['backupCases'])==6 and len(result['humanActionCases'])==4,(label,result)
  for case in result['humanActionCases']:
   assert case['countered'] is True and case['cue']>=.48 and case['counterpress']==0,(label,'selected-human Lightning action counter cue',case)
  for case in result['cases']:
   assert case['distance']<95,(label,'Lightning warning fixture must stay inside the real cast radius',case)
   assert case['action']=='jump' and case['warning']>0,(label,'CPU failed to start its timely Lightning evasion',case)
   assert case['cueTimer']>=.48,(label,'successful Lightning JUMP must show the READ cue while airborne',case)
   assert case['zAtResolve']>=20,(label,'CPU jump did not reach Lightning airborne-counter height before impact',case)
  assert result['actionButtons']==4,(label,'four-button grammar changed',result)
  assert not errors,(label,errors)
  print('MAGIC_LIGHTNING_AI_COUNTER_BROWSER_PASS',label,result,flush=True)
  context.close()
 browser.close()
