"""Pack the previously supplied Bronya artwork, without rebuilding the original atlas.
Usage: python tools/art/bronya_studies.py /path/to/generated_images
Requires Pillow, numpy and scipy. Coordinates refer to the supplied study sheets.
"""
from pathlib import Path
import json, sys
import numpy as np
from scipy import ndimage as ndi
from PIL import Image, ImageOps

ROOT = Path(__file__).resolve().parents[2]
SRC = Path(sys.argv[1])
OUT = ROOT / 'src/assets'
atlas = json.loads((OUT / 'atlas.json').read_text())
original = Image.open(OUT / 'atlas.webp').convert('RGBA')
source = {
    'm':'exec-0f85d04d-b5dd-4c7a-9e98-08f49226ebe0.png',
    'c':'exec-c32c9f5f-da41-4679-9fc7-0866f72f0d49.png',
    's':'exec-a45bd72d-829c-4420-b04c-dfcdfee88758.png',
    'g':'exec-caa51ba7-3455-44f4-8863-09fde6cf2007.png',
    'e':'exec-edd3b5f8-401b-4ad0-a935-c614645446d1.png',
}
# Extract the connected silhouettes rather than cutting through overlapping weapons.
rows = {}
for name, file in source.items():
    image = Image.open(SRC / file).convert('RGBA')
    rgba = np.array(image)
    labels, count = ndi.label(rgba[:,:,3] > 100)
    groups = [[] for _ in range(5 if name in 'mc' else 1 if name=='e' else 4)]
    boundaries = {'m':[175,350,490,635,810], 'c':[160,315,450,620,810],
                  's':[225,420,630,810], 'g':[355,715,1080,1450], 'e':[724]}[name]
    for i, sl in enumerate(ndi.find_objects(labels),1):
        if sl is None: continue
        y,x = sl
        mask = labels[sl] == i
        if min(mask.shape)<25 or mask.sum()<1000: continue
        a = rgba[sl].copy()
        a[:,:,3] = np.where(mask, a[:,:,3], 0)
        factor = 1200 / image.width if name in 'mcs' else 1
        cy = (y.start+y.stop)/2*factor
        row = next((i for i,v in enumerate(boundaries) if cy<v),None)
        if row is None: continue
        groups[row].append((x.start,Image.fromarray(a)))
    rows[name] = [[im for _,im in sorted(group,key=lambda p:p[0])] for group in groups]
    print(name, [len(g) for g in rows[name]])

def raw(ref):
    group,row,index=ref
    return rows[group][row][index]

def crisp(im, scale):
    w,h=im.size
    im=im.resize((max(1,round(w*scale)),max(1,round(h*scale))),Image.Resampling.LANCZOS)
    a=np.asarray(im).copy()
    a[:,:,3]=np.where(a[:,:,3]>=115,255,0)
    a[a[:,:,3]==0]=0
    im=Image.fromarray(a)
    return im.crop(im.getbbox())

# Each row has one anatomical scale. Lower poses retain the head scale instead
# of being stretched to standing height. Grounded frames use the original feet origin.
standing = {'m':[139,123,114,105,114], 'c':[122,104,101,97,107],
            's':[199,182,182,180], 'g':[333,333,333,333], 'e':[570]}
def scale_for(ref):
    g,r,_=ref
    return 50 / (standing[g][r] * (1536/1200 if g in 'mcs' else 1))

