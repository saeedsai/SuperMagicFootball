#!/usr/bin/env python3
"""Real-engine desktop and simulated-touch acceptance for goal-facing support-run selection."""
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
        ctx=browser.new_context(
            viewport={'width':1280,'height':720} if kind=='desktop' else {'width':844,'height':390},
            is_mobile=kind!='desktop',has_touch=kind!='desktop')
        page=ctx.new_page();errors=[]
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
        page.wait_for_function('!!window.SupermagicFootball?.game')
        result=page.evaluate("""() => {
            const game=SupermagicFootball.game,rows=[],firstTouchRows=[];
            for(const team of [0,1]){
                game.init({home:0,away:1,mode:'quick',humans:0});
                const dir=team===0?1:-1,carrier=game.player(team,3),
                    turned=game.player(team,4),facing=game.player(team,5);
                const x=150+2260.8*.5,y=155+1220*.5;
                for(const p of game.players)if(![carrier,turned,facing].includes(p)){
                    Object.assign(p,{down:true,stun:1.1,invuln:1.1,z:0,action:'idle',actionTimer:0});
                }
                Object.assign(carrier,{x,y,down:false,stun:0,invuln:0,z:0,action:'idle',actionTimer:0,
                    face:dir,dx:0,dy:0,moveVX:0,moveVY:0,homeX:x,homeY:y});
                const sentinel={x:x-dir*240,y:y+220};
                for(const [p,face] of [[turned,-dir],[facing,dir]]){
                    Object.assign(p,{x:x+dir*50,y,down:false,stun:0,invuln:0,z:0,action:'idle',actionTimer:0,
                        face,dx:0,dy:0,moveVX:0,moveVY:0,homeX:x+dir*50,homeY:y,
                        aiAssistTarget:null,aiGiveAndGoRun:null,aiFirstTouchTarget:null,
                        aiTimer:1,aiTarget:{...sentinel},comboCooldown:10,magicReadyAt:10,trickCd:10});
                }
                Object.assign(game.ball,{owner:carrier,x,y,z:0,vx:0,vy:0,vz:0,pass:false,shot:null,strike:null});
                game.clock=5;
                game.driveAI(facing,1/60);
                rows.push({team,dir,carrier:{x,y},target:facing.aiTarget,sentinel});
            }
            const turnRows=[];
            for(const team of [0,1]){
                for(const agility of [100,1]){
                    game.init({home:0,away:1,mode:'quick',humans:0});
                    const dir=team===0?1:-1,carrier=game.player(team,3),
                        runner=game.player(team,4),marker=game.player(1-team,3);
                    const x=1280.4,y=765;
                    for(const p of game.players)if(![carrier,runner,marker].includes(p)){
                        Object.assign(p,{down:true,stun:1.1,invuln:1.1,z:0,action:'idle',actionTimer:0});
                    }
                    Object.assign(carrier,{x,y,down:false,stun:0,invuln:0,z:0,action:'idle',actionTimer:0,
                        face:dir,dx:dir,dy:0,moveVX:0,moveVY:0,homeX:x,homeY:y,
                        aiAssistTarget:null,aiGiveAndGoRun:null,aiFirstTouchTarget:null});
                    Object.assign(runner,{x:x+dir*50,y,down:false,stun:0,invuln:0,z:0,action:'idle',actionTimer:0,
                        face:dir,dx:0,dy:0,moveVX:0,moveVY:0,homeX:x+dir*50,homeY:y,
                        aiAssistTarget:null,aiGiveAndGoRun:null,aiFirstTouchTarget:null,
                        aiTimer:1,aiTarget:null,comboCooldown:10,magicReadyAt:10,trickCd:10});
                    Object.assign(marker,{x:x+dir*80,y:y+20,down:false,stun:0,invuln:0,z:0,
                        action:'idle',actionTimer:0,slideTimer:0,moveVX:dir*300,moveVY:300,dx:dir,dy:-1,
                        src:{...marker.src,agility}});
                    Object.assign(game.ball,{owner:carrier,x,y,z:0,vx:0,vy:0,vz:0,pass:false,shot:null,strike:null});
                    game.clock=5;
                    game.driveAI(runner,1/60);
                    turnRows.push({team,dir,agility,carrier:{x,y},target:runner.aiTarget});
                }
            }
            const momentumRows=[];
            const momentumScenario=(team,profiles,selectedIndex=0,blockUpper=false)=>{
                game.init({home:0,away:1,mode:'quick',humans:0});
                const dir=team===0?1:-1,carrier=game.player(team,3),
                    runners=profiles.map((_,index)=>game.player(team,4+index)),
                    blocker=blockUpper?game.player(1-team,3):null;
                const x=1280.4,y=765,active=[carrier,...runners,...(blocker?[blocker]:[])],
                    sentinel={x:x-dir*240,y:y+220};
                for(const p of game.players)if(!active.includes(p)){
                    Object.assign(p,{down:true,stun:1.1,invuln:1.1,z:0,action:'idle',actionTimer:0});
                }
                Object.assign(carrier,{x,y,down:false,stun:0,invuln:0,z:0,action:'idle',actionTimer:0,
                    face:dir,dx:0,dy:0,moveVX:0,moveVY:0,homeX:x,homeY:y,aiAssistTarget:null});
                profiles.forEach((profile,index)=>{
                    const p=runners[index];
                    Object.assign(p,{x:x+dir*50,y,down:false,stun:0,invuln:0,z:0,action:'idle',actionTimer:0,
                        slideTimer:0,face:dir,dx:profile.dx,dy:profile.dy,
                        moveVX:profile.vx,moveVY:profile.vy,homeX:x+dir*50,homeY:y,
                        aiAssistTarget:null,aiGiveAndGoRun:null,aiFirstTouchTarget:null,
                        aiTimer:1,aiTarget:{...sentinel},comboCooldown:10,magicReadyAt:10,trickCd:10});
                    p.src={...p.src,agility:profile.agility??50};
                });
                if(blocker)Object.assign(blocker,{x:x+dir*160,y:y-112,down:false,stun:0,invuln:0,z:0,
                    action:'idle',actionTimer:0,slideTimer:0,moveVX:0,moveVY:0,dx:0,dy:0});
                Object.assign(game.ball,{owner:carrier,x,y,z:0,vx:0,vy:0,vz:0,pass:false,
                    passTarget:null,shot:null,strike:null,ordinaryShot:false});
                game.clock=5;game.matchState='play';
                game.driveAI(runners[selectedIndex],1/60);
                return {team,dir,carrier:{x,y},target:runners[selectedIndex].aiTarget,
                    expectedY:blockUpper?y+112:y, sentinel};
            };
            for(const team of [0,1]){
                const dir=team===0?1:-1;
                for(const lane of [-1,1]){
                    momentumRows.push({...momentumScenario(team,[
                        {vx:0,vy:lane*220,dx:0,dy:lane,agility:80},
                        {vx:0,vy:0,dx:0,dy:0,agility:50}
                    ]),expectedY:765+lane*112,case:'lane-'+lane});
                }
                momentumRows.push({...momentumScenario(team,[
                    {vx:dir*150,vy:0,dx:dir,dy:-1,agility:1},
                    {vx:dir*150,vy:0,dx:dir,dy:-1,agility:100}
                ],1),expectedY:765-112,case:'agility'});
                momentumRows.push({...momentumScenario(team,[
                    {vx:0,vy:220,dx:0,dy:0,agility:80},
                    {vx:0,vy:0,dx:0,dy:0,agility:50}
                ]),expectedY:765-112,case:'neutral'});
                momentumRows.push({...momentumScenario(team,[
                    {vx:0,vy:220,dx:NaN,dy:Infinity,agility:80},
                    {vx:0,vy:0,dx:0,dy:0,agility:50}
                ]),expectedY:765-112,case:'invalid'});
                momentumRows.push({...momentumScenario(team,[
                    {vx:0,vy:74.9,dx:0,dy:1,agility:80},
                    {vx:0,vy:0,dx:0,dy:0,agility:50}
                ]),expectedY:765-112,case:'slow'});
                // Isolate the primary support runner; two eligible runners invoke the separate third-man role.
                momentumRows.push({...momentumScenario(team,[
                    {vx:0,vy:220,dx:0,dy:-1,agility:80}
                ],0,true),expectedY:765+112,case:'blocked-upper'});
            }
            for(const team of [0,1]){
                game.init({home:0,away:1,mode:'quick',humans:0});
                const dir=team===0?1:-1,carrier=game.player(team,3),
                    settling=game.player(team,4),ready=game.player(team,5);
                const x=1280.4,y=765,active=[carrier,settling,ready],
                    settlingSentinel={x:x-dir*240,y:y+220},
                    readySentinel={x:x-dir*240,y:y+220};
                for(const p of game.players)if(!active.includes(p)){
                    Object.assign(p,{down:true,stun:1.1,invuln:1.1,z:0,action:'idle',actionTimer:0});
                }
                Object.assign(carrier,{x,y,down:false,stun:0,invuln:0,z:0,action:'idle',actionTimer:0,
                    face:dir,dx:0,dy:0,moveVX:0,moveVY:0,homeX:x,homeY:y});
                Object.assign(settling,{x:x+dir*50,y,down:false,stun:0,invuln:0,z:0,
                    action:'idle',actionTimer:0,slideTimer:0,firstTouchControlTimer:.18,
                    face:dir,dx:0,dy:0,moveVX:0,moveVY:0,homeX:x+dir*50,homeY:y,
                    aiAssistTarget:null,aiGiveAndGoRun:null,aiFirstTouchTarget:null,
                    aiTimer:1,aiTarget:{...settlingSentinel},comboCooldown:10,magicReadyAt:10,trickCd:10});
                Object.assign(ready,{x:x+dir*80,y,down:false,stun:0,invuln:0,z:0,
                    action:'idle',actionTimer:0,slideTimer:0,firstTouchControlTimer:0,
                    face:dir,dx:0,dy:0,moveVX:0,moveVY:0,homeX:x+dir*80,homeY:y,
                    aiAssistTarget:null,aiGiveAndGoRun:null,aiFirstTouchTarget:null,
                    aiTimer:1,aiTarget:{...readySentinel},comboCooldown:10,magicReadyAt:10,trickCd:10});
                Object.assign(game.ball,{owner:carrier,x,y,z:0,vx:0,vy:0,vz:0,pass:false,
                    passTarget:null,shot:null,strike:null,ordinaryShot:false});
                game.clock=5;game.matchState='play';
                game.driveAI(ready,1/60);
                firstTouchRows.push({team,dir,carrier:{x,y},settlingTarget:settling.aiTarget,
                    settlingSentinel,readyTarget:ready.aiTarget,readySentinel});
            }
            return {rows,turnRows,momentumRows,firstTouchRows,buttons:document.querySelectorAll(
                '#touchButtons button[data-act="pass"],#touchButtons button[data-act="shoot"],'+
                '#touchButtons button[data-act="dribble"],#touchButtons button[data-act="jump"]').length};
        }""")
        assert result['buttons']==4,(kind,result)
        for row in result['rows']:
            target=row['target']
            assert target and target['x']!=row['sentinel']['x'],(kind,row)
            assert abs(target['x']-(row['carrier']['x']+row['dir']*160))<1e-6,(kind,row)
            assert abs(abs(target['y']-row['carrier']['y'])-112)<1e-6,(kind,row)
        for row in result['turnRows']:
            target=row['target']
            expected=row['carrier']['y']+112 if row['agility']==100 else row['carrier']['y']-112
            assert target and abs(target['y']-expected)<1e-6,(kind,row,expected)
        for row in result['momentumRows']:
            target=row['target']
            assert target and abs(target['y']-row['expectedY'])<1e-6,(kind,row)
            assert abs(target['x']-(row['carrier']['x']+row['dir']*160))<1e-6,(kind,row)
        assert len(result['firstTouchRows'])==2,(kind,result)
        for row in result['firstTouchRows']:
            assert row['settlingTarget']==row['settlingSentinel'],(kind,'settling receiver must not be assigned the support run',row)
            target=row['readyTarget']
            assert target and target!=row['readySentinel'],(kind,'ready teammate should receive the support run',row)
            assert abs(target['x']-(row['carrier']['x']+row['dir']*160))<1e-6,(kind,row)
            assert abs(target['y']-(row['carrier']['y']-112))<1e-6,(kind,row)
        assert not errors,(kind,errors)
        print('PASS',kind,'goal-facing, Agility-aware and momentum-aware support lanes in both directions; four actions unchanged',flush=True)
        ctx.close()
    browser.close()
