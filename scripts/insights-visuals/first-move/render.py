from pathlib import Path
import cairosvg, io
from PIL import Image
P=Path(__file__).parent
BG='#F8F9FD'; BLUE='#003876'; TEAL='#00CDB8'; NAVY='#021336'
def motif(x,y,s):
 return f'''<g transform="translate({x} {y}) scale({s})"><path d="M55 108H232" stroke="{BLUE}" stroke-width="1" opacity=".2"/>{''.join(f'<circle cx="{a}" cy="88" r="18" fill="{BLUE}"/>' for a in [78,128,178,228])}<path d="M228 63 Q246 25 281 40" fill="none" stroke="{TEAL}" stroke-width="2" stroke-dasharray="4 5"/><circle cx="281" cy="40" r="18" fill="{TEAL}"/></g>'''
def save(name,w,h,body,ext):
 svg=f'<svg xmlns="http://www.w3.org/2000/svg" width="{w}" height="{h}" viewBox="0 0 {w} {h}"><rect width="{w}" height="{h}" fill="{BG}"/>{body}</svg>'
 (P/(name+'.svg')).write_text(svg)
 im=Image.open(io.BytesIO(cairosvg.svg2png(bytestring=svg.encode()))).convert('RGB'); im.save(P/(name+'.'+ext),lossless=True) if ext=='webp' else im.save(P/(name+'.'+ext))
for name,w,h in [('hero-16x9',1600,900),('hero-4x3-mobile',1200,900)]:
 s=w/410; save(name,w,h,motif((w-340*s)/2,(h-148*s)/2,s),'webp')
body=f'''<g fill="{NAVY}"><text x="64" y="75" font-family="Inter, sans-serif" font-size="23" font-weight="600">AshviTech <tspan fill="{BLUE}" font-weight="400">/ Insights</tspan></text><path d="M64 103H1136" stroke="{BLUE}" opacity=".18"/><text x="64" y="161" font-family="Inter, sans-serif" font-size="17" letter-spacing="3" fill="{BLUE}">GUIDE / 001</text><text x="64" y="258" font-family="Newsreader, Georgia, serif" font-weight="500" font-size="57" style="font-variation-settings:'opsz' 72">Proactive AI</text><text x="64" y="324" font-family="Newsreader, Georgia, serif" font-weight="500" font-size="57" style="font-variation-settings:'opsz' 72">agents</text><text x="64" y="390" font-family="Inter, sans-serif" font-size="27">Which one should you use,</text><text x="64" y="426" font-family="Inter, sans-serif" font-size="27">and for what?</text><path d="M64 531H1136" stroke="{BLUE}" opacity=".18"/><text x="64" y="574" font-family="Inter, sans-serif" font-size="19" fill="{BLUE}">Apoorv Agrawal · Founder, AshviTech</text><text x="1136" y="574" text-anchor="end" font-family="Inter, sans-serif" font-size="19" fill="{BLUE}">ashvi.tech/insights</text></g>'''+motif(550,183,1.75)
save('og-1200x630',1200,630,body,'png')