frames = {}
overflow = {}
manifest = {}
muzzles = {}
def paste(key, ref, *, floor=62, anchor=None, scale=None, mirror=False, rotate=0, aim=None):
    im=raw(ref)
    if mirror: im=ImageOps.mirror(im)
    if rotate: im=im.rotate(rotate,expand=True,resample=Image.Resampling.NEAREST)
    im=crisp(im, scale if scale is not None else scale_for(ref))
    # Body center, not the center of the extended weapon.
    w,h=im.size
    x=round(36-w*(anchor if anchor is not None else .52))
    y=floor-h
    if aim in ('forward','ready'):
        # The outermost cannon pixels are not the toes: inspect the middle half.
        a=np.asarray(im)[:,:,3]
        lo,hi=round(h*.27),round(h*.69)
        ys,xs=np.where(a[lo:hi]>0)
        tip=xs.max()
        ys=ys[xs>=tip-1]+lo
        my=round(float(np.median(ys)))
        # Keep the body anchored; position the mouth at Rook's x when possible.
        x=52-int(tip)
        if aim=='forward': muzzles[key]=[52-36,62-(y+my)]
    if aim=='up':
        # The mouth is the red vertical aperture, above the raised right arm.
        a=np.asarray(im)
        rr,gg,bb,alpha=[a[:,:,i].astype(int) for i in range(4)]
        red=(rr>gg+25)&(rr>bb+12)&(alpha>0)
        red[:, :round(w*.72)]=False
        red[round(h*.25):,:]=False
        ys,xs=np.where(red)
        assert len(xs),key
        mx=round(float(np.median(xs)))
        top=max(0,int(ys.min())-1)
        muzzles[key]=[x+mx-36,62-(y+top)]

    canvas=Image.new('RGBA',(72,64))
    canvas.alpha_composite(im,(x,y))
    if x<0 or y<0 or x+im.width>72 or y+im.height>64:
        # Keep weapon tips beyond the logical player rectangle. Phaser supports
        # negative trim offsets while the original collision box stays fixed.
        overflow[key]=(im,x,y)

    if aim=='forward':
        # Retarget the supplied forearm/cannon to the game's original firing line.
        # A localized vertical remap leaves the feet and head scale unchanged.
        image=np.asarray(canvas).copy()
        muzzle_y=62-muzzles[key][1]
        dy=42-muzzle_y
        if dy:
            result=image.copy()
            for col in range(38,72):
                shift=dy*min(1,(col-38)/10)
                # Preserve the face above this band and the stance below it.
                top=max(24,muzzle_y-7); bottom=min(60,muzzle_y+15)
                points=np.array([0,top-1,muzzle_y-3,muzzle_y+3,bottom,63],dtype=float)
                if not np.all(np.diff(points)>0): continue
                target=points+np.array([0,0,shift,shift,0,0])
                if not np.all(np.diff(target)>0): continue
                inverse=np.interp(np.arange(64),target,points).round().astype(int)
                result[:,col]=image[inverse,col]
            canvas=Image.fromarray(result)
        muzzles[key]=[16,20]
    frames[key]=canvas
    if key in ('bronya/hug/1','bronya/hug/2','bronya/shootup/1'):
        # A subtle recoil/breathing palette change in the existing artwork; no positional jump.
        a=np.asarray(canvas).copy(); opaque=a[:,:,3]>0
        a[opaque,:3]=np.clip(a[opaque,:3].astype(int)+(-3 if key.endswith('/1') else 2),0,255)
        frames[key]=Image.fromarray(a)
    manifest[key]={'study':list(ref),'scale':round(scale if scale is not None else scale_for(ref),5),'offset':[x,y]}
    return canvas

def refs(g,r,*indices): return [(g,r,i) for i in indices]
M=lambda r,*i: refs('m',r,*i)
C=lambda r,*i: refs('c',r,*i)
S=lambda r,*i: refs('s',r,*i)
G=lambda r,*i: refs('g',r,*i)
E=lambda *i: refs('e',0,*i)

# In-game sequence order follows Rook's original animation counts.
def seq(prefix, sources, **opts):
    for i,ref in enumerate(sources): paste(f'{prefix}/{i}',ref,**opts)

seq('bronya/idle',G(0,0,1,0,1,0,1))
stride=E(0,1)+G(1,1,0)+E(2,3)+G(0,2)+G(3,2)
seq('bronya/run',stride,aim='ready')
# Fire while moving: actual independent leg poses, preserving the phase on transition.
seq('bronya/runshoot',stride,aim='forward')
seq('bronya/shoot',G(3,0)+C(0,3),aim='forward')
seq('bronya/shootup',G(3,1)*2,aim='up')
seq('bronya/airshoot',G(1,2),aim='forward',floor=60)
seq('bronya/jump',M(1,8),floor=60)
seq('bronya/fall',M(1,12))
seq('bronya/dash',M(2,1),anchor=.45)
seq('bronya/dive',M(4,14),floor=62)
seq('bronya/wall',M(4,2),floor=61)
seq('bronya/glide',M(4,9,10),floor=61)
seq('bronya/swing',M(4,1,3),floor=61)
seq('bronya/swim',M(3,7,8,9,10),floor=60)
seq('bronya/kneel',M(2,7,11),floor=63)
seq('bronya/sit',S(1,2,3),floor=64)
seq('bronya/hold',S(1,6,7))
seq('bronya/brace',S(2,2,3))
seq('bronya/hug',S(0,3,3,3,3),anchor=.48)
seq('bronya/aim',S(0,1),aim='forward')
seq('bronya/hurt',C(4,2))
# Roll fits the original 22x20 tunnel envelope.
for i,deg in enumerate((0,-90,180,90)):
    ref=G(2,2)[0]
    im=raw(ref)
    paste(f'bronya/roll/{i}',ref,scale=min(21/im.width,20/im.height),rotate=deg,floor=63,anchor=.5)
