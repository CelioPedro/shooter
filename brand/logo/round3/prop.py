"""Same camera, three body proportions. Everything is derived from the body box so lens, band and slot stay balanced."""
def ring(cx,cy,r): return f"M{cx-r} {cy}A{r} {r} 0 1 0 {cx+r} {cy}A{r} {r} 0 1 0 {cx-r} {cy}Z"
def rrect(x,y,w,h,r): return f"M{x+r} {y}H{x+w-r}A{r} {r} 0 0 1 {x+w} {y+r}V{y+h-r}A{r} {r} 0 0 1 {x+w-r} {y+h}H{x+r}A{r} {r} 0 0 1 {x} {y+h-r}V{y+r}A{r} {r} 0 0 1 {x+r} {y}Z"
def camera(W,H,R=40,band=16):
    X=(256-W)/2; Y=(256-H)/2
    b0=Y+H*0.27; b1=b0+band                      # band sits at ~27% of the height
    low_h=Y+H-b1; lr=min(46, low_h*0.36); cy=b1+low_h*0.44
    slot_y=min(Y+H-20, cy+lr+12)
    vf=(X+20,Y+(b0-Y)/2-11,34,22)
    cap=f"M{X} {Y+R}A{R} {R} 0 0 1 {X+R} {Y}H{X+W-R}A{R} {R} 0 0 1 {X+W} {Y+R}V{b0}H{X}Z"+rrect(*vf,6)
    low=f"M{X} {b1}H{X+W}V{Y+H-R}A{R} {R} 0 0 1 {X+W-R} {Y+H}H{X+R}A{R} {R} 0 0 1 {X} {Y+H-R}Z"+ring(128,cy,lr)+ring(128,cy,round(lr*0.52))+rrect(128-36,slot_y,72,8,4)
    return cap+low, f"M{X} {b0}H{X+W}V{b1}H{X}Z"
for name,(W,H) in {"atual-168x208":(168,208),"quase-quadrada-196x184":(196,184),"deitada-212x172":(212,172)}.items():
    body,band=camera(W,H)
    open(f"{name}.svg","w").write(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 256 256"><path fill="#c8734a" d="{band}"/><path fill="#15120f" fill-rule="evenodd" d="{body}"/></svg>')
