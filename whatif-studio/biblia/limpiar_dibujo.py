import sys
from PIL import Image, ImageFilter, ImageOps, ImageChops
src, out, rot = sys.argv[1], sys.argv[2], int(sys.argv[3])
im = Image.open(src).convert('L')
if rot: im = im.rotate(rot, expand=True)
bg = im.filter(ImageFilter.GaussianBlur(40))
# divide by background to flatten uneven light
import numpy as np
norm = Image.fromarray(np.clip(np.asarray(im,float)/np.maximum(np.asarray(bg,float),1)*255,0,255).astype('uint8'))
norm = ImageOps.autocontrast(norm, cutoff=1)
# alpha: darker -> more opaque
a = norm.point(lambda v: 0 if v > 200 else (255 if v < 120 else int((200-v)*255/80)))
ink = Image.new('RGBA', im.size, (20,20,20,255)); ink.putalpha(a)
bbox = a.getbbox(); ink = ink.crop(bbox)
ink.save(out)
# preview on cream paper
p = Image.new('RGBA', ink.size, (245,238,220,255)); p.alpha_composite(ink); p.convert('RGB').save(out.replace('.png','-prev.jpg'))
