"""Build the Âmbar logo kit SVGs: symbol, wordmark (accent split out), horizontal + stacked lockups, colourways."""
import os
from fontTools.ttLib import TTFont
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
from fontTools.pens.boundsPen import BoundsPen
from build import BODY, BAND, X, Y, W, H
F=r"C:/Users/celio/OneDrive/Área de Trabalho/shooter/node_modules/@fontsource/instrument-serif/files/instrument-serif-latin-400-normal.woff"
INK, BRAND, PAPER = "#15120f", "#c8734a", "#f3efe8"
f=TTFont(F); gs=f.getGlyphSet(); upm=f["head"].unitsPerEm; hm=f["hmtx"]
# glyph run: Â is drawn as A + circumflex so the accent can take the brand colour
RUN=[("A",0),("m",-0.035),("b",-0.012),("a",-0.01),("r",-0.01)]  # (glyph, space before, in em) — optical spacing
def word(size):
    s=size/upm; letters=SVGPathPen(gs); acc=SVGPathPen(gs); bp=BoundsPen(gs); x=0.0
    for i,(g,adj) in enumerate(RUN):
        x+=adj*upm*s
        t=(s,0,0,-s,x,0); gs[g].draw(TransformPen(letters,t)); gs[g].draw(TransformPen(bp,t))
        if g=="A":
            comp=[c for c in f["glyf"]["Acircumflex"].components if c.glyphName!="A"][0]
            ta=(s,0,0,-s,x+comp.x*s,-comp.y*s); gs[comp.glyphName].draw(TransformPen(acc,ta)); gs[comp.glyphName].draw(TransformPen(bp,ta))
        x+=hm[g][0]*s
    return letters.getCommands(), acc.getCommands(), bp.bounds  # bounds: xmin,ymin,xmax,ymax (y-down)
def svg(vb, body, bg=None):
    return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{vb}">' + (f'<rect x="{vb.split()[0]}" y="{vb.split()[1]}" width="{vb.split()[2]}" height="{vb.split()[3]}" fill="{bg}"/>' if bg else "") + body + "</svg>"
def symbol(ink, band, dx=0, dy=0, k=1):
    tr=f' transform="translate({dx} {dy}) scale({k})"' if (dx or dy or k!=1) else ""
    return f'<g{tr}><path fill="{band}" d="{BAND}"/><path fill="{ink}" fill-rule="evenodd" d="{BODY}"/></g>'
def symbol_mono(ink, dx=0, dy=0, k=1):
    tr=f' transform="translate({dx} {dy}) scale({k})"' if (dx or dy or k!=1) else ""
    return f'<g{tr}><path fill="{ink}" fill-rule="evenodd" d="{BODY}"/></g>'
def wordg(letters, acc, ink, accent, dx, dy):
    return f'<g transform="translate({dx:.2f} {dy:.2f})"><path fill="{ink}" d="{letters}"/><path fill="{accent}" d="{acc}"/></g>'
os.makedirs("kit", exist_ok=True)
WR=lambda n,s: open(f"kit/{n}.svg","w").write(s)
# symbol
WR("simbolo-cor", svg("0 0 256 256", symbol(INK,BRAND)))
WR("simbolo-cor-sobre-escuro", svg("0 0 256 256", symbol(PAPER,BRAND)))
WR("simbolo-preto", svg("0 0 256 256", symbol_mono("#000")))
WR("simbolo-branco", svg("0 0 256 256", symbol_mono("#fff")))
WR("simbolo-terracota", svg("0 0 256 256", symbol_mono(BRAND)))
# wordmark sized so accent-top→baseline spans 84% of the camera body (208 px), optically centred on it
L,A,(x0,y0,x1,y1)=word(100); h=y1*0+(-y0); size=100*(0.74*H)/(-y0+max(0,y1))
L,A,(x0,y0,x1,y1)=word(size); wh=y1-y0; ww=x1-x0
WR("nome-cor", svg(f"{x0-8:.1f} {y0-8:.1f} {ww+16:.1f} {wh+16:.1f}", wordg(L,A,INK,BRAND,0,0)))
WR("nome-preto", svg(f"{x0-8:.1f} {y0-8:.1f} {ww+16:.1f} {wh+16:.1f}", wordg(L,A,"#000","#000",0,0)))
# horizontal lockup: symbol, gap = 1 band-height ×3 (48), wordmark centred on the body (y 28–236 → centre 132)
gap=48; wx=X+W+gap-x0; wy=(Y+H/2)-(y0+y1)/2-4  # -4: optical lift
total=X+W+gap+ww+X
vb=f"0 0 {total:.1f} 256"
WR("logo-horizontal-cor", svg(vb, symbol(INK,BRAND)+wordg(L,A,INK,BRAND,wx,wy)))
WR("logo-horizontal-sobre-escuro", svg(vb, symbol(PAPER,BRAND)+wordg(L,A,PAPER,BRAND,wx,wy)))
WR("logo-horizontal-preto", svg(vb, symbol_mono("#000")+wordg(L,A,"#000","#000",wx,wy)))
WR("logo-horizontal-branco", svg(vb, symbol_mono("#fff")+wordg(L,A,"#fff","#fff",wx,wy)))
# stacked: symbol on top, wordmark below, centred
k=1.0; sw=256*k; sy=0
L2,A2,(x0,y0,x1,y1)=word(size*0.62); ww=x1-x0; SW=max(ww+64, sw)
wy2=sy+(Y+H)*k+36-y0; wx2=(SW-ww)/2-x0; H2=wy2+y1+28
vb2=f"0 0 {SW:.1f} {H2:.1f}"
WR("logo-empilhado-cor", svg(vb2, symbol(INK,BRAND,(SW-sw)/2,sy,k)+wordg(L2,A2,INK,BRAND,wx2,wy2)))
WR("logo-empilhado-sobre-escuro", svg(vb2, symbol(PAPER,BRAND,(SW-sw)/2,sy,k)+wordg(L2,A2,PAPER,BRAND,wx2,wy2)))
# small-size cut (≤24 px): drop the film slot and thicken the band and lens ring
from build import ring, rrect, X, Y, W as BW, H as BH, R
cap=f"M{X} {Y+R}A{R} {R} 0 0 1 {X+R} {Y}H{X+BW-R}A{R} {R} 0 0 1 {X+BW} {Y+R}V76H{X}Z" + rrect(48,44,38,24,7)
low=f"M{X} 100H{X+BW}V{Y+BH-R}A{R} {R} 0 0 1 {X+BW-R} {Y+BH}H{X+R}A{R} {R} 0 0 1 {X} {Y+BH-R}Z" + ring(128,160,50) + ring(128,160,22)
WR("simbolo-pequeno-cor", svg("0 0 256 256", f'<path fill="{BRAND}" d="M{X} 76H{X+BW}V100H{X}Z"/><path fill="{INK}" fill-rule="evenodd" d="{cap+low}"/>'))
WR("simbolo-pequeno-preto", svg("0 0 256 256", f'<path fill="#000" fill-rule="evenodd" d="{cap+low}"/>'))
print("wordmark size", round(size,1), "lockup", vb, "stacked", vb2)
