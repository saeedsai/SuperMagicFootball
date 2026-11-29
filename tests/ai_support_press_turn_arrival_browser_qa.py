#!/usr/bin/env python3
"""Actual-GameEngine desktop/simulated-touch acceptance for support-defender turn arrival."""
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
        page.wait_for_function('!!window.SupermagicFootball?.game?.driveAI')
        result=page.evaluate("""() => {
            const game=SupermagicFootball.game,rows=[];
            const run=(team,turning,selected)=>{
                game.init({home:0,away:1,mode:'quick',humans:0});
                const attackDir=team===0?-1:1,ballX=1280.4,ballY=765;
                const receiver=game.player(1-team,3),primary=game.player(team,3),
                    high=game.player(team,4),low=game.player(team,5);
                const active=[receiver,primary,high,low];
                for(const p of game.players)if(!active.includes(p)){
                    Object.assign(p,{down:true,stun:1.1,invuln:1.1,z:0,action:'idle',actionTimer:0});
                }
                const expected={x:ballX+attackDir*208.4,y:ballY+18};
                Object.assign(receiver,{x:ballX+attackDir*280,y:ballY+100,z:0,down:false,stun:0,
                    invuln:0,action:'idle',actionTimer:0,moveVX:0,moveVY:0,dx:0,dy:0,
                    firstTouchControlTimer:0,firstTouchPressure:0});
                Object.assign(primary,{x:ballX,y:ballY,z:0,down:false,stun:0,invuln:0,
                    action:'idle',actionTimer:0,moveVX:0,moveVY:0,dx:attackDir,dy:0,
                    aiTimer:0,aiTarget:null,aiDetour:null,aiAssistTarget:null});
                const motion=turning?
                    {moveVX:-attackDir*220,moveVY:0,dx:attackDir,dy:0}:
                    {moveVX:-attackDir*220,moveVY:0,dx:0,dy:0};
                const setCandidate=(p,offset,agility)=>Object.assign(p,{
                    x:expected.x-attackDir*offset,y:ballY,z:0,down:false,stun:0,invuln:0,
                    action:'idle',actionTimer:0,slideTimer:0,cd:0,homeX:2050,homeY:1180,
                    aiTimer:0,aiTarget:null,aiDetour:null,aiAssistTarget:null,aiGiveAndGoRun:null,
                    aiFirstTouchTarget:null,firstTouchControlTimer:0,firstTouchPressure:0,
                    ...motion,src:{...p.src,agility}
                });
                setCandidate(high,100,100);setCandidate(low,95,1);
                Object.assign(game.ball,{owner:null,x:ballX,y:ballY,z:0,vx:attackDir*500,vy:0,vz:0,
                    pass:true,attacker:1-team,passTeam:1-team,passTarget:receiver.src.id,age:.1,
                    shot:null,strike:null,ordinaryShot:false});
                game.clock=10;game.matchState='play';
                const chosen=selected==='high'?high:low;
                game.driveAI(chosen,.016);
                return {team,turning,selected,target:chosen.aiTarget,expected};
            };
            for(const team of [0,1]){
                rows.push(run(team,true,'high'),run(team,true,'low'),
                    run(team,false,'high'),run(team,false,'low'));
            }
            return {rows,buttons:document.querySelectorAll(
                '#touchButtons button[data-act="pass"],#touchButtons button[data-act="shoot"],'+
                '#touchButtons button[data-act="dribble"],#touchButtons button[data-act="jump"]').length,
                teams:SupermagicFootball.teams.filter(team=>
                    !['concept_demo','crown_royals_reference'].includes(team.group)).length};
        }""")
        assert result['buttons']==4 and result['teams']==223,(kind,result)
        for row in result['rows']:
            target=row['target'];assert target,(kind,row)
            gap=((target['x']-row['expected']['x'])**2+(target['y']-row['expected']['y'])**2)**.5
            shouldCover=(row['turning'] and row['selected']=='high') or (
                not row['turning'] and row['selected']=='low')
            if shouldCover:
                assert gap<50,(kind,row,gap)
            else:
                assert gap>70,(kind,row,gap)
        assert not errors,(kind,errors)
        print('PASS',kind,'support defender Agility-turn selection, neutral fallback, 223 teams and four actions',flush=True)
        ctx.close()
    browser.close()
