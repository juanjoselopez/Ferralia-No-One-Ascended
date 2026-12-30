"""Rook aprobado, con sus cuatro equipos (Llave, Lanza, Martillo y cadena): el cuerpo se arma por partes y cada pose mueve esas partes. Se usa así: frames() devuelve cada cuadro y el punto de la bufanda."""
from kit import *
FUR=R('#5A1E2E','#8E3428','#B94E2A','#DE7434','#F49A4C','#FFC67A')
HOOD=R('#42162C','#6E2432','#983632','#BE4E32','#E0743E','#F4A45E')
CREAM=R('#7A4A4A','#B98468','#DDB48C','#F6DDB4','#FFF2D6','#FFFFFF')
TEAL=R('#14303F','#1F4E5C','#2F7478','#479C94','#78C6B2','#B4E8CC')
DARK=R('#1C1428','#2C2130','#40303A','#574348','#766058','#98806E')
BOOT=R('#24142A','#3C2230','#5A3436','#7C4C3E','#A06C4C','#C89468')
BRASS=R('#4A2A2C','#7E4C30','#B07A36','#DCA848','#F8D878','#FFF6C8')
GEM=R('#12485C','#1C8290','#30B8B4','#6AE8D4','#C8FFF0','#FFFFFF')
STEEL=R('#26283E','#4A5270','#747E9C','#A2AEC4','#D0DAE6','#FFFFFF')
WOOD=R('#3A2026','#5A3432','#7E4E3A','#A26C48','#C89260','#E8BC88')
FIRE=R('#7A2230','#B83A28','#E8602A','#FF9A3C','#FFD468','#FFF6D0')
STAND=((0,0),(0,0))
def tool(c,kind,hx_,hy,t):
    """Lo que lleva en la mano. t es el ángulo: 0 hacia abajo, 1.57 hacia adelante, 3.14 hacia arriba."""
    s_,k_=sin(t),cos(t); far={'llave':17,'lanza':20.6,'martillo':17.4,'cadena':19}.get(kind,0); wide=8 if kind=='martillo' else 3.6
    fits=lambda u:all(1.6+wide*abs(a)<=p<=m-2.6-wide*abs(a) for p,m,a in ((hx_+s_*u,W,k_),(hy+k_*u,H,s_)))
    cut=0                                  # si no cabe en el cuadro, la mano toma la herramienta más adelante
    while cut<(11 if kind=='cadena' else 7) and far and not fits(far-cut): cut+=.5
    if kind=='cadena': far-=cut; cut=0      # la cadena, en cambio, se recoge
    P=lambda u,v=0:(hx_+s_*(u-cut)+k_*v,hy+k_*(u-cut)-s_*v); q=lambda *p:[P(*x) for x in p]
    c.move(); 
    up=lambda v:v if P(0,v)[1]+P(0,v)[0]*.4<P(0,-v)[1]+P(0,-v)[0]*.4 else -v
    if kind=='llave':
        m=c.part(STEEL,cp((*P(-3.4),1.5),(*P(11),1.35))); c.on(STEEL,2,m,cp((*P(-3,-up(.9)),.6),(*P(11,-up(.9)),.6)))
        h=c.m(el(*P(13.4),3.7))&~c.m(q((13.2,-1.3),(13.2,1.3),(18,2),(18,-2))); h=c.part(STEEL,h)
        c.on(STEEL,2,h,cp((*P(11.5,-up(2.6)),1),(*P(15.6,-up(2.8)),1))); c.on(STEEL,4,h,cp((*P(11.4,up(2.2)),.6),(*P(15,up(2.8)),.6)))
    elif kind=='lanza':
        m=c.part(WOOD,cp((*P(-8),1.2),(*P(13),1.2))); c.on(WOOD,4,m,cp((*P(-7,up(.8)),.5),(*P(12,up(.8)),.5)))
        k=c.part(BRASS,q((10,-2),(10,2),(12.4,2),(12.4,-2))); c.on(BRASS,4,k,cp((*P(11.2,up(1.2)),.7),(*P(11.3,up(1.2)),.7)))
        f=c.part(FIRE,q((12.2,-1.4),(14.6,-3),(20.6,0),(14.6,3),(12.2,1.4)),base=2); c.on(FIRE,3,f,q((13,-1),(14.8,-2),(19,0),(14.8,2),(13,1))); c.on(FIRE,5,f,cp((*P(13.6),.9),(*P(16.4),.6)))
    elif kind=='martillo':
        m=c.part(WOOD,cp((*P(-5),1.5),(*P(10),1.5))); c.on(WOOD,2,m,cp((*P(-5,-up(1)),.6),(*P(10,-up(1)),.6)))
        h=c.part(STEEL,q((8.6,-8),(8.6,8),(16.6,8),(16.6,-8)),base=2)
        a,b=((16.6,14.8),(8.6,10.2)) if P(16)[1]>P(9)[1] else ((8.6,10.4),(16.6,15))
        c.on(STEEL,1,h,q((a[0],-9),(a[0],9),(a[1],9),(a[1],-9))); c.on(STEEL,3,h,q((b[0],-9),(b[0],9),(b[1],9),(b[1],-9)))
        for g in (-1,1):
            e=c.part(STEEL,q((7.8,g*6.4),(7.8,g*9.4),(17.4,g*9.4),(17.4,g*6.4)),base=2); c.on(STEEL,3,e,q((b[0]-1,g*6),(b[0]-1,g*10),(b[1],g*10),(b[1],g*6))) ; c.on(STEEL,1,e,q((a[0]+1,g*6),(a[0]+1,g*10),(a[1],g*10),(a[1],g*6)))
        y_=c.part(BRASS,q((8.4,-1.5),(8.4,1.5),(16.8,1.5),(16.8,-1.5)),line=False); c.on(BRASS,4,y_,q((b[0]-1,-2),(b[0]-1,2),(b[1],2),(b[1],-2)))
    elif kind in('cadena','colgando'):   # eslabones de frente y de canto; al golpear, la bola la estira
        n=int(far/2.6) if kind=='cadena' else 2
        for i in range(1,n+1):
            u=i*2.3+.6; sag=sin(min(1,i/7)*pi)*1.5*(1 if kind=='cadena' else .2); x,y=P(u,-sag)
            if i%2: e=c.part(STEEL,('c',[(*P(u-.9,-sag),1.35),(*P(u+.9,-sag),1.35)])); c.dot(int(x),int(y),STEEL[0])
            else: c.part(STEEL,('c',[(*P(u-1,-sag),.75),(*P(u+1,-sag),.75)]),base=2)
        if kind=='cadena':
            x,y=P(far); b=c.part(STEEL,el(x,y,3.7),base=2); c.on(STEEL,1,b,cp((x+.6,y+2.6,1.6),(x+2.4,y+.8,1.3))); c.on(STEEL,4,b,el(x-1.2,y-1.4,1)); c.on(STEEL,3,b,cp((x-2.4,y+.2,.6),(x-1,y-2.6,.6)))