# Wrench, spear, hammer, chains: use poses that actually show the equipped tool.
seq('bronya/slash',C(2,2,3,4,6),anchor=.40)
seq('bronya/slash2',C(2,6,5,4,3),anchor=.42)
seq('bronya/slash3',C(2,1,2,4,5),anchor=.40)
seq('bronya/upslash',C(2,2,4,6),anchor=.42)
seq('bronya/spin',C(2,3,5,4,6),anchor=.43)
seq('bronya/rise',C(1,2,3),anchor=.46)
seq('bronya/thrust',C(2,4),anchor=.40)
seq('bronya/hammer',C(3,8,9,10,11),anchor=.44)
seq('bronya/spear/dash',C(2,11),anchor=.42)
seq('bronya/spear/dive',C(3,5),anchor=.42)
seq('bronya/spear/stab',C(2,9,10,11),anchor=.42)
seq('bronya/spear/sweep',C(3,0,1,6,5),anchor=.45)
seq('bronya/spear/spin',C(3,1,2,3,6),anchor=.5)
seq('bronya/spear/up',C(3,0,1,2),anchor=.49)
seq('bronya/spear/wind',C(2,8,9),anchor=.47)
seq('bronya/maul/back',C(3,8,9,10,12,13),anchor=.43)
seq('bronya/maul/dive',C(3,11),anchor=.42)
seq('bronya/maul/spin',C(3,8,9,10,13),anchor=.46)
seq('bronya/maul/swing',C(3,8,9,10,11,12),anchor=.44)
seq('bronya/maul/up',C(3,8,9,10),anchor=.47)
seq('bronya/chained/dive',C(4,7),anchor=.42)
# La cadena se ve en todos los cuadros: alternar con la pose sin cadena la hacía parpadear.
seq('bronya/chained/idle',C(4,6)*6,anchor=.48)
seq('bronya/chained/kneel',M(2,7,11))
seq('bronya/chained/sit',S(1,2,3),floor=64)
seq('bronya/chained/rise',C(4,6,7,8),anchor=.42)
seq('bronya/chained/slash',C(4,6,7,8,10),anchor=.43)
seq('bronya/chained/slash2',C(4,10,9,8,11),anchor=.43)
seq('bronya/chained/slash3',C(4,6,7,9,10),anchor=.42)
seq('bronya/chained/spin',C(4,7,8,9,10),anchor=.43)
seq('bronya/chained/thrust',C(4,9),anchor=.42)
seq('bronya/chained/up',C(4,6,7,8),anchor=.46)
seq('bronya/chained/upslash',C(4,6,7,8),anchor=.46)

# El brazo del último paso es más largo: alineado por la mano, el cuerpo quedaba atrás y la carrera daba un tirón.
for key in ('bronya/run/7','bronya/runshoot/7'):
    moved=Image.new('RGBA',(72,64))
    moved.paste(frames[key].crop((0,0,68,64)),(4,0))
    frames[key]=moved
    manifest[key]['offset'][0]+=4

def gel(im):
    arr=np.asarray(im).copy()
    l=np.asarray(im.convert('L')).astype(float)/255
    arr[:,:,:3]=np.stack([28+98*l,65+157*l,72+150*l],axis=-1).astype('uint8')
    return Image.fromarray(arr)

