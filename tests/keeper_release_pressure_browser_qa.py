#!/usr/bin/env python3
"""Real-engine keeper release pressure: reachable closers force a punt; distant/retreating markers do not."""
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
        page.wait_for_function('!!window.SupermagicFootball?.game')
        result=page.evaluate("""() => {
            const game=SupermagicFootball.game,rows=[];
            const run=(side,name,startY,moveY)=>{
                game.init({home:0,away:9,mode:'quick',humans:0,options:{...game.options,weather:'Clear'}});
                game.matchState='play';
                const field={x:150,y:155,w:2260.8,h:1220};
                const dir=side===0?1:-1,keeper=game.player(side,0),
                    receiver=game.player(side,1),opponent=game.player(1-side,3);
                const x=side===0?field.x+80:field.x+field.w-80,y=field.y+field.h*.5;
                for(const p of game.players)Object.assign(p,{down:true,stun:0,invuln:0,z:0,
                    action:'idle',actionTimer:0,moveVX:0,moveVY:0,vx:0,vy:0,dx:0,dy:0,
                    slideTimer:0,shotImpactKnockdownPending:0,shotImpactKnockdownTimer:0,
                    shotImpactRiseTimer:0});
                Object.assign(keeper,{x,y,keeper:true,down:false,stun:0,invuln:0,z:0,cd:0,
                    action:'idle',actionTimer:0,keeperHold:0});
                Object.assign(receiver,{x:x+dir*540,y:y-260,keeper:false,down:false,stun:0,
                    invuln:0,z:0,action:'idle',actionTimer:0,firstTouchControlTimer:0});
                Object.assign(opponent,{x,y:y+startY,keeper:false,down:false,stun:0,invuln:0,z:0,
                    action:'run',actionTimer:0,moveVX:0,moveVY:moveY,vx:0,vy:moveY,
                    dx:0,dy:Math.sign(moveY)});
                Object.assign(game.ball,{owner:keeper,x,y,z:0,vx:0,vy:0,vz:0,pass:false,
                    passTarget:null,shot:null,strike:null,ordinaryShot:false});
                game.clock=4;
                const events=[];game.onEvent=event=>events.push(event);
                const distributed=game.distributeKeeper(keeper,'short');
                const event=events.find(item=>item.type==='keeperDistribution');
                return {side,name,distributed,mode:event?.mode,target:event?.target,
                    buttons:document.querySelectorAll('#touchButtons button[data-act="pass"],#touchButtons button[data-act="shoot"],'+
                    '#touchButtons button[data-act="dribble"],#touchButtons button[data-act="jump"]').length};
            };
            for(const side of [0,1]){
                rows.push(run(side,'stationary-130',130,0));
                rows.push(run(side,'closing-150',150,-300));
                rows.push(run(side,'retreating-130',130,250));
            }
            return {rows,teams:SupermagicFootball.teams.length};
        }""")
        assert result['teams']>=223,(kind,result)
        assert len(result['rows'])==6,(kind,result)
        for row in result['rows']:
            assert row['distributed'] is True,(kind,row)
            assert row['buttons']==4,(kind,row)
            expected='long' if row['name']=='closing-150' else 'short'
            assert row['mode']==expected,(kind,row)
        assert not errors,(kind,errors)
        print('PASS',kind,'keeper release reach, turn-aware closer, retreating fallback, both goals and four actions',flush=True)
        ctx.close()
    browser.close()