def tail(c,x,y,w,lift=0,wag=0):
    """Nace fina, engorda hacia el final y termina en punta curvada hacia arriba."""
    base=[(0,0,1.5),(-5,2.4,2.4),(-11,3,3.9),(-16.4,.4,4.7),(-19.6,-5,4.1),(-20,-10.6,2.5),(-17.6,-15.2,.4)]
    if wag:   # el meneo crece desde la base hasta la punta
        base=[(a*cos(g)+b*sin(g),-a*sin(g)+b*cos(g),r_) for i,(a,b,r_) in enumerate(base) for g in [wag*.55*(i/6)]]
    pts=[(x+a,y+b+(w*1.5+lift)*(i/6)**1.4*(2 if lift else 1),r) for i,(a,b,r) in enumerate(base)]
    q=smooth(pts); n=len(q)
    # mechones en el borde de afuera
    tufts=[]
    for k,s_ in ((24,1.0),(33,1.2),(42,1.0)):
        (ax,ay,ar),(bx,by,_)=q[k],q[k+3]; L=max(.1,((bx-ax)**2+(by-ay)**2)**.5); tx,ty=(bx-ax)/L,(by-ay)/L; nx,ny=ty,-tx
        if nx*(-1)+ny*1<0: nx,ny=-nx,-ny
        ex,ey=ax+nx*(ar-.8),ay+ny*(ar-.8)
        tufts.append([(ex-tx*2.4,ey-ty*2.4),(ex+tx*3*s_+nx*2.3,ey+ty*3*s_+ny*2.3),(ex+tx*2.2-nx,ey+ty*2.2-ny)])
    t=c.part(FUR,('c',q),*tufts)
    out=[]; inn=[]
    for i in range(6,n-3):
        (ax,ay,ar),(bx,by,_)=q[i],q[min(n-1,i+2)]; L=max(.1,((bx-ax)**2+(by-ay)**2)**.5); nx,ny=(by-ay)/L,-(bx-ax)/L
        if -nx+ny<0: nx,ny=-nx,-ny
        out.append((ax+nx*ar*.85,ay+ny*ar*.85,ar*.42)); inn.append((ax-nx*ar*.5,ay-ny*ar*.5,ar*.2))
    c.on(FUR,2,t,('c',out)); c.on(FUR,4,t,('c',inn[8:30]))
    # punta crema con borde en zigzag
    k=36; (ax,ay,ar)=q[k]; (bx,by,_)=q[k+2]; L=((bx-ax)**2+(by-ay)**2)**.5; tx,ty=(bx-ax)/L,(by-ay)/L; nx,ny=-ty,tx; r=ar+2.5
    zz=[(ax+nx*r*u+tx*v,ay+ny*r*u+ty*v) for u,v in ((-1,0),(-.6,-2.6),(-.25,.4),(.1,-2.8),(.45,.2),(.75,-2),(1,0))]
    tip=t&c.m(zz+[(ax+nx*r*1.6+tx*24,ay+ny*r*1.6+ty*24),(ax-nx*r*1.6+tx*24,ay-ny*r*1.6+ty*24)],('c',q[k+4:]))
    c.px[tip]=(*CREAM[3],255); c.on(CREAM,2,tip,('c',out)); c.on(CREAM,4,tip,('c',inn[32:]))
