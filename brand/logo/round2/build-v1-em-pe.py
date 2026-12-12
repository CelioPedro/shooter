"""Âmbar symbol, instant-camera direction. Construction on a 256 grid, unit 8.
Body: portrait rounded rect 168x208 (r40), cut by one 16-px band at y 84-100 (the band carries the brand colour).
Cap: viewfinder top-left (IG keeps it top-right) + shutter button on top-right edge. Lower: lens ring r46/24, film slot."""
def ring(cx,cy,r): return f"M{cx-r} {cy}A{r} {r} 0 1 0 {cx+r} {cy}A{r} {r} 0 1 0 {cx-r} {cy}Z"
def rrect(x,y,w,h,r): return f"M{x+r} {y}H{x+w-r}A{r} {r} 0 0 1 {x+w} {y+r}V{y+h-r}A{r} {r} 0 0 1 {x+w-r} {y+h}H{x+r}A{r} {r} 0 0 1 {x} {y+h-r}V{y+r}A{r} {r} 0 0 1 {x+r} {y}Z"
X,Y,W,H,R=44,28,168,208,40
B0,B1=84,100
cap=f"M{X} {Y+R}A{R} {R} 0 0 1 {X+R} {Y}H{X+W-R}A{R} {R} 0 0 1 {X+W} {Y+R}V{B0}H{X}Z" + rrect(64,46,34,22,6)
low=f"M{X} {B1}H{X+W}V{Y+H-R}A{R} {R} 0 0 1 {X+W-R} {Y+H}H{X+R}A{R} {R} 0 0 1 {X} {Y+H-R}Z" + ring(128,154,46) + ring(128,154,24) + rrect(92,212,72,8,4)
BODY=cap+low
BAND=f"M{X} {B0}H{X+W}V{B1}H{X}Z"
if __name__=="__main__":
    w=lambda n,s: open(n,"w").write(s)
    w("simbolo-preto.svg", f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 256 256"><path fill="#000" fill-rule="evenodd" d="{BODY}"/></svg>')
    w("simbolo-cor.svg", f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 256 256"><path fill="#c8734a" d="{BAND}"/><path fill="#15120f" fill-rule="evenodd" d="{BODY}"/></svg>')
    w("simbolo-cor-escuro.svg", f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 256 256"><rect width="256" height="256" fill="#15120f"/><path fill="#c8734a" d="{BAND}"/><path fill="#f3efe8" fill-rule="evenodd" d="{BODY}"/></svg>')
