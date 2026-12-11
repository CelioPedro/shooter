import gsap from "gsap";

/*
 * Painted orb: a flat paint texture seen through a sphere lens, slowly churned by domain-warped noise,
 * with a cool shade on the far side, a brand-coloured rim and fixed film grain.
 * Behaviour measured on the reference (virtual clock):
 *   idle      noise time advances 0.12/s
 *   switch    the view of the painting glides to a new frame (expo.out 2.44s), the paint is "stirred"
 *             (0 → 0.94 power3.out 0.4s, back to 0 power1.out 2.9s) and a ring runs out from the centre
 *             for 1.6s (damped spread, reach 1.6 radii)
 *   click     a ring from the click point
 */

const VERT = `attribute vec2 aPos; varying vec2 vUv;
void main(){ vUv = aPos * .5 + .5; gl_Position = vec4(aPos, 0., 1.); }`;

// Simplex noise 3D: Ashima Arts / Stefan Gustavson (MIT).
const NOISE = `
vec3 m289(vec3 x){return x-floor(x*(1./289.))*289.;}
vec4 m289(vec4 x){return x-floor(x*(1./289.))*289.;}
vec4 perm(vec4 x){return m289(((x*34.)+10.)*x);}
vec4 tis(vec4 r){return 1.79284291400159-.85373472095314*r;}
float snoise(vec3 v){
  const vec2 C=vec2(1./6.,1./3.); const vec4 D=vec4(0.,.5,1.,2.);
  vec3 i=floor(v+dot(v,C.yyy)); vec3 x0=v-i+dot(i,C.xxx);
  vec3 g=step(x0.yzx,x0.xyz); vec3 l=1.-g; vec3 i1=min(g.xyz,l.zxy); vec3 i2=max(g.xyz,l.zxy);
  vec3 x1=x0-i1+C.xxx; vec3 x2=x0-i2+C.yyy; vec3 x3=x0-D.yyy;
  i=m289(i);
  vec4 p=perm(perm(perm(i.z+vec4(0.,i1.z,i2.z,1.))+i.y+vec4(0.,i1.y,i2.y,1.))+i.x+vec4(0.,i1.x,i2.x,1.));
  vec3 ns=.142857142857*D.wyz-D.xzx; vec4 j=p-49.*floor(p*ns.z*ns.z);
  vec4 x_=floor(j*ns.z); vec4 y_=floor(j-7.*x_);
  vec4 x=x_*ns.x+ns.yyyy; vec4 y=y_*ns.x+ns.yyyy; vec4 h=1.-abs(x)-abs(y);
  vec4 b0=vec4(x.xy,y.xy); vec4 b1=vec4(x.zw,y.zw);
  vec4 s0=floor(b0)*2.+1.; vec4 s1=floor(b1)*2.+1.; vec4 sh=-step(h,vec4(0.));
  vec4 a0=b0.xzyw+s0.xzyw*sh.xxyy; vec4 a1=b1.xzyw+s1.xzyw*sh.zzww;
  vec3 p0=vec3(a0.xy,h.x); vec3 p1=vec3(a0.zw,h.y); vec3 p2=vec3(a1.xy,h.z); vec3 p3=vec3(a1.zw,h.w);
  vec4 nr=tis(vec4(dot(p0,p0),dot(p1,p1),dot(p2,p2),dot(p3,p3))); p0*=nr.x; p1*=nr.y; p2*=nr.z; p3*=nr.w;
  vec4 m=max(.5-vec4(dot(x0,x0),dot(x1,x1),dot(x2,x2),dot(x3,x3)),0.); m=m*m;
  return 105.*dot(m*m,vec4(dot(p0,x0),dot(p1,x1),dot(p2,x2),dot(p3,x3)));
}`;