def boot(c,x,y,rot,far):
    c.move(x,y,rot)
    b=c.part(BOOT,[(-2.9,-2.4),(2.6,-2.4),(2.8,.2),(5.4,1.2),(6.2,2.8),(6.2,4.4),(-3.2,4.4)])
    c.on(BOOT,2,b,[(-4,-3),(-1,-3),(-1,2.8),(7,3.2),(7,6),(-4,6)]); c.on(BOOT,1,b,[(-4,3.6),(8,3.6),(8,6),(-4,6)])
    c.on(BOOT,4,b,cp((2.2,1.2,.6),(4,1.8,.6)))
    k=c.part(BOOT,[(-3.3,-3.4),(3.1,-3.4),(3.1,-1.4),(-3.3,-1.4)]); c.on(BOOT,4,k,[(-1,-3.4),(4,-3.4),(4,-2.4),(-1,-2.4)])
    c.move(); 
    if far: # la pierna de atrás va un tono más oscura
        for i in (3,4): c.px[(b|k)&(c.px[...,:3]==BOOT[i]).all(-1)]=(*BOOT[i-1],255)
def rook(bob=0,lean=0,legs=None,arm=None,back=None,w=0,flare=0,blink=False,lift=0,ribbons=None,wag=0,down=0,hold=None,t=0,glow=False,ear=0,reach=0,ground=55.9):
    c=C(); turn=t; b=bob+down; le=max(-.8,min(.8,lean)); hx0=round(le*4); bx=le*2   # la cabeza se adelanta más que el tronco
    th=.75*(lean-.8) if lean>.8 else .5*(lean+.8) if lean<-.8 else 0   # en las embestidas también se inclina el tronco
    sh,sd=8*sin(th),8*(1-cos(th)); hx0+=round(13*sin(th)); hy0=round(13*(1-cos(th)))
    tail(c,28+bx*.3,48.4+b*.6,w,lift,wag)
    if ribbons: ribbons(c,30+hx0,36+b+hy0)
    # brazo lejano
    ba=back if back else (.25,.1); sx,sy=42+bx+sh,41+b+sd
    ex,ey=sx+sin(ba[0])*4.4,sy+cos(ba[0])*4.4; l=ba[0]+ba[1]; ax,ay=ex+sin(l)*4,ey+cos(l)*4
    fa=c.part(HOOD,cp((sx,sy,2.4),(ex,ey,2.2))); c.on(HOOD,2,fa,cp((sx-1.4,sy+1,1.8),(ex-1.4,ey+1.4,1.8)))
    gl=c.part(BOOT,cp((ex+sin(l)*1.6,ey+cos(l)*1.6,2),(ax,ay,1.9))); c.on(BOOT,2,gl,cp((ax-1,ay+1,1.4),(ax+.4,ay+1.8,1.2)))
    # piernas
    if legs is None:
        L=[(40.4,48,40.4,52.6,40.4,56.8,0,True),(32.6,48,32.4,52.6,32.2,56.8,0,False)]
    else:
        L=[]
        for (hip,kn),x,far in ((legs[1],38,True),(legs[0],35,False)):
            hy=48+bob*.6+down; kx,ky,fx,fy,lo=leg(x,hy,hip,kn); L.append((x,hy,kx,ky,fx,min(fy,(58.4 if down>4 else ground)),max(-.9,min(.5,lo*.75)),far))
    for x,y,kx,ky,fx,fy,rot,far in L:
        g=c.part(DARK,cp((x,y,3),(kx,ky,3),(fx,fy-1.4,2.7)),base=2 if far else 3); c.on(DARK,1 if far else 2,g,cp((x-2,y+1,1.5),(kx-2,ky,1.5),(fx-2,fy-1,1.3)))
        boot(c,fx,fy,rot,far)
    # tronco
    c.move(bx*.6,b,-th,37,48); f=flare
    t=c.part(DARK,[(33,38),(42,38),(41.6,47),(42.2,50),(33,50)]); c.on(DARK,2,t,[(33,38),(37.4,38),(37.4,52),(33,52)])
    f2=c.part(HOOD,[(40.6,39),(43.6,39.6),(42.8,46),(44.6-f*.5,50),(45.6-f,53.2-f*.4),(42.6-f,53.6-f*.4),(41.2,48)]); c.on(HOOD,2,f2,[(40,39),(41.6,39),(42,47),(43.6-f,56),(40-f,56)])
    k=c.part(HOOD,[(30,38),(37.4,38),(37,46),(37.2-f*.4,50),(36.2-f,53-f*.3),(31.6-f*1.2,54.2-f*.4),(26.6-f*1.6,56.4-f),(21-f*2,56.6-f*1.6),(24.4-f,51.6),(28.6,46.4)])
    c.on(HOOD,2,k,[(28,40),(31,39),(31,46),(28-f,51.6),(25.6-f*2,58),(19-f*2,58),(23.4-f,50)],cp((32.6,48,.6),(30.4-f,53,.9),(28.6-f*1.4,57,1.2)))
    c.on(HOOD,1,k,cp((22-f*2,57.2-f*1.6,.9),(27-f*1.6,57.2-f,.8)))
    c.on(HOOD,4,k,cp((36.6,40,.7),(36.2,45,.6)),cp((36.4,49,.6),(35.8-f,52-f*.3,.6)),cp((29.4,49.4,.6),(27.8-f*.8,52.6,.6)))
    q=c.part(BOOT,[(28.6,45.6),(42.8,45.6),(42.8,47.6),(28.4,47.6)]); c.on(BOOT,2,q,[(28,46.9),(43,46.9),(43,48),(28,48)])
    if th:
        x_,y_=at([(39.5,46.5)],*c.d)[0]; c.move(int(x_)-39,int(y_)-46)
    c.dot(38,45,BRASS[4],3,3); c.dot(40,46,BRASS[2],1,2); c.dot(38,47,BRASS[2],2,1); c.dot(39,46,BOOT[1])
    # cabeza
    c.move(hx0,b+hy0); E=lambda p,o: at(p,0,0,ear*.3,*o)
    o=(43,19); e=c.part(FUR,E([(39.4,19),(43.6,9),(45,9.2),(47.4,19)],o)); c.on(FUR,2,e,E([(39,20),(43.4,8),(42.4,20)],o)); c.on(CREAM,2,e,E([(43,16),(44.2,11.6),(45.6,16)],o))
    h=c.part(HOOD,el(36,26,9.2,9.4),[(27.2,26),(28.4,36),(38,37),(40,20)])
    c.on(HOOD,2,h,cp((27,25,1.8),(28.6,32,2.4),(33,36,2.4))); c.on(HOOD,4,h,cp((30.4,23.4,1),(32,21.2,1)))
    c.on(HOOD,2,h,cp((33,24,.55),(33.4,28,.55),(35.6,32,.55)))
    z=c.part(FUR,[(36.6,20),(45.4,20),(46.4,24),(46.8,28),(48,29.4),(48,33),(37,33),(35.4,28)])
    c.on(FUR,2,z,[(35,28),(35,20),(37.2,20),(37,28)]); c.on(FUR,4,z,cp((45.4,25.4,.6),(46.4,27.6,.6)))
    c.on(CREAM,3,z,[(36.6,30.6),(38.6,28),(41,29.4),(41.4,34),(36,34)]); c.on(CREAM,2,z,[(35,30.4),(37,30),(38,34),(35,34)])
    o=(33,21); e=c.part(FUR,E([(27.8,22),(30.2,9.6),(31.6,9.2),(38,19),(36,21)],o)); c.on(FUR,2,e,E([(27,23),(30,8),(31,8),(30.6,22)],o))
    c.on(CREAM,2,e,E([(31.4,20.4),(32,12.8),(36,19.6)],o)); c.on(CREAM,3,e,E([(33,20.4),(33,15.4),(36,19.6)],o))
    s=c.part(BOOT,cp((28.2,21.6,1),(34,19.8,1),(45,18.4,1))); c.on(BOOT,4,s,cp((29,20.8,.5),(36,18.8,.5)))
    for gx in (39,44):
        g=np.zeros((H,W),bool); X,Y=gx-2+hx0,round(15+b+hy0); g[Y:Y+5,X:X+5]=True
        for u,v in ((0,0),(4,0),(0,4),(4,4)): g[Y+v,X+u]=False
        c.part(BRASS,g); c.dot(gx-1,15,BRASS[4],2); c.dot(gx-2,16,BRASS[4]); c.dot(gx-1,19,BRASS[2],3); c.dot(gx+2,17,BRASS[2],1,2)
        c.dot(gx-1,16,hx('#E88C34'),3,3); c.dot(gx-1,16,hx('#FFE9A0'),2,1); c.dot(gx-1,17,hx('#FFD060')); c.dot(gx+1,18,hx('#B85A2C'))
    if blink:
        c.dot(39,26,INK,5); c.dot(40,25,FUR[2],4)
    else:   # abierto y alto; la seriedad la pone la ceja, no el párpado
        c.dot(39,22,FUR[0],2); c.dot(41,22,FUR[0],2,1); c.dot(43,23,FUR[0],2)
        c.dot(40,24,INK,4); c.dot(39,25,INK); 
        c.dot(40,25,CREAM[5],1,3); c.dot(41,25,hx('#B85A1E'),3); c.dot(41,26,hx('#F0A030'),3); c.dot(41,27,hx('#FFD868'),3)
        c.dot(42,25,INK,1,3); c.dot(41,25,(255,255,255));
    # hocico de perro bajo la tela: baja desde el ojo, la nariz hace un bulto y la barbilla se recoge
    n=c.part(TEAL,[(37.6,31.8),(41.4,30.2),(45,28.8),(47,28.2),(48.8,28.2),(49.9,29.2),(50,31),(49,32.6),(47.8,34.2),(45,36.2),(37,38)])
    c.on(TEAL,2,n,[(37,36),(42,35),(46,33.6),(48.4,31.8),(51,31.4),(50,36),(45,39),(37,40)])
    c.on(TEAL,1,n,cp((45.6,35.8,.5),(48,33.8,.5)))
    c.on(TEAL,4,n,cp((42,31,.6),(46,29.5,.6),(48.6,29,.7))); c.on(TEAL,5,n,cp((48,28.8,.5),(48.8,28.9,.5)))
    c.on(TEAL,2,n,cp((40,33.4,.5),(44.4,32,.5),(46.4,30.9,.4)))
    n=c.part(TEAL,cp((29.6,35.6,2.6),(36,38,3),(44,37,2.4)))
    c.on(TEAL,2,n,cp((28,38,1.5),(36,41,1.9),(45,39.6,1.4))); c.on(TEAL,4,n,cp((31,34.4,.6),(36.4,36.2,.6),(41,36,.6))); c.on(TEAL,1,n,cp((33,38,.5),(37,39.4,.5)))
    # brazo del guantelete: se dibuja derecho y se gira entero
    a=arm if arm else (0,0); ox,oy=32,40.6
    jx,jy=31,45.6; px,py=at([(jx,jy)],0,0,a[0],ox,oy)[0]; far=(px-jx+bx*.8+sh+reach,py-jy+b+sd,a[0]+a[1],jx,jy)
    if hold: tool(c,hold,*at([(33,53.2)],*far)[0],turn)
    c.move(bx*.8+sh+reach,b+sd,a[0],ox,oy)
    v=c.part(HOOD,cp((32,41,3),(31.2,45.2,2.8))); c.on(HOOD,2,v,cp((29,42,1.3),(28.8,47,1.6))); c.on(HOOD,4,v,cp((32.8,40,1),(32.8,42.4,.7)))
    c.move(*far)
    g=c.part(BRASS,[(27.4,45.2),(34.2,45),(34.8,50.4),(28.8,51)]); c.on(BRASS,2,g,[(27,45),(29.2,45),(30.4,52),(27,52)],[(28,49.6),(36,49),(36,52),(28,52)]); c.on(BRASS,4,g,cp((30,46,.6),(33.4,45.8,.6)))
    d=c.part(BOOT,cp((32.2,52.2,1.9),(33,53.4,1.7))); c.on(BOOT,4,d,cp((33,51.8,.6),(33.8,52.4,.5)))
    gx,gy=at([(31.6,48)],*c.d)[0]; c.move(); c.part(GEM,el(int(gx)+.5,int(gy)+.5,1.6)); c.dot(int(gx)-1,int(gy)-1,GEM[5]); c.dot(int(gx),int(gy)+1,GEM[2])
    if glow:   # el disparo carga en la palma
        x,y=at([(33.8,56)],*far)[0]; g=c.part(GEM,el(x,y,2.7),base=3); c.on(GEM,4,g,el(x,y,1.8)); c.on(GEM,5,g,el(x,y,1))
    return c.done(),(30+hx0,round(36+b+hy0))
