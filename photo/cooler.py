# Cuts the pictures of photo/cooler-blender.py down to the case of the air conditioner. usage: python -I photo/cooler.py <out folder of the Blender step>
#  docs/photo/cooler.webp  clean above, rusted below. The front takes three quarters of each row, the side the last quarter
import sys,os
import numpy as np
from PIL import Image
src=sys.argv[1].rstrip('/\\')+'/';out=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))+'/docs/photo/cooler.webp';s=Image.new('RGB',(512,512))
for j,kind in enumerate(('clean','rust')):
    for x,w,view,(a,b) in ((0,384,'front',(.02,.962)),(384,128,'left',(.318,.866))):
        im=Image.open(f'{src}cooler-{kind}-{view}.png').convert('RGBA');im=im.crop((round(a*im.width),1,round(b*im.width),round(.526*im.height))).resize((w,256),Image.LANCZOS);back=Image.new('RGBA',im.size,(70,70,68,255));back.alpha_composite(im);a=np.asarray(back.convert('RGB')).astype(float)
        if view=='left':a*=np.where(a.min(-1)>195,.22,1)[...,None] # the white seen through its slots
        s.paste(Image.fromarray(a.astype(np.uint8)),(x,j*256))
s.save(out,quality=78,method=6);print(os.path.getsize(out)//1000,'KB')
