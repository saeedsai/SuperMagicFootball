#!/usr/bin/env python3
"""Desktop and simulated-touch acceptance for player-aware CPU slide choice."""
from pathlib import Path
from playwright.sync_api import sync_playwright

ROOT=Path(__file__).resolve().parents[1]
fixture=(ROOT/'tests/.generated/play.html').read_text(encoding='utf-8')
html=fixture.split('<script type="module">',1)[0]+'</body></html>'
js=fixture.split('<script type="module">',1)[1].split('</script>',1)[0]

with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path='/usr/bin/chromium',headless=True,
        args=['--no-sandbox','--disable-dev-shm-usage'])
    for kind in ('desktop','simulated-touch'):
        ctx=browser.new_context(viewport={'width':1280,'height':720} if kind=='desktop'
            else {'width':844,'height':390},is_mobile=kind!='desktop',has_touch=kind!='desktop')
        page=ctx.new_page()
        errors=[]
        page.on('pageerror',lambda exc:errors.append(str(exc)))
        page.set_content(html)
        page.evaluate("""() => {
            const values=new Map();
            Object.defineProperty(window,'localStorage',{configurable:true,value:{
                getItem:key=>values.get(key)||null,setItem:(key,value)=>values.set(key,String(value)),
                removeItem:key=>values.delete(key),clear:()=>values.clear()
            }});
        }""")
        page.add_script_tag(content=js,type='module')
        page.wait_for_function('!!window.SupermagicFootball?.game?.cpuTackleSlideChance && !!window.SupermagicFootball?.game?.defensiveTackleSlideBallSideRead')
        result=page.evaluate("""() => {
            const game=SupermagicFootball.game;
            const liveSlideAim=(team,agility,withLiveBall=true,carrierVY=200,slide=true,turnInput=true)=>{
                const match=new game.constructor({halfSeconds:120});
                match.init({home:0,away:1,mode:'quick',humans:0});
                const dir=team===0?1:-1,defender=match.player(team,3),carrier=match.player(1-team,3);
                Object.assign(defender,{x:1000,y:700,z:0,down:false,stun:0,invuln:0,cd:0,
                    moveVX:dir*220,moveVY:0,dx:dir,dy:0,face:dir});
                carrier.src={...(carrier.src||{}),agility};
                Object.assign(carrier,{x:1000+dir*55,y:700,z:0,down:false,stun:0,invuln:0,
                    moveVX:0,moveVY:carrierVY,dx:turnInput?dir:0,dy:0,action:'idle',actionTimer:0});
                Object.assign(match.ball,{owner:carrier,x:carrier.x-dir*17,y:carrier.y+20,z:12,
                    vx:0,vy:0,vz:0,pass:false,shot:null,strike:null,ordinaryShot:false});
                if(withLiveBall&&!match.defensivePokeBallSideRead(defender,carrier,match.ball))throw new Error('fixture ball must be exposed to the defender');
                match.spendStamina=()=>{};match.slideContact=()=>{};match.emit=()=>{};
                const originalRandom=Math.random;Math.random=()=>1;
                try{match.tackle(defender,slide,withLiveBall?match.ball:null);}
                finally{Math.random=originalRandom;}
                return slide?{x:defender.slideDX,y:defender.slideDY}:{x:defender.x-1000,y:defender.y-700};
            };
            const slideAgility={};
            for(const team of [0,1]){
                const elite=liveSlideAim(team,100),average=liveSlideAim(team,50),low=liveSlideAim(team,1);
                const missing=liveSlideAim(team,undefined),invalid=liveSlideAim(team,NaN);
                const bodyElite=liveSlideAim(team,100,false),bodyLow=liveSlideAim(team,1,false);
                const cappedElite=liveSlideAim(team,100,true,10000),cappedLow=liveSlideAim(team,1,true,10000);
                const elitePoke=liveSlideAim(team,100,true,200,false),lowPoke=liveSlideAim(team,1,true,200,false);
                const neutralElite=liveSlideAim(team,100,true,200,true,false),neutralLow=liveSlideAim(team,1,true,200,true,false);
                slideAgility[team]={elite,average,low,missing,invalid,bodyElite,bodyLow,cappedElite,cappedLow,elitePoke,lowPoke,neutralElite,neutralLow};
            }
            const slideRead=(team,agility,crossing=100,straight=false)=>{
                const dir=team===0?1:-1;
                const defender={t:team,x:1000,y:700,keeper:false,down:false,stun:0,invuln:0,z:0,
                    moveVX:dir*110,moveVY:0,dx:dir,dy:0,face:dir,src:{agility}};
                const carrier={t:1-team,x:1000+dir*60,y:700,keeper:false,down:false,stun:0,invuln:0,z:0,
                    moveVX:straight?dir*300:dir*40,moveVY:straight?0:crossing};
                const ball={owner:carrier,x:carrier.x-dir*17,y:carrier.y,z:12};
                return game.defensiveTackleSlideBallSideRead(defender,carrier,ball,160);
            };
            const slideTurnRead=(team,agility,input='turn')=>{
                const dir=team===0?1:-1;
                const defender={t:team,x:1000,y:700,keeper:false,down:false,stun:0,invuln:0,z:0,
                    moveVX:dir*40,moveVY:0,dx:dir,dy:0,face:dir,sprintCharge:.2,src:{agility:50}};
                const carrier={t:1-team,x:1000+dir*60,y:700,keeper:false,down:false,stun:0,invuln:0,z:0,
                    moveVX:0,moveVY:150,dx:input==='turn'?-dir:input==='invalid'?NaN:0,dy:0,src:{agility}};
                const ball={owner:carrier,x:carrier.x-dir*17,y:carrier.y+20,z:12};
                return game.defensiveTackleSlideBallSideRead(defender,carrier,ball,200);
            };
            const firstTouchTurnRead=(team,agility,steering='toward',retreating=false,movementAngle=100)=>{
                const match=new game.constructor({halfSeconds:120});
                match.init({home:0,away:1,mode:'quick',humans:0});
                match.matchState='play';match.clock=2;
                const dir=team===0?1:-1,defender=match.player(team,3),carrier=match.player(1-team,3);
                for(const q of match.players)if(q!==defender&&q!==carrier&&!q.keeper){q.down=true;q.stun=1;q.z=0;}
                const angle=movementAngle*Math.PI/180;
                Object.assign(defender,{x:1000,y:700,z:0,down:false,stun:0,invuln:0,cd:0,
                    action:'idle',actionTimer:0,slideTimer:0,aiTimer:0,aiTarget:null,aiAssistTarget:null,
                    moveVX:dir*220*Math.cos(angle),moveVY:220*Math.sin(angle),
                    dx:steering==='toward'?dir:steering==='backward'?-dir:steering==='invalid'?NaN:0,
                    dy:0,face:dir});
                defender.src={...(defender.src||{}),agility,speedRating:50,defence:85,aggression:85};
                Object.assign(carrier,{x:1000+dir*80,y:700,z:0,down:false,stun:0,invuln:0,
                    action:'idle',actionTimer:0,moveVX:retreating?dir*160:0,moveVY:0,dx:0,dy:0,
                    firstTouchControlTimer:.16,firstTouchPressure:.8,hideBallTimer:0});
                carrier.src={...(carrier.src||{}),dribbling:50,agility:50};
                Object.assign(match.ball,{owner:carrier,x:carrier.x-dir*17,y:carrier.y+20,z:12,
                    vx:0,vy:0,vz:0,pass:false,passTarget:null,shot:null,strike:null,ordinaryShot:false,
                    attacker:carrier.t,lastTouchTeam:carrier.t});
                match.playerSpeed=()=>200;
                const calls=[];match.tackle=(p,slide)=>{calls.push({slide:!!slide,player:p.src?.id});return true;};
                const originalRandom=Math.random;Math.random=()=>0;
                try{match.driveAI(defender,1/60);}finally{Math.random=originalRandom;}
                return calls.some(call=>call.slide);
            };
            const profile=(defence,aggression,fatigue=0)=>({fatigue,src:{
                id:'slide-profile-'+defence+'-'+aggression,role:'DF',defence,aggression
            }});
            const neutral=game.cpuTackleSlideChance(profile(50,50,0),.5,.24,.4);
            const low=game.cpuTackleSlideChance(profile(20,20,0),.5,.24,.4);
            const high=game.cpuTackleSlideChance(profile(90,90,0),.5,.24,.4);
            const primary=game.cpuTackleSlideChance(profile(50,50,0),.5,.17,.35);
            const halfFatigue=game.cpuTackleSlideChance(profile(50,50,.5),.5,.24,.4);
            const fullFatigue=game.cpuTackleSlideChance(profile(50,50,1),.5,.24,.4);
            const primaryFullFatigue=game.cpuTackleSlideChance(profile(50,50,1),.5,.17,.35);
            const invalidFatigue=game.cpuTackleSlideChance(profile(50,50,NaN),.5,.24,.4);
            const boundedLow=game.cpuTackleSlideChance(profile(1,1),0,-5,-2);
            const boundedHigh=game.cpuTackleSlideChance(profile(100,100),1,2,2);
            const canonicalTeams=SupermagicFootball.teams.filter(team=>
                !['concept_demo','crown_royals_reference'].includes(team.group)).length;
            return {neutral,low,high,primary,halfFatigue,fullFatigue,primaryFullFatigue,invalidFatigue,boundedLow,boundedHigh,
                slideHighRight:slideRead(0,100),slideAverageRight:slideRead(0,50),slideLowRight:slideRead(0,20),
                slideHighLeft:slideRead(1,100),slideAverageLeft:slideRead(1,50),slideLowLeft:slideRead(1,20),
                slideLowWideCut:slideRead(0,1,120),slideMissingAgility:slideRead(0,undefined),
                slideInvalidAgility:slideRead(1,NaN),slideStraightLow:slideRead(0,1,0,true),slideAgility,
                slideTurnChoice:Object.fromEntries([0,1].map(team=>[team,{
                    high:slideTurnRead(team,100),average:slideTurnRead(team,50),low:slideTurnRead(team,1),
                    neutral:slideTurnRead(team,1,'neutral'),invalidInput:slideTurnRead(team,1,'invalid'),
                    missingAgility:slideTurnRead(team,undefined)
                }])),
                firstTouchTurnReads:Object.fromEntries([0,1].map(team=>[team,{
                    elite:firstTouchTurnRead(team,100),average:firstTouchTurnRead(team,50),low:firstTouchTurnRead(team,1),
                    backward:firstTouchTurnRead(team,100,'backward'),neutral:firstTouchTurnRead(team,100,'neutral'),
                    invalid:firstTouchTurnRead(team,100,'invalid'),retreating:firstTouchTurnRead(team,100,'toward',true),
                    missing:firstTouchTurnRead(team,undefined)
                }])),
                buttons:document.querySelectorAll('#touchButtons button[data-act]').length,
                teams:canonicalTeams};
        }""")
        assert abs(result['neutral']-.44)<1e-9,(kind,result)
        assert abs(result['primary']-.345)<1e-9,(kind,result)
        assert result['low']<result['neutral']<result['high'],(kind,result)
        assert result['halfFatigue']<result['neutral'] and result['fullFatigue']<result['halfFatigue'],(kind,result)
        assert abs(result['halfFatigue']-.4025)<1e-9 and abs(result['fullFatigue']-.365)<1e-9,(kind,result)
        assert abs(result['primaryFullFatigue']-.27)<1e-9,(kind,result)
        assert abs(result['invalidFatigue']-result['neutral'])<1e-9,(kind,result)
        assert result['boundedLow']==.12 and result['boundedHigh']==.76,(kind,result)
        assert result['slideHighRight'] and result['slideHighLeft'],(kind,result)
        assert not result['slideAverageRight'] and not result['slideAverageLeft'],(kind,result)
        assert not result['slideLowRight'] and not result['slideLowLeft'],(kind,result)
        assert result['slideLowWideCut'] and result['slideStraightLow'],(kind,result)
        assert not result['slideMissingAgility'] and not result['slideInvalidAgility'],(kind,result)
        for team,read in result['slideTurnChoice'].items():
            assert not read['high'] and not read['average'],(kind,team,read)
            assert read['low'] and read['neutral'] and read['invalidInput'],(kind,team,read)
            assert not read['missingAgility'],(kind,team,read)
        for team,read in result['firstTouchTurnReads'].items():
            assert read['elite'],(kind,'high-Agility live turn should reach the first-touch slide window',team,read)
            for key in ('average','low','backward','neutral','invalid','retreating','missing'):
                assert not read[key],(kind,'conservative first-touch slide fallback',team,key,read)
        for team,read in result['slideAgility'].items():
            assert read['elite']['y']<read['average']['y']<read['low']['y'],(kind,team,read)
            direction=1 if int(team)==0 else -1
            assert direction*read['elite']['x']>direction*read['average']['x']>direction*read['low']['x'],(kind,team,read)
            for agility,sample in ((100,read['neutralElite']),(1,read['neutralLow'])):
                horizon=max(.07,min(.10,.085+(50-agility)*.0003))
                expected_x=direction*38
                expected_y=20+200*horizon
                expected_length=(expected_x**2+expected_y**2)**.5
                assert abs(sample['x']-expected_x/expected_length)<1e-12 and abs(sample['y']-expected_y/expected_length)<1e-12,(kind,team,read)
            assert abs(read['missing']['y']-read['average']['y'])<1e-12,(kind,team,read)
            assert abs(read['invalid']['y']-read['average']['y'])<1e-12,(kind,team,read)
            assert abs(read['bodyElite']['y']-read['bodyLow']['y'])<1e-12,(kind,team,read)
            assert abs(read['cappedElite']['y']-read['cappedLow']['y'])<1e-12,(kind,team,read)
            assert abs(read['elitePoke']['y']-read['lowPoke']['y'])<1e-12,(kind,team,read)
        assert result['buttons']==4,(kind,result)
        assert result['teams']==223,(kind,result)
        assert not errors,(kind,errors)
        print('PASS',kind,'player-aware slide choice, neutral baseline, bounds, four actions and 223 teams',flush=True)
        ctx.close()
    browser.close()
