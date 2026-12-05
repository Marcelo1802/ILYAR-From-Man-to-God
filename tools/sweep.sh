#!/bin/bash
# uso: ./sweep.sh FASE PREFIXO x1 x2 ...
F=$1; PF=$2; shift 2
(curl -s -o /dev/null localhost:8765/test.html || (setsid nohup python3 -m http.server 8765 >/tmp/srv.log 2>&1 < /dev/null & sleep 1))
args=("__dbg.start(); __dbg.setState('pause'); window.G2=(x)=>{const D=__dbg,P=D.player; let best=null; for(const s of D.solids){ if(s.active===false) continue; if(s.x0<=x&&s.x1>=x&&s.y1<50&&(!best||s.y1>best.y1)) best=s; } const y=best?best.y1:5; P.hp=P.maxHp; P.dead=false; if(P.state==='dead') P.setState('normal'); D.tp(x,y); P.inv=999; D.sim(45); D.tp(x,y); D.sim(15); return x+':'+y;}; 1")
for x in "$@"; do args+=("G2($x)" WAIT350 "SHOT${PF}_$x"); done
URL="http://localhost:8765/test.html?fase=$F" timeout 400 python3 probe.py "${args[@]}" 2>&1 | grep '>>\|ERROR' | tr '\n' ' '; echo
cd shots && python3 - "$PF" "$@" <<'PY'
import sys
from PIL import Image, ImageDraw
pf=sys.argv[1]; xs=sys.argv[2:]
cols=3; W,H=640,360; rows=(len(xs)+cols-1)//cols
out=Image.new('RGB',(cols*W,rows*H))
for i,x in enumerate(xs):
    try: im=Image.open(f'{pf}_{x}.png').resize((W,H))
    except Exception: continue
    d=ImageDraw.Draw(im); d.rectangle((0,0,60,22),fill='black'); d.text((5,5),'x='+x,fill='white')
    out.paste(im,((i%cols)*W,(i//cols)*H))
out.save(f'sheet_{pf}.png')
PY
