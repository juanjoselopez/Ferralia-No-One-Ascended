"""Herramientas del estilo nuevo: planos de color duros, sin suavizado, a tamaño real."""
from math import sin,cos,pi
import numpy as np
from PIL import Image, ImageDraw
W,H,S=72,64,8
def hx(s): s=s.lstrip('#'); return tuple(int(s[i:i+2],16) for i in (0,2,4))
def R(*c): return [hx(x) for x in c]
INK=hx('#1A1228')
def grow(a):
    g=a.copy(); g[1:]|=a[:-1]; g[:-1]|=a[1:]; g[:,1:]|=a[:,:-1]; g[:,:-1]|=a[:,1:]; return g
def smooth(pts,n=10):
    """Curva suave que pasa por los puntos (x, y, grosor)."""
    p=[pts[0]]+list(pts)+[pts[-1]]; out=[]
    for i in range(1,len(p)-2):
        for k in range(n):
            t=k/n; out.append(tuple(.5*(2*b+(c-a)*t+(2*a-5*b+4*c-d)*t*t+(3*b-a-3*c+d)*t**3) for a,b,c,d in zip(p[i-1],p[i],p[i+1],p[i+2])))
    return out+[pts[-1]]
def cp(*p): return ('c',list(p))
def el(x,y,rx,ry=None): return ('e',x,y,rx,ry or rx)
def at(shape,dx,dy,rot=0,ox=0,oy=0):
    def f(x,y):
        x,y=x-ox,y-oy; return ox+x*cos(rot)+y*sin(rot)+dx, oy-x*sin(rot)+y*cos(rot)+dy
    if isinstance(shape,tuple) and shape[0]=='c': return ('c',[(*f(x,y),r) for x,y,r in shape[1]])
    if isinstance(shape,tuple) and shape[0]=='e': return ('e',*f(shape[1],shape[2]),shape[3],shape[4])
    return [f(x,y) for x,y in shape]
class C:
    def __init__(s): s.px=np.zeros((H,W,4),np.uint8); s.d=(0,0,0,0,0)
    def move(s,dx=0,dy=0,rot=0,ox=0,oy=0): s.d=(dx,dy,rot,ox,oy)
    def m(s,*shapes):
        im=Image.new('L',(W*S,H*S)); d=ImageDraw.Draw(im)
        for sh in shapes:
            sh=at(sh,*s.d)
            if isinstance(sh,tuple) and sh[0]=='e':
                _,x,y,rx,ry=sh; d.ellipse([(x-rx)*S,(y-ry)*S,(x+rx)*S,(y+ry)*S],fill=255)
            elif isinstance(sh,tuple):
                q=sh[1]
                for (x1,y1,r1),(x2,y2,r2) in zip(q,q[1:]):
                    for t in np.linspace(0,1,14 if len(q)>8 else 40):
                        x,y,r=x1+(x2-x1)*t,y1+(y2-y1)*t,max(.05,r1+(r2-r1)*t); d.ellipse([(x-r)*S,(y-r)*S,(x+r)*S,(y+r)*S],fill=255)
            else: d.polygon([(x*S,y*S) for x,y in sh],fill=255)
        return np.asarray(im.resize((W,H),Image.Resampling.BOX))>=128
    def part(s,ramp,*shapes,line=True,base=3):
        mask=shapes[0] if isinstance(shapes[0],np.ndarray) else s.m(*shapes)
        if line: s.px[grow(mask)&~mask&(s.px[...,3]>0)]=(*ramp[0],255)
        s.px[mask]=(*ramp[base],255); return mask
    def on(s,ramp,i,clip,*shapes): s.px[clip&s.m(*shapes)]=(*ramp[i],255)
    def dot(s,x,y,col,w=1,h=1):
        x,y=round(x+s.d[0]),round(y+s.d[1]); s.px[y:y+h,x:x+w]=(*col,255)
    def done(s):
        a=s.px[...,3]>0; s.px[grow(a)&~a]=(*INK,255); return Image.fromarray(s.px,'RGBA')
def leg(hx_,hy,hip,knee,th=5,sh=4.6):
    kx,ky=hx_+sin(hip)*th,hy+cos(hip)*th; lo=hip-knee
    return kx,ky,kx+sin(lo)*sh,ky+cos(lo)*sh,lo