def still(t):   # cintas quietas, para ver el sprite suelto
    def f(c,x,y):
        for dy,ln,a,th in ((2,10,2.6,1.4),(0,17,.6,1.8)):
            q=smooth([(x-ln*i/5,y+dy+.35*i*(1 if dy else .5)+sin(i*1.2+t+a)*1.3*(i/5)**.5,th) for i in range(6)],6); ex,ey,_=q[-1]
            m=c.part(TEAL,('c',q),[(ex+1,ey-th),(ex-4,ey-th-.6),(ex-1.6,ey),(ex-3.2,ey+th+.6),(ex+1,ey+th)])
            c.on(TEAL,2,m,('c',[(u,v+th*.9,th*.5) for u,v,_ in q])); c.on(TEAL,4,m,('c',[(u,v-th*.8,.5) for u,v,_ in q[8:22]]))
    return f
def ball(i):
    """Hecho una bola: capucha, cola que lo abraza y una vuelta de bufanda. Gira un cuarto por cuadro."""
    c=C(); a=i*pi/2; X,Y=36,53; r_=lambda p:at(p,X,Y,-a) if isinstance(p,list) else at(p,X,Y,-a)
    m=c.part(HOOD,el(X,Y,9.3,8.9)); clip=m
    t=clip&c.m(r_(('c',smooth([(-8,3,2.6),(-3,7,3),(4,6.4,3.4),(8,1,3),(7,-4,2)])))); c.px[t]=(*FUR[3],255); c.on(FUR,2,t,r_(('c',smooth([(-7,6,1.4),(-2,9,1.4),(6,8,1.4),(10,2,1.2)]))))
    p=clip&c.m(r_(('c',[(8,1,2.8),(7,-4,2.2),(4.4,-7,1.2)]))); c.px[p]=(*CREAM[3],255); c.on(CREAM,4,p,r_(('c',[(7,0,1),(6,-4,.8)])))
    s_=clip&c.m(r_(('c',smooth([(-9,-1,1.7),(-3,-1.6,1.9),(2,.6,1.6)])))); c.px[grow(s_)&~s_&clip]=(*TEAL[1],255); c.px[s_]=(*TEAL[3],255); c.on(TEAL,4,s_,r_(('c',[(-8,-2,.5),(-3,-2.6,.5)])))
    e=clip&c.m(r_([(-6,-3.4),(-2,-8.6),(1.6,-4)])); c.px[grow(e)&~e&clip]=(*FUR[0],255); c.px[e]=(*FUR[3],255); c.on(CREAM,2,e,r_([(-3.6,-4),(-1.6,-7),(.4,-4.2)]))
    # luz fija arriba a la izquierda y sombra abajo: no gira con el cuerpo
    dark=clip&~c.m(el(X-1.6,Y-1.8,9,8.6)); 
    for ramp in (HOOD,FUR,CREAM,TEAL):
        for k in (3,4): c.px[dark&(c.px[...,:3]==ramp[k]).all(-1)]=(*ramp[k-1],255)
    c.on(HOOD,4,m&(c.px[...,:3]==HOOD[3]).all(-1),cp((X-6,Y-4,.7),(X-3,Y-6.6,.7)))
    return c.done(),None
