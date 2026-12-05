"""Genera iconos PWA e iOS a partir de icono.jpg, en la raíz del repositorio."""
from pathlib import Path
from PIL import Image, ImageOps
ROOT = Path(__file__).resolve().parent
source = ROOT / 'icono.jpg'
if not source.is_file():
    raise SystemExit('ERROR: falta icono.jpg en la raíz del repositorio.')
img = ImageOps.exif_transpose(Image.open(source)).convert('RGB')
# Conservar todo el diseño, sin recortes. El color del margen se toma de la imagen.
bg = img.getpixel((0, 0))
folder = ROOT / 'icons'
folder.mkdir(exist_ok=True)
for name, size, inset in [('icon-192.png',192,0),('icon-512.png',512,0),('apple-touch-icon.png',180,0),('maskable-512.png',512,0.23)]:
    side=round(size*(1-2*inset))
    art=ImageOps.contain(img,(side,side),Image.Resampling.LANCZOS)
    out=Image.new('RGB',(size,size),bg)
    out.paste(art,((size-art.width)//2,(size-art.height)//2))
    out.save(folder/name,optimize=True)
print('Iconos generados desde icono.jpg.')
