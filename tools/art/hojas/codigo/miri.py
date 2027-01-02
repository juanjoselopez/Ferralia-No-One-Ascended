"""Miri estilizada: la misma técnica que Rook, más esbelta, con melena larga y mirada despierta."""
from kit import *
from rook import BRASS,BOOT,tool
FUR=R('#5E3A44','#A87868','#D8B090','#F4DEBC','#FFF2DA','#FFFFFF')
HAIR=R('#4E1628','#84282E','#AE3E2C','#D65E34','#F0874E','#FFC088')
GOWN=R('#2C3440','#4C5C5C','#74887C','#A2B49C','#C8D4BC','#E8EEDC')
RED=R('#2A0E26','#4A1434','#6E1E3C','#962C48','#BE4A58','#E07C74')
CREAM_=hx('#FFFFFF')
LEGS=R('#1A1226','#281C30','#3A2A38','#4E3A44','#6A5054','#846A66')
SLIP=R('#26303A','#44565A','#5E7570','#7C938A','#A2B49C','#F4DEBC')
SKIN=R('#8A4A50','#C87A78','#E89A90','#F4B4A4','#FFD0C0','#FFFFFF')
def lock(c,pts,sh=True):
    q=smooth(pts,8); m=c.part(HAIR,('c',q))
    if sh:
        c.on(HAIR,2,m,('c',[(x+r*.35,y+r*.7,r*.6) for x,y,r in q])); c.on(HAIR,4,m,('c',[(x-r*.25,y-r*.55,.55) for x,y,r in q[3:len(q)*2//3]]))
    return m
def bomba(c,x,y,rot=0,spark=0):
    """Bomba casera de Miri: una bola de hierro con orejas de gato y la mecha encendida."""
    d=c.d; c.move(x,y,rot); I=R('#1E1A34','#2C2C4C','#40466C','#5C6890','#8C9CBC','#D8E4F0')
    c.part(I,[(-5,-1.4),(-4.4,-7),(-.6,-4)],base=2); c.part(I,[(5,-1.4),(4.4,-7),(.6,-4)],base=3)
    c.part(BRASS,cp((0,-4.6,1.3),(0,-5.6,1.1))); c.part(BOOT,cp((0,-6.2,.6),(1.4,-8,.6),(3.2,-8.4,.6)),line=False)
    b=c.part(I,el(0,.4,5.1)); c.on(I,2,b,el(1.2,2.6,4.4,3.4)); c.on(I,4,b,el(-1.8,-1.6,1.5,1.2)); c.on(I,5,b,el(-2.2,-2,.7))
    c.on(RED,5,b,el(-1.6,1.2,.7),el(1.8,1.2,.7))
    for col,r in (('#F0702A',2.3),('#FFC94A',1.5),('#FFF6D0',.8)): c.px[c.m(el(4+spark*.6,-8.8-spark*.5,r-(.3 if spark else 0)))]=(*hx(col),255)
    c.d=d
def foot(p):
    """Dónde va el tobillo respecto de la cadera, y cuánto gira la bota, en la fase p (0 a 1). Apoya entre 0 y .4."""
    K=[(0,6.6,6.6,.3),(.14,3,7.5,0),(.27,-1.4,7.5,0),(.4,-6,6.6,-.55),(.54,-8,3.4,-1.0),(.68,-3.4,2.2,-.7),(.84,4.2,3.6,0),(1,6.6,6.6,.3)]
    for A,B in zip(K,K[1:]):
        if p<=B[0]: t=(p-A[0])/(B[0]-A[0]); return tuple(a+(q-a)*t for a,q in zip(A[1:],B[1:]))
def miri(bob=0,lean=0,legs=None,arm=None,back=None,w=0,flare=0,face='smile',wind=0,lift=0,jet=None,hand=None,nod=0,tw=0,down=0,hold=None,t=0,gown=False,ear=0,ground=56,bomb=None):
    c=C(); COAT=GOWN if gown else RED; turn=t; b=bob+down; hx0=round(lean*4); bx=lean*2; f=flare; hip_=49+bob*.6+down
    # cola fina, en curva hacia arriba
    q=smooth([(28+bx*.3,hip_,1.3),(22,52.6+down+lift*.3,1.35),(16,52+down+lift*.6,1.45),(12.4+w*.5-tw,47.6+down+lift,1.5),(12.6+w*1.4-tw*2.4,42.4+down+lift,1.55),(15.6+w*1.8-tw*4.4,39.6+down+lift+abs(tw),1.5)])
    t=c.part(FUR,('c',q)); c.on(FUR,2,t,('c',[(x+.3,y+1.1,.8) for x,y,_ in q]))
    # melena de atrás: mechones largos que terminan en punta y vuelan con el viento
    c.move(hx0,b+nod); v=wind
    c.part(HAIR,el(34.6,26,9,9.6),base=2)
    for a,(x1,y1,x2,y2,x3,y3,r) in enumerate(((33,41,30,47,31.6,51,2.8),(29.6,39,26,45,22.6,47.6,3.2),(28,35,23.6,40,19.6,40.8,3),(27.6,30,24,34,20.6,33.6,2.5))):
        ph=w*.9*(1 if a%2 else -.6); k=1-.25*a
        lock(c,[(32,24+a,3.8),(x1-v*4*k,y1-v*5*k,r+.8),(x2-v*8*k+ph*.5,y2-v*11*k,r),(x3-v*11*k+ph,y3-v*(15-a*2)*k,.3)])
    c.move()
    # brazo lejano
    ba=back if back else (.2,.15); sx,sy=40.4+bx,41.6+b
    ex,ey=sx+sin(ba[0])*4.4,sy+cos(ba[0])*4.4; l=ba[0]+ba[1]; ax,ay=ex+sin(l)*4,ey+cos(l)*4
    d=c.part(FUR,cp((ax-.2,ay-.6,1.4),(ax,ay+.4,1.5))); c.on(FUR,2,d,cp((ax-1,ay+1,.9)))
    a=c.part(COAT,cp((sx,sy,2),(ex,ey,1.9),(ax-sin(l)*1.6,ay-cos(l)*1.6,2))); c.on(COAT,2,a,cp((sx-1.2,sy,1.4),(ex-1.2,ey+1,1.6)))
    if jet is not None:   # mochila voladora: pasa por delante del pelo y detrás del abrigo
        X,Y=24+bx,39+b
        for col,z in (('#E8602A',1.0),('#FFB43C',.66),('#FFF2C0',.34)): c.px[c.m([(X-3.4*z-.4,Y+12),(X+3*z-.4,Y+12),(X+2.6*z-.8,Y+12+4*z),(X-1.6,Y+12+(8+jet)*z),(X-3.4*z-.8,Y+12+4*z)])]=(*hx(col),255)
        J=R('#26283E','#4A5270','#747E9C','#A2AEC4','#D0DAE6','#FFFFFF'); j_=c.part(J,cp((X,Y+1.4,3),(X-.4,Y+8.4,3.1)))
        c.on(J,2,j_,cp((X-2,Y+2,1.3),(X-2.2,Y+9,1.5))); c.on(J,4,j_,cp((X+1,Y+1,.8),(X+1,Y+5,.6))); c.on(BRASS,3,j_,[(X-5,Y+4),(X+5,Y+4),(X+5,Y+5.2),(X-5,Y+5.2)])
        n_=c.part(J,[(X-2.8,Y+10.4),(X+2,Y+10.4),(X+2.6,Y+12.4),(X-3.6,Y+12.4)],base=1)
    # piernas largas y botas altas
    if legs is None: L=[(39.4,49,39.8,53,40,57,0,True),(33.6,49,33.4,53,33,57,0,False)]
    elif legs[0]=='run':
        L=[]
        for ph,x,far in ((legs[1]+.5,37.4,True),(legs[1],35.6,False)):
            fx,fy,rot=foot(ph%1); y=hip_; D=min((fx*fx+fy*fy)**.5,10.6); fx,fy=[q*D/(fx*fx+fy*fy)**.5 for q in (fx,fy)]
            u=(5.4**2-(D/2)**2)**.5; L.append((x,y,x+fx/2+fy/D*u,y+fy/2-fx/D*u,x+fx,y+fy,rot,far))
    else:
        L=[]
        for (hip,kn),x,far in ((legs[1],37.6,True),(legs[0],35,False)):
            kx,ky,fx,fy,lo=leg(x,hip_,hip,kn,5,4.4); L.append((x,hip_,kx,ky,fx,min(fy,58.6 if down>4 else ground),max(-.9,min(.5,lo*.75)),far))
    for x,y,kx,ky,fx,fy,rot,far in L:
        PIEL=FUR if gown else LEGS   # con la bata no lleva malla: se le ve el pelaje
        g=c.part(PIEL,cp((x,y,2.4),(kx,ky,2.2),(fx,fy-1,1.9)),base=2 if far else 3); c.on(PIEL,1 if far else 2,g,cp((x-1.6,y,1.1),(kx-1.5,ky,1.1),(fx-1.4,fy,1)))
        c.move(fx,fy,rot)
        if gown:   # pantuflas de hospital, abiertas atrás: se ven el tobillo y el talón; el paño solo cubre la punta, sobre una suela clara
            a=c.part(FUR,cp((0,-2,1.8),(-.3,1.2,1.5)),[(-1.9,.6),(1.2,.4),(3,2),(3,3.4),(-2.3,3.4),(-2.3,1.8)],line=False,base=2 if far else 3); c.on(FUR,1 if far else 2,a,cp((-1.6,-2,1),(-1.9,2.6,1)))
            n=c.part(SLIP,[(1.1,1.4),(3.4,1.4),(4.8,2.4),(5,3.5),(1.1,3.5)],base=2 if far else 3); c.on(SLIP,3 if far else 4,n,[(1.5,1),(3.5,1),(3.5,2.2),(1.5,2.2)])
            c.part(SLIP,[(-2.6,3.4),(5,3.4),(5,4.2),(-2.6,4.2)],line=False,base=3 if far else 4)
            c.move(); continue
        n=c.part(BOOT,[(-2.3,-2.6),(2.1,-2.6),(2.2,.6),(4.4,1.6),(5.2,2.8),(5.2,4.2),(-2.6,4.2)])
        c.on(BOOT,2,n,[(-3,-3),(-.8,-3),(-.8,2.8),(6,3.2),(6,6),(-3,6)]); c.on(BOOT,1,n,[(-3,3.4),(7,3.4),(7,6),(-3,6)]); c.on(BOOT,4,n,cp((1.8,1.4,.5),(3.4,2,.5)))
        k=c.part(BOOT,[(-2.8,-3.8),(2.6,-3.8),(2.6,-2),(-2.8,-2)]); c.on(BOOT,4,k,[(-.6,-3.8),(4,-3.8),(4,-2.8),(-.6,-2.8)]); c.move()
        if far:
            for i in (3,4): c.px[(n|k)&(c.px[...,:3]==BOOT[i]).all(-1)]=(*BOOT[i-1],255)
    # abrigo entallado con vuelo
    c.move(bx*.6,b)
    if not gown:
        p=c.part(COAT,[(38.6,46),(42,46.4),(43.8-f*.5,49),(44.8-f,51.4-f*.3),(41.4-f,51.8-f*.2),(39.4,50)],base=2)
        k=c.part(COAT,[(31,39),(40.6,39),(41.6,42.4),(40.2,46.4),(39.8,49),(38.2-f*.6,51.4-f*.2),(33-f*1.2,52.4-f*.3),(28-f*1.7,54.2-f*.8),(23.4-f*2,54-f*1.6),(26.6-f,50),(31.4,46.4),(30.2,42)])
        c.on(COAT,2,k,[(28,38),(32.4,38),(32.8,46),(30-f,51),(28-f*1.6,58),(18-f*2,58),(25-f,50)],cp((35.6,49,.5),(34-f,53,.8),(33-f*1.2,56,1)))
        c.on(COAT,1,k,cp((24-f*2,54.4-f*1.6,.8),(29-f*1.7,54.4-f*.8,.7))); c.on(COAT,4,k,cp((36.4,41.4,.8),(37,43.4,.6)),cp((31-f*.6,50,.5),(29.6-f*1.2,53.4,.5)))
        c.on(BRASS,3,k,cp((40.2,40,.55),(40.6,43,.55),(39.6,46,.5),(39.4,49,.5),(38-f*.6,51.2,.55)))
        q=c.part(BOOT,[(30.6,45.4),(41,45.4),(41,47),(30.4,47)]); c.dot(38,45,BRASS[4],2,2); c.dot(39,46,BRASS[2])
        # morral con correa
        c.on(BOOT,3,k,cp((38.4,39.4,.5),(30,47.4,.5))); 
        dm=5 if jet is not None else 0; c.move(bx*.6+dm,b)
        s=c.part(BOOT,[(26,47.4),(32,47.4),(32.4,52),(26,52)]); c.on(BOOT,2,s,[(25,51),(34,51),(34,54),(25,54)],[(25,47),(27,47),(27,54),(25,54)]); c.on(BOOT,4,s,cp((28,48,.5),(32,48,.5))); c.dot(29,50,BRASS[4],2,2); c.dot(30,51,BRASS[2])
    else:   # bata de paciente: cae recta y suelta, sin cinturón ni morral, atada atrás con dos cintas
        k=c.part(COAT,[(31,39),(40.8,39),(41.8,43),(42.4,49),(42.8-f*.6,53.4-f*.3),(37-f,54.6-f*.3),(29-f*1.5,55-f*.8),(25.6-f*2,54-f*1.4),(28.4-f,48),(30.2,42)])
        c.on(COAT,2,k,[(28,38),(32.2,38),(32,46),(30-f,51),(29-f*1.5,58),(20-f*2,58),(26-f,50)],cp((36.4,45,.5),(35.6-f*.6,50,.7),(35-f,54.6,.9)),cp((40.4,47,.45),(40-f*.6,53.4,.6)))
        c.on(COAT,1,k,cp((26-f*2,55-f*1.4,.7),(31-f*1.5,55.6-f*.8,.7),(37-f,55.2-f*.3,.6))); c.on(COAT,4,k,cp((37.6,41,.8),(38.6,45,.6)),cp((33.4-f*.5,48,.5),(32-f*1.2,53,.5)))
        for y_ in (43,47.4): c.part(COAT,('c',[(30,y_,.7),(27.4-f*.6,y_+1.2+w*.4,.6),(26-f,y_+3+w*.6,.4)]),base=4)
    # cabeza de perfil, como Rook: un ojo y el hocico corto de gata que sobresale
    c.move(hx0,b)
    n=c.part(COAT,[(32,35.4),(43.2,35.6),(42.8,40.4),(32.4,40.4)]); c.on(COAT,2,n,[(31,37.8),(44,38.8),(44,41),(31,41)]); c.on(COAT if gown else BRASS,4 if gown else 3,n,[(31,35),(45,35),(45,36.2),(31,36.2)])
    c.move(hx0,b+nod)
    E=lambda p,o: at(p,0,0,ear*.3,*o); o=(43,20); e=c.part(FUR,E([(39.8,20),(43.8,10.4),(45,10.6),(46.4,20)],o)); c.on(FUR,2,e,E([(39,21),(43.4,9.4),(42.8,21)],o)); c.on(SKIN,2,e,E([(43,18),(44.4,13),(45.4,18)],o))
    d=0
    z=c.part(FUR,el(39.2,26.4,7,7.4),[(43.6,22.6),(45.6,24.6),(46.1,26.6),(47.8-d,27.8),(48.3-d,29.2),(47.8-d,31.4),(46.2-d,33.4),(43,34.8),(39,35)])
    c.on(FUR,2,z,cp((34,31,1.6),(37,34,1.3),(41,35.6,1),(45.6-d,34.4,.8)))
    c.on(FUR,4,z,el(45.6-d,30.4,1.9,1.5),cp((44.6,23.4,.6),(45.6,25.4,.6)))     # el morrito, más claro
    o=(34,21); e=c.part(FUR,E([(29.6,22),(31,9.6),(32.4,9.2),(39.4,18.6),(37,21)],o)); c.on(FUR,2,e,E([(28,23),(30.8,8),(31.8,8),(31.8,22)],o))
    c.on(SKIN,2,e,E([(32.4,20),(32.8,12.6),(37.6,18.8)],o)); c.on(SKIN,3,e,E([(34.4,20),(34.4,15.4),(37.6,18.8)],o))
    # pelo: la onda nace arriba de la frente y se peina hacia atrás; un mechón corto cae adelante
    top=c.part(HAIR,[(29.4,24),(30.4,20.4),(34,17.8),(39,16.6),(43.4,17.4),(46,20),(46.6,22.4),(43.4,21.4),(40.6,21.4),(35,24.6),(30,28)])
    c.on(HAIR,2,top,cp((30.6,24.4,1),(33,21.6,.8)))
    def wave(pts,sh=1):
        q=smooth(pts,8); f_=c.part(HAIR,('c',q)); c.on(HAIR,2,f_,('c',[(x-r_*.2,y+r_*.6,r_*.55) for x,y,r_ in q])); c.on(HAIR,4,f_,('c',[(x+r_*.1,y-r_*.45,.6) for x,y,r_ in q[3:15]])); return f_
    wave([(31.6,24,2.6),(31.4,29,2.9),(33,34,2.5),(32.2+w*.3-v*2,39,1.8),(34.2+w*.5-v*6,43-v*3,.3)])
    wave([(41.6,18.6,1.5),(44.6,19.4,1.6),(46.6,21.4,1.2),(48.8,22.6,.3)])
    g_=wave([(42.4,18.6,1.4),(39.4,20.2,2.4),(36.4,23.6,2.4),(34.4,27.4,1.8),(31-v,30,.3)])
    c.on(HAIR,5,g_,cp((37.6,19.2,.5),(39.8,18.3,.5)))
    # rostro tranquilo: ojo grande, ceja relajada y sonrisa de gato apenas marcada
    G=(hx('#0E4A44'),hx('#1F9A7A'),hx('#6AE8B4')); LIP=hx('#A4534E'); NOSE=hx('#BA5554')   # colores del retoque del autor
    c.dot(41,22,HAIR[1],3)
    if face=='smile':
        c.dot(41,24,INK,3); c.dot(40,25,INK); c.dot(44,25,INK); c.dot(39,24,INK)   # párpado en arco: despierta, no cansada
        c.dot(40,26,CREAM_,1,3); c.dot(41,25,G[0],3); c.dot(41,26,G[1],4,2); c.dot(41,28,G[2],4); c.dot(42,29,G[1],2)
        c.dot(43,25,INK,1,3); c.dot(41,25,CREAM_,1,2)
    elif face in('blink','lick'): c.dot(40,28,INK,5); c.dot(39,27,INK)
    else: c.dot(41,26,INK,3); c.dot(40,27,INK); c.dot(44,27,INK); c.dot(39,28,INK)
    c.dot(46-d,28,NOSE,2); c.dot(47-d,29,NOSE); c.dot(39,31,SKIN[3],2)
    c.dot(46-d,31,LIP); c.dot(45-d,32,LIP); c.dot(44-d,32,LIP)   # sonrisa mínima del autor: entre la nariz y la boca queda siempre un renglón de pelaje
    c.move(hx0,b)
    if not gown: c.dot(41,38,BRASS[4],2,2); c.dot(42,39,BRASS[2])
    # brazo cercano
    if hand:
        c.move(); S0=(34.4+bx,41+b); T=(hand[0]+hx0,hand[1]+b); dx,dy=T[0]-S0[0],T[1]-S0[1]; D=(dx*dx+dy*dy)**.5; u=max(.6,(7.4**2-min(D/2,7.3)**2)**.5)
        E_=((S0[0]+T[0])/2-dy/D*u*-1,(S0[1]+T[1])/2+dx/D*u); E_=(E_[0],E_[1])
        k1=c.part(COAT,cp((*S0,2.3),(*E_,2.2))); c.on(COAT,4,k1,cp((S0[0],S0[1]-1,.7),(E_[0],E_[1]-1,.5)))
        m_=(E_[0]+(T[0]-E_[0])*.62,E_[1]+(T[1]-E_[1])*.62); k2=c.part(COAT,cp((*E_,2.2),(*m_,2.2))); c.on(COAT,2,k2,cp((E_[0]+1,E_[1]+1.2,1)))
        if bomb: bomba(c,T[0]+bomb[0],T[1]+bomb[1],bomb[2])
        pw=c.part(FUR,cp((*m_,1.5),(*T,2.1))); c.on(FUR,2,pw,cp((T[0]-1,T[1]+1.6,1))); c.dot(int(T[0]),int(T[1]),SKIN[2]); c.dot(int(T[0])-1,int(T[1])-1,SKIN[2])
        if face=='lick': c.move(hx0,b+nod); c.dot(44-d,32,hx('#F0708A'),3,1); c.dot(44-d,33,hx('#F0708A'),2)
        c.move(); return c.done(),None
    a=arm if arm else (0,0); ox,oy=33.4,41.6
    if hold: P_=at([(33.2,46)],0,0,a[0],ox,oy)[0]; tool(c,hold,*at([(33.5,51)],P_[0]-33.2+bx*.8,P_[1]-46+b,a[0]+a[1]+.25,33.2,46)[0],turn)
    c.move(bx*.8,b,a[0],ox,oy)
    v_=c.part(COAT,cp((33.4,41.8,2.3),(33.2,45.6,2.1))); c.on(COAT,2,v_,cp((31.4,42,1),(31.2,46,1.2))); c.on(COAT,4,v_,cp((34.2,41,.7),(34.2,43.6,.5)))
    jx,jy=33.2,46; px,py=at([(jx,jy)],0,0,a[0],ox,oy)[0]; c.move(px-jx+bx*.8,py-jy+b,a[0]+a[1]+.25,jx,jy)
    d=c.part(FUR,cp((33.4,50.4,1.5),(33.6,51.6,1.5))); c.on(FUR,2,d,cp((32.4,52,.8)))
    g=c.part(COAT,cp((33.2,46,2.1),(33.3,48.6,2.2))); c.on(COAT,2,g,cp((31.6,47,1),(31.6,49,1.2))); c.on(COAT,4,g,cp((31.4,49.6,.55),(35,49.6,.55)))
    c.move(); return c.done(),None
def frames(gown=False):
    from functools import partial
    o={}; miri=partial(globals()['miri'],gown=gown)
    for i in range(6): t=i/6*2*pi; o[f'miri/idle/{i}']=miri(bob=round(.5-.5*cos(t)),w=sin(t),face='blink' if i==5 else 'smile')
    for i in range(8):
        k=i/8; q=2*pi*k; o[f'miri/run/{i}']=miri(bob=(0,1,0,-1)[i%4],lean=.55,legs=('run',k),arm=(-cos(q)*.95,.75),back=(cos(q)*.95,.75),w=sin(2*q),flare=1.2+.6*cos(2*q),wind=.6+.12*sin(2*q),lift=-3)
    o['miri/jump/0']=miri(bob=-2,lean=.2,legs=((.95,1.3),(-.35,.5)),arm=(-.6,.6),back=(1,.7),wind=.05,lift=2,flare=-.3)
    o['miri/fall/0']=miri(bob=-2,legs=((.5,.8),(-.5,.4)),arm=(-1.2,-.3),back=(1.6,.3),wind=.8,lift=-4,flare=1.6)
    for i,(b,j) in enumerate(((0,3),(1,6),(0,2),(-1,5))): o[f'miri/flyidle/{i}']=miri(bob=-5+b,lean=.5,legs=((.55,1.0),(.15,.8)),arm=(.5,.5),back=(1.2,.4),w=(0,1,0,-1)[i],wind=.4+.05*b,flare=-.4,lift=-1,jet=j)
    # Nado: el mismo braceo de Rook, con las patas al aire, el pelo y la cola flotando.
    for i,(b,a,l) in enumerate(((0,2.1,.0),(0,1.55,.45),(-1,.8,.75),(-.6,1.3,.4))): o[f'miri/swim/{i}']=miri(bob=b,lean=.8,legs=((.5-l,.35),(-.75+l,.55+l*.9)),arm=(a,.15),back=(a+.35,.2),w=l,wind=.5+.1*l,flare=1.2,lift=3)
    # Espera: lame la patita dos veces, se la pasa por la cara dos veces y queda contenta.
    G=[((44,36.8),'lick',1),((43.8,35.8),'blink',1),((44,36.8),'lick',1),((43.8,35.8),'blink',1),((43.8,35.8),'blink',1),((37.4,26.4),'blink',2),((40.6,32.8),'blink',2),((37.4,26.4),'blink',2),((40.6,32.8),'blink',2),((44,36.8),'lick',1),(None,'happy',0),(None,'happy',0)]
    for i,(h,f,n) in enumerate(G): t=i/12*2*pi; o[f'miri/afk/{i}']=miri(hand=h,face=f,nod=n,w=sin(t),tw=sin(2*t)*.8,bob=1 if i in(1,3,6,8,11) else 0)
    sit=dict(down=5.6,legs=((1.35,1.4),(1.15,1.25))); st=((.2,.15),(-.2,.1))
    P={'sit':[dict(sit,bob=b,arm=(.8,.5),back=(.7,.35),w=b) for b in (0,.45)],
       'sitsign':[dict(sit,hand=h,back=(k,.35),w=q) for h,k,q in (((45,34.6),1.6,0),((42.4,38),1.9,.4),((39.4,31.4),2.2,0),((44,41),.7,-.4))],
       'sign':[dict(hand=h,back=(k,.35),w=q) for h,k,q in (((45.4,36.4),1.5,0),((39.4,31.4),1.2,.4),((42.4,38.4),2.1,0),((46.6,34.6),1.6,-.4))],
       'hug':[dict(lean=.5,arm=(1.6,.45),back=(1.4,.35),face='happy',bob=b,w=q,tw=q*.6) for b,q in ((0,0),(0,.5),(1,.9),(1,.5))],
       'rest':[dict(sit,lean=.6,arm=(1,.4),back=(.9,.35),face='blink',nod=1,bob=b,w=b,ear=.3) for b in (0,.45)],
       'scared':[dict(down=2.4,ground=55.2,legs=((.75,1.15),(.2,1.0)),hand=(42.4,32.4),back=(2.2,.5),face='blink',nod=1,w=q,ear=1.2,lift=1) for q in (-.5,.5)],
       'hack':[dict(lean=.25,arm=(1.15+d,.35),back=(1.2-d,.35),w=d*3) for d in (0,.22)],
       'lever':[dict(legs=((.5,.3),(-.5,.2)),arm=(1.35,.35),back=(1.3,.5),t=2.0+d,hold='llave',ear=.2,w=d*4) for d in (0,.14)]}
    for a,ps in P.items():
        for i,p in enumerate(ps): o[f'miri/{a}/{i}']=miri(**p)
    if not gown:   # Boss rush: en el aire, con la mochila. Levanta la bomba, la tira y sigue el gesto.
        fly=dict(lean=.5,legs=((.55,1.0),(.15,.8)),flare=-.4,lift=-1,wind=.4)
        for i,p in enumerate((dict(bob=-4,hand=(27.4,27),bomb=(-2.4,-5.4,.4),back=(1.5,.3),jet=2,ear=.5),dict(bob=-2,hand=(30.8,23.6),bomb=(-.6,-5.6,.1),back=(1.7,.2),jet=2,w=.6,ear=.5),dict(bob=-5,hand=(48.6,39.4),back=(-.7,.4),jet=2,w=-.6,wind=.5))): o[f'miri/bomb/{i}']=miri(**{**fly,**p})
    if gown: return {k.replace('miri/','gowned/'):v for k,v in o.items()}
    return o