SEAT=((1.35,1.4),(1.15,1.25)); WIDE=((.75,.5),(-.75,.3))
SLASH=[dict(lean=-.4,legs=((.4,.3),(-.4,.2)),arm=(3.6,.5),t=3.9,flare=.6),dict(lean=.7,legs=((.7,.5),(-.6,.2)),arm=(1.9,.1),t=1.9,flare=2,lift=-1),
       dict(lean=.8,legs=((.75,.5),(-.65,.2)),arm=(1.1,.1),t=.95,flare=2.2,lift=-1),dict(lean=.5,legs=((.6,.4),(-.5,.2)),arm=(.5,.2),t=.35,flare=1.2)]
SLASH2=[dict(lean=.5,legs=((.6,.4),(-.5,.2)),arm=(.3,.3),t=.2,flare=1),dict(lean=.9,legs=((.9,.6),(-.6,.2)),arm=(1.3,.1),t=1.5,flare=2.2,lift=-1),
        dict(lean=.5,legs=((.9,.6),(-.7,.2)),arm=(2.6,.1),t=2.75,flare=2.4,lift=1),dict(lean=.2,legs=((.7,.4),(-.5,.2)),arm=(3.1,.3),t=3.5,flare=1,lift=1)]
SLASH3=[dict(bob=-3,lean=-.6,legs=((.5,.9),(-.3,.6)),arm=(3.7,.6),t=4.3,back=(3.2,.3),flare=-.4,lift=2),dict(bob=-2,lean=.4,legs=((1,.8),(-.6,.3)),arm=(2.5,.1),t=2.4,back=(2.2,.3),flare=2),
        dict(bob=1,down=1,lean=1.2,legs=((1.1,.9),(-.9,.3)),arm=(1.0,0),t=.95,back=(1.0,.3),flare=3,lift=-2,ear=.6),dict(bob=1,down=2,lean=1.1,legs=((1.1,1.0),(-.9,.4)),arm=(.7,.1),t=.75,back=(.8,.3),flare=2.4,lift=-1,ear=.4)]
