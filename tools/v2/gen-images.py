import numpy as np, random, json, sys
from PIL import Image, ImageEnhance, ImageOps
random.seed(7)
A='assets/'
names=['mine-drill','foundry-casting','foundry-descaling','manufacturing-inspection','oil-gas-securing','packaging-line','packaging-sealing','warehouse-scanning']
src={n:Image.open(A+n+'.webp').convert('RGB') for n in names}
W,H=1672,941

def crop(im,cx,cy,w):
    cw=w*W; ch=cw*9/16
    x0=min(max(cx*W-cw/2,0),W-cw); y0=min(max(cy*H-ch/2,0),H-ch)
    return im.crop((int(x0),int(y0),int(x0+cw),int(y0+ch)))

def fisheye(im,k=0.38):
    a=np.asarray(im).astype(np.float32); h,w=a.shape[:2]
    yy,xx=np.mgrid[0:h,0:w]; nx=(xx-w/2)/(w/2); ny=(yy-h/2)/(w/2)
    r=np.sqrt(nx*nx+ny*ny); f=1+k*r*r
    sx=np.clip((nx/f)*(w/2)+w/2,0,w-1).astype(int); sy=np.clip((ny/f)*(w/2)+h/2,0,h-1).astype(int)
    out=a[sy,sx]
    v=np.clip(1.15-0.75*r**2.2,0.12,1)[...,None]   # lens vignette
    return Image.fromarray(np.clip(out*v,0,255).astype(np.uint8))

# 1. mosaic sprite: 8 frames x 8 variants, 192x108 tiles, 8x8 grid
TW,TH=192,108
sprite=Image.new('RGB',(TW*8,TH*8))
i=0
for n in names:
    for v in range(8):
        im=src[n]
        if v: im=crop(im,random.uniform(.3,.7),random.uniform(.35,.7),random.uniform(.5,.85))
        if random.random()<.5: im=ImageOps.mirror(im)
        im=im.resize((TW*2,TH*2),Image.LANCZOS)
        im=fisheye(im,random.uniform(.25,.5))
        im=ImageEnhance.Brightness(im).enhance(random.uniform(.85,1.15))
        im=ImageEnhance.Color(im).enhance(random.uniform(.9,1.3))
        sprite.paste(im.resize((TW,TH),Image.LANCZOS),((i%8)*TW,(i//8)*TH)); i+=1
sprite.save(A+'v2/mosaic.webp',quality=72,method=6)

# 2. detail crops for the industry tabs
crops={
 'mine-drill':[('drill',.56,.5,.5),('grip',.4,.6,.42),('face',.6,.3,.45)],
 'foundry-casting':[('brush',.55,.5,.5)],
 'foundry-descaling':[('scaler',.6,.5,.5)],
 'manufacturing-inspection':[('brush',.62,.42,.42),('tray',.45,.72,.45),('line',.2,.3,.42)],
 'oil-gas-securing':[('ratchet',.5,.65,.45),('pipe',.25,.3,.5),('yard',.8,.3,.42)],
 'packaging-line':[('controls',.84,.42,.32)],
 'packaging-sealing':[('tape',.6,.55,.45)],
 'warehouse-scanning':[('scan',.75,.65,.45),('hand',.35,.5,.42),('conveyor',.6,.25,.45)],
}
for n,cs in crops.items():
    for tag,cx,cy,w in cs:
        crop(src[n],cx,cy,w).resize((800,450),Image.LANCZOS).save(f'{A}v2/{n}-{tag}.webp',quality=78,method=6)

# 3. dark logo for the cream page
lg=Image.open(A+'pulse-logo.png').convert('RGBA'); a=np.asarray(lg).copy()
a[...,0]=0x16; a[...,1]=0x15; a[...,2]=0x13
Image.fromarray(a).save(A+'v2/pulse-logo-dark.png',optimize=True)
