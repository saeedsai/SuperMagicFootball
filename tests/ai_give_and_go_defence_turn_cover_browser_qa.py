"""Actual GameEngine acceptance for Agility-aware give-and-go defensive cover."""
from pathlib import Path
from playwright.sync_api import sync_playwright

ROOT=Path(__file__).resolve().parents[1]
fixture=(ROOT/'tests/.generated/play.html').read_text(encoding='utf-8')
html=fixture.split('<script type="module">',1)[0]+'</body></html>'
js=fixture.split('<script type="module">',1)[1].split('</script>',1)[0]

SCENARIO=r"""() => {
 const g=window.SupermagicFootball?.game;
 if(!g||!Array.isArray(g.players)||!g.driveAI)throw Error('live GameEngine unavailable');
 const F={x:150,y:155,w:2260.8,h:1220},rows=[],flightRows=[];
 for(const team of [0,1])for(const agility of [100,1]){
  g.init({home:0,away:1,mode:'quick',humans:0,options:{weather:'Clear'}});
  const dir=team===0?1:-1,defendingTeam=1-team;
  const carrier=g.players.find(p=>p.t===team&&p.i===3);
  const runner=g.players.find(p=>p.t===team&&p.i===4);
  const primary=g.players.find(p=>p.t===defendingTeam&&!p.keeper&&p.i===3);
  const support=g.players.find(p=>p.t===defendingTeam&&!p.keeper&&p.i===4);
  if(!carrier||!runner||!primary||!support)throw Error('give-and-go cover players unavailable');
  const x=F.x+F.w*.52,y=F.y+F.h*.5,target={x:x+dir*132,y:y+104};
  for(const p of g.players)if(p!==carrier&&p!==runner&&p!==primary&&p!==support)
   Object.assign(p,{down:true,stun:0,z:0,action:'idle',actionTimer:0,slideTimer:0});
  Object.assign(carrier,{x,y,down:false,stun:0,z:0,action:'idle',actionTimer:0,slideTimer:0,
   moveVX:dir*180,moveVY:0,dx:0,dy:1,face:dir,aiAssistTarget:null});
  carrier.src={...carrier.src,agility};
  Object.assign(runner,{x:target.x,y:target.y,down:false,stun:0,z:0,action:'idle',
   actionTimer:0,slideTimer:0,moveVX:0,moveVY:0,dx:0,dy:0,aiAssistTarget:null,
   aiGiveAndGoRun:{receiverId:carrier.src.id,target,expires:2}});
  Object.assign(primary,{x:x+dir*28,y,down:false,stun:0,z:0,action:'idle',actionTimer:0,
   slideTimer:0,moveVX:0,moveVY:0,aiAssistTarget:null,aiTimer:0,aiTarget:null});
  Object.assign(support,{x:x+dir*82,y:y+25,down:false,stun:0,z:0,action:'idle',actionTimer:0,
   slideTimer:0,moveVX:0,moveVY:0,aiAssistTarget:null,aiTimer:0,aiTarget:null});
  Object.assign(g.ball,{owner:carrier,attacker:team,x,y,z:0,vx:0,vy:0,vz:0,pass:false,
   passTeam:null,passTarget:null,shot:null,strike:null,ordinaryShot:false,age:0,canCollect:0});
  g.clock=1;g.matchState='play';
  g.driveAI(support,1/60);
  if(!support.aiTarget||![support.aiTarget.x,support.aiTarget.y].every(Number.isFinite))
   throw Error('second defender did not receive a live return-lane target '+JSON.stringify({team,agility}));
  rows.push({team,agility,target:{x:support.aiTarget.x,y:support.aiTarget.y}});
 }
 for(const team of [0,1]){
  const high=rows.find(v=>v.team===team&&v.agility===100);
  const low=rows.find(v=>v.team===team&&v.agility===1);
  if(!(high.target.y>low.target.y+1.5))
   throw Error('second defender did not follow the carrier turn for team '+team+' '+JSON.stringify({high,low}));
 }
 for(const team of [0,1]){
  g.init({home:0,away:1,mode:'quick',humans:0,options:{weather:'Clear'}});
  g.cpuLevel=()=>4;
  const dir=team===0?1:-1,defendingTeam=1-team;
  const receiver=g.players.find(p=>p.t===team&&p.i===3);
  const runner=g.players.find(p=>p.t===team&&p.i===4);
  const primary=g.players.find(p=>p.t===defendingTeam&&!p.keeper&&p.i===3);
  const support=g.players.find(p=>p.t===defendingTeam&&!p.keeper&&p.i===4);
  if(!receiver||!runner||!primary||!support)throw Error('give-and-go flight defenders unavailable');
  const x=F.x+F.w*.52,y=F.y+F.h*.5,target={x:x+dir*132,y:y+104};
  for(const p of g.players)if(p!==receiver&&p!==runner&&p!==primary&&p!==support)
   Object.assign(p,{down:true,stun:0,z:0,action:'idle',actionTimer:0,slideTimer:0});
  Object.assign(receiver,{x,y,down:false,stun:0,invuln:0,z:0,action:'idle',actionTimer:0,
   slideTimer:0,moveVX:0,moveVY:0,aiTimer:0,aiTarget:null});
  Object.assign(runner,{x:target.x,y:target.y,down:false,stun:0,invuln:0,z:0,
   action:'idle',actionTimer:0,slideTimer:0,moveVX:0,moveVY:0,aiTimer:0,aiTarget:null,
   aiAssistTarget:null,aiGiveAndGoRun:{receiverId:receiver.src.id,target,expires:2}});
  const ballX=x-dir*30;
  Object.assign(primary,{x:ballX+dir*25,y,down:false,stun:0,invuln:0,z:0,
   action:'idle',actionTimer:0,slideTimer:0,moveVX:0,moveVY:0,aiTimer:0,aiTarget:null,aiAssistTarget:null});
  const expected={x:x+dir*132*.56,y:y+104*.56};
  Object.assign(support,{x:expected.x,y:expected.y,down:false,stun:0,invuln:0,z:0,
   action:'idle',actionTimer:0,slideTimer:0,moveVX:0,moveVY:0,aiTimer:0,aiTarget:null,aiAssistTarget:null});
  Object.assign(g.ball,{owner:null,attacker:team,lastTouchTeam:team,pass:true,passTeam:team,
   passTarget:receiver.src.id,x:ballX,y,z:0,vx:dir*650,vy:0,vz:0,age:.08,
   shot:null,strike:null,ordinaryShot:false,canCollect:0});
  g.clock=1;g.matchState='play';
  g.driveAI(support,1/60);g.driveAI(primary,1/60);
  const actual=support.aiTarget,primaryTarget=primary.aiTarget;
  flightRows.push({team,actual,expected,primaryTarget,ball:{x:ballX,y}});
 }
 for(const row of flightRows){
  if(!row.actual||Math.hypot(row.actual.x-row.expected.x,row.actual.y-row.expected.y)>1.5)
   throw Error('second defender did not screen the return lane during pass flight '+JSON.stringify(row));
  if(!row.primaryTarget||Math.hypot(row.primaryTarget.x-row.ball.x,row.primaryTarget.y-row.ball.y)>120)
   throw Error('primary presser abandoned the live pass during one-two flight '+JSON.stringify(row));
 }
 return {rows,flightRows,teams:[0,1],agility:[100,1],actualEngine:true};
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
  assert len(result['rows'])==4,result
  assert not errors,errors
  results.append({'profile':kind,**result,'pageErrors':errors})
  context.close()
 browser.close()
 print({'profiles':results})