SPIN=[dict(bob=-5,lean=l,legs=((1.35,2.2),(1.0,2.1)),arm=(a,.1),t=a,back=(a+3,.35),w=t,flare=2,ear=.4) for l,a,t in ((.9,1.5,.8),(-.2,3.14,-.6),(-.8,4.6,-1),(.2,0,.9))]
UP=[dict(bob=1,legs=((.3,.5),(-.3,.4)),arm=(.8,.4),t=1.2),dict(bob=-1,legs=((.2,.1),(-.3,.1)),arm=(2.7,.2),t=2.8,flare=1,lift=1.4),dict(bob=-1,legs=((.2,.1),(-.3,.1)),arm=(3.3,.2),t=3.6,flare=1,lift=1.4)]
DASH=dict(bob=0,lean=1.5,legs=((-1.15,.3),(-1.5,.4)),arm=(1.5,.1),reach=3,back=(-1.4,.35),flare=2.6,lift=-3,ear=1.1)
THRUST=dict(bob=1,down=1,lean=1.45,legs=((1.1,.6),(-1.2,.3)),arm=(1.55,0),reach=3,t=1.57,back=(-1.4,.35),flare=2.6,lift=-3,ear=1.1)
DIVE=dict(bob=-3,lean=.2,legs=((1.0,1.7),(.6,1.5)),arm=(.25,-.2),t=.05,flare=-.6,lift=3,ear=-.4)
SIT=[dict(bob=b,down=5.6,legs=SEAT,arm=(.8,.5),back=(.7,.35),w=b) for b in (0,.45)]
KNEEL=[dict(bob=b,ground=54.9,down=2.4,legs=((1.25,1.35),(-.3,.55)),arm=(.7,.6),back=(.5,.4),flare=.4,w=b) for b in (0,.5)]
STAB=[dict(lean=-.7,legs=((.4,.3),(-.6,.3)),arm=(1.2,.9),t=1.57,back=(.6,.35),flare=.6),dict(bob=1,lean=1.2,legs=((1.1,.7),(-1.0,.2)),arm=(1.55,0),reach=3,t=1.57,back=(-1,.35),flare=2.4,lift=-2,ear=.6),dict(bob=1,lean=1,legs=((1.0,.6),(-.9,.2)),arm=(1.5,.1),reach=2,t=1.55,back=(-.8,.35),flare=1.8,lift=-1)]
def idle(i): t=i/6*2*pi; return dict(bob=round(.5-.5*cos(t)),w=sin(t),blink=i==5)
def rest_(i): t=i/8*2*pi; return dict(bob=(0,0,1,1,0,0,1,1)[i],wag=sin(t)*(1 if sin(t)>0 else .5),blink=i==6)
def run(i,arm=None):
    p=i/8*2*pi; bend=lambda q:.3+1.0*max(0,cos(q)); s=sin(p)
    return dict(bob=round(-1.6*abs(s))+1,lean=.7,legs=((s*.95,bend(p)),(-s*.95,bend(p+pi))),arm=arm or (-s*.9,.7),back=(s*.95,.7),w=.6*sin(2*p),flare=1.4+.7*sin(2*p),lift=-1.2)
