import * as THREE from "three";
import gsap from "gsap";

/*
 * Endless grid of component cards behind the hero copy, drawn in one full-screen shader from an atlas,
 * bent by a barrel lens, then a second pass frosts it behind the copy and fades it into the page.
 * Measured on the reference (1440×859, virtual clock):
 *   cell       0.26 × viewport width, 640:444; media rect 8%–92% × 12%–88% of the cell, label underneath
 *   idle       pan.x +0.05 cells/s
 *   intro      cell ×0.72 → 1, pan.y −1.058 → −0.5, lens ×2.49 → 1, all expo.out 1.6s; fade-in expo.out 0.62s
 *   drag       pan follows the pointer 1:1; release keeps the velocity, decaying with τ 0.25s;
 *              the lens bulges with speed (≈0.09 per cell/s, smoothed τ 0.12s)
 *   hover      the cell under the pointer lifts, amount eased with τ 0.084s; the previous one fades out
 */

const LENS = new THREE.Vector4(0.12, 0.07, 0.035, 0.03);
const BG = new THREE.Color(21 / 255, 18 / 255, 15 / 255);
const COLS = 4, ROWS = 3, SLOT_W = 640, SLOT_H = 444;
const MEDIA = { x0: 51 / SLOT_W, y0: 53 / SLOT_H, x1: 589 / SLOT_W, y1: 391 / SLOT_H }; // from the top

const VERT = `varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0., 1.); }`;

const GRID = `
uniform sampler2D uAtlas; uniform float uReady, uCount, uStride;
uniform vec2 uRes, uCell, uPan, uSlots; uniform vec4 uLens, uHoverA, uHoverB, uMedia; uniform vec3 uBg;
varying vec2 vUv;
vec2 bend(vec2 s){ vec2 q = s*s;
  return vec2(s.x*(1.+uLens.z*q.x)/(1.+uLens.y*q.y), s.y*(1.+uLens.w*q.y)/(1.+uLens.x*q.x)); }
float lift(vec2 c, vec4 h){ vec2 d = abs(c - h.xy); return (d.x < .5 && d.y < .5) ? h.z : 0.; }
void main(){
  vec2 s = (vUv - .5) * 2. * vec2(uRes.x/uRes.y, 1.);
  vec2 g = bend(s) / uCell - uPan; vec2 ci = floor(g); vec2 lc = g - ci;
  float ha = lift(ci, uHoverA), h = max(ha, lift(ci, uHoverB));
  vec2 m = (lc - uMedia.xy) / (uMedia.zw - uMedia.xy);
  float inM = step(0., m.x) * step(m.x, 1.) * step(0., m.y) * step(m.y, 1.);
  vec2 mz = .5 + (m - .5) / (1. + .04*h);
  vec3 c = uBg;
  if (uReady > .5) {
    float idx = mod(ci.x + uStride*ci.y, uCount);
    vec2 slot = vec2(mod(idx, uSlots.x), floor(idx / uSlots.x));
    vec2 lu = clamp(inM > .5 ? uMedia.xy + mz*(uMedia.zw - uMedia.xy) : lc, .002, .998);
    c = texture2D(uAtlas, vec2((slot.x + lu.x)/uSlots.x, 1. - (slot.y + 1. - lu.y)/uSlots.y)).rgb;
  }
  c += (1. - inM) * h * (.08 + .1*(1. - lc.y));
  vec2 fw = max(fwidth(g), vec2(1e-5)); vec2 e = min(lc, 1. - lc) / fw;
  c = mix(c, vec3(1.), .07 * (1. - smoothstep(0., 1., min(e.x, e.y))));
  gl_FragColor = vec4(c, 1.);
}`;

const POST = `
uniform sampler2D tScene; uniform vec2 uRes; uniform float uCopyEnd, uFade; uniform vec3 uBg;
varying vec2 vUv;
vec4 frost(vec2 uv, float rpx){
  vec4 acc = texture2D(tScene, uv); float ws = 1.;
  for (int i = 1; i < 32; i++) { float f = float(i), rr = sqrt(f/31.), a = f*2.39996, w = 1. - .6*rr;
    acc += texture2D(tScene, uv + vec2(cos(a), sin(a))*rr*rpx/uRes) * w; ws += w; }
  return acc / ws;
}
void main(){
  vec4 col = texture2D(tScene, vUv);
  float y = 1. - vUv.y;
  float t = clamp((y - uCopyEnd + .12) / .30, 0., 1.);
  float r = 1. - smoothstep(0., 1., pow(t, 1.5));          // frosted behind the copy, clearing below it
  if (r > .001) { vec4 f = frost(vUv, 14.*r); f.rgb = mix(f.rgb, f.rgb*.92 + .04*f.a, .5*r); col = mix(col, f, smoothstep(0., .1, r)); }
  float gt = clamp((.8 - y) / .7, 0., 1.);
  col.rgb = mix(col.rgb, uBg, 1. - (1. - gt)*(1. - gt));   // eases into the page towards the top
  col.rgb = mix(col.rgb, uBg, .55*smoothstep(.6, 1.4, length((vUv - .5)*2.)));
  gl_FragColor = vec4(mix(uBg, col.rgb, uFade), 1.);
}`;