const FRAG = `precision highp float;
uniform sampler2D uPaint; uniform float uTime, uPx, uStir, uGrain; uniform vec4 uView; uniform vec3 uRim;
uniform vec4 uRings[3]; // origin xy, age s, strength
varying vec2 vUv;
${NOISE}
float fbm(vec3 p){ float s=0., a=.5; for(int i=0;i<3;i++){ s+=a*snoise(p); p=p*2.03+11.7; a*=.5; } return s; }
float grain(vec2 p){ vec3 q=fract(vec3(p.xyx)*.1031); q+=dot(q,q.yzx+33.33); return fract((q.x+q.y)*q.z); }
float ringR(float age){ float a=clamp(age/1.6,0.,1.); return (1.-exp(-3.*a))/(1.-exp(-3.))*1.6; }
vec3 soft(vec3 a, vec3 b){ return mix(2.*a*b, 1.-2.*(1.-a)*(1.-b), step(.5,a)); }
void main(){
  vec2 d = (vUv - .5) * 2.;           // orb space, -1..1
  float r = length(d);
  float z = max(pow(sqrt(1. - clamp(r*r, 0., 1.)), 1.1), .05);
  vec2 uv = d / ((z + 1.) * 1.5) * .5 + .5;  // magnified centre, squeezed edge
  float lit = 0., bend = 0.;
  for (int i = 0; i < 3; i++) {
    vec4 g = uRings[i]; if (g.w <= 0.) continue;
    vec3 pa = vec3(d, sqrt(max(1. - dot(d,d), 0.))), pb = vec3(g.xy, sqrt(max(1. - dot(g.xy,g.xy), 0.)));
    float dist = max(acos(clamp(dot(pa,pb), -1., 1.)) / 1.5707963, .001);
    float a = clamp(g.z / 1.6, 0., 1.), rad = ringR(g.z);
    float k = g.w * 2.4 * exp(-2.*a) / sqrt(1. + rad) * (1. - smoothstep(.85, 1., a)) * smoothstep(0., .15, dist);
    float b = (dist - rad) / (.12 * (1. + rad * .6));
    float w = b * exp(-b*b);
    vec2 dir = d - g.xy; uv += dir / max(length(dir), .001) * w * .03 * k;
    lit += max(w, 0.) * k; bend += w * k;
  }
  float tw = uStir * .7 * (1. - r*r); vec2 c = uv - .5;
  uv = vec2(cos(tw)*c.x - sin(tw)*c.y, sin(tw)*c.x + cos(tw)*c.y) + .5;
  float st = 1. + uStir * 1.2, t = uTime;
  vec2 w = uv * 1.1;
  vec2 q = vec2(fbm(vec3(w, t*.4)), fbm(vec3(w + vec2(5.2,1.3), t*.4)));
  vec2 s = vec2(fbm(vec3(w + 1.6*q + vec2(1.7,9.2), t)), fbm(vec3(w + 1.6*q + vec2(8.3,2.8), t*.9)));
  float f = fbm(vec3(w + 1.6*s, t*.5));
  uv += (d * f * .12 + s * .07) * .8 * st;
  uv += vec2(snoise(vec3(vUv*.7, t*.6)), snoise(vec3(vUv*.7 + 54., t*.6))) * .05 * .8 * st;
  vec2 p = (uv - .5) / uView.x; float cs = cos(uView.y), sn = sin(uView.y);
  vec3 col = texture2D(uPaint, vec2(cs*p.x - sn*p.y, sn*p.x + cs*p.y) + .5 + uView.zw).rgb;
  col = clamp(col * 1.06, 0., 1.);
  col = mix(col, vec3(1.), clamp(lit * .05, 0., 1.));
  col *= 1. - clamp(bend, -1., 1.) * .06;
  float shade = smoothstep(.35, 1.05, r) * (.5 - .5 * dot(d, vec2(.57,.82)));
  col = mix(col, col * vec3(.8,.83,.92), shade * .5);
  float rim = smoothstep(.35, 1., r); col = mix(col, uRim, rim * rim * .3);
  col = mix(col, soft(col, vec3(.5 + (grain(floor(gl_FragCoord.xy)) - .5) * .28)), uGrain);
  float e = max(uPx * 2., .054);
  float al = 1. - smoothstep(1. - e, 1. + uPx, r);
  gl_FragColor = vec4(col * al, al);
}`;

