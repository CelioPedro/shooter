"""Outline "Âmbar" from Instrument Serif (SIL OFL 1.1, allows logo use) into one SVG path, y-down, baseline at 0."""
from fontTools.ttLib import TTFont
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
F=r"C:/Users/celio/OneDrive/Área de Trabalho/shooter/node_modules/@fontsource/instrument-serif/files/instrument-serif-latin-400-normal.woff"
def wordmark(text="Âmbar", size=100.0, track=-0.01):
    f=TTFont(F); gs=f.getGlyphSet(); cmap=f.getBestCmap(); upm=f["head"].unitsPerEm; s=size/upm
    hm=f["hmtx"]; pen=SVGPathPen(gs); x=0.0
    for ch in text:
        g=cmap[ord(ch)]
        gs[g].draw(TransformPen(pen,(s,0,0,-s,x,0)))
        x+=hm[g][0]*s+track*size
    os2=f["OS/2"]
    return pen.getCommands(), x-track*size, getattr(os2,"sCapHeight",0)*s
if __name__=="__main__":
    d,w,cap=wordmark(size=200)
    print("width",round(w,1),"cap",round(cap,1))
    open("nome-preto.svg","w").write(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="-4 -230 {w+8:.1f} 290"><path fill="#000" d="{d}"/></svg>')