/** Atlas of our component cards: media from `images`, name underneath, page colour around. */
async function buildAtlas(images: string[], names: string[]) {
  const cv = document.createElement("canvas"); cv.width = COLS * SLOT_W; cv.height = ROWS * SLOT_H;
  const ctx = cv.getContext("2d")!;
  ctx.fillStyle = `#${BG.getHexString()}`; ctx.fillRect(0, 0, cv.width, cv.height);
  const imgs = await Promise.all(images.map((src) => new Promise<HTMLImageElement>((res) => { const im = new Image(); im.onload = () => res(im); im.onerror = () => res(im); im.src = src; })));
  imgs.forEach((im, i) => {
    const x = (i % COLS) * SLOT_W, y = Math.floor(i / COLS) * SLOT_H;
    const mx = x + MEDIA.x0 * SLOT_W, my = y + MEDIA.y0 * SLOT_H, mw = (MEDIA.x1 - MEDIA.x0) * SLOT_W, mh = (MEDIA.y1 - MEDIA.y0) * SLOT_H;
    ctx.fillStyle = "#2a251f"; ctx.fillRect(mx, my, mw, mh);
    if (im.naturalWidth) { // cover-crop photos into the media box
      const k = Math.max(mw / im.naturalWidth, mh / im.naturalHeight), sw = mw / k, sh = mh / k;
      ctx.drawImage(im, (im.naturalWidth - sw) / 2, (im.naturalHeight - sh) / 2, sw, sh, mx, my, mw, mh);
    }
    ctx.fillStyle = "#ece6dc"; ctx.font = `500 20px "Geist Variable", sans-serif`; ctx.textBaseline = "alphabetic";
    ctx.fillText(names[i], mx, y + 423);
  });
  return cv;
}

export type HeroGrid = { intro(delay: number): void; setCopyEnd(v: number): void };

