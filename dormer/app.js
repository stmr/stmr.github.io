var ze=[{at:0,top:"#1b3a68",mid:"#66609c",low:"#f3a184",day:0.3},{at:0.3,top:"#0a1433",mid:"#182a59",low:"#40558c",day:0.02},{at:0.52,top:"#070d26",mid:"#111f49",low:"#263a70",day:0},{at:0.74,top:"#1d3268",mid:"#6b69a8",low:"#f4a6a0",day:0.45},{at:1,top:"#5f9fca",mid:"#b4d0de",low:"#ffd8b8",day:1}],Pe=[0.012,0.04,0.2,1.1,0.75];var ce=(e)=>[1,3,5].map((t)=>parseInt(e.slice(t,t+2),16)/255),we=(e,t,o)=>e+(t-e)*o,P=(e,t,o)=>{let a=Math.min(1,Math.max(0,(o-e)/(t-e)));return a*a*(3-2*a)},J=ze.map((e)=>({at:e.at,day:e.day,top:ce(e.top),mid:ce(e.mid),low:ce(e.low)}));function Ge(e){let t=1;while(t<J.length-1&&e>J[t].at)t++;let o=J[t-1],a=J[t],i=P(o.at,a.at,e),n=(l)=>o[l].map((p,b)=>we(p,a[l][b],i));return{top:n("top"),mid:n("mid"),low:n("low"),day:we(o.day,a.day,i)}}function Ie(e){let t=P(0.12,0.24,e),o=P(0.4,0.5,e),a=P(0.84,0.95,e);return[1-t,t*(1-o),o*(1-a),a]}var Fe=(e)=>P(0.455,0.475,e)*(1-P(0.565,0.585,e));function ke(e){let t=e.getContext("webgl",{antialias:!1,alpha:!1,powerPreference:"low-power"});if(!t)return{ok:!1};let o={night:0,lamp:1,look:0,center:0,mirror:0,raise:0,zoom:1},a=[310,120,40,0,0],i,n,l=1,p=0,b=0,u=0,h=0,x=0,D=0;function j(){i=t.createProgram();for(let[d,L]of[[t.VERTEX_SHADER,"attribute vec2 a; void main() { gl_Position = vec4(a, 0.0, 1.0); }"],[t.FRAGMENT_SHADER,`
precision highp float;
uniform vec2 uRes, uCenter; // uCenter.x: middle of the window, .y: middle of the mirrored cabin
uniform float uZoom, uRaise; // framing: portrait screens stand further back and see the shore higher up
uniform float uDay, uLamp, uTunnel, uLook, uTime, uTunnelRun;
uniform vec3 uTop, uMid, uLow;
uniform vec4 uLand;      // city, ponds, mountains, sea
uniform float uMove[5];  // distance travelled per layer, wrapped at 1024

const float HORIZON = 0.44;

float hash(float n) { n = fract(mod(n, 1024.0) * 0.1031); n *= n + 33.33; n *= n + n; return fract(n); }
float hash2(vec2 p) { p.x = mod(p.x, 1024.0); vec3 q = fract(vec3(p.xyx) * 0.1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
float noise(float x) { float i = floor(x), f = fract(x); return mix(hash(i), hash(i + 1.0), f * f * (3.0 - 2.0 * f)); }
float noise2(vec2 p) {
  vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash2(i), hash2(i + vec2(1, 0)), f.x), mix(hash2(i + vec2(0, 1)), hash2(i + vec2(1, 1)), f.x), f.y);
}
float hills(float x) { return noise(x) * 0.6 + noise(x * 2.0 + 7.0) * 0.27 + noise(x * 4.0 + 3.0) * 0.13; }
float peaks(float x) {
  float s = 0.0, a = 0.55;
  for (int i = 0; i < 6; i++) { float n = 1.0 - abs(noise(x) * 2.0 - 1.0); s += a * n * n; x = x * 2.0 + 11.0; a *= 0.46; }
  return s;
}
float crags(vec2 p) {
  float s = 0.0, a = 0.5;
  for (int i = 0; i < 4; i++) { s += a * abs(noise2(p) * 2.0 - 1.0); p = p * 2.0 + vec2(5.0, 9.0); a *= 0.5; }
  return s;
}
float clouds(vec2 p) {
  float s = 0.0, a = 0.5;
  for (int i = 0; i < 4; i++) { s += a * noise2(p); p = p * 2.0 + vec2(3.0, 8.0); a *= 0.5; }
  return s;
}

float stars(vec2 g, float size, float share) {
  vec2 cell = floor(g); float r = hash2(cell + 71.0);
  vec2 o = 0.12 + 0.76 * vec2(hash2(cell.yx + 5.0), hash2(cell + 137.0));
  float shine = pow(max(0.0, (r - 1.0 + share) / share), 2.5);
  return shine * smoothstep(size, 0.0, length(fract(g) - o)) * (0.8 + 0.2 * sin(uTime * (1.0 + r * 3.0) + r * 90.0));
}

vec3 sky(vec2 p) {
  float h = clamp((p.y - HORIZON) / (1.0 - HORIZON), 0.0, 1.0);
  vec3 c = mix(uLow, uMid, smoothstep(0.0, 0.42, h));
  c = mix(c, uTop, smoothstep(0.3, 1.0, h));
  float dark = 1.0 - smoothstep(0.0, 0.42, uDay);

  // Stars show better with the lamp off, as they do from a real cabin.
  float seen = dark * smoothstep(0.02, 0.35, h) * mix(1.7, 0.8, uLamp);
  if (seen > 0.01) {
    float way = exp(-pow((p.y - 0.9 + p.x * 0.32) * 4.5, 2.0)) * smoothstep(0.25, 0.8, clouds(p * vec2(4.0, 6.0) + 40.0));
    c += way * seen * vec3(0.10, 0.12, 0.2);
    mat2 tilt = mat2(0.82, 0.57, -0.57, 0.82);
    c += seen * vec3(0.95, 0.97, 1.0) * (stars(tilt * p * 26.0, 0.045, 0.45) + stars(tilt * p * 61.0 + 17.0, 0.075, 0.3) * (0.35 + way));
  }

  // Moon, low over the ponds, gone by morning.
  vec2 m = p - vec2(min(0.42, 0.3 * uRes.x / uRes.y * uZoom), 0.79);
  float md = length(m), up = smoothstep(0.35, 0.05, uDay);
  float face = smoothstep(0.036, 0.034, md);
  float sea = noise2(m * 38.0 + 9.0) * 0.65 + noise2(m * 84.0) * 0.35;
  c += up * (exp(-md * 17.0) * 0.26 + exp(-md * 4.2) * 0.11) * vec3(0.75, 0.83, 1.0);
  c = mix(c, vec3(0.99, 0.95, 0.86) * (1.0 - 0.17 * smoothstep(0.32, 0.72, sea)), face * up);

  float k = clouds(vec2(p.x * 1.3 + uMove[0] * 0.6, p.y * 7.5) + 20.0);
  float band = smoothstep(0.5, 0.78, k) * smoothstep(0.0, 0.14, h) * smoothstep(0.95, 0.35, h);
  vec3 lit = mix(uMid * 1.25 + 0.03, uLow * 1.05 + 0.04, 0.35 + 0.5 * uDay);
  return mix(c, lit, band * mix(0.38, 0.62, uDay));
}

// One mountain range or line of hills, with snow that takes the colour of the light.
vec3 range(vec3 c, vec2 p, float x, float y, float haze, float detail) {
  float mask = smoothstep(0.0025, -0.0025, p.y - y);
  if (mask <= 0.0) return c;
  float deep = max(y - p.y, 0.0), alp = uLand.z;
  vec2 q = vec2(x * detail + deep * 2.0, p.y * 11.0 - deep * 2.0);
  float k = crags(q), side = clamp(0.5 + (k - crags(q + vec2(0.13, 0.10))) * 3.2, 0.0, 1.0);
  vec3 rock = mix(uTop * 0.55, uMid * 0.75, 0.35 + 0.4 * uDay);
  vec3 snow = mix(uMid * 1.15 + 0.10, uLow * 1.02 + 0.06, smoothstep(0.1, 0.5, uDay) * smoothstep(0.5, 0.75, p.y + 0.12));
  float line = smoothstep(0.50, 0.62, p.y + (k - 0.4) * 0.16) * alp;
  vec3 body = mix(rock * (0.72 + 0.45 * side), snow * (0.62 + 0.5 * side), line);
  float mist = clamp(haze + (1.0 - haze) * exp(-max(p.y - HORIZON, 0.0) * 17.0) * 0.72, 0.0, 1.0);
  return mix(c, mix(body, mix(uMid, uLow, 0.62), mist), mask);
}

vec3 distance_(vec2 p) {
  vec3 c = sky(p);
  float x0 = p.x * 1.25 + uMove[0], x1 = p.x * 1.9 + uMove[1];
  float y0 = HORIZON + dot(uLand, vec4(0.02, 0.022, 0.05, -0.012)) + uLand.z * peaks(x0) * 0.36 + hills(x0 * 1.7) * dot(uLand, vec4(0.05, 0.055, 0.0, 0.075));
  c = range(c, p, x0, y0, mix(0.6, 0.34, uLand.z), 7.0);
  float y1 = HORIZON + dot(uLand, vec4(0.0, -0.008, 0.0, -0.05)) + uLand.z * peaks(x1 + 40.0) * 0.2 + hills(x1 * 1.6 + 9.0) * dot(uLand, vec4(0.045, 0.05, 0.02, 0.055));
  return range(c, p, x1, y1, mix(0.34, 0.14, uLand.z), 7.0);
}

const float SHORE = HORIZON - 0.03;

// Height of a row of houses: x is the wall, y the roof or tower on top of it.
vec2 houses(float x, float width, float seed, float tall) {
  float c = floor(x * width), f = abs(fract(x * width) - 0.5), r = hash(c + seed);
  float roof = (0.5 - f) * mix(0.03, 0.085, hash(c + seed + 4.0));
  float tower = step(0.84, hash(c + seed + 50.0)) * step(f, 0.17) * (0.055 + max(0.0, 0.15 - f) * 0.75);
  float chimney = step(abs(f - 0.27), 0.03) * step(0.4, r) * 0.034;
  return vec2(tall * (0.35 + 0.65 * r), max(max(roof, chimney), tower));
}

vec3 windows(vec2 p, float x, float width, float seed, float eave) {
  float c = floor(x * width), r = hash(c + seed + 8.0);
  vec2 n = vec2(4.0 + floor(r * 3.0), mix(44.0, 58.0, r));
  vec2 g = vec2(fract(x * width) * n.x, (eave - p.y) * n.y), id = floor(g), l = fract(g) - 0.5;
  float lit = step(0.6, hash2(id + vec2(c * 7.0, seed))) * step(0.0, g.y) * step(SHORE + 0.012, p.y);
  float pane = smoothstep(0.27, 0.19, abs(l.x)) * smoothstep(0.34, 0.26, abs(l.y)), bloom = exp(-dot(l, l) * 7.0) * 0.14;
  return lit * (pane + bloom) * mix(vec3(1.0, 0.64, 0.30), vec3(1.0, 0.84, 0.58), hash2(id + c));
}

float glow(float d, float r) { return r * r / (d * d + r * r); }

// Everything above the shore: far view, then houses, then trees.
vec3 above(vec2 p) {
  vec3 c = distance_(p);
  float x = p.x + uMove[2] + uLook * 0.04, city = uLand.x, dusk = 1.0 - uDay * 0.75;
  vec3 near = mix(uTop * 0.34, uMid * 0.42, 0.22 + uDay * 0.42);

  if (city > 0.01) {
    float sink = (1.0 - city) * 0.25, back = x * 0.62 + 31.0;
    vec2 h = houses(back, 15.0, 3.0, 0.10);
    float y = SHORE + h.x + h.y + 0.035 - sink;
    vec3 wall = mix(near, mix(uMid, uLow, 0.5), 0.36);
    c = mix(c, wall + windows(p, back, 15.0, 3.0, SHORE + h.x + 0.03 - sink) * dusk * 0.5, smoothstep(0.0015, -0.0015, p.y - y));
    h = houses(x, 9.0, 11.0, 0.085);
    y = SHORE + h.x + h.y - sink;
    c = mix(c, near * 0.95 + windows(p, x, 9.0, 11.0, SHORE + h.x - 0.006 - sink) * dusk, smoothstep(0.0015, -0.0015, p.y - y));
  }

  float tc = floor(x * 26.0), tf = abs(fract(x * 26.0) - 0.5) * 2.0;
  float tc2 = floor(x * 41.0 + 0.5), tf2 = abs(fract(x * 41.0 + 0.5) - 0.5) * 2.0;
  float grove = smoothstep(0.36, 0.64, noise(x * 1.7 + 4.0));
  float rough = 0.9 + 0.2 * noise(p.y * 160.0 + tc);
  float conifer = max((1.0 - tf * rough) * (0.35 + 0.65 * hash(tc)), (1.0 - tf2 * rough) * (0.3 + 0.6 * hash(tc2 + 9.0)) * 0.8);
  float leafy = (0.35 + 0.65 * hills(x * 9.0)) * (0.86 + 0.14 * noise(x * 90.0));
  float trees = mix(leafy * grove, conifer * (0.55 + 0.45 * grove), uLand.z);
  float y = SHORE + dot(uLand, vec4(0.03, 0.115, 0.125, 0.0)) * trees + 0.007 * (1.0 - uLand.w) - uLand.w * 0.03;
  c = mix(c, near * (0.82 + 0.3 * (1.0 - trees)), smoothstep(0.002, -0.002, p.y - y));

  // A farm that is still awake, and small sails in the morning.
  float fc = floor(x * 2.2), fx = (fract(x * 2.2) - 0.5) / 2.2 + (hash(fc) - 0.5) * 0.2;
  float awake = step(0.4, hash(fc + 21.0)) * (uLand.y + uLand.z * 0.5) * dusk;
  c += awake * vec3(1.0, 0.70, 0.36) * (glow(length(vec2(fx, p.y - SHORE - 0.02)), 0.0032) + glow(length(vec2(fx, p.y - SHORE - 0.02)), 0.02) * 0.12);
  float sx = p.x * 1.4 + uMove[1] * 1.5, sc = floor(sx * 2.0), sf = (fract(sx * 2.0) - 0.3 - 0.4 * hash(sc)) / 2.8, sh = p.y - SHORE;
  float tall = 0.028 + 0.03 * hash(sc + 2.0);
  float sail = step(0.45, hash(sc + 77.0)) * step(0.004, sh) * smoothstep(0.0015, -0.0015, max(-sf - 0.002, sf - (tall - sh) * 0.42));
  c = mix(c, vec3(1.0, 0.97, 0.93), sail * uLand.w);
  return c;
}

vec3 outside(vec2 p) {
  vec3 c;
  vec3 near = mix(uTop * 0.34, uMid * 0.42, 0.22 + uDay * 0.42);
  if (p.y > SHORE) c = above(p);
  else {
    // Below the shore: water that mirrors the view, or a meadow in the mountains.
    float depth = (SHORE - p.y) / SHORE, wet = smoothstep(0.35, 0.8, dot(uLand, vec4(1.0, 1.0, 0.0, 1.0)));
    vec2 w = vec2(p.x * 5.0 / (depth + 0.12) + uMove[2] * 5.0, 1.2 / (depth + 0.035));
    float rip = noise2(w * vec2(1.0, 6.0) + vec2(0.0, uTime * 0.6)) + 0.5 * noise2(w * vec2(2.0, 14.0) - vec2(0.0, uTime * 0.4)) - 0.75;
    vec2 q = vec2(p.x + rip * 0.010 * (0.3 + depth), 2.0 * SHORE - p.y + rip * (0.012 + 0.10 * depth));
    vec3 mirror = above(vec2(q.x, max(q.y, SHORE + 0.001))) * mix(0.9, 0.6, depth) + uTop * 0.04;
    mirror += smoothstep(0.25, 0.6, rip) * uLow * mix(0.05, 0.16, uLand.w);
    vec2 f = vec2(p.x * 3.0 / (depth + 0.1) + uMove[2] * 3.0, 3.0 / (depth + 0.05));
    vec3 meadow = mix(mix(uMid, uLow, 0.4) * 0.62, uTop * 0.42, sqrt(depth)) * (0.75 + 0.4 * noise2(f) + 0.2 * noise2(f * 3.0));
    c = mix(meadow, mirror, wet);
    c = mix(c, mix(uMid, uLow, 0.6), exp(-depth * 30.0) * mix(0.25, 0.5, uLand.z));
  }

  // Telegraph wires rise and fall between posts; everything this close is blurred by speed.
  float wx = p.x * 0.5 + uMove[4] + uLook * 0.12, wf = fract(wx);
  float sag = 4.0 * (wf - 0.5) * (wf - 0.5), wires = 0.0;
  for (int i = 0; i < 3; i++) {
    float y = 0.79 + float(i) * 0.045 + sag * (0.075 - float(i) * 0.012);
    wires += smoothstep(0.0030, 0.0006, abs(p.y - y));
  }
  float d = min(wf, 1.0 - wf);
  c = mix(c, near * 0.6, clamp(wires * 0.75 + smoothstep(0.018, 0.0, d) * step(p.y, 0.965) * 0.5 + smoothstep(0.04, 0.02, d) * smoothstep(0.010, 0.006, abs(p.y - 0.925)) * 0.4, 0.0, 0.8));

  float hx = p.x + uMove[3] + uLook * 0.2;
  float hy = 0.10 + 0.05 * noise(hx * 1.3) + 0.022 * noise(hx * 5.0) - uLand.w * 0.05;
  float streak = noise2(vec2(hx * 2.4, p.y * 120.0));
  return mix(c, near * (0.42 + 0.34 * streak), smoothstep(0.025, -0.03, p.y - hy));
}

// The cabin behind you, mirrored in the glass while the lamp is on.
float box(vec2 q, vec2 half_, float r, float blur) { vec2 d = abs(q) - half_ + r; return smoothstep(blur, -blur, length(max(d, 0.0)) + min(max(d.x, d.y), 0.0) - r); }

vec3 cabin(vec2 q) {
  vec3 warm = vec3(1.0, 0.74, 0.44);
  vec2 l = q - vec2(-0.13, 0.735);
  float light = exp(-length(l * vec2(1.0, 0.85)) * 2.7);
  float panel = 0.88 + 0.12 * smoothstep(0.0, 0.006, abs(fract(q.x * 4.4 + 0.2) - 0.5) - 0.006);
  vec3 c = vec3(0.60, 0.34, 0.19) * light * panel * 0.62;                                          // wooden wall
  c = mix(c, vec3(0.30, 0.17, 0.10) * (0.35 + light), box(q - vec2(0.47, 0.50), vec2(0.135, 0.40), 0.02, 0.005) * 0.75);   // door
  c = mix(c, vec3(0.05, 0.05, 0.07), box(q - vec2(0.47, 0.67), vec2(0.075, 0.13), 0.03, 0.005) * 0.7);
  c += warm * box(q - vec2(0.365, 0.47), vec2(0.006, 0.03), 0.005, 0.004) * 0.5;
  vec2 k = q - vec2(0.225, 0.755);                                                                  // coat on a hook
  float fall = clamp(-k.y / 0.36, 0.0, 1.0), hem = step(-0.36, k.y) * step(k.y, 0.0);
  float width = 0.018 + 0.047 * smoothstep(0.0, 0.16, fall) + 0.018 * fall;
  float folds = 0.82 + 0.18 * sin(k.x * 150.0 / (1.0 + fall)) * smoothstep(0.15, 0.5, fall);
  c = mix(c, vec3(0.17, 0.27, 0.33) * (0.25 + 1.3 * light) * folds, smoothstep(0.004, -0.004, abs(k.x) - width) * hem * 0.96);
  c *= 1.0 - 0.5 * smoothstep(0.0035, 0.0005, abs(k.x)) * hem * step(0.12, fall);
  c += warm * smoothstep(0.009, 0.004, length(k - vec2(0.0, 0.008))) * 0.45;
  float bed = box(q - vec2(-0.12, 0.235), vec2(0.40, 0.085), 0.03, 0.005);
  float fold = 0.9 + 0.1 * sin(q.x * 27.0 + q.y * 22.0 + 2.0 * sin(q.x * 9.0));
  c = mix(c, vec3(0.62, 0.17, 0.25) * (0.25 + 1.25 * exp(-length(l) * 1.7)) * fold, bed);
  c = mix(c, vec3(0.95, 0.88, 0.78) * (0.3 + 0.9 * exp(-length(l) * 1.7)), box(q - vec2(-0.12, 0.312), vec2(0.40, 0.016), 0.012, 0.005));   // sheet
  vec2 pl = q - vec2(-0.38, 0.355);
  c = mix(c, vec3(1.0, 0.93, 0.83) * (0.32 + 0.9 * exp(-length(l) * 1.7)) * (0.92 + 0.08 * sin(pl.x * 50.0)), box(pl, vec2(0.105, 0.043 - pl.x * pl.x * 1.2), 0.036, 0.006));
  c = mix(c, vec3(0.42, 0.22, 0.12) * (0.2 + 0.8 * light), box(q - vec2(-0.12, 0.925), vec2(0.42, 0.028), 0.01, 0.005));        // upper berth
  c = mix(c, vec3(0.80, 0.60, 0.34) * (0.4 + light), max(box(l + vec2(0.0, 0.085), vec2(0.005, 0.05), 0.003, 0.003), box(l + vec2(0.0, 0.135), vec2(0.024, 0.008), 0.007, 0.003)));  // lamp arm
  float shade = smoothstep(0.004, -0.004, max(abs(l.x) - 0.042 - (0.04 - l.y) * 0.4, abs(l.y) - 0.04));
  c += warm * exp(-length(l) * 7.0) * 0.5;
  return mix(c, vec3(1.0, 0.86, 0.62), shade * 0.95);
}

void main() {
  vec2 uv = gl_FragCoord.xy / uRes;
  float aspect = uRes.x / uRes.y;
  vec2 eye = vec2((uv.x - 0.5) * aspect, uv.y - uRaise - SHORE) * uZoom + vec2(0.0, SHORE), p = eye;
  p.x -= uCenter.x * 0.55;
  p.x += uLook * 0.012;
  vec3 c;
  if (uTunnel < 0.995) c = outside(p); else c = vec3(0.0);

  if (uTunnel > 0.005) {
    float run = fract(p.x * 0.24 + uTunnelRun), d = min(run, 1.0 - run);
    vec3 wall = vec3(0.016, 0.018, 0.028) + vec3(0.012) * noise2(vec2(p.x * 1.5 + uTunnelRun * 40.0, p.y * 60.0));
    wall += vec3(1.0, 0.86, 0.62) * exp(-d * 15.0) * exp(-pow((p.y - 0.73) * 9.0, 2.0)) * 0.5;
    wall += vec3(0.5, 0.45, 0.4) * smoothstep(0.004, 0.0, abs(p.y - 0.34)) * 0.12;
    c = mix(c, wall, uTunnel);
  }
  float dim = mix(0.26 * (1.0 - smoothstep(0.0, 0.6, uDay)), 0.95, uTunnel);
  vec2 inside = eye - vec2(uCenter.y + uLook * 0.02, 0.0);
  c += cabin(inside) * uLamp * dim;

  c *= 1.0 - 0.16 * dot(uv - 0.5, uv - 0.5) * 2.0;
  c += (hash2(gl_FragCoord.xy + fract(uTime) * 61.0) - 0.5) / 140.0;
  gl_FragColor = vec4(c, 1.0);
}`]]){let w=t.createShader(d);if(t.shaderSource(w,L),t.compileShader(w),t.attachShader(i,w),!t.getShaderParameter(w,t.COMPILE_STATUS)&&!t.isContextLost())throw Error(t.getShaderInfoLog(w))}t.linkProgram(i),t.useProgram(i),t.bindBuffer(t.ARRAY_BUFFER,t.createBuffer()),t.bufferData(t.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),t.STATIC_DRAW),t.enableVertexAttribArray(0),t.bindAttribLocation(i,0,"a"),t.linkProgram(i),t.useProgram(i),t.vertexAttribPointer(0,2,t.FLOAT,!1,0,0),n=(d)=>n[d]??=t.getUniformLocation(i,d)}function X(){let{clientWidth:d,clientHeight:L}=e,w=Math.min(devicePixelRatio||1,1.5),ye=Math.min(w,Math.sqrt(1200000/(d*L||1)))*l,se=Math.max(1,Math.round(d*ye)),le=Math.max(1,Math.round(L*ye));if(e.width!==se||e.height!==le)e.width=se,e.height=le,t.viewport(0,0,se,le)}function z(){if(t.isContextLost())return;X();let d=Ge(o.night);t.uniform2f(n("uRes"),e.width,e.height),t.uniform2f(n("uCenter"),o.center*e.width/e.height,o.mirror*e.width/e.height),t.uniform1f(n("uZoom"),o.zoom),t.uniform1f(n("uRaise"),o.raise),t.uniform3fv(n("uTop"),d.top),t.uniform3fv(n("uMid"),d.mid),t.uniform3fv(n("uLow"),d.low),t.uniform4fv(n("uLand"),Ie(o.night)),t.uniform1fv(n("uMove[0]"),a),t.uniform1f(n("uDay"),d.day),t.uniform1f(n("uLamp"),o.lamp),t.uniform1f(n("uLook"),o.look),t.uniform1f(n("uTunnel"),Fe(o.night)),t.uniform1f(n("uTunnelRun"),h),t.uniform1f(n("uTime"),u),t.drawArrays(t.TRIANGLES,0,3)}function De(d){Pe.forEach((L,w)=>{a[w]=(a[w]+L*d*D)%1024}),h=(h+d*0.55*D)%1,u=(u+d)%1000}function $e(d){p=requestAnimationFrame($e);let L=Math.min(0.05,(d-b)/1000||0);if(x=d-b>26?x+1:Math.max(0,x-2),x>40&&l>0.5)l*=0.8,x=0;b=d,D=Math.min(1,D+L/5),De(L),z()}return j(),e.addEventListener("webglcontextlost",(d)=>d.preventDefault()),e.addEventListener("webglcontextrestored",()=>{n=null,j(),z()}),{ok:!0,set:(d)=>Object.assign(o,d),draw:z,start(){if(!p)b=performance.now(),p=requestAnimationFrame($e)},stop(){cancelAnimationFrame(p),p=0}}}var W=[{id:"trieste",from:"Prague",to:"Trieste",depart:1247,arrive:452,extra:0,summit:"Tauern tunnel",heights:[200,440,385,265,425,545,1226,500,750,110,5]},{id:"verona",from:"Hamburg",to:"Verona",depart:1212,arrive:545,extra:20,summit:"Brenner pass",heights:[10,55,150,270,180,520,500,575,1371,262,60]},{id:"lugano",from:"Amsterdam",to:"Lugano",depart:1195,arrive:500,extra:15,summit:"Old Gotthard line",heights:[0,50,90,115,260,400,436,1151,240,475,335]}],K=(e,t)=>Array.from({length:t},(o,a)=>String(e+a)),m={single:{name:"Single",price:149,per:"a night",sleeps:1,rooms:K(11,8),beds:"One, 80 cm wide",wash:"Your own basin",door:"Locks, key card",story:"One bed, one window, one door. For people who talk all day and would like to stop."},twin:{name:"Twin",price:89,per:"each",sleeps:2,rooms:K(21,8),beds:"Two, one above the other",wash:"Your own basin",door:"Locks, key card",story:"Two proper beds and just enough floor to stand on. Whoever takes the top one gets the reading shelf."},family:{name:"Family",price:219,per:"a cabin",whole:!0,sleeps:4,rooms:K(31,5),beds:"Four, with rails up top",wash:"Basin and a step stool",door:"Locks, key card",story:"Four beds and one night light. The ladder counts as a playground until about nine."},couchette:{name:"Couchette",price:49,per:"each",berths:!0,sleeps:4,rooms:K(61,12),beds:"Six, shared",wash:"At the end of the car",door:"Latches from inside",story:"The old way to cross a continent. Clean sheets, five strangers, and at least one good story by morning."}},y=[{at:0,minute:1247,place:"Prague"},{at:0.3,minute:1340,place:"Ponds of Bohemia"},{at:0.52,minute:1618,place:"Tauern tunnel"},{at:0.74,minute:1781,place:"Julian Alps"},{at:1,minute:1892,place:"Trieste"}],I={skin:["#e8b48f","#b77b57","#f0c8a8","#8a5a40"],hair:["#3a2a2a","#1f1a22","#b5763a","#d9d2c8"],blanket:["#ab3651","#2c6577","#c98a3c","#6a5f95"]};function v(e,t,o,a,i=!0){let n=I.blanket[a%4],l=e+25;return`<g class="bed">
    <rect x="${e}" y="${t}" width="${o}" height="11" rx="4" fill="#c9a062"/>
    <rect x="${e+3}" y="${t-13}" width="${o-6}" height="14" rx="6" fill="#fbfdfd"/>
    <rect x="${e+6}" y="${t-23}" width="36" height="14" rx="7" fill="#dbe5e6"/>
    ${i?`<circle cx="${l}" cy="${t-25}" r="10.5" fill="${I.skin[a%4]}"/>
    <path d="M${l-10.5} ${t-25}a10.5 10.5 0 0 1 19-6q-7 1-10 0-5 0-9 6z" fill="${I.hair[a%4]}"/>
    <path d="M${l+1} ${t-23}q3 2.4 6 0" fill="none" stroke="#3a2a2a" stroke-width="1.4" stroke-linecap="round"/>
    <path d="M${e+38} ${t-2}v-15q4-13 22-13 ${(o-70)*0.3} 0 ${(o-70)*0.55} 5 ${(o-70)*0.25} 5 ${(o-70)*0.45} 5v18z" fill="${n}"/>`:`<path d="M${e+44} ${t-1}v-11q0-5 6-5h${o-60}q5 0 5 5v11z" fill="${n}"/>`}
  </g>`}var G=(e,t,o,a)=>`<g class="seat"><rect x="${e}" y="${t-58}" width="${o}" height="46" rx="10" fill="${a}"/><rect x="${e-4}" y="${t-24}" width="${o+8}" height="24" rx="9" fill="${a}"/><path d="M${e+o/2} ${t-54}v30" stroke="#0b2630" stroke-opacity=".25" stroke-width="2"/></g>`,Q=(e,t,o,a)=>`<g><rect x="${e}" y="${t}" width="${o}" height="${a}" rx="13" fill="url(#car-dusk)"/><g class="night-sky"><rect x="${e}" y="${t}" width="${o}" height="${a}" rx="13" fill="#17265a"/><g fill="#fff"><circle cx="${e+o*0.24}" cy="${t+a*0.3}" r="1.6"/><circle cx="${e+o*0.5}" cy="${t+a*0.18}" r="1.1"/><circle cx="${e+o*0.76}" cy="${t+a*0.52}" r="1.5"/><circle cx="${e+o*0.4}" cy="${t+a*0.64}" r="1"/></g></g><rect x="${e}" y="${t}" width="${o}" height="${a}" rx="13" fill="none" stroke="#c9a062" stroke-width="4"/></g>`,S=(e,t,o)=>`<g class="day"><path d="M${e-15} ${t}v-28q0-16 15-16t15 16v28z" fill="${I.blanket[(o+1)%4]}"/><circle cx="${e}" cy="${t-56}" r="11.5" fill="${I.skin[o%4]}"/><path d="M${e-12} ${t-56}a12 12 0 0 1 24 0q-6-5-12-5t-12 5z" fill="${I.hair[o%4]}"/><path d="M${e-12} ${t-31}l12 4 12-4v15l-12 4-12-4z" fill="#fbfdfd" stroke="#0b2630" stroke-width="1.5"/></g>`,de=(e,t,o)=>`<g stroke="#c9a062" stroke-width="4" stroke-linecap="round"><path d="M${e} ${t}V${o}M${e+18} ${t}V${o}"/>${Array.from({length:Math.floor((o-t)/24)},(a,i)=>`<path d="M${e} ${t+14+i*24}h18"/>`).join("")}</g>`;function Le(){let t=(a,i,n,l)=>`<g class="room" data-cabin="${a}"><rect class="inside" x="${i}" y="66" width="${n}" height="222" fill="url(#car-wall)"/>${l}<rect class="shade" x="${i}" y="66" width="${n}" height="222"/></g>`,o=(a)=>`<g><circle cx="${a}" cy="338" r="25" fill="#0b2630"/><circle cx="${a}" cy="338" r="15" fill="none" stroke="#5f7a82" stroke-width="3"/><circle cx="${a}" cy="338" r="4" fill="#c9a062"/></g>`;return`<defs>
      <linearGradient id="car-dusk" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#5b6aa5"/><stop offset="1" stop-color="#f3a184"/></linearGradient>
      <linearGradient id="car-wall" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#ffe3b8"/><stop offset="1" stop-color="#eebd85"/></linearGradient>
    </defs>
    <path d="M0 365h1200" stroke="#7f979d" stroke-width="4"/>
    <path d="M22 78q0-52 56-52h1044q56 0 56 52v236q0 12-12 12H34q-12 0-12-12z" fill="#123b47"/>
    <path d="M40 46q12-14 38-14h1044q26 0 38 14z" fill="#1f5564"/>
    <path d="M22 302h1156" stroke="#c9a062" stroke-width="4"/>
    ${t("single",44,214,`${Q(98,96,106,76)}${G(80,282,130,"#2c6577")}${S(120,258,0)}${v(54,262,194,0)}`)}
    ${t("twin",268,236,`${Q(352,92,72,58)}${G(296,282,150,"#ab3651")}${S(336,258,1)}${S(410,258,2)}${v(278,196,182,1)}${v(278,266,182,2)}${de(472,150,288)}`)}
    ${t("family",514,330,`${Q(645,92,68,58)}${G(536,282,108,"#2c6577")}${G(714,282,108,"#2c6577")}${S(574,258,3)}${S(778,258,0)}${v(522,196,136,3)}${v(522,266,136,0)}${v(700,196,136,2)}${v(700,266,136,1)}${de(670,150,288)}`)}
    ${t("couchette",854,302,`${Q(978,92,54,58)}${G(872,282,96,"#6a5f95")}${G(1042,282,96,"#6a5f95")}${S(904,258,2)}${S(1090,258,1)}${v(860,140,126,1)}${v(860,206,126,0)}${v(860,272,126,3)}${v(1024,140,126,2)}${v(1024,206,126,3,!1)}${v(1024,272,126,0)}${de(996,164,288)}`)}
    <path d="M22 288h1156v26q0 12-12 12H34q-12 0-12-12z" fill="#123b47"/><path d="M22 302h1156" stroke="#c9a062" stroke-width="4"/>
    ${[150,226,974,1050].map(o).join("")}`}var r=(e,t=document)=>t.querySelector(e),N=(e,t=document)=>[...t.querySelectorAll(e)],B=(e,t=0,o=1)=>Math.min(o,Math.max(t,e)),te=(e)=>`€${e}`,Me=(e)=>String(e).replace(/[&<>"]/g,(t)=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"})[t]),C=matchMedia("(prefers-reduced-motion: reduce)"),Te=r(".night"),Y=r(".stage"),Ne=r(".nav"),R=r(".blind-handle"),ue=r(".lamp"),E=ke(r(".window canvas")),s={blind:C.matches?0.14:1,blindGoal:0.14,lit:1,litGoal:1,look:0,lookGoal:0,t:0,visible:!0},Be=N("[data-night]");Y.classList.toggle("no-webgl",!E.ok);var Z=(e,t,o)=>e+(t-e)*o,_e=(e)=>{let t=1;while(t<y.length-1&&e>y[t].at)t++;let o=y[t-1],a=y[t];return{place:e>=a.at-0.001?a.place:e<=o.at+0.05?o.place:`Towards ${a.place}`,now:Math.round(Z(o.minute,a.minute,B((e-o.at)/(a.at-o.at))))%1440}},A=(e)=>`${String(Math.floor(e/60)).padStart(2,"0")}:${String(e%60).padStart(2,"0")}`;function me(){let e=innerHeight/2,t=Be.map((u)=>{let h=u.getBoundingClientRect();return{y:h.top+h.height/2-e,t:+u.dataset.night}}),o=t[0].t;for(let u=1;u<t.length;u++){let h=t[u-1],x=t[u];if(x.y<=0){o=x.t;continue}if(h.y<=0)o=Z(h.t,x.t,h.y/(h.y-x.y));break}let a=B(scrollY/(innerHeight*0.75)),i=a*a*(3-2*a);s.t=o,s.open=i,Y.style.setProperty("--open",i.toFixed(4)),Y.style.setProperty("--ride",je(o).toFixed(4)),ue.disabled=i>0.2,R.tabIndex=i>0.2?-1:0;let{place:n,now:l}=_e(o);r(".clock-time").textContent=A(l),r(".clock-place").textContent=n;let p;N(".stops a").forEach((u)=>{let h=+u.dataset.stop<=o+0.02;if(u.classList.toggle("passed",h),u.removeAttribute("aria-current"),h)p=u}),p?.setAttribute("aria-current","step");let b=Te.getBoundingClientRect().bottom;Ne.dataset.over=b>60?"night":"day",r(".rail").style.opacity=B((b/innerHeight-0.55)/0.4)}function je(e){let t=1;while(t<y.length-1&&e>y[t].at)t++;return(t-1+B((e-y[t-1].at)/(y[t].at-y[t-1].at)))/(y.length-1)}function ve(){let e=innerWidth>860,t=e?0.26*(1-s.open):0,o=e?0.25:0,a=innerWidth<innerHeight,i=e?0:0.26-0.16*s.open,n=a?1.3:1;if(Y.style.setProperty("--blind",(s.blind*B(1-s.open*2.2)).toFixed(4)),Y.style.setProperty("--lit",s.lit.toFixed(3)),E.ok)E.set({night:s.t,lamp:s.lit,look:s.look,center:t,mirror:o,raise:i,zoom:n})}var fe=0;function Re(e){let t=Math.min(0.05,(e-fe)/1000);if(fe=e,s.blind=Z(s.blind,s.blindGoal,1-Math.exp(-t*(s.dragging?30:3.2))),s.lit=Z(s.lit,s.litGoal,1-Math.exp(-t*5)),s.look=Z(s.look,s.lookGoal,1-Math.exp(-t*3)),ve(),s.visible&&!document.hidden&&!C.matches)requestAnimationFrame(Re);else s.running=!1}function O(){let e=s.visible&&!document.hidden;if(C.matches){Object.assign(s,{blind:s.blindGoal,lit:s.litGoal,look:0}),ve(),E.ok&&(E.stop(),e&&E.draw());return}if(E.ok)e?E.start():E.stop();if(e&&!s.running)s.running=!0,fe=performance.now(),requestAnimationFrame(Re)}function Se(e){s.blindGoal=B(e,0.03,1);let t=Math.round(s.blindGoal*100);R.setAttribute("aria-valuenow",t),R.setAttribute("aria-valuetext",`${t} percent closed`),O()}R.addEventListener("pointerdown",(e)=>{R.setPointerCapture(e.pointerId),s.dragging=!0;let t=r(".window").getBoundingClientRect(),o=e.clientY-t.top-s.blind*t.height,a=(n)=>Se((n.clientY-t.top-o)/t.height),i=()=>{s.dragging=!1,R.removeEventListener("pointermove",a)};R.addEventListener("pointermove",a),R.addEventListener("lostpointercapture",i,{once:!0})});R.addEventListener("keydown",(e)=>{let t={ArrowDown:0.05,ArrowRight:0.05,ArrowUp:-0.05,ArrowLeft:-0.05,PageDown:0.25,PageUp:-0.25,Home:-1,End:1}[e.key];if(t)e.preventDefault(),Se(s.blindGoal+t)});ue.addEventListener("click",()=>{s.litGoal=s.litGoal?0:1,ue.setAttribute("aria-pressed",s.litGoal===1),r(".lamp-hint").textContent=s.litGoal?"Turn off the lamp":"Turn on the lamp",O()});addEventListener("pointermove",(e)=>{if(e.pointerType==="mouse")s.lookGoal=(e.clientX/innerWidth-0.5)*2},{passive:!0});addEventListener("scroll",()=>{if(me(),C.matches)O()},{passive:!0});addEventListener("resize",()=>{me(),O()});document.addEventListener("visibilitychange",O);C.addEventListener("change",O);new IntersectionObserver(([e])=>{s.visible=e.isIntersecting,O()}).observe(Te);me();ve();var ee=r(".nav-toggle"),oe=r("#nav-links"),ge=(e)=>{oe.classList.toggle("open",e),ee.setAttribute("aria-expanded",e),ee.textContent=e?"Close":"Menu"};ee.addEventListener("click",()=>ge(!oe.classList.contains("open")));oe.addEventListener("click",(e)=>{if(e.target.closest("a"))ge(!1)});document.addEventListener("keydown",(e)=>{if(e.key==="Escape"&&oe.classList.contains("open"))ge(!1),ee.focus()});function We(e){let i=e.heights.length-1,n=e.heights.indexOf(Math.max(...e.heights)),l=(h)=>[h/i*520,112-e.heights[h]/1500*90],p=`M${l(0)}`;for(let h=1;h<=i;h++){let[x,D]=l(h-1),[j,X]=l(h),z=(x+j)/2;p+=` C${z},${D} ${z},${X} ${j},${X}`}let[b,u]=l(n);return`<svg class="profile" viewBox="0 0 520 120" role="img" aria-label="The line climbs to ${e.heights[n]} metres at ${e.summit}">
    <path class="fill" d="${p} L520,120 L0,120Z"/><path d="${p}"/><circle cx="${b}" cy="${u}" r="5"/>
    <text x="${b-14}" y="${u-4}" text-anchor="end">${e.summit}, ${e.heights[n].toLocaleString("en")} m</text></svg>`}var Ze=(e)=>{let t=(e.arrive-e.depart+1440)%1440;return`${Math.floor(t/60)} h ${t%60} min`};r("#departures").innerHTML=W.map((e)=>`
  <li class="departure">
    <div><h3>${e.from} to ${e.to}</h3>
    <p class="departure-times"><b>${A(e.depart)}</b> to <b>${A(e.arrive)}</b>, ${Ze(e)} in bed</p></div>
    ${We(e)}
    <div class="departure-go"><span>from <b>${te(m.couchette.price+e.extra)}</b></span>
    <a class="button button-quiet" href="#reserve" data-route="${e.id}" aria-label="Choose ${e.from} to ${e.to}">Choose</a></div>
  </li>`).join("");var F=r(".carriage"),ae=r(".cabin-tabs"),Ee=r("#cabin-panel");F.innerHTML=Le();ae.innerHTML=Object.entries(m).map(([e,t])=>`<button role="tab" id="tab-${e}" data-cabin="${e}" aria-controls="cabin-panel">${t.name}</button>`).join("");function ne(e,t){let o=m[e];N("button",ae).forEach((n)=>{let l=n.dataset.cabin===e;if(n.setAttribute("aria-selected",l),n.tabIndex=l?0:-1,l&&t)n.focus()}),N(".room",F).forEach((n)=>n.classList.toggle("chosen",n.dataset.cabin===e));let a=F.parentNode,i=r(".chosen",F).getBoundingClientRect();a.scrollTo({left:a.scrollLeft+i.left+i.width/2-innerWidth/2,behavior:C.matches?"auto":"smooth"}),Ee.setAttribute("aria-labelledby",`tab-${e}`),Ee.innerHTML=`<p>${o.story}</p>
    <dl><dt>Beds</dt><dd>${o.beds}</dd><dt>Washing</dt><dd>${o.wash}</dd><dt>Door</dt><dd>${o.door}</dd><dt>Price</dt><dd>from ${te(o.price)} ${o.per}</dd></dl>
    <a class="button button-quiet" href="#reserve" data-cabin="${e}">Choose ${o.name.toLowerCase()}</a>`}ae.addEventListener("click",(e)=>{let t=e.target.closest("button");if(t)ne(t.dataset.cabin)});ae.addEventListener("keydown",(e)=>{let t=Object.keys(m),o=t.indexOf(e.target.dataset.cabin),a={ArrowRight:o+1,ArrowLeft:o-1,Home:0,End:t.length-1}[e.key];if(a!==void 0)e.preventDefault(),ne(t[(a+t.length)%t.length],!0)});F.addEventListener("click",(e)=>{let t=e.target.closest(".room");if(t)ne(t.dataset.cabin)});N('[name="hour"]').forEach((e)=>e.addEventListener("change",()=>{F.dataset.hour=e.value}));ne("twin");var be=r("#door-card");be.addEventListener("submit",(e)=>e.preventDefault());var Ye=(e)=>e.length<2?e.join(""):`${e.slice(0,-1).join(", ")} and ${e.at(-1)}`;function Ae(){let e=new FormData(be),t=U();return{tray:Ye([e.get("drink"),...e.getAll("food")]),knock:A((t.arrive-e.get("wake")+1440)%1440)}}var g=r("#booking"),k=r("#ticket"),M=r("#rooms"),f=r("#date"),Ue=r("#people"),pe="dormer-reservation",c={cabin:"twin",people:1,room:null,taken:null},U=()=>W.find((e)=>e.id===r("#route").value)??W[0],qe=(e)=>`${e.getFullYear()}-${String(e.getMonth()+1).padStart(2,"0")}-${String(e.getDate()).padStart(2,"0")}`,re=(e,t)=>{let o=new Date(`${e}T12:00`);return o.setDate(o.getDate()+t),qe(o)},Ve=(e)=>new Date(`${e}T12:00`).toLocaleDateString("en-GB",{weekday:"long",day:"numeric",month:"long"}),xe=qe(new Date);r("#route").innerHTML=W.map((e)=>`<option value="${e.id}">${e.from} to ${e.to}, ${A(e.depart)}</option>`).join("");f.min=re(xe,1);f.max=re(xe,180);f.value=re(xe,7);r("#cabin-choices").innerHTML=Object.entries(m).map(([e,t])=>`<label><input type="radio" name="cabin" value="${e}"><span><b>${t.name}</b><small class="price"></small></span></label>`).join("");var He=(e,t=U())=>m[e].price+t.extra,Ce=()=>He(c.cabin)*(m[c.cabin].whole?1:c.people);async function Xe(e,t,o){if(await new Promise((l)=>setTimeout(l,550)),!navigator.onLine)throw Error("offline");let a=0;for(let l of e+t+o)a=a*31+l.charCodeAt(0)>>>0;let i=m[o].rooms,n=a%7===0;return new Set(i.filter((l,p)=>n||(a>>>p%24&3)===0))}var he=0;async function V(){let e=++he,t=m[c.cabin];if(c.room=null,H("room"),r("#rooms-legend").textContent=t.berths?"Berth":"Compartment",!f.value||f.value<f.min||f.value>f.max){M.className="rooms",M.innerHTML='<p class="rooms-message">Choose an evening to see what is free.</p>',q();return}M.className="rooms waiting",M.setAttribute("aria-busy","true"),M.innerHTML=t.rooms.map((o)=>`<span aria-hidden="true">${o}</span>`).join(""),q();try{let o=await Xe(r("#route").value,f.value,c.cabin);if(e!==he)return;M.innerHTML=o.size===t.rooms.length?`<div class="rooms-message"><p>Every ${t.name.toLowerCase()} is taken that night.</p><button class="button button-quiet" type="button" data-next-night>Try the next night</button></div>`:t.rooms.map((a)=>`<label><input type="radio" name="room" value="${a}" ${o.has(a)?"disabled":""} aria-label="${t.berths?"Berth":"Compartment"} ${a}${o.has(a)?", taken":""}"><span>${a}</span></label>`).join("")}catch{if(e!==he)return;M.innerHTML='<div class="rooms-message"><p>We could not load the free beds. Check your connection.</p><button class="button button-quiet" type="button" data-retry>Try again</button></div>'}M.className="rooms",M.removeAttribute("aria-busy")}function ie(){let e=m[c.cabin].sleeps;c.people=Math.min(c.people,e),Ue.textContent=c.people,r('[data-step="-1"]').disabled=c.people===1,r('[data-step="1"]').disabled=c.people===e,N('[name="cabin"]').forEach((t)=>{t.checked=t.value===c.cabin,r(".price",t.parentNode).textContent=`${te(He(t.value))} ${m[t.value].per}`})}var Je=()=>{try{return JSON.parse(localStorage.getItem(pe))}catch{return null}},Oe=(e)=>{try{e?localStorage.setItem(pe,JSON.stringify(e)):localStorage.removeItem(pe)}catch{}},T=Je();function q(){let e=Ae();r("#breakfast-note").textContent=`${e.tray}. A knock at ${e.knock} on the ${U().to} train.`;let t=T??{...U(),date:f.value,cabin:m[c.cabin].name,room:c.room,people:c.people,total:Ce(),...e};k.innerHTML=`
    <div class="ticket-main">
      <h3 tabindex="-1">${t.from} to ${t.to}</h3>
      <p class="ticket-times"><span>${A(t.depart)}</span><i></i><span>${A(t.arrive)}</span></p>
      <dl>
        <dt>Evening of</dt><dd>${t.date?Ve(t.date):"not chosen yet"}</dd>
        <dt>Cabin</dt><dd>${t.cabin}${t.room?`, number ${t.room}`:""}</dd>
        <dt>Travellers</dt><dd>${t.people}</dd>
        ${T?`<dt>Name</dt><dd>${Me(t.name)}</dd>`:""}
        <dt>Breakfast</dt><dd>${t.tray}</dd>
        <dt>Knock</dt><dd>${t.knock}</dd>
      </dl>
    </div>
    <div class="ticket-stub">
      ${T?'<span class="stamp">Reserved</span>':""}
      <p class="ticket-total"><span>${T?`Reference ${t.reference}`:"Total, breakfast included"}</span><b>${te(t.total)}</b></p>
      ${T?`<div class="ticket-done"><p role="status">Your bed is reserved. A copy would go to ${Me(t.email)}.</p><button class="button button-quiet" type="button" data-cancel>Cancel this reservation</button></div>`:""}
    </div>`,k.style.setProperty("--tear",`${r(".ticket-main",k).offsetHeight}px`),r('[type="submit"]',g).textContent=T?"Reserve another bed":"Reserve this bed"}function H(e,t=""){let o=r(`#${e}-error`);o.textContent=t,o.hidden=!t,r(`#${e}`)?.setAttribute("aria-invalid",Boolean(t))}var _={date:()=>!f.value?"Choose an evening.":f.value<f.min?"The first evening you can book is tomorrow.":f.value>f.max?"We sell beds up to 180 days ahead.":"",room:()=>c.room?"":`Pick a free ${m[c.cabin].berths?"berth":"compartment"} above.`,name:()=>g.name.value.trim()?"":"Enter the name for the ticket.",email:()=>!g.email.value.trim()?"Enter an email address.":g.email.validity.valid&&/\.\w{2,}$/.test(g.email.value.trim())?"":"This address is incomplete. It should look like name@example.com."};g.addEventListener("change",(e)=>{if(e.target.name==="room"){c.room=e.target.value,H("room"),q();return}if(e.target.name==="cabin")c.cabin=e.target.value;if(e.target.name==="date")H("date",_.date());if(["route","date","cabin"].includes(e.target.name))ie(),V()});g.addEventListener("input",(e)=>{if(e.target.getAttribute("aria-invalid")==="true"&&!_[e.target.name]?.())H(e.target.name)});g.addEventListener("focusout",(e)=>{if(["name","email"].includes(e.target.name)&&e.target.value)H(e.target.name,_[e.target.name]())});g.addEventListener("click",(e)=>{let t=e.target.closest("[data-step]");if(t)c.people+=+t.dataset.step,ie(),q();if(e.target.closest("[data-next-night]"))f.value=re(f.value,1),H("date",_.date()),V();if(e.target.closest("[data-retry]"))V()});g.addEventListener("submit",async(e)=>{e.preventDefault();let t=r('[type="submit"]',g),o=Object.keys(_).filter((i)=>{let n=_[i]();return H(i,n),n});if(r("#form-error").hidden=!0,o.length){(o[0]==="room"?r("#rooms input:enabled, #rooms button"):r(`#${o[0]}`))?.focus();return}if(t.getAttribute("aria-busy")==="true")return;if(t.setAttribute("aria-busy","true"),t.textContent="Reserving",await new Promise((i)=>setTimeout(i,900)),t.removeAttribute("aria-busy"),!navigator.onLine){t.textContent="Reserve this bed",r("#form-error").textContent="The reservation did not go through because you are offline. Nothing was booked. Try again when you are connected.",r("#form-error").hidden=!1;return}let a=U();T={from:a.from,to:a.to,depart:a.depart,arrive:a.arrive,date:f.value,cabin:m[c.cabin].name,room:c.room,people:c.people,total:Ce(),...Ae(),name:g.name.value.trim(),email:g.email.value.trim(),reference:`D${Math.random().toString(36).slice(2,7).toUpperCase()}`},Oe(T),q(),r("h3",k).focus({preventScroll:!0}),k.scrollIntoView({block:"center",behavior:C.matches?"auto":"smooth"})});k.addEventListener("click",(e)=>{if(!e.target.closest("[data-cancel]"))return;T=null,Oe(null),q(),r("h3",k).focus({preventScroll:!0})});be.addEventListener("change",q);document.addEventListener("click",(e)=>{let t=e.target.closest("a[data-route], a[data-cabin]");if(!t)return;if(t.dataset.route)r("#route").value=t.dataset.route;if(t.dataset.cabin)c.cabin=t.dataset.cabin;ie(),V()});new ResizeObserver(()=>{let e=r(".ticket-main",k);if(e)k.style.setProperty("--tear",`${e.offsetHeight}px`)}).observe(k);ie();V();