# Muestra Nueve copies the selected protagonist, including its weapon.
for key in atlas:
    if not key.startswith('nine/'): continue
    _,action,index=key.split('/')
    idx=int(index)
    if action=='melt':
        base=frames['bronya/sit/0'].crop(frames['bronya/sit/0'].getbbox())
        fac=[.65,.75,.85,.75][idx]
        im=crisp(base,fac)
        canvas=Image.new('RGBA',(72,64))
        canvas.alpha_composite(im,(36-im.width//2,64-im.height))
    else:
        p={'pierce':'spear/stab','pound':'maul/swing'}.get(action,action)
        canvas=frames[f'bronya/{p}/{idx}']
    frames['bronya/'+key]=gel(canvas)
    if action!='melt' and f'bronya/{p}/{idx}' in overflow:
        piece,ox,oy=overflow[f'bronya/{p}/{idx}']; overflow['bronya/'+key]=(gel(piece),ox,oy)
    manifest['bronya/'+key]={'derived':key,'gel':True}

# 84x84 portraits from the expression sheet, retaining its original faces.
for i,mood in enumerate(['','_moved','_glad','_calm']):
    im=raw(S(3,10+i)[0]); im=crisp(im,84/max(im.size))
    canvas=Image.new('RGBA',(84,84)); canvas.alpha_composite(im,((84-im.width)//2,84-im.height))
    frames['portrait/bronya'+mood]=canvas
frames['portrait/bronya_nine']=gel(frames['portrait/bronya'])

# Preserve the original Miri from the scene art, not the study's placeholder.
for i in range(3):
    x,y,w,h,tx,ty,fw,fh=atlas['prop/pair12/0']
    orig=Image.new('RGBA',(fw,fh));orig.alpha_composite(original.crop((x,y,x+w,y+h)),(tx,ty))
    # Miri is the left member; the right member is replaced by the rear-facing study.
    keep=[29,29,29][i]
    miri=orig.crop((0,0,keep,fh))
    ref=S(2,4+2*i)[0] if i<2 else S(3,0)[0]
    im=crisp(raw(ref),scale_for(ref))
    cv=Image.new('RGBA',(fw,fh))
    cv.alpha_composite(miri,(0,0))
    cv.alpha_composite(im,(min(fw-im.width,31),fh-im.height))
    frames[f'bronya/scene/pair12/{i}']=cv

# Exact coverage is mandatory; never silently use idle for an absent atlas entry.
expected={('bronya/'+k.removeprefix('rook/') if k.startswith('rook/') else 'bronya/'+k)
          for k in atlas if k.startswith(('rook/','spear/','maul/','chained/','nine/')) and '/afk/' not in k}
# El gesto de espera, el parpadeo y las coletas sueltas los pone bronya_vida.py: hay que correrlo después.
assert expected<=frames.keys(), sorted(expected-frames.keys())
expected|={'portrait/bronya'+k.removeprefix('portrait/rook') for k in atlas if k.startswith('portrait/rook')}
expected|={'portrait/bronya_nine'}|{f'bronya/scene/pair12/{i}' for i in range(3)}
assert expected<=frames.keys()
# Fixed cells, trim rectangle metadata, deterministic numeric frame order.
sheet=Image.new('RGBA',(960,((len(frames)+9)//10)*88))
result={}
for i,(key,im) in enumerate(sorted(frames.items(),key=lambda kv:kv[0])):
    bbox=im.getbbox()
    assert bbox, key
    x,y=i%10*96,i//10*88
    piece=im.crop(bbox); tx,ty=bbox[:2]
    if key in overflow:
        piece,tx,ty=overflow[key]
    assert piece.width<=96 and piece.height<=88,key
    sheet.alpha_composite(piece,(x,y))
    result[key]=[x,y,piece.width,piece.height,tx,ty,im.width,im.height]
sheet.save(OUT/'bronya.webp',lossless=True,method=6)
(OUT/'bronya.json').write_text(json.dumps(result,ensure_ascii=False,separators=(',',':'))+'\n')
(OUT/'bronya-muzzles.json').write_text(json.dumps(muzzles,indent=2)+'\n')
# Keep the mapping auditable in source control.
(ROOT/'tools/art/bronya-studies-map.json').write_text(json.dumps(manifest,indent=2)+'\n')
print('Exact replacements:',len(expected),'total frames:',len(frames),'atlas:',sheet.size,'muzzles',muzzles)