JUMP=dict(bob=-2,lean=.25,legs=((.95,1.3),(-.35,.5)),arm=(-.7,.6),back=(1.0,.7),lift=2.2,flare=-.3)
FALL=dict(bob=-2,lean=0,legs=((.5,.8),(-.5,.4)),arm=(-1.3,-.3),back=(1.7,.3),lift=-3,flare=1.6)
S_=((.35,.2),(-.35,.1))
ROOK={'idle':[idle(i) for i in range(6)],'afk':[rest_(i) for i in range(8)],'run':[run(i) for i in range(8)],'jump':[JUMP],'fall':[FALL],
 'runshoot':[dict(run(i,(1.42,0)),reach=2) for i in range(8)],'shoot':[dict(legs=S_,arm=(1.42,0),reach=3,glow=True,flare=1.4,lean=-.25),dict(legs=S_,arm=(1.42,0),reach=3,flare=.6)],
 'airshoot':[dict(bob=-2,legs=((.7,1.0),(-.4,.5)),arm=(1.42,0),reach=3,glow=True,lift=1,flare=1.4)],'shootup':[dict(legs=((.3,.2),(-.3,.1)),arm=(2.95,0),reach=2.4,glow=g,flare=1) for g in (True,False)],
 'dash':[dict(DASH,glow=True)],'thrust':[dict(THRUST,hold='llave')],'dive':[dict(DIVE,hold='llave')],
 'hurt':[dict(lean=-1.1,legs=((.7,.3),(.1,.3)),arm=(2.0,.3),back=(1.4,.35),flare=-.5,lift=2,blink=True,ear=1)],
 'slash':[dict(p,hold='llave') for p in SLASH],'slash2':[dict(p,hold='llave') for p in SLASH2],'slash3':[dict(p,hold='llave') for p in SLASH3],'spin':[dict(p,hold='llave') for p in SPIN],'upslash':[dict(p,hold='llave') for p in UP],
 'sit':SIT,'kneel':KNEEL,'brace':[dict(down=2.6,bob=b,legs=((.95,.9),(-.95,.4)),arm=(1.9+d,.2),back=(-1.9+d,.35),flare=1.6,lift=1,ear=.5) for b,d in ((0,0),(.6,.16))],
 'wall':[dict(bob=-1,lean=-.3,legs=((.9,1.5),(.5,1.1)),arm=(2.3,.3),back=(1.6,.35),flare=1.2,lift=-1,ear=.3)],
 'glide':[dict(bob=-2,legs=((.3+d,.6),(-.4+d,.5)),arm=(3.2,-.1),back=(3.0,0),w=d*6,flare=2.2,lift=1) for d in (0,.15)],
 'swing':[dict(bob=-1,lean=l,legs=((.5+d,.8),(.1+d,.7)),arm=(3.14,0),back=(.6,.35),w=d*4,flare=1.4+d*3,lift=-1) for l,d in ((.1,0),(.25,.25))],
 'swim':[dict(bob=0+b,lean=.35,legs=((.7-k,.5),(-.5+k,.7)),arm=(1.3+k,.3),back=(-1.2-k,.35),flare=1.6,w=k,lift=-1) for b,k in ((0,0),(1,.5),(0,.9),(1,.5))],
 'hammer':[dict(hold='martillo',bob=-1,lean=-.7,legs=((.6,.5),(-.6,.2)),arm=(3.5,.5),t=3.9,back=(3,.35),flare=-.4),dict(hold='martillo',bob=-3,lean=-.8,legs=((.7,.9),(-.4,.5)),arm=(3.8,.5),t=4.4,back=(3.4,.35),flare=-.8,lift=2),
           dict(hold='martillo',bob=1,lean=.9,legs=((1.1,.8),(-.8,.3)),arm=(1.7,0),t=1.7,back=(1.5,.35),flare=2.8,lift=-1),dict(hold='martillo',bob=1,down=2.4,lean=1.3,legs=((1.2,1.1),(-1,.4)),arm=(.8,0),t=.8,back=(.8,.35),flare=2.4,lift=-2,ear=.5)],
 'hug':[dict(lean=.35,arm=(1.6,.45),back=(1.35,.35),blink=True,bob=b,wag=g) for b,g in ((0,0),(0,.5),(1,.9),(1,.5))],
 'hold':[dict(down=2,lean=.1,legs=((.6,.7),(-.6,.6)),arm=(3.14,.05),back=(3.0,0),bob=b,ear=.3) for b in (0,.6)],
 'rise':[dict(hold='llave',bob=-1,lean=.2,legs=((.9,1.2),(-.3,.5)),arm=(3.0,.1),back=(-.8,.35),t=3.1,flare=2.4,lift=-1),dict(hold='llave',bob=-2,lean=.1,legs=((.5,.9),(-.7,.3)),arm=(3.2,0),back=(-1,.35),t=3.3,flare=3,lift=-3)]}