export function heroGrid(host: HTMLElement, images: string[], names: string[]): HeroGrid | null {
  let renderer: THREE.WebGLRenderer;
  try { renderer = new THREE.WebGLRenderer({ antialias: false, alpha: true }); } catch { return null; }
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.toneMapping = THREE.NoToneMapping;
  host.appendChild(renderer.domElement);
  const cam = new THREE.Camera();
  const quad = new THREE.PlaneGeometry(2, 2);
  const rt = new THREE.WebGLRenderTarget(1, 1, { depthBuffer: false });

  const atlas = new THREE.Texture(); atlas.colorSpace = THREE.NoColorSpace; atlas.generateMipmaps = false; atlas.minFilter = THREE.LinearFilter;
  const grid = new THREE.ShaderMaterial({ vertexShader: VERT, fragmentShader: GRID, uniforms: {
    uAtlas: { value: atlas }, uReady: { value: 0 }, uCount: { value: names.length }, uStride: { value: 3 },
    uRes: { value: new THREE.Vector2() }, uCell: { value: new THREE.Vector2() }, uPan: { value: new THREE.Vector2(-0.5, -0.5) },
    uSlots: { value: new THREE.Vector2(COLS, ROWS) }, uLens: { value: LENS.clone() },
    uHoverA: { value: new THREE.Vector4(1e6, 1e6, 0, 0) }, uHoverB: { value: new THREE.Vector4(1e6, 1e6, 0, 0) },
    uMedia: { value: new THREE.Vector4(MEDIA.x0, 1 - MEDIA.y1, MEDIA.x1, 1 - MEDIA.y0) }, uBg: { value: BG },
  } });
  const post = new THREE.ShaderMaterial({ vertexShader: VERT, fragmentShader: POST, uniforms: {
    tScene: { value: rt.texture }, uRes: { value: new THREE.Vector2() }, uCopyEnd: { value: 0.64 }, uFade: { value: 0 }, uBg: { value: BG },
  } });
  const sGrid = new THREE.Scene(); sGrid.add(new THREE.Mesh(quad, grid));
  const sPost = new THREE.Scene(); sPost.add(new THREE.Mesh(quad, post));
  const U = grid.uniforms;

  // state the tweens and the pointer drive
  const st = { zoom: 0, panY: 0, fade: 0, boost: 0 }; // zoom/panY: 1 = intro start, 0 = rest
  const pan = { x: -0.5, y: -0.5 };
  let W = 1, H = 1;
  const cellUnits = () => ((0.26 * W) * 2) / H; // cell width in screen units (screen is 2 tall)
  const resize = () => { W = host.clientWidth; H = host.clientHeight; renderer.setSize(W, H, false);
    const p = renderer.getPixelRatio(); rt.setSize(W * p, H * p); U.uRes.value.set(W, H); post.uniforms.uRes.value.set(W * p, H * p); };
  new ResizeObserver(resize).observe(host); resize();

  buildAtlas(images, names).then((cv) => { atlas.image = cv; atlas.needsUpdate = true; U.uReady.value = 1; });

  // pointer: drag pans, hover lifts the cell under the pointer
  const hover = { a: U.uHoverA.value as THREE.Vector4, b: U.uHoverB.value as THREE.Vector4 };
  let pointer: { x: number; y: number } | null = null, dragging = false, last = { x: 0, y: 0, t: 0 };
  const vel = { x: 0, y: 0 }; // cells per second
  const toCell = (cx: number, cy: number) => {
    const r = host.getBoundingClientRect();
    const s = new THREE.Vector2(((cx - r.left) / W - 0.5) * 2 * (W / H), -((cy - r.top) / H - 0.5) * 2);
    const L = U.uLens.value as THREE.Vector4, q = s.clone().multiply(s);
    const b = new THREE.Vector2(s.x * (1 + L.z * q.x) / (1 + L.y * q.y), s.y * (1 + L.w * q.y) / (1 + L.x * q.x));
    const c = U.uCell.value as THREE.Vector2;
    return new THREE.Vector2(Math.floor(b.x / c.x - pan.x), Math.floor(b.y / c.y - pan.y));
  };
  host.addEventListener("pointerdown", (e) => { dragging = true; last = { x: e.clientX, y: e.clientY, t: performance.now() }; vel.x = vel.y = 0; host.setPointerCapture(e.pointerId); });
  host.addEventListener("pointermove", (e) => {
    pointer = { x: e.clientX, y: e.clientY };
    if (!dragging) return;
    const now = performance.now(), dt = Math.max(1, now - last.t) / 1000;
    const c = U.uCell.value as THREE.Vector2;
    const dx = ((e.clientX - last.x) * 2) / H / c.x, dy = (-(e.clientY - last.y) * 2) / H / c.y;
    pan.x += dx; pan.y += dy;
    vel.x = 0.7 * (dx / dt) + 0.3 * vel.x; vel.y = 0.7 * (dy / dt) + 0.3 * vel.y;
    last = { x: e.clientX, y: e.clientY, t: now };
  });
  const up = () => { dragging = false; };
  host.addEventListener("pointerup", up); host.addEventListener("pointercancel", up);
  host.addEventListener("pointerleave", () => { if (!dragging) pointer = null; });

  let visible = true, prev = performance.now();
  new IntersectionObserver(([e]) => (visible = e.isIntersecting)).observe(host);
  gsap.ticker.add(() => {
    const now = performance.now(), dt = Math.min(0.1, (now - prev) / 1000); prev = now;
    if (!visible) return;
    if (!dragging) { // glide, then the idle drift
      const k = Math.exp(-dt / 0.28); pan.x += vel.x * 0.28 * (1 - k); pan.y += vel.y * 0.28 * (1 - k); vel.x *= k; vel.y *= k;
      pan.x += 0.05 * dt;
    }
    const speed = Math.hypot(vel.x, vel.y);
    st.boost += (Math.min(1.5, speed * 0.09) - st.boost) * (1 - Math.exp(-dt / 0.12));
    const cu = cellUnits() * (1 - 0.279 * st.zoom);
    (U.uCell.value as THREE.Vector2).set(cu, cu / (SLOT_W / SLOT_H));
    (U.uLens.value as THREE.Vector4).copy(LENS).multiplyScalar(1 + 1.4887 * st.zoom + st.boost);
    (U.uPan.value as THREE.Vector2).set(pan.x, pan.y - 0.5583 * st.panY);
    post.uniforms.uFade.value = st.fade;
    // hover: A eases in on the current cell, B fades the one before
    const cell = pointer && !dragging ? toCell(pointer.x, pointer.y) : null;
    if (cell && (cell.x !== hover.a.x || cell.y !== hover.a.y)) { hover.b.copy(hover.a); hover.a.set(cell.x, cell.y, 0, 0); }
    if (!cell && hover.a.z > 0 && hover.a.x < 1e5) { hover.b.copy(hover.a); hover.a.set(1e6, 1e6, 0, 0); }
    const kh = 1 - Math.exp(-dt / 0.084);
    hover.a.z += ((cell ? 1 : 0) - hover.a.z) * kh; hover.b.z += (0 - hover.b.z) * kh;
    renderer.setRenderTarget(rt); renderer.render(sGrid, cam);
    renderer.setRenderTarget(null); renderer.render(sPost, cam);
  });

  return {
    intro(delay) {
      gsap.set(st, { zoom: 1, panY: 1, fade: 0 });
      gsap.to(st, { zoom: 0, panY: 0, duration: 1.6, ease: "expo.out", delay });
      gsap.to(st, { fade: 1, duration: 0.62, ease: "expo.out", delay });
    },
    setCopyEnd(v) { post.uniforms.uCopyEnd.value = v; },
  };
}
