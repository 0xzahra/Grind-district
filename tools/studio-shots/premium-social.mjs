// Reproducible link card from the actual native 3D engine capture and original logo.
import sharp from 'sharp'
const root='public/'
const logo=await sharp(root+'brand/logo-new.png').resize({width:360}).png().toBuffer()
const type=Buffer.from(`<svg width="1200" height="630" xmlns="http://www.w3.org/2000/svg">
<defs><linearGradient id="shade"><stop stop-color="#071c15" stop-opacity=".94"/><stop offset=".45" stop-color="#071c15" stop-opacity=".35"/><stop offset=".80" stop-color="#071c15" stop-opacity="0"/></linearGradient></defs>
<rect width="1200" height="630" fill="url(#shade)"/>
<rect x="48" y="380" width="100" height="3" rx="1.5" fill="#d4b475"/>
<text x="48" y="425" fill="#f8f4e8" font-family="DejaVu Serif" font-size="40" font-weight="700">Learn by playing.</text>
<text x="50" y="465" fill="#e6d3aa" font-family="DejaVu Sans" font-size="15" font-weight="600">EXPLORE THE 3D CITY • WEB3 LEARNING</text>
</svg>`)
await sharp(root+'screens/studio/hd/campus-entrance-premium-l.webp').resize(1200,630,{fit:'cover'}).composite([{input:type},{input:logo,left:40,top:142}]).jpeg({quality:90,mozjpeg:true}).toFile(root+'og-studio-city-premium.jpg')