/** 256² paint: soft fbm blobs through a cream → sand → terracotta → ember ramp (our palette). */
function paintTexture() {
  const N = 256, cv = document.createElement("canvas"); cv.width = cv.height = N;
  const ctx = cv.getContext("2d")!, img = ctx.createImageData(N, N);
  // tileable value noise
  const G = 12, grid = Array.from({ length: G * G }, (_, i) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); });
  const at = (x: number, y: number) => grid[((y % G) + G) % G * G + ((x % G) + G) % G];
  const sm = (t: number) => t * t * (3 - 2 * t);
  const vn = (x: number, y: number, s: number) => { const X = x * s, Y = y * s, xi = Math.floor(X), yi = Math.floor(Y), fx = sm(X - xi), fy = sm(Y - yi);
    const k = G / s, g = (a: number, b: number) => at(Math.floor(a * k) , Math.floor(b * k));
    const a = g(xi, yi), b = g(xi + 1, yi), c = g(xi, yi + 1), d = g(xi + 1, yi + 1);
    return a + (b - a) * fx + (c - a) * fy + (a - b - c + d) * fx * fy; };
  // darker than a plain gradient: ember and brand take ~60% of the paint, cream the highlights (matched by eye to the reference's tone)
  const ramp: [number, number[]][] = [[0, [36, 16, 8]], [0.18, [104, 44, 22]], [0.38, [200, 115, 74]], [0.6, [226, 164, 127]], [0.8, [243, 228, 212]], [1, [250, 245, 238]]];
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    const u = x / N, v = y / N;
    let h = 0.55 * vn(u, v, 3) + 0.3 * vn(u + 0.3, v + 0.7, 6) + 0.15 * vn(u + 0.1, v + 0.4, 12);
    h = Math.min(1, Math.max(0, (h - 0.25) * 2.2));
    let j = 0; while (j < ramp.length - 2 && h > ramp[j + 1][0]) j++;
    const [t0, c0] = ramp[j], [t1, c1] = ramp[j + 1], f = (h - t0) / (t1 - t0);
    const o = (y * N + x) * 4;
    for (let k = 0; k < 3; k++) img.data[o + k] = c0[k] + (c1[k] - c0[k]) * f;
    img.data[o + 3] = 255;
  }
  ctx.putImageData(img, 0, 0);
  return cv;
}

export type Orb = { setView(i: number): void; ring(x: number, y: number): void };

/** Frames of the painting per state: zoom, turn, offset x/y. First two measured on the reference. */
const VIEWS = [[0.785, -0.0812, -0.3465, -0.413], [0.8042, -0.1312, -0.3732, -0.7841], [0.79, 0.21, -0.12, -0.58]];

export function orb(canvas: HTMLCanvasElement): Orb | null {
  const gl = canvas.getContext("webgl", { antialias: false, premultipliedAlpha: true, alpha: true });
  if (!gl) return null;
  const sh = (type: number, src: string) => { const s = gl.createShader(type)!; gl.shaderSource(s, src); gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) console.error(gl.getShaderInfoLog(s)); return s; };
  const prog = gl.createProgram()!;
  gl.attachShader(prog, sh(gl.VERTEX_SHADER, VERT)); gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, FRAG)); gl.linkProgram(prog); gl.useProgram(prog);
  const buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
  const loc = gl.getAttribLocation(prog, "aPos"); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
  const tex = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, tex);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, paintTexture());
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.REPEAT); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.REPEAT);
  const U = (n: string) => gl.getUniformLocation(prog, n);
  const u = { time: U("uTime"), px: U("uPx"), stir: U("uStir"), grain: U("uGrain"), view: U("uView"), rim: U("uRim"), rings: U("uRings") };
  gl.uniform1i(U("uPaint"), 0); gl.uniform1f(u.grain, 0.35); gl.uniform3f(u.rim, 0.78, 0.45, 0.29);

  const st = { stir: 0, view: [...VIEWS[0]] };
  const rings = new Float32Array(12); let nextRing = 0;
  let time = 0, last = performance.now(), visible = false;

  const resize = () => { const s = canvas.clientWidth; canvas.width = canvas.height = Math.round(s * Math.min(devicePixelRatio, 2)); gl.viewport(0, 0, canvas.width, canvas.height); gl.uniform1f(u.px, 2 / canvas.width); };
  new ResizeObserver(resize).observe(canvas); resize();

  const draw = () => {
    const now = performance.now(), dt = Math.min(0.1, (now - last) / 1000); last = now;
    time += dt * 0.12;
    for (let i = 0; i < 3; i++) if (rings[i * 4 + 3] > 0) { rings[i * 4 + 2] += dt; if (rings[i * 4 + 2] > 1.6) rings[i * 4 + 3] = 0; }
    gl.uniform1f(u.time, time); gl.uniform1f(u.stir, st.stir); gl.uniform4fv(u.view, st.view); gl.uniform4fv(u.rings, rings);
    gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  };
  gsap.ticker.add(() => { if (visible) draw(); else last = performance.now(); });
  new IntersectionObserver(([e]) => (visible = e.isIntersecting)).observe(canvas);

  const ring = (x: number, y: number) => { const o = (nextRing++ % 3) * 4; rings.set([x, y, 0, 1], o); };
  return {
    ring,
    setView(i) {
      gsap.to(st.view, { ...Object.fromEntries(VIEWS[i % VIEWS.length].map((v, k) => [k, v])), duration: 2.44, ease: "expo.out", overwrite: true });
      gsap.killTweensOf(st, "stir");
      gsap.timeline().to(st, { stir: 0.94, duration: 0.4, ease: "power3.out" }).to(st, { stir: 0, duration: 2.9, ease: "power1.out" });
      ring(0, 0);
    },
  };
}