H_=lambda k,ps:[dict(p,hold=k) for p in ps]
LANZA={'dash':H_('lanza',[THRUST]),'dive':H_('lanza',[DIVE]),'spin':H_('lanza',SPIN),'stab':H_('lanza',STAB),'sweep':H_('lanza',SLASH2),'up':H_('lanza',UP),'wind':H_('lanza',[STAB[0],dict(STAB[0],bob=1)])}
MAZO={'back':H_('martillo',[SLASH2[0],*SLASH2]),'dive':H_('martillo',[DIVE]),'spin':H_('martillo',SPIN),'swing':H_('martillo',[SLASH3[0],*SLASH3]),'up':H_('martillo',UP)}
CADENA={'dive':H_('cadena',[DIVE]),'idle':H_('colgando',ROOK['idle']),'afk':H_('colgando',ROOK['afk']),'kneel':H_('colgando',KNEEL),'rise':H_('cadena',UP),'sit':H_('colgando',SIT),'slash':H_('cadena',SLASH),'slash2':H_('cadena',SLASH2),'slash3':H_('cadena',SLASH3),
 'spin':H_('cadena',SPIN),'thrust':H_('cadena',[THRUST]),'up':H_('cadena',UP),'upslash':H_('cadena',UP)}
def frames(rib=False,only=('rook','spear','maul','chained')):
    out={}
    for who,moves in (('rook',ROOK),('spear',LANZA),('maul',MAZO),('chained',CADENA)):
        if who in only:
            for action,poses in moves.items():
                for i,p in enumerate(poses): out[f'{who}/{action}/{i}']=rook(**p,ribbons=still(i) if rib else None)
    if 'rook' in only:
        for i in range(4): out[f'rook/roll/{i}']=ball(i)
    return out
