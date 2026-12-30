var ae={cobalt:{name:"Cobalt",hex:"#1a3fc4"},turquoise:{name:"Turquoise",hex:"#0fa3b1"},bottle:{name:"Bottle green",hex:"#0d7a48"},amber:{name:"Amber",hex:"#efa30e"},oxblood:{name:"Oxblood",hex:"#a3162a"},opal:{name:"Opal white",hex:"#f3f1ea"}},re={swirl:{name:"Swirl",rate:1,note:"Ribbons laid on a clear rod, then twisted from pole to pole."},catseye:{name:"Cat’s eye",rate:0.85,note:"Four blades of colour standing in clear glass."},onionskin:{name:"Onionskin",rate:1.35,note:"Crushed colour stretched into a thin skin under the surface."},aggie:{name:"Aggie",rate:1.2,note:"Banded like the agate marbles it is named after."}},be=[{mm:12,name:"Peewee",price:14,note:"Small enough to lose. Buy two."},{mm:16,name:"Mib",price:18,note:"The target marble in ringer."},{mm:19,name:"Taw",price:24,note:"The largest shooter ringer allows."},{mm:25,name:"Boulder",price:34,note:"Fills the hollow of your palm."},{mm:42,name:"Toebreaker",price:78,note:"For a desk or a windowsill."}],pe=["Straight","Quarter turn","Half turn","Three-quarter turn","Full turn","Turn and a quarter","Turn and a half"],At={core:"swirl",glass:["cobalt","amber","opal"],twist:3,size:25},ee={currency:"USD",locale:"en-US",maxQuantity:12,newsletterEndpoint:"",checkoutEndpoint:"",quality:"auto",storageKey:"taw-and-alley"},ye=({core:t,size:e})=>Math.round(be.find((a)=>a.mm===e).price*re[t].rate),ge=(t)=>new Intl.NumberFormat(ee.locale,{style:"currency",currency:ee.currency,maximumFractionDigits:0}).format(t);function we({core:t,glass:e,size:a}){let o=[...new Set(e.filter(Boolean))].map((h)=>ae[h].name.toLowerCase()),r=o.pop(),l=o.length?`${o.join(", ")} and ${r}`:r;return`${a} mm ${re[t].name.toLowerCase()} in ${l}`}var kt=(t)=>Boolean(t)&&Object.hasOwn(re,t.core)&&be.some((e)=>e.mm===t.size)&&Number.isInteger(t.twist)&&t.twist>=0&&t.twist<pe.length&&Array.isArray(t.glass)&&t.glass.length===3&&t.glass.every((e,a)=>a===2&&e===null||Object.hasOwn(ae,e));var Bt=`#version 300 es
precision highp float;
precision highp int;

uniform mat3 uSpin;        // marble space to page space
uniform vec3 uGlassA, uGlassB, uGlassC;
uniform vec4 uCore;        // how present each core is: swirl, cat's eye, onionskin, aggie
uniform float uThird;      // how present the third glass is
uniform float uTwist;      // radians per unit along the axis
uniform vec4 uBox;         // visible ground: left, bottom, right, top

const float IOR = 1.5;
const float TAU = 6.2831853;
const vec3 SUN = vec3(-0.5400, 0.5400, 0.6456);

struct Beam { vec3 glow; vec3 pass; };

float hash(ivec3 p) {
  uvec3 q = uvec3(p) * uvec3(1597334673u, 3812015801u, 2798796415u);
  return float((q.x ^ q.y ^ q.z) * 1597334673u) / 4294967295.0;
}

float noise(vec3 p) {
  ivec3 i = ivec3(floor(p));
  vec3 f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  const ivec2 e = ivec2(0, 1);
  return mix(
    mix(mix(hash(i), hash(i + e.yxx), f.x), mix(hash(i + e.xyx), hash(i + e.yyx), f.x), f.y),
    mix(mix(hash(i + e.xxy), hash(i + e.yxy), f.x), mix(hash(i + e.xyy), hash(i + e.yyy), f.x), f.y),
    f.z);
}

// One sheet of coloured glass crossing the beam. The reader mostly sees its surface,
// while sunlight on its way to the ground is stained by it.
void lay(inout Beam b, vec3 tint, float cover, float shade, float dense) {
  b.glow += b.pass * tint * (shade * cover * dense);
#ifdef SUNLIGHT
  b.pass *= mix(vec3(1.0), tint * 1.05, cover * 0.93);
#else
  b.pass *= mix(vec3(1.0), tint * (1.0 - dense), cover);
#endif
}

// Nested spindles pinched at both poles: the paths real ribbons take when a rod is twisted.
bool spindle(vec3 o, vec3 d, float a, float b, out vec2 t) {
  vec3 s = vec3(1.0 / a, 1.0 / b, 1.0 / a);
  vec3 so = o * s, sd = d * s;
  float A = dot(sd, sd), B = dot(so, sd), C = dot(so, so) - 1.0;
  float h = B * B - A * C;
  if (h <= 0.0) return false;
  h = sqrt(h);
  t = vec2(-B - h, -B + h) / A;
  return true;
}

float stripe(float s, float width, float blur) {
  return 1.0 - smoothstep(width - blur, width + blur, abs(fract(s) - 0.5));
}

float lit(vec3 n, float side) {
  vec3 w = uSpin * n * side;
  return 0.50 + 0.78 * max(dot(w, SUN), 0.0) + 0.14 * w.z;
}

float around(vec3 p, float rate) { return atan(p.z, p.x) - rate * p.y; }

void swirlSheet(inout Beam b, vec3 p, vec3 d, float a, int layer, float side, float px) {
  vec3 n = normalize(p / vec3(a * a, 0.98, a * a));
  float ring = max(length(p.xz), 0.02);
  float blur = px / ring / max(abs(dot(n, d)), 0.18);
  float u = around(p, uTwist) / TAU;
  float shade = lit(n, side);
  float w = uCore.x;
  if (layer == 0) {
    float g = u * 4.0 + 0.5, f = blur * 0.7;
    float c = max(stripe(g, 0.017 * w, f), max(stripe(g + 0.085, 0.011 * w, f), stripe(g - 0.085, 0.011 * w, f)));
    lay(b, uGlassC, c * uThird * smoothstep(0.0, 0.2, w), shade, 0.9);
  } else if (layer == 1) {
    float s = u * 6.0, odd = mod(floor(s), 2.0);
    float grain = noise(vec3(cos(u * TAU) * 13.0, sin(u * TAU) * 13.0, p.y * 0.7));
    vec3 tint = mix(uGlassA, uGlassB, odd);
    float width = mix(0.30, 0.20, odd) * w;
    float c = stripe(s, width, blur);
    float across = min(abs(fract(s) - 0.5) / max(width, 0.01), 1.0);
    lay(b, tint * (0.74 + 0.5 * grain) * (1.12 - 0.42 * across * across), c * smoothstep(0.0, 0.1, w), shade, 0.9);
  } else {
    float net = stripe(u * 8.0, 0.24 * w, blur * 1.2);
    vec3 tint = mix(mix(uGlassB, vec3(0.9), 0.4), uGlassC, uThird);
    lay(b, tint, net * smoothstep(0.0, 0.1, w), shade * 0.92, 0.85);
  }
}

void swirl(inout Beam b, vec3 o, vec3 d, float px) {
  vec2 t0, t1, t2;
  bool h0 = spindle(o, d, 0.93, 0.985, t0);
  bool h1 = spindle(o, d, 0.66, 0.975, t1);
  bool h2 = spindle(o, d, 0.27, 0.965, t2);
  if (h0) swirlSheet(b, o + d * t0.x, d, 0.93, 0, 1.0, px);
  if (h1) swirlSheet(b, o + d * t1.x, d, 0.66, 1, 1.0, px);
  if (h2) swirlSheet(b, o + d * t2.x, d, 0.27, 2, 1.0, px);
  if (h2) swirlSheet(b, o + d * t2.y, d, 0.27, 2, -1.0, px);
  if (h1) swirlSheet(b, o + d * t1.y, d, 0.66, 1, -1.0, px);
  if (h0) swirlSheet(b, o + d * t0.y, d, 0.93, 0, -1.0, px);
}

// Distance to four curved blades that share the marble's axis.
float blades(vec3 p, out float id) {
  float r = length(p.xz), rate = uTwist * 0.55;
  float s = (around(p, rate) + r * 1.1) * 4.0 / TAU;
  id = mod(floor(s + 0.5), 4.0);
  float a = (s - floor(s + 0.5)) * TAU / 4.0;
  float reach = max(uCore.y * 0.53 * pow(max(1.0 - p.y * p.y / 0.72, 0.0), 0.7), 0.001);
  float x = clamp(r * cos(a) / reach, 0.0, 1.0);
  float thick = min(0.075 * sqrt(1.0 - x) * (0.4 + x) + 0.004, reach * 0.5) * uCore.y;
  float d = max(abs(r * sin(a)) - thick, r - reach);
  float slope = rate * r;
  return d / sqrt(1.8 + slope * slope);
}

float catseye(inout Beam b, vec3 o, vec3 d, float far, float px) {
  float t = 0.02, near = 1e3, tNear = 0.0, id;
  bool hit = false;
  for (int i = 0; i < STEPS; i++) {
    float s = blades(o + d * t, id);
    if (s < near) { near = s; tNear = t; }
    if (s < 0.0012) { hit = true; break; }
    t += max(s, 0.004);
    if (t > far) break;
  }
  float cover = hit ? 1.0 : 1.0 - smoothstep(0.0, px * 1.6, near);
  if (cover <= 0.0) return far;
  vec3 p = o + d * tNear;
  float skip;
  blades(p, id);
  const vec2 e = vec2(0.004, -0.004);
  vec3 n = normalize(
    e.xyy * blades(p + e.xyy, skip) + e.yyx * blades(p + e.yyx, skip) +
    e.yxy * blades(p + e.yxy, skip) + e.xxx * blades(p + e.xxx, skip));
  vec3 last = mix(uGlassB, uGlassC, uThird);
  vec3 tint = id < 0.5 ? uGlassA : id < 1.5 ? uGlassB : id < 2.5 ? uGlassA : last;
  float grain = noise(vec3(length(p.xz) * 16.0, p.y * 1.4, id * 7.0));
  lay(b, tint * (0.74 + 0.5 * grain), cover * smoothstep(0.0, 0.12, uCore.y), lit(n, 1.0) * 1.04, 0.95);
  return tNear;
}

void onionskin(inout Beam b, vec3 o, vec3 d) {
  vec2 t;
  if (!spindle(o, d, 0.955, 0.985, t)) return;
  vec3 p = o + d * t.x;
  float u = around(p, uTwist);
  vec2 c = vec2(cos(u), sin(u));
  float n1 = noise(vec3(c * 6.0, p.y * 1.5));
  float n2 = noise(vec3(c * 15.0, p.y * 2.6 + 9.0));
  float n3 = noise(vec3(c * 34.0, p.y * 5.0 + 21.0));
  float gone = smoothstep(n1 * 0.8, n1 * 0.8 + 0.2, uCore.z);
  vec3 n = normalize(p);
  float shade = lit(n, 1.0);
  float fleck = n1 * 0.42 + n2 * 0.36 + n3 * 0.22;
  float panel = smoothstep(-0.14, 0.14, cos(u * 2.0) * 0.55 + (n2 - 0.5) * 1.5);
  lay(b, uGlassC, smoothstep(0.62, 0.66, n2 * 0.6 + n3 * 0.4) * uThird * gone, shade, 0.94);
  lay(b, mix(uGlassB, uGlassA, panel) * (0.72 + 0.6 * n3), smoothstep(0.40, 0.47, fleck) * gone, shade, 0.93);
  if (!spindle(o, d, 0.88, 0.975, t)) return;
  p = o + d * t.x;
  u = around(p, uTwist);
  float under = noise(vec3(cos(u) * 9.0, sin(u) * 9.0, p.y * 1.8 + 4.0));
  vec3 base = mix(vec3(0.9, 0.87, 0.8), mix(uGlassB, uGlassA, under), 0.24);
  lay(b, base, gone, lit(normalize(p), 1.0) * 0.94, 0.97);
}

void aggie(inout Beam b, vec3 o, vec3 d) {
  vec2 t;
  if (!spindle(o, d, 0.975, 0.975, t)) return;
  vec3 p = o + d * t.x;
  float a = uTwist * 0.7 * p.y, ca = cos(a), sa = sin(a);
  vec3 q = vec3(ca * p.x + sa * p.z, p.y, ca * p.z - sa * p.x);
  float warp = noise(q * 1.5 + 3.0) + 0.5 * noise(q * 3.1 + 11.0) + 0.22 * noise(q * 6.7 + 5.0);
  float v = length(q - vec3(0.5, 0.2, 0.62)) * 1.15 + warp * 0.95;
  float gone = smoothstep(warp * 0.5, warp * 0.5 + 0.2, uCore.w);
  float wide = 0.5 + 0.5 * sin(v * 9.0);
  float fine = 0.5 + 0.5 * sin(v * 47.0);
  vec3 tint = mix(uGlassA, uGlassB, smoothstep(0.42, 0.58, wide)) * (0.72 + 0.42 * fine);
  vec3 pale = mix(mix(uGlassB, vec3(0.95), 0.6), uGlassC, uThird);
  float line = smoothstep(0.86, 0.93, sin(v * 18.0 + 1.1)) + 0.7 * smoothstep(0.95, 0.99, sin(v * 27.0 + 4.0));
  tint = mix(tint, pale, clamp(line, 0.0, 1.0));
  lay(b, tint, gone, lit(normalize(p), 1.0), 0.96);
}

const int BUBBLES = 9;
const vec4 BUBBLE[BUBBLES] = vec4[BUBBLES](
  vec4(0.52, 0.38, 0.55, 0.030), vec4(-0.62, -0.18, 0.52, 0.022), vec4(0.10, -0.58, 0.63, 0.036),
  vec4(-0.30, 0.62, -0.50, 0.028), vec4(0.70, -0.22, -0.46, 0.024), vec4(-0.56, 0.30, -0.58, 0.034),
  vec4(0.16, 0.52, -0.70, 0.018), vec4(-0.18, -0.66, -0.52, 0.026), vec4(0.58, 0.44, 0.47, 0.014));

void bubbles(inout Beam b, vec3 o, vec3 d, float px) {
  vec3 toSun = SUN * uSpin;
  for (int i = 0; i < BUBBLES; i++) {
    vec3 c = BUBBLE[i].xyz - o;
    float t = dot(c, d), r = BUBBLE[i].w;
    if (t > 1.0) continue;
    vec3 off = d * t - c;
    float k = length(off) / r;
    float cover = 1.0 - smoothstep(1.0 - px / r, 1.0 + px / r, k);
    if (cover <= 0.0) continue;
    b.pass *= 1.0 - cover * 0.62 * smoothstep(0.5, 0.95, k);
    b.glow += cover * (0.10 + 1.1 * (1.0 - smoothstep(0.1, 0.42, length(off / r - toSun * 0.42))));
  }
}

// Follows a ray from where it enters the glass to where it leaves.
Beam through(vec3 enter, vec3 dir, float chord, float px) {
  Beam b = Beam(vec3(0.0), vec3(1.0));
  vec3 o = enter * uSpin, d = dir * uSpin;
#ifndef SUNLIGHT
  bubbles(b, o, d, px);
#endif
  if (uCore.w > 0.004) aggie(b, o, d);
  if (uCore.z > 0.004) onionskin(b, o, d);
  if (uCore.x > 0.004) swirl(b, o, d, px);
  if (uCore.y > 0.004) catseye(b, o, d, chord, px);
  b.pass *= exp(-chord * vec3(0.075, 0.028, 0.045));
  return b;
}
`.replace("precision highp int;",`precision highp int;
#define SUNLIGHT
#define STEPS 26`)+`
uniform float uGrid;
uniform float uTexels;     // caustic texels per marble radius
out vec3 vLight;

// Where a ray at g, measured across the sun's disc, meets the ground.
vec2 land(vec2 g, out vec3 n, out vec3 d, out float chord, out float down) {
  vec3 X = normalize(cross(vec3(0.0, 0.0, 1.0), SUN)), Y = cross(SUN, X);
  n = X * g.x + Y * g.y + SUN * sqrt(max(1.0 - dot(g, g), 0.0));
  d = refract(-SUN, n, 1.0 / IOR);
  chord = -2.0 * dot(n, d);
  vec3 e = n + d * chord;
  vec3 leave = refract(d, -e, IOR);
  down = leave.z;
  return e.xy + leave.xy * ((-1.0 - e.z) / min(leave.z, -0.01));
}

void main() {
  float id = float(gl_VertexID);
  float cell = 2.0 / uGrid;
  vec2 g = (vec2(mod(id, uGrid), floor(id / uGrid)) + 0.5) * cell - 1.0;
  gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
  gl_PointSize = 1.0;
  vLight = vec3(0.0);
  if (dot(g, g) > 0.985) return;
  vec3 n, d, n2, d2;
  float chord, down, c2, w2;
  vec2 at = land(g, n, d, chord, down);
  if (down > -0.06) return;
  vec2 inward = -sign(g) * cell;
  float drift = max(length(land(g + vec2(inward.x, 0.0), n2, d2, c2, w2) - at),
                    length(land(g + vec2(0.0, inward.y), n2, d2, c2, w2) - at));
  float size = clamp(drift * uTexels * 2.6, 2.6, 60.0);
  float spread = size / uTexels;
  Beam b = through(n, d, chord, 0.03);
  float loss = 1.0 - (0.04 + 0.96 * pow(1.0 - dot(n, SUN), 5.0));
  vLight = b.pass * (loss * loss * cell * cell / (SUN.z * 0.7854 * spread * spread));
  gl_PointSize = size;
  gl_Position = vec4((at - uBox.xy) / (uBox.zw - uBox.xy) * 2.0 - 1.0, 0.0, 1.0);
}`,Rt=`#version 300 es
precision highp float;
in vec3 vLight;
uniform float uEnergy;
out vec4 color;
void main() {
  vec2 p = gl_PointCoord * 2.0 - 1.0;
  float k = max(1.0 - dot(p, p), 0.0);
  color = vec4(vLight * uEnergy * k * k * 3.0, 1.0);
}`,_t=`#version 300 es
uniform highp vec4 uBox;
out highp vec2 vPos;
void main() {
  vec2 p = vec2(gl_VertexID == 1 ? 3.0 : -1.0, gl_VertexID == 2 ? 3.0 : -1.0);
  vPos = mix(uBox.xy, uBox.zw, p * 0.5 + 0.5);
  gl_Position = vec4(p, 0.0, 1.0);
}`,It=`#version 300 es
precision highp float;
precision highp int;

uniform mat3 uSpin;        // marble space to page space
uniform vec3 uGlassA, uGlassB, uGlassC;
uniform vec4 uCore;        // how present each core is: swirl, cat's eye, onionskin, aggie
uniform float uThird;      // how present the third glass is
uniform float uTwist;      // radians per unit along the axis
uniform vec4 uBox;         // visible ground: left, bottom, right, top

const float IOR = 1.5;
const float TAU = 6.2831853;
const vec3 SUN = vec3(-0.5400, 0.5400, 0.6456);

struct Beam { vec3 glow; vec3 pass; };

float hash(ivec3 p) {
  uvec3 q = uvec3(p) * uvec3(1597334673u, 3812015801u, 2798796415u);
  return float((q.x ^ q.y ^ q.z) * 1597334673u) / 4294967295.0;
}

float noise(vec3 p) {
  ivec3 i = ivec3(floor(p));
  vec3 f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  const ivec2 e = ivec2(0, 1);
  return mix(
    mix(mix(hash(i), hash(i + e.yxx), f.x), mix(hash(i + e.xyx), hash(i + e.yyx), f.x), f.y),
    mix(mix(hash(i + e.xxy), hash(i + e.yxy), f.x), mix(hash(i + e.xyy), hash(i + e.yyy), f.x), f.y),
    f.z);
}

// One sheet of coloured glass crossing the beam. The reader mostly sees its surface,
// while sunlight on its way to the ground is stained by it.
void lay(inout Beam b, vec3 tint, float cover, float shade, float dense) {
  b.glow += b.pass * tint * (shade * cover * dense);
#ifdef SUNLIGHT
  b.pass *= mix(vec3(1.0), tint * 1.05, cover * 0.93);
#else
  b.pass *= mix(vec3(1.0), tint * (1.0 - dense), cover);
#endif
}

// Nested spindles pinched at both poles: the paths real ribbons take when a rod is twisted.
bool spindle(vec3 o, vec3 d, float a, float b, out vec2 t) {
  vec3 s = vec3(1.0 / a, 1.0 / b, 1.0 / a);
  vec3 so = o * s, sd = d * s;
  float A = dot(sd, sd), B = dot(so, sd), C = dot(so, so) - 1.0;
  float h = B * B - A * C;
  if (h <= 0.0) return false;
  h = sqrt(h);
  t = vec2(-B - h, -B + h) / A;
  return true;
}

float stripe(float s, float width, float blur) {
  return 1.0 - smoothstep(width - blur, width + blur, abs(fract(s) - 0.5));
}

float lit(vec3 n, float side) {
  vec3 w = uSpin * n * side;
  return 0.50 + 0.78 * max(dot(w, SUN), 0.0) + 0.14 * w.z;
}

float around(vec3 p, float rate) { return atan(p.z, p.x) - rate * p.y; }

void swirlSheet(inout Beam b, vec3 p, vec3 d, float a, int layer, float side, float px) {
  vec3 n = normalize(p / vec3(a * a, 0.98, a * a));
  float ring = max(length(p.xz), 0.02);
  float blur = px / ring / max(abs(dot(n, d)), 0.18);
  float u = around(p, uTwist) / TAU;
  float shade = lit(n, side);
  float w = uCore.x;
  if (layer == 0) {
    float g = u * 4.0 + 0.5, f = blur * 0.7;
    float c = max(stripe(g, 0.017 * w, f), max(stripe(g + 0.085, 0.011 * w, f), stripe(g - 0.085, 0.011 * w, f)));
    lay(b, uGlassC, c * uThird * smoothstep(0.0, 0.2, w), shade, 0.9);
  } else if (layer == 1) {
    float s = u * 6.0, odd = mod(floor(s), 2.0);
    float grain = noise(vec3(cos(u * TAU) * 13.0, sin(u * TAU) * 13.0, p.y * 0.7));
    vec3 tint = mix(uGlassA, uGlassB, odd);
    float width = mix(0.30, 0.20, odd) * w;
    float c = stripe(s, width, blur);
    float across = min(abs(fract(s) - 0.5) / max(width, 0.01), 1.0);
    lay(b, tint * (0.74 + 0.5 * grain) * (1.12 - 0.42 * across * across), c * smoothstep(0.0, 0.1, w), shade, 0.9);
  } else {
    float net = stripe(u * 8.0, 0.24 * w, blur * 1.2);
    vec3 tint = mix(mix(uGlassB, vec3(0.9), 0.4), uGlassC, uThird);
    lay(b, tint, net * smoothstep(0.0, 0.1, w), shade * 0.92, 0.85);
  }
}

void swirl(inout Beam b, vec3 o, vec3 d, float px) {
  vec2 t0, t1, t2;
  bool h0 = spindle(o, d, 0.93, 0.985, t0);
  bool h1 = spindle(o, d, 0.66, 0.975, t1);
  bool h2 = spindle(o, d, 0.27, 0.965, t2);
  if (h0) swirlSheet(b, o + d * t0.x, d, 0.93, 0, 1.0, px);
  if (h1) swirlSheet(b, o + d * t1.x, d, 0.66, 1, 1.0, px);
  if (h2) swirlSheet(b, o + d * t2.x, d, 0.27, 2, 1.0, px);
  if (h2) swirlSheet(b, o + d * t2.y, d, 0.27, 2, -1.0, px);
  if (h1) swirlSheet(b, o + d * t1.y, d, 0.66, 1, -1.0, px);
  if (h0) swirlSheet(b, o + d * t0.y, d, 0.93, 0, -1.0, px);
}

// Distance to four curved blades that share the marble's axis.
float blades(vec3 p, out float id) {
  float r = length(p.xz), rate = uTwist * 0.55;
  float s = (around(p, rate) + r * 1.1) * 4.0 / TAU;
  id = mod(floor(s + 0.5), 4.0);
  float a = (s - floor(s + 0.5)) * TAU / 4.0;
  float reach = max(uCore.y * 0.53 * pow(max(1.0 - p.y * p.y / 0.72, 0.0), 0.7), 0.001);
  float x = clamp(r * cos(a) / reach, 0.0, 1.0);
  float thick = min(0.075 * sqrt(1.0 - x) * (0.4 + x) + 0.004, reach * 0.5) * uCore.y;
  float d = max(abs(r * sin(a)) - thick, r - reach);
  float slope = rate * r;
  return d / sqrt(1.8 + slope * slope);
}

float catseye(inout Beam b, vec3 o, vec3 d, float far, float px) {
  float t = 0.02, near = 1e3, tNear = 0.0, id;
  bool hit = false;
  for (int i = 0; i < STEPS; i++) {
    float s = blades(o + d * t, id);
    if (s < near) { near = s; tNear = t; }
    if (s < 0.0012) { hit = true; break; }
    t += max(s, 0.004);
    if (t > far) break;
  }
  float cover = hit ? 1.0 : 1.0 - smoothstep(0.0, px * 1.6, near);
  if (cover <= 0.0) return far;
  vec3 p = o + d * tNear;
  float skip;
  blades(p, id);
  const vec2 e = vec2(0.004, -0.004);
  vec3 n = normalize(
    e.xyy * blades(p + e.xyy, skip) + e.yyx * blades(p + e.yyx, skip) +
    e.yxy * blades(p + e.yxy, skip) + e.xxx * blades(p + e.xxx, skip));
  vec3 last = mix(uGlassB, uGlassC, uThird);
  vec3 tint = id < 0.5 ? uGlassA : id < 1.5 ? uGlassB : id < 2.5 ? uGlassA : last;
  float grain = noise(vec3(length(p.xz) * 16.0, p.y * 1.4, id * 7.0));
  lay(b, tint * (0.74 + 0.5 * grain), cover * smoothstep(0.0, 0.12, uCore.y), lit(n, 1.0) * 1.04, 0.95);
  return tNear;
}

void onionskin(inout Beam b, vec3 o, vec3 d) {
  vec2 t;
  if (!spindle(o, d, 0.955, 0.985, t)) return;
  vec3 p = o + d * t.x;
  float u = around(p, uTwist);
  vec2 c = vec2(cos(u), sin(u));
  float n1 = noise(vec3(c * 6.0, p.y * 1.5));
  float n2 = noise(vec3(c * 15.0, p.y * 2.6 + 9.0));
  float n3 = noise(vec3(c * 34.0, p.y * 5.0 + 21.0));
  float gone = smoothstep(n1 * 0.8, n1 * 0.8 + 0.2, uCore.z);
  vec3 n = normalize(p);
  float shade = lit(n, 1.0);
  float fleck = n1 * 0.42 + n2 * 0.36 + n3 * 0.22;
  float panel = smoothstep(-0.14, 0.14, cos(u * 2.0) * 0.55 + (n2 - 0.5) * 1.5);
  lay(b, uGlassC, smoothstep(0.62, 0.66, n2 * 0.6 + n3 * 0.4) * uThird * gone, shade, 0.94);
  lay(b, mix(uGlassB, uGlassA, panel) * (0.72 + 0.6 * n3), smoothstep(0.40, 0.47, fleck) * gone, shade, 0.93);
  if (!spindle(o, d, 0.88, 0.975, t)) return;
  p = o + d * t.x;
  u = around(p, uTwist);
  float under = noise(vec3(cos(u) * 9.0, sin(u) * 9.0, p.y * 1.8 + 4.0));
  vec3 base = mix(vec3(0.9, 0.87, 0.8), mix(uGlassB, uGlassA, under), 0.24);
  lay(b, base, gone, lit(normalize(p), 1.0) * 0.94, 0.97);
}

void aggie(inout Beam b, vec3 o, vec3 d) {
  vec2 t;
  if (!spindle(o, d, 0.975, 0.975, t)) return;
  vec3 p = o + d * t.x;
  float a = uTwist * 0.7 * p.y, ca = cos(a), sa = sin(a);
  vec3 q = vec3(ca * p.x + sa * p.z, p.y, ca * p.z - sa * p.x);
  float warp = noise(q * 1.5 + 3.0) + 0.5 * noise(q * 3.1 + 11.0) + 0.22 * noise(q * 6.7 + 5.0);
  float v = length(q - vec3(0.5, 0.2, 0.62)) * 1.15 + warp * 0.95;
  float gone = smoothstep(warp * 0.5, warp * 0.5 + 0.2, uCore.w);
  float wide = 0.5 + 0.5 * sin(v * 9.0);
  float fine = 0.5 + 0.5 * sin(v * 47.0);
  vec3 tint = mix(uGlassA, uGlassB, smoothstep(0.42, 0.58, wide)) * (0.72 + 0.42 * fine);
  vec3 pale = mix(mix(uGlassB, vec3(0.95), 0.6), uGlassC, uThird);
  float line = smoothstep(0.86, 0.93, sin(v * 18.0 + 1.1)) + 0.7 * smoothstep(0.95, 0.99, sin(v * 27.0 + 4.0));
  tint = mix(tint, pale, clamp(line, 0.0, 1.0));
  lay(b, tint, gone, lit(normalize(p), 1.0), 0.96);
}

const int BUBBLES = 9;
const vec4 BUBBLE[BUBBLES] = vec4[BUBBLES](
  vec4(0.52, 0.38, 0.55, 0.030), vec4(-0.62, -0.18, 0.52, 0.022), vec4(0.10, -0.58, 0.63, 0.036),
  vec4(-0.30, 0.62, -0.50, 0.028), vec4(0.70, -0.22, -0.46, 0.024), vec4(-0.56, 0.30, -0.58, 0.034),
  vec4(0.16, 0.52, -0.70, 0.018), vec4(-0.18, -0.66, -0.52, 0.026), vec4(0.58, 0.44, 0.47, 0.014));

void bubbles(inout Beam b, vec3 o, vec3 d, float px) {
  vec3 toSun = SUN * uSpin;
  for (int i = 0; i < BUBBLES; i++) {
    vec3 c = BUBBLE[i].xyz - o;
    float t = dot(c, d), r = BUBBLE[i].w;
    if (t > 1.0) continue;
    vec3 off = d * t - c;
    float k = length(off) / r;
    float cover = 1.0 - smoothstep(1.0 - px / r, 1.0 + px / r, k);
    if (cover <= 0.0) continue;
    b.pass *= 1.0 - cover * 0.62 * smoothstep(0.5, 0.95, k);
    b.glow += cover * (0.10 + 1.1 * (1.0 - smoothstep(0.1, 0.42, length(off / r - toSun * 0.42))));
  }
}

// Follows a ray from where it enters the glass to where it leaves.
Beam through(vec3 enter, vec3 dir, float chord, float px) {
  Beam b = Beam(vec3(0.0), vec3(1.0));
  vec3 o = enter * uSpin, d = dir * uSpin;
#ifndef SUNLIGHT
  bubbles(b, o, d, px);
#endif
  if (uCore.w > 0.004) aggie(b, o, d);
  if (uCore.z > 0.004) onionskin(b, o, d);
  if (uCore.x > 0.004) swirl(b, o, d, px);
  if (uCore.y > 0.004) catseye(b, o, d, chord, px);
  b.pass *= exp(-chord * vec3(0.075, 0.028, 0.045));
  return b;
}
`.replace("precision highp int;",`precision highp int;
#define STEPS 52`)+`
in vec2 vPos;
out vec4 color;
uniform sampler2D uCaustic;
uniform float uCausticScale;
uniform sampler2D uLetters;   // the headline, so the glass can bend it
uniform vec4 uLettersBox;     // left, top, 1 / width, 1 / height
uniform vec3 uSurface, uInk;
uniform float uPx;
uniform float uGloss;         // 0 removes reflections for the game's rolling sprites
uniform float uGround;        // 0 marble only, 1 over the live page, 2 for a still picture

vec3 toScreen(vec3 c) {
  // Light brighter than the screen fades to white instead of to a garish primary.
  float most = max(c.r, max(c.g, c.b));
  if (most > 1.0) c = mix(c / most, vec3(1.0), smoothstep(1.0, 2.3, most));
  c = clamp(c, 0.0, 1.0);
  return mix(c * 12.92, 1.055 * pow(c, vec3(1.0 / 2.4)) - 0.055, step(0.0031308, c));
}

vec3 daylight(vec2 g) {
  vec3 p = vec3(g, -1.0);
  float along = dot(p, SUN);
  float away = length(p - SUN * along);
  float soft = 0.025 + 0.07 * max(-along - 0.4, 0.0);
  float shade = 1.0 - smoothstep(1.0 - soft, 1.0 + soft, away);
  float nearby = max(pow(1.0 + 1.4 * dot(g, g), -2.0) - 0.088, 0.0) * 1.1;
  vec3 sky = 0.52 * mix(vec3(1.0), uSurface / max(uSurface.r, max(uSurface.g, uSurface.b)), 0.75);
  vec2 uv = (g - uBox.xy) / (uBox.zw - uBox.xy);
  vec2 inside = step(vec2(0.0), uv) * step(uv, vec2(1.0));
  vec3 focus = texture(uCaustic, uv).rgb * uCausticScale * inside.x * inside.y;
  focus = focus / (1.0 + 0.16 * focus);
  return sky * (1.0 - 0.5 * nearby) + (1.0 - sky) * (1.0 - shade) + vec3(0.50, 0.48, 0.44) * focus;
}

// The unlit page: its colour, plus the headline where the marble lies on it.
vec3 page(vec2 g) {
  vec2 uv = vec2(g.x - uLettersBox.x, uLettersBox.y - g.y) * uLettersBox.zw;
  vec2 inside = step(vec2(0.0), uv) * step(uv, vec2(1.0));
  float ink = texture(uLetters, uv).r * inside.x * inside.y;
  return mix(uSurface, uInk, ink);
}

vec3 ground(vec2 g) { return page(g) * daylight(g); }

float pane(vec2 w, vec2 size, float soft) {
  vec2 a = 1.0 - smoothstep(size - soft, size, abs(w));
  return a.x * a.y;
}

vec3 room(vec3 d) {
  vec3 c = mix(uSurface, vec3(0.74, 0.86, 1.0), smoothstep(0.1, 0.9, d.z));
  c *= mix(0.32, 1.0, smoothstep(-0.05, 0.5, d.z));
  const vec3 W = vec3(-0.5077, 0.5280, 0.6807);
  const vec3 X = vec3(0.8017, 0.0, 0.5979);
  const vec3 Y = vec3(-0.3157, -0.8494, 0.4233);
  float k = dot(d, W);
  if (k > 0.0) {
    vec2 w = vec2(dot(d, X), dot(d, Y)) / k;
    float bars = smoothstep(0.012, 0.034, abs(w.x)) * smoothstep(0.012, 0.034, abs(w.y));
    c += vec3(1.0, 0.97, 0.9) * 21.0 * pane(w, vec2(0.36, 0.30), 0.03) * bars;
  }
  const vec3 V = vec3(0.6963, -0.4352, 0.5708);
  float s = dot(d, V);
  if (s > 0.0) {
    vec2 w = vec2(dot(d, vec3(0.53, 0.848, 0.0)), dot(d, vec3(-0.484, 0.3025, 0.8211))) / s;
    c += vec3(0.9, 0.96, 1.0) * 4.5 * pane(w, vec2(0.62, 0.10), 0.09);
  }
  return c;
}

vec3 world(vec3 p, vec3 d) {
  float down = 1.0 - smoothstep(-0.12, 0.02, d.z);
  vec3 c = down < 1.0 ? room(d) : vec3(0.0);
  if (down > 0.0) c = mix(c, ground(p.xy + d.xy * ((-1.0 - p.z) / min(d.z, -0.02))), down);
  return c;
}

vec3 glass(vec2 q) {
  vec3 n = vec3(q, sqrt(max(1.0 - dot(q, q), 0.0)));
  const vec3 eye = vec3(0.0, 0.0, -1.0);
  vec3 d = refract(eye, n, 1.0 / IOR);
  float chord = -2.0 * dot(n, d);
  vec3 e = n + d * chord;

  Beam b = through(n, d, chord, uPx * 0.8);
  // Clear glass holds a little light of its own, which lifts the shadow behind it.
  vec3 c = b.glow + b.pass * (world(e, refract(d, -e, IOR)) * 0.88 + uSurface * 0.15 * chord);

  // Sunlight gathers against the far wall before it leaves.
  float focus = max(-dot(e, SUN), 0.0);
  c += b.pass * mix(uSurface, vec3(1.0), 0.6) * (0.22 * focus * focus + 0.6 * pow(focus, 7.0));

  // The far wall mirrors a small upside-down window back through the glass.
  vec3 bounce = reflect(d, -e);
  float chord2 = -2.0 * dot(e, bounce);
  vec3 e2 = e + bounce * chord2;
  vec3 out2 = refract(bounce, -e2, IOR);
  if (out2.z > 0.0) c += b.pass * room(out2) * 0.035 * uGloss;

  // Clear glass darkens towards its edge.
  float limb = 1.0 - smoothstep(0.0, 0.55, n.z);
  c *= mix(vec3(1.0), vec3(0.62, 0.70, 0.72), limb * limb);

  // The pontil: a small ground flat where the marble left the rod.
  float pole = dot(n * uSpin, vec3(0.0, 1.0, 0.0));
  float scar = smoothstep(0.9835, 0.9865, pole);
  float rub = noise(n * uSpin * 60.0);
  c = mix(c, c * 0.8 + 0.2 * (0.7 + 0.5 * rub), scar * 0.75);

  float fresnel = 0.04 + 0.96 * pow(1.0 - n.z, 5.0);
  vec3 mirror = world(n, reflect(eye, n));
  return mix(c, mix(mirror, min(mirror, vec3(1.2)), scar), fresnel * uGloss * (1.0 - 0.6 * scar));
}

void main() {
  float r = length(vPos);
  float edge = clamp((1.0 - r) / uPx + 0.5, 0.0, 1.0);
  vec4 under = vec4(0.0);
  if (edge < 1.0 && uGround > 0.0) {
    // The page shows through. Only the change in light is painted over it.
    vec3 plain = page(vPos);
    vec3 was = toScreen(plain), want = toScreen(plain * daylight(vPos));
    vec3 keep = want / max(was, 0.004);
    // Still pictures are saved without additive light, so highlights must cover instead.
    if (uGround > 1.5) keep = min(keep, (1.0 - want) / max(1.0 - was, 0.004));
    float k = clamp(min(keep.r, min(keep.g, keep.b)), 0.0, 1.0);
    under = vec4(want - was * k, 1.0 - k);
    vec2 rim = min(vPos - uBox.xy, uBox.zw - vPos);
    under *= smoothstep(0.0, 0.25, min(rim.x, rim.y));
  }
  color = under;
  if (edge > 0.0) {
    vec3 c = toScreen(glass(vPos * min(1.0, 0.9992 / max(r, 0.001))));
    color = mix(under, vec4(c, 1.0), edge);
  }
}`;var Lt=(t)=>t<=0.04045?t/12.92:((t+0.055)/1.055)**2.4,Pt=(t)=>[1,3,5].map((e)=>Lt(parseInt(t.slice(e,e+2),16)/255));function st([t,e,a]){let o=Math.cbrt(0.4122214708*t+0.5363325363*e+0.0514459929*a),r=Math.cbrt(0.2119034982*t+0.6806995451*e+0.1073969566*a),l=Math.cbrt(0.0883024619*t+0.2817188376*e+0.6299787005*a),h=1.9779984951*o-2.428592205*r+0.4505937099*l,M=0.0259040371*o+0.7827717662*r-0.808675766*l;return[Math.atan2(M,h)*180/Math.PI,Math.hypot(h,M)]}var Ee=document.createElement("canvas").getContext("2d",{willReadFrequently:!0});function rt(t){if(!Ee)return[1,1,1];return Ee.canvas.width=Ee.canvas.height=1,Ee.fillStyle=t,Ee.fillRect(0,0,1,1),[...Ee.getImageData(0,0,1,1).data].slice(0,3).map((e)=>Lt(e/255))}var Ie=[-1.3,-2.4,2.4,1.3],Nt=[-1.02,-1.02,1.02,1.02],ve=256,Zt=Object.keys(re);function Le(t,e,a){let o=Math.hypot(t,e,a);if(o<0.0000001)return[1,0,0,0,1,0,0,0,1];t/=o,e/=o,a/=o;let r=Math.sin(o),l=Math.cos(o),h=1-l;return[h*t*t+l,h*t*e+r*a,h*t*a-r*e,h*t*e-r*a,h*e*e+l,h*e*a+r*t,h*t*a+r*e,h*e*a-r*t,h*a*a+l]}function Xe(t,e){let a=[,,,,,,,,,];for(let o=0;o<3;o++)for(let r=0;r<3;r++)a[o*3+r]=t[r]*e[o*3]+t[3+r]*e[o*3+1]+t[6+r]*e[o*3+2];return a}var qe=Xe(Le(0.62,0,0),Le(0,0,-0.72));function Pe(t,e){let[a,o,r]=t.glass.map((l)=>l&&Pt(ae[l].hex));return{a,b:o,c:r??e?.c??[0.9,0.87,0.8],third:r?1:0,core:Zt.map((l)=>l===t.core?1:0),twist:t.twist*0.25*Math.PI}}function $t(t,e,a){let o=t.createProgram();for(let[l,h]of[[t.VERTEX_SHADER,e],[t.FRAGMENT_SHADER,a]]){let M=t.createShader(l);t.shaderSource(M,h),t.compileShader(M),t.attachShader(o,M)}if(t.linkProgram(o),!t.getProgramParameter(o,t.LINK_STATUS)){let l=t.getAttachedShaders(o).map((h)=>t.getShaderInfoLog(h)).join(`
`);throw Error(`Marble shader failed: ${l||t.getProgramInfoLog(o)}`)}let r={};for(let l=0;l<t.getProgramParameter(o,t.ACTIVE_UNIFORMS);l++){let{name:h}=t.getActiveUniform(o,l);r[h]=t.getUniformLocation(o,h)}return{program:o,at:r}}function it(t,e){let a=t.createTexture();return t.bindTexture(t.TEXTURE_2D,a),t.texParameteri(t.TEXTURE_2D,t.TEXTURE_MIN_FILTER,e),t.texParameteri(t.TEXTURE_2D,t.TEXTURE_MAG_FILTER,e),t.texParameteri(t.TEXTURE_2D,t.TEXTURE_WRAP_S,t.CLAMP_TO_EDGE),t.texParameteri(t.TEXTURE_2D,t.TEXTURE_WRAP_T,t.CLAMP_TO_EDGE),a}function ct(t){let e=t.getContext("webgl2",{alpha:!0,premultipliedAlpha:!0,antialias:!1});if(!e)throw Error("WebGL2 is not available");let a=$t(e,Bt,Rt),o=$t(e,_t,It);e.bindVertexArray(e.createVertexArray());let r=e.getExtension("EXT_color_buffer_float"),l=it(e,e.LINEAR);if(r)e.texImage2D(e.TEXTURE_2D,0,e.RGBA16F,ve,ve,0,e.RGBA,e.HALF_FLOAT,null);else e.texImage2D(e.TEXTURE_2D,0,e.RGBA8,ve,ve,0,e.RGBA,e.UNSIGNED_BYTE,null);let h=r?1:9,M=e.createFramebuffer();e.bindFramebuffer(e.FRAMEBUFFER,M),e.framebufferTexture2D(e.FRAMEBUFFER,e.COLOR_ATTACHMENT0,e.TEXTURE_2D,l,0);let i=it(e,e.LINEAR);e.texImage2D(e.TEXTURE_2D,0,e.RGBA,1,1,0,e.RGBA,e.UNSIGNED_BYTE,new Uint8Array(4));let b=it(e,e.NEAREST),E=e.createFramebuffer();e.bindFramebuffer(e.FRAMEBUFFER,E),e.framebufferTexture2D(e.FRAMEBUFFER,e.COLOR_ATTACHMENT0,e.TEXTURE_2D,b,0);function L({at:n},m,x,G){e.uniformMatrix3fv(n.uSpin,!1,x),e.uniform3fv(n.uGlassA,m.a),e.uniform3fv(n.uGlassB,m.b),e.uniform3fv(n.uGlassC,m.c),e.uniform4fv(n.uCore,m.core),e.uniform1f(n.uThird,m.third),e.uniform1f(n.uTwist,m.twist),e.uniform4fv(n.uBox,G)}function P(n,[m,x,G,s],p){let{look:g,spin:u,surface:X,ink:z,box:R=Ie,gloss:q=1,ground:I=1,rays:N=150}=p;e.bindFramebuffer(e.FRAMEBUFFER,M),e.viewport(0,0,ve,ve),e.clearColor(0,0,0,0),e.clear(e.COLOR_BUFFER_BIT),e.enable(e.BLEND),e.blendFunc(e.ONE,e.ONE),e.useProgram(a.program),L(a,g,u,Ie),e.uniform1f(a.at.uGrid,N),e.uniform1f(a.at.uTexels,ve/(Ie[2]-Ie[0])),e.uniform1f(a.at.uEnergy,1/h),e.drawArrays(e.POINTS,0,N*N),e.disable(e.BLEND),e.bindFramebuffer(e.FRAMEBUFFER,n),e.viewport(m,x,G,s),e.useProgram(o.program),L(o,g,u,R),e.activeTexture(e.TEXTURE1),e.bindTexture(e.TEXTURE_2D,i),e.activeTexture(e.TEXTURE0),e.bindTexture(e.TEXTURE_2D,l),e.uniform1i(o.at.uCaustic,0),e.uniform1i(o.at.uLetters,1),e.uniform1f(o.at.uCausticScale,h),e.uniform4fv(o.at.uLettersBox,p.lettersBox??[1e6,1e6,1,1]),e.uniform3fv(o.at.uSurface,X),e.uniform3fv(o.at.uInk,z),e.uniform1f(o.at.uPx,(R[2]-R[0])/G),e.uniform1f(o.at.uGloss,q),e.uniform1f(o.at.uGround,I),e.drawArrays(e.TRIANGLES,0,3)}function S(n,m,x){let G=Math.ceil(x.length/m),s=n*m,p=n*G;e.bindTexture(e.TEXTURE_2D,b),e.texImage2D(e.TEXTURE_2D,0,e.RGBA8,s,p,0,e.RGBA,e.UNSIGNED_BYTE,null),x.forEach((q,I)=>P(E,[I%m*n,Math.floor(I/m)*n,n,n],q));let g=new Uint8Array(s*p*4);e.bindFramebuffer(e.FRAMEBUFFER,E),e.readPixels(0,0,s,p,e.RGBA,e.UNSIGNED_BYTE,g);let u=document.createElement("canvas");u.width=s,u.height=p;let X=u.getContext("2d"),z=X.createImageData(s,p),{data:R}=z;for(let q=0;q<p;q++){let N=(Math.floor(q/n)*n+n-1-q%n)*s*4,j=q*s*4;for(let he=0;he<s;he++,N+=4,j+=4){let J=g[N+3];if(!J)continue;let Y=255/J;R[j]=g[N]*Y,R[j+1]=g[N+1]*Y,R[j+2]=g[N+2]*Y,R[j+3]=J}}return X.putImageData(z,0,0),u}return{draw:(n)=>P(null,[0,0,t.width,t.height],n),portrait:(n,m,{surface:x,ink:G,shadow:s=!1,spin:p=qe})=>S(m,1,[{look:Pe(n),spin:p,surface:x,ink:G,box:s?Ie:Nt,ground:s?2:0,rays:90}]),rolling:(n,m,x,{surface:G,ink:s})=>S(x,m,n.flatMap((p)=>{let g=Pe(p);return Array.from({length:m},(u,X)=>({look:g,surface:G,ink:s,box:Nt,gloss:0,ground:0,rays:60,spin:Xe(Le(0,X/m*Math.PI*2,0),qe)}))})),setLetters(n){e.bindTexture(e.TEXTURE_2D,i),e.texImage2D(e.TEXTURE_2D,0,e.RGBA,e.RGBA,e.UNSIGNED_BYTE,n)}}}function We({from:t,to:e,steps:a,angle:o,half:r,radius:l,far:h=!1}){let M=[],i=null;for(let b=0;b<=a;b++){let E=t+(e-t)*b/a,L=o(E)+(h?Math.PI:0),P=L-Math.PI*2*Math.round(L/(Math.PI*2)),S=r(E),n=Math.max(P-S,-Math.PI/2),m=Math.min(P+S,Math.PI/2);if(S>0&&n<m){let x=l(E)*(h?-1:1);if(!i)M.push(i={top:[],bottom:[]});i.top.push([E,x*Math.sin(m)]),i.bottom.push([E,x*Math.sin(n)])}else i=null}return M.filter((b)=>b.top.length>1).map((b)=>b.top.concat(b.bottom.reverse()))}var eo={swirl:{shell:0.8,count:6,half:0.3,threads:!0},catseye:{shell:0.6,count:4,half:0.62,twist:0.5},onionskin:{shell:0.97,count:22,half:0.1,skin:!0},aggie:{shell:0.97,count:9,half:0.26,skin:!0,wave:0.5}};function lt({core:t,glass:e,twist:a}){let{shell:o,count:r,half:l,twist:h=1,threads:M,skin:i,wave:b=0}=eo[t],[E,L,P]=e.map((x)=>x?ae[x].hex:null),S=a*0.25*Math.PI*h,n=(x,G,s,p,g,u=0)=>Array.from({length:x},(X,z)=>We({from:-0.97,to:0.97,steps:60,far:g,angle:(R)=>u+z/x*Math.PI*2+S*R+b*Math.sin(R*7+z*2),half:()=>G*(i?0.6+z*7%5/5:1),radius:(R)=>s*Math.sqrt(1-R*R)}).map((R)=>`<path fill="${p(z)}" d="M${R.map(([q,I])=>`${(q*96).toFixed(1)} ${(I*96).toFixed(1)}`).join("L")}Z"/>`).join("")).join(""),m=(x)=>P&&x%4===3&&t!=="swirl"?P:x%2?L:E;return`<svg xmlns="http://www.w3.org/2000/svg" viewBox="-97 -97 194 194">
<defs>
<clipPath id="k"><circle r="97"/></clipPath>
<radialGradient id="g" cx=".38" cy=".34" r=".75"><stop offset="0" stop-color="#fff" stop-opacity=".25"/><stop offset=".62" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#10182c" stop-opacity=".42"/></radialGradient>
<radialGradient id="l" cx=".74" cy=".76" r=".42"><stop offset="0" stop-color="#fffbe8" stop-opacity=".85"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient>
</defs>
<circle r="97" fill="${i?"#ece4d2":"#dfe3dc"}"/>
<g clip-path="url(#k)"><g data-turn=""><g transform="rotate(-48)">
${i?"":`<g opacity=".55">${n(r,l,o,m,!0)}</g>`}
${n(r,l,o,m,!1)}
${M&&P?n(8,0.035,0.96,()=>P,!1,0.4):""}
</g></g>
<circle r="97" fill="url(#l)"/><circle r="97" fill="url(#g)"/>
<g fill="#fff" opacity=".93"><path d="m-46-44 15-3 2 14-17 2z"/><path d="m-28-47 16-1 0 14-14 1z"/><path d="m-46-28 17-2 2 14-17 0z"/><path d="m-26-30 14-1-1 14-11 1z"/></g>
</g></svg>`}function Ne(t,e){let a=new Image(e,e);return a.src=`data:image/svg+xml,${encodeURIComponent(lt(t))}`,a.alt="",a}var to=(t,e)=>["core","twist","size"].every((a)=>t[a]===e[a])&&t.glass.join()===e.glass.join();function oo(){try{let t=JSON.parse(localStorage.getItem(ee.storageKey));if(!Array.isArray(t))return[];return t.filter((e)=>kt(e)&&Number.isInteger(e.qty)&&e.qty>0).map((e)=>({...e,qty:Math.min(e.qty,ee.maxQuantity)}))}catch{return[]}}function w(t,e={},...a){let o=Object.assign(document.createElement(t),e);return o.append(...a),o}function Gt({portrait:t,onEdit:e}){let a=document.getElementById("bag"),o=document.getElementById("bag-body"),r=document.getElementById("bag-title"),l=document.getElementById("bag-status"),h=oo(),M="items",i=()=>h.reduce((s,p)=>s+p.qty,0),b=()=>h.reduce((s,p)=>s+ye(p)*p.qty,0),E=(s)=>`${s} ${s===1?"marble":"marbles"}`;function L(){try{localStorage.setItem(ee.storageKey,JSON.stringify(h))}catch{}}function P(s){if(L(),m(),s)l.textContent=s}function S(s,p){let g=we(s),u=(R,q,I)=>{let N=w("button",{type:"button",className:"icon-button",textContent:I,disabled:s.qty+R<1||s.qty+R>ee.maxQuantity});return N.setAttribute("aria-label",`${q}: ${g}`),N.dataset.key=`${p}${R}`,N.onclick=()=>{s.qty+=R,P(`${g}, quantity ${s.qty}`);let j=o.querySelector(`[data-key="${p}${R}"]`);(j.disabled?o.querySelector(`[data-key="${p}${-R}"]`):j).focus()},N},X=w("button",{type:"button",className:"text-button",textContent:"Remove"});X.setAttribute("aria-label",`Remove ${g}`),X.onclick=()=>{h.splice(p,1),P(`Removed ${g}`),r.focus()};let z=w("button",{type:"button",className:"text-button",textContent:"Edit a copy"});return z.setAttribute("aria-label",`Edit a copy of ${g}`),z.onclick=()=>{a.close(),e(s)},w("li",{className:"bag__item"},w("div",{className:"bag__picture"},t(s)),w("div",{className:"bag__words"},w("h3",{textContent:g}),w("p",{textContent:pe[s.twist]}),w("div",{className:"bag__actions"},z,X)),w("div",{className:"bag__numbers"},w("p",{className:"bag__price",textContent:ge(ye(s)*s.qty)}),w("div",{className:"stepper"},u(-1,"One fewer","−"),w("span",{textContent:s.qty}),u(1,"One more","+"))))}let n={items(){if(r.textContent="Your bag",!h.length){let p=w("button",{type:"button",className:"button",textContent:"Design a marble"});return p.onclick=()=>{a.close(),e(null)},[w("div",{className:"bag__empty"},w("div",{className:"bag__hollow"}),w("p",{textContent:"Nothing in here yet. Design a marble and it will roll straight in."}),p)]}let s=w("button",{type:"button",className:"button",textContent:"Check out"});return s.onclick=()=>x("checkout"),[w("ul",{className:"bag__items"},...h.map(S)),w("div",{className:"bag__foot"},w("p",{className:"bag__total"},w("span",{textContent:`${E(i())}, postage included`}),w("strong",{textContent:ge(b())})),s)]},checkout(){r.textContent="Demo checkout";let s=w("button",{type:"button",className:"button",textContent:"Place demo order"}),p=w("button",{type:"button",className:"button button--quiet",textContent:"Back to bag"}),g=w("p",{className:"bag__error"});return g.setAttribute("role","alert"),p.onclick=()=>x("items"),s.onclick=async()=>{s.setAttribute("aria-busy","true"),s.disabled=p.disabled=!0,s.textContent="Placing demo order",g.textContent="";try{await ut(ee.checkoutEndpoint,{items:h}),h=[],L(),x("done")}catch{g.textContent="The order did not go through. Your bag is safe. Check your connection and try again.",s.removeAttribute("aria-busy"),s.disabled=p.disabled=!1,s.textContent="Place demo order"}},[w("p",{className:"bag__demo",textContent:"This is a demonstration. No card is asked for, nothing is charged and nothing is posted."}),w("ul",{className:"bag__receipt"},...h.map((u)=>w("li",{},w("span",{textContent:`${u.qty} × ${we(u)}`}),w("span",{textContent:ge(ye(u)*u.qty)})))),w("div",{className:"bag__foot"},w("p",{className:"bag__total"},w("span",{textContent:"Total"}),w("strong",{textContent:ge(b())})),g,s,p)]},done(){r.textContent="Demo order placed";let s=w("button",{type:"button",className:"button",textContent:"Design another marble"});return s.onclick=()=>{a.close(),e(null)},[w("div",{className:"bag__empty"},w("p",{textContent:"In a real shop we would now be lighting the furnace. Nothing was charged, and your bag is empty again."}),s)]}};function m(){o.replaceChildren(...n[M]());let s=i();for(let p of document.querySelectorAll("[data-bag-count]"))p.textContent=s,p.dataset.empty=s===0;for(let p of document.querySelectorAll("[data-bag-count-words]"))p.textContent=`${E(s)} in your bag`}function x(s){M=s,m(),r.focus()}function G(){if(M="items",m(),!a.open)a.showModal();r.focus()}a.addEventListener("click",(s)=>{if(s.target===a||s.target.closest("[data-close-bag]"))a.close()});for(let s of document.querySelectorAll("[data-open-bag]"))s.onclick=G;return m(),{add(s){let p=h.find((g)=>to(g,s));if(p)p.qty=Math.min(p.qty+1,ee.maxQuantity);else h.unshift({...s,glass:[...s.glass],qty:1});L(),G(),l.textContent=`Added ${we(s)}`}}}async function ut(t,e){if(!t)return new Promise((o)=>setTimeout(o,900));let a=await fetch(t,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(e)});if(!a.ok)throw Error(`Request failed with status ${a.status}`)}var ao=()=>{let t=[[0,0]];for(let e of[1,2,3])for(let[a,o]of[[1,0],[-1,0],[0,1],[0,-1]])t.push([a*e*0.125,o*e*0.125]);return t};function Ut({getSprites:t}){let e=(c)=>document.getElementById(c),a=e("board"),o=e("game"),r=e("game-taw"),l=e("game-power"),h=e("game-shoot"),M=e("game-status"),i=o.getContext("2d");if(!i)return a.closest(".game").hidden=!0,{refresh(){}};let b=0,E=0,L=null,P=null,S=[],n,m,x,G,s,p,g=null,u=0,X=0,z=0,R=(c,d,v,f)=>({x:c,y:d,vx:0,vy:0,r:v,mass:v**3,kind:f,rolled:Math.random()*3,heading:Math.random()*6,out:!1,fade:1});function q(c="Racked. Pull back from the taw to shoot."){n=R(0,1,0.057,0),S=[n,...ao().map(([d,v],f)=>R(d,v,0.042,1+f%3))],m=-Math.PI/2+0.03,x=G=s=0,p="aim",e("game-over").hidden=!0,I(c)}function I(c){M.textContent=c,e("game-won").textContent=`${x} won`,e("game-shots").textContent=`${G} ${G===1?"shot":"shots"}`;for(let d of[r,h])d.setAttribute("aria-disabled",String(p!=="aim"));ce(),B()}function N(){if(p!=="aim")return;let c=2.7*(0.16+0.84*(l.value/100));n.vx=Math.cos(m)*c,n.vy=Math.sin(m)*c,G++,s=0,p="roll",I("Rolling"),X=performance.now(),z=0,u||=requestAnimationFrame(J)}function j(c){for(let d of S){let v=Math.hypot(d.vx,d.vy);if(v){let f=Math.max(v-1.15*c,0)/v;d.vx*=f,d.vy*=f,d.x+=d.vx*c,d.y+=d.vy*c,d.rolled+=v*c/d.r,d.heading=Math.atan2(d.vy,d.vx)}if(d.out)d.fade=Math.max(d.fade-c*1.6,0);else if(d!==n&&Math.hypot(d.x,d.y)>1+d.r)d.out=!0,x++,s++,e("game-won").textContent=`${x} won`}for(let d=0;d<S.length;d++)for(let v=d+1;v<S.length;v++){let f=S[d],k=S[v];if(f.out||k.out)continue;let _=k.x-f.x,O=k.y-f.y,V=Math.hypot(_,O);if(V>=f.r+k.r||V===0)continue;let Z=_/V,me=O/V,le=(f.r+k.r-V)/(f.mass+k.mass);f.x-=Z*le*k.mass,f.y-=me*le*k.mass,k.x+=Z*le*f.mass,k.y+=me*le*f.mass;let Fe=(f.vx-k.vx)*Z+(f.vy-k.vy)*me;if(Fe<=0)continue;let xe=1.95*Fe/(1/f.mass+1/k.mass);f.vx-=xe/f.mass*Z,f.vy-=xe/f.mass*me,k.vx+=xe/k.mass*Z,k.vy+=xe/k.mass*me}}function he(){if(S=S.filter((_)=>!_.out),x>=7){p="over";let _=`${x} mibs in ${G} ${G===1?"shot":"shots"}.`;if(e("game-result").textContent=`Ringer! ${_}`,e("game-over").hidden=!1,I(`You win with ${_}`),document.activeElement===r||document.activeElement===h)e("game-again").focus();return}p="aim";let c=Math.hypot(n.x,n.y),v=c<1&&s>0;if(!v){let _=c>0.001?Math.atan2(n.y,n.x):Math.PI/2;while(S.some((O)=>O!==n&&Math.hypot(O.x-Math.cos(_),O.y-Math.sin(_))<O.r+0.057+0.01))_+=0.05;n.x=Math.cos(_),n.y=Math.sin(_)}let f=S.filter((_)=>_!==n).sort((_,O)=>Math.hypot(_.x-n.x,_.y-n.y)-Math.hypot(O.x-n.x,O.y-n.y))[0];m=Math.atan2(f.y-n.y,f.x-n.x);let k=s===1?"One out.":`${s} out.`;I(v?`${k} Your taw stayed in, so shoot again from there.`:s?`${k} Your taw left the ring, so shoot from the line.`:"None out. Shoot again from the line.")}function J(c){u=0,z=Math.min(z+(c-X)/1000,0.1),X=c;for(;z>=0.004166666666666667;z-=0.004166666666666667)j(0.004166666666666667);if(B(),S.some((v)=>(v.vx||v.vy)&&v.fade>0&&Math.hypot(v.x,v.y)<2))u=requestAnimationFrame(J);else he()}let Y=(c)=>b/2+c*E;function ce(){r.style.transform=`translate(${Y(n.x)}px, ${Y(n.y)}px) translate(-50%, -50%)`}function C(c){L=document.createElement("canvas"),L.width=L.height=o.width;let d=L.getContext("2d");d.scale(c,c);let v=7,f=()=>(v=v*16807%2147483647)/2147483647,k=(O,V,Z,me)=>{for(let le=0;le<V;le++){let[Fe,xe]=O(le/V);d.globalAlpha=0.25+f()*0.7;let Mt=0.6+f()*1.5;for(let Ct=0;Ct<me;Ct++)d.fillRect(Fe+(f()-0.5)*Z,xe+(f()-0.5)*Z,Mt,Mt)}};d.fillStyle="#fff",k((O)=>{let V=O*Math.PI*2,Z=E*(1+0.004*Math.sin(V*3+1));return[b/2+Math.cos(V)*Z,b/2+Math.sin(V)*Z]},Math.round(E*11),Math.max(b*0.014,5),4);let _=E*0.44;k((O)=>[b/2+(O*2-1)*_,b/2],Math.round(_*1.8),4,2),k((O)=>[b/2,b/2+(O*2-1)*_],Math.round(_*1.8),4,2)}function y(c){let d=Y(c.x),v=Y(c.y),f=c.r*E,k=c.fade*(p==="over"?0.28:1);i.globalAlpha=k*0.32,i.fillStyle="#060914",i.beginPath(),i.ellipse(d+f*0.95,v+f*0.95,f*1.45,f*0.95,Math.PI/4,0,Math.PI*2),i.fill();let _=f*0.86,O=i.createRadialGradient(d+_,v+_,0,d+_,v+_,f*0.6);if(O.addColorStop(0,"#fff3cf"),O.addColorStop(0.35,"rgb(255 226 150 / .4)"),O.addColorStop(1,"rgb(255 226 150 / 0)"),i.globalAlpha=k,i.fillStyle=O,i.fillRect(d,v,f*2,f*2),i.globalAlpha=k,i.save(),i.translate(d,v),i.rotate(c.heading),P?.sheet){let V=P.cell,Z=Math.floor(c.rolled/(Math.PI*2)*20)%20;i.drawImage(P.sheet,Z*V,c.kind*V,V,V,-f*1.02,-f*1.02,f*2.04,f*2.04)}else if(P?.images[c.kind].complete)i.rotate(c.rolled),i.drawImage(P.images[c.kind],-f,-f,f*2,f*2);i.restore(),i.globalAlpha=k*0.9,i.fillStyle="#fff",i.beginPath(),i.ellipse(d-f*0.34,v-f*0.36,f*0.24,f*0.17,-Math.PI/4,0,Math.PI*2),i.fill(),i.globalAlpha=1}function B(){if(!b)return;let c=o.width/b;if(i.setTransform(1,0,0,1,0,0),i.clearRect(0,0,o.width,o.height),i.globalAlpha=p==="over"?0.3:1,L)i.drawImage(L,0,0);if(i.globalAlpha=1,i.setTransform(c,0,0,c,0,0),p==="aim"){let d=E*(0.16+0.72*(l.value/100)),v=0.057*E*1.5;i.fillStyle="#fff";for(let f=v;f<d;f+=11)i.beginPath(),i.arc(Y(n.x)+Math.cos(m)*f,Y(n.y)+Math.sin(m)*f,2.6-f/d*1.1,0,Math.PI*2),i.fill();if(g)i.strokeStyle="rgb(255 255 255 / .55)",i.lineWidth=3,i.lineCap="round",i.beginPath(),i.moveTo(Y(n.x),Y(n.y)),i.lineTo(Y(n.x)-Math.cos(m)*g*E,Y(n.y)-Math.sin(m)*g*E),i.stroke()}S.forEach(y)}let H=(c)=>{let d=o.getBoundingClientRect();return[(c.clientX-d.left-b/2)/E,(c.clientY-d.top-b/2)/E]};r.addEventListener("pointerdown",(c)=>{if(p!=="aim"||c.button)return;r.setPointerCapture(c.pointerId),g=0}),r.addEventListener("pointermove",(c)=>{if(g===null)return;let[d,v]=H(c),f=n.x-d,k=n.y-v;if(g=Math.min(Math.hypot(f,k),0.6),g>0.04)m=Math.atan2(k,f),l.value=Math.max(g/0.6*100,10);B()});let W=(c)=>{if(g===null)return;let d=g>0.09;if(g=null,d&&c.type==="pointerup")N();else B()};r.addEventListener("pointerup",W),r.addEventListener("pointercancel",W),r.addEventListener("keydown",(c)=>{let d=c.shiftKey?0.01:0.04,v={ArrowLeft:()=>m-=d,ArrowRight:()=>m+=d,ArrowUp:()=>l.value=+l.value+5,ArrowDown:()=>l.value=+l.value-5,Enter:N," ":N}[c.key];if(!v)return;if(c.preventDefault(),p!=="aim"||c.repeat&&v===N)return;v(),B()}),r.addEventListener("click",(c)=>{if(c.detail===0)N()}),o.addEventListener("click",(c)=>{if(p!=="aim")return;let[d,v]=H(c);m=Math.atan2(v-n.y,d-n.x),I("Aimed. Set the power and shoot.")}),l.addEventListener("input",B),h.addEventListener("click",N),e("game-reset").addEventListener("click",()=>{cancelAnimationFrame(u),u=0,q()}),e("game-again").addEventListener("click",()=>{q(),r.focus({preventScroll:!0})}),document.addEventListener("visibilitychange",()=>{X=performance.now()});function oe(){P=t(20);for(let c of P.images??[])c.onload=B;B()}return q("Your shot. Pull back from the taw."),new ResizeObserver(()=>{if(!a.clientWidth||a.clientWidth===b)return;let c=Math.min(devicePixelRatio||1,2);b=a.clientWidth,E=b/2/1.16,o.width=o.height=Math.round(b*c),C(c),ce(),B()}).observe(a),{refresh:oe}}var dt=(t,e,a)=>{let o=Math.min(Math.max((a-t)/(e-t),0),1);return o*o*(3-2*o)},Se=3.5,zt=8;function Ot(t,{still:e,getScene:a}){let o=t.getContext("2d");if(!o)return{refresh(){}};let r=0,l=0,h=0.4,M=!1,i=0,b=0;function E(){let{colors:S,ink:n,marble:m}=a(),x=l>r,G=x?l:r,s=x?r:l,p=s*0.4,g=G/5,u=Math.min(s*0.245,g*0.36),X=u*0.8,z=(C)=>{let y=Math.min(Math.max((C-0.3)/0.42,0),1),B=X*Math.sqrt(1-(1-y)**2)*(1+0.07*Math.sin(C*5)),H=B+(X*0.4-B)*dt(1.75,2.35,C),W=H+(X*0.2-H)*dt(2.55,3,C),oe=(C-Se)*g,c=Math.sqrt(Math.max(u*u-oe*oe,0)),d=Math.max(Se+u/g,0);return C>d?0:Math.max(W,c)||0},R=(C)=>h+(C>1.8?3.1*(C-1.8)**1.5:0),q=Se+u/g,I=t.width/r;if(o.setTransform(1,0,0,1,0,0),o.clearRect(0,0,t.width,t.height),x)o.setTransform(0,I,I,0,p*I,0);else o.setTransform(I,0,0,I,0,p*I);let N=o.createLinearGradient(0,-u*0.1,0,u*0.1);N.addColorStop(0,"#f4f6f7"),N.addColorStop(0.4,"#aab2b8"),N.addColorStop(1,"#59636b"),o.fillStyle=N,o.fillRect(0,-u*0.1,g*0.7,u*0.2);let j=Se*g,he=(C,y,B,H,W,oe)=>{o.fillStyle=C,o.beginPath(),o.moveTo(y+oe,B),o.arcTo(y+H,B,y+H,B+W,oe),o.arcTo(y+H,B+W,y,B+W,oe),o.arcTo(y,B+W,y,B,oe),o.arcTo(y,B,y+H,B,oe),o.fill()};he("#96492f",j-u*1.35,u*0.2,u*2.7,u*1.2,u*0.16),he("#b8694a",j-u*1.35,u*0.2,u*2.7,u*0.34,u*0.14),o.strokeStyle="rgb(70 24 12 / .35)",o.lineWidth=Math.max(u*0.025,1);for(let[C,y]of[[0.74,0.1],[0.93,-0.07],[1.14,0.06]])o.beginPath(),o.moveTo(j-u*1.3,u*C),o.bezierCurveTo(j-u*0.4,u*(C+y),j+u*0.3,u*(C-y),j+u*1.3,u*(C+y*0.4)),o.stroke();let J=new Path2D,Y=(C,y=0.3,B=q)=>{let H=C===1?J:new Path2D;for(let W=0;W<=260;W++)H.lineTo((y+(B-y)*W/260)*g,-z(y+(B-y)*W/260)*C);return H};Y(1);for(let C=260;C>=0;C--){let y=0.3+(q-0.3)*C/260;J.lineTo(y*g,z(y))}J.closePath(),o.save(),o.shadowColor=`rgb(${n} / .34)`,o.shadowBlur=22*I,o.shadowOffsetX=8*I,o.shadowOffsetY=16*I,o.fillStyle="#eef0ea",o.fill(J),o.restore(),o.save(),o.clip(J);for(let C of[!0,!1]){o.globalAlpha=C?0.35:1;for(let y=0;y<zt;y++){let B=1+y*3%5*0.035,H=We({from:0.95,to:q-0.005,steps:420,far:C,radius:z,angle:(W)=>y/zt*Math.PI*2+R(W),half:(W)=>(y%4===3?0.1:0.21)*dt(B,B+0.045,W)});o.fillStyle=y%4===3?S[2]:S[y%2];for(let W of H){o.beginPath();for(let[oe,c]of W)o.lineTo(oe*g,c);o.fill()}}}o.globalAlpha=1;let ce=o.createLinearGradient(0.3*g,0,3*g,0);ce.addColorStop(0,"rgb(255 96 20 / .95)"),ce.addColorStop(0.25,"rgb(255 150 40 / .78)"),ce.addColorStop(0.5,"rgb(255 176 70 / .36)"),ce.addColorStop(1,"rgb(255 190 90 / 0)"),o.fillStyle=ce,o.fillRect(0,-p,G,s),o.lineJoin="round";for(let[C,y]of[[0.5,0.07],[0.3,0.09],[0.12,0.12]])o.strokeStyle=`rgb(${n} / ${y})`,o.lineWidth=u*C,o.stroke(J);if(o.strokeStyle="rgb(255 255 255 / .82)",o.lineCap="round",o.lineWidth=Math.max(u*0.085,2),o.stroke(Y(0.56,0.55,2.2)),o.lineWidth=Math.max(u*0.05,1.5),o.stroke(Y(0.5,2.3,3)),o.lineWidth=Math.max(u*0.1,2),o.stroke(Y(0.62,Se-0.55*(u/g),Se-0.1*(u/g))),o.restore(),o.setTransform(I,0,0,I,0,0),m?.width){let C=x?p:4.5*g,y=x?4.5*g:p,B=u*3.7;if(m instanceof HTMLCanvasElement)o.drawImage(m,C-u*1.3,y-u*1.3,B,B);else o.drawImage(m,C-u,y-u,u*2,u*2)}}function L(S){if(b=0,h+=Math.min((S-i)/1000,0.05)*0.7,i=S,E(),M&&!document.hidden&&!e.matches)b=requestAnimationFrame(L)}let P=()=>{if(!b&&M)i=performance.now(),b=requestAnimationFrame(L)};return new ResizeObserver(()=>{let S=Math.min(devicePixelRatio||1,2);if(r=t.clientWidth,l=t.clientHeight,!r||!l)return;t.width=Math.round(r*S),t.height=Math.round(l*S),E()}).observe(t),new IntersectionObserver((S)=>{M=S.at(-1).isIntersecting,P()}).observe(t),document.addEventListener("visibilitychange",P),{refresh:()=>{if(r)E()}}}var T=(t)=>document.getElementById(t),et=document.documentElement,K=matchMedia("(prefers-reduced-motion: reduce)"),no=ee.quality==="high"||new URLSearchParams(location.search).get("quality")==="high",bt=T("table"),ft=T("rig"),fe=T("marble"),se=T("grip"),ht=T("still"),Ve=T("headline"),Te=T("stage"),Xt=T("studio-seat"),Dt=T("rule"),A=structuredClone(At),_e=Pe(A),ie=structuredClone(_e),yt=Wt(A.size),Ue=yt,ze=qe,De={surface:[1,1,1],ink:[0,0,0]},F=null;try{F=ct(fe)}catch(t){console.info(`${t.message}. Showing the drawn marble instead.`)}function Wt(t){return 0.56+0.44*((t-12)/30)**0.62}function Yt(){let[t,e]=st(ie.a),[a,o]=st(ie.b);for(let[r,l]of Object.entries({"--a-hue":t,"--a-chroma":e,"--b-hue":a,"--b-chroma":o}))et.style.setProperty(r,l.toFixed(4));De={surface:rt(getComputedStyle(document.body).backgroundColor),ink:rt(getComputedStyle(Ve).color)}}function jt(){A.glass.forEach((t,e)=>et.style.setProperty(`--glass-${e+1}`,ae[t??"opal"].hex))}var U=null,ke=null,mt=1,pt=!1,Me=0,Ce=0,D=[0,0],te=[0,0],Q=null,ue=K.matches||scrollY>40?1:0,Ae=!1,tt=!0,Qe=!0,Ke=0,gt=0,Ye=[];function He(){let t=bt.getBoundingClientRect(),e=(M)=>{let i=M.getBoundingClientRect();return{x:i.left-t.left+i.width/2,y:i.top-t.top+i.height/2,d:i.width}},a=parseFloat(getComputedStyle(Te).top)||0;Te.style.position="relative",Te.style.top="0";let o=e(Xt),r=Te.getBoundingClientRect().top+scrollY;Te.style.position=Te.style.top="";let l=e(T("hero-seat")),h=matchMedia("(min-width: 900px)").matches;U={hero:l,studio:o,end:Math.max(r-a-(h?innerHeight*0.12:0),1)},ft.style.setProperty("--d",`${l.d}px`),Vt(),so(t),wt(),ne()}function Vt(){if(!F)return;let t=U.hero.d*1.85,e=Math.round(Math.min(t*Math.min(devicePixelRatio||1,2),1500)*mt);if(fe.width!==e)fe.width=fe.height=e;Qe=!0}function so(t){if(!F)return;let e=Ve.getBoundingClientRect(),a=Math.min(1024/e.width,1),o=document.createElement("canvas");o.width=Math.ceil(e.width*a),o.height=Math.ceil(e.height*a);let r=o.getContext("2d"),l=getComputedStyle(Ve);r.fillStyle="#fff",r.scale(a,a),r.font=`${l.fontWeight} ${l.fontSize} ${l.fontFamily}`;for(let h of Ve.querySelectorAll("span")){let M=h.getBoundingClientRect(),i=r.measureText(h.textContent);r.fillText(h.textContent,M.left-e.left,M.top-e.top+(M.height+i.fontBoundingBoxAscent-i.fontBoundingBoxDescent)/2)}F.setLetters(o),ke={x:e.left-t.left,y:e.top-t.top,w:e.width,h:e.height}}function wt(){Dt.style.setProperty("--span",`${U.studio.d*Ue}px`),Dt.style.setProperty("--mm",`${U.studio.d*Ue/A.size}px`)}function Oe(t,e,a){ze=Xe(Le(e/a,t/a,0),ze)}var ro=(t)=>t*t*(3-2*t);function io(t){let e=K.matches?1:1-Math.exp(-t*5),a=0,o=(n,m)=>(a=Math.max(a,Math.abs(m-n)),Math.abs(m-n)<0.0008?m:n+(m-n)*e);for(let n of["a","b","c","core"])ie[n]=ie[n].map((m,x)=>o(m,_e[n][x]));ie.third=o(ie.third,_e.third),ie.twist=o(ie.twist,_e.twist);let r=a>0;if(a=0,Ue=o(Ue,yt),a>0)wt();if(r)Yt();let l=Math.min(Math.max(scrollY/U.end,0),1);if(K.matches)l=l<0.6?0:1;let h=ro(l),M=U.hero.d+(U.studio.d*Ue-U.hero.d)*h,i=M/2,b=-(U.hero.x+U.hero.d)*(1-ue)**3*(1-h);if(!Q){let n=Math.exp(-t*1.3);if(D=D.map((m)=>Math.abs(m*n)<0.5?0:m*n),te=te.map((m)=>Math.abs(m)<0.2?0:m*Math.exp(-t*6)),Oe(D[0]*t,D[1]*t,i),!K.matches&&!pt)Oe(i*0.11*t,i*0.05*t,i)}let E=U.hero.x+(U.studio.x-U.hero.x)*h+b,L=U.hero.y+(U.studio.y-U.hero.y)*h;if(!K.matches&&(E!==Me||L!==Ce)&&Math.hypot(E-Me,L-Ce)<4000)Oe(E-Me,L-Ce,i);if(Me=E,Ce=L,Ae!==(l===1)){Ae=l===1;let n=document.activeElement===se;if((Ae?Xt:bt).prepend(ft),n)se.focus({preventScroll:!0})}let P=(Ae?U.studio.d/2:Me)+te[0],S=(Ae?U.studio.d/2:Ce)+te[1];if(ft.style.transform=`translate(${P}px, ${S}px) scale(${M/U.hero.d})`,F){let n={look:ie,spin:ze,...De};if(!Ae&&ke)n.lettersBox=[(ke.x-Me-te[0])/i,(Ce+te[1]-ke.y)/i,i/ke.w,i/ke.h];F.draw(n)}else ht.querySelector("[data-turn]").style.transform=`rotate(${Math.atan2(ze[1],ze[0])}rad)`;return r||a>0||ue<1||Q||D.some(Boolean)||te.some(Boolean)||!(K.matches||pt)}function Ht(t){Ke=0;let e=t-gt;if(gt=t,Qe=!1,ue<1)ue=Math.min(ue+Math.min(e,400)/2100,1);let a=io(Math.min(e/1000,0.05));if(F&&!no&&e<400)co(e);if((a||Qe)&&(tt||ue<1)&&!document.hidden)Ke=requestAnimationFrame(Ht)}function co(t){if(Ye.push(t),Ye.length<24)return;let e=Ye.sort((a,o)=>a-o)[12];if(Ye=[],e<26)return;if(mt>0.45)mt*=0.78,Vt();else pt=!0}function ne(){if(Qe=!0,Ke||!U||document.hidden||!(tt||ue<1))return;gt=performance.now()-16,Ke=requestAnimationFrame(Ht)}new IntersectionObserver((t)=>{tt=t.at(-1).isIntersecting,ne()},{rootMargin:"80px"}).observe(se);document.addEventListener("visibilitychange",ne);addEventListener("scroll",()=>{tt=!0,ne()},{passive:!0});K.addEventListener("change",()=>{ue=1,ne()});fe.addEventListener("webglcontextlost",(t)=>{t.preventDefault(),F=null,ot(),ne()});fe.addEventListener("webglcontextrestored",()=>{F=ct(fe),ot(),He(),St()});function ot(){if(ht.hidden=Boolean(F),fe.hidden=!F,!F)ht.innerHTML=lt(A)}var Et=()=>se.getBoundingClientRect().width/2;se.addEventListener("pointerdown",(t)=>{if(t.button)return;Q={id:t.pointerId,x:t.clientX,y:t.clientY,time:t.timeStamp},se.setPointerCapture(t.pointerId),D=[0,0],ne()});se.addEventListener("pointermove",(t)=>{if(!Q){if(t.pointerType==="mouse"&&!K.matches)D=[D[0]+t.movementX*0.9,D[1]+t.movementY*0.9],ne();return}if(t.pointerId!==Q.id)return;let e=t.clientX-Q.x,a=t.clientY-Q.y,o=Math.max(t.timeStamp-Q.time,1)/1000;Q={id:Q.id,x:t.clientX,y:t.clientY,time:t.timeStamp};let r=Et();Oe(e,a,r),D=[D[0]*0.6+e/o*0.4,D[1]*0.6+a/o*0.4],te=[te[0]+e*0.3,te[1]+a*0.3];let l=Math.hypot(...te)/(r*0.4);if(l>1)te=te.map((h)=>h/l);ne()});var Qt=(t)=>{if(!Q||t.pointerId!==Q.id)return;if(K.matches||t.timeStamp-Q.time>90)D=[0,0];let e=Math.hypot(...D),a=Et()*14;if(e>a)D=D.map((o)=>o*a/e);Q=null,ne()};se.addEventListener("pointerup",Qt);se.addEventListener("pointercancel",Qt);se.addEventListener("keydown",(t)=>{let e={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[t.key];if(!e)return;t.preventDefault();let a=Et();if(K.matches)Oe(e[0]*a*0.25,e[1]*a*0.25,a);else D=[D[0]+e[0]*a*1.6,D[1]+e[1]*a*1.6];ne()});var vt=(t,e=176)=>F?F.portrait(t,e,De):Ne(t,e),$e=null,Be=null,Ft=0,lo=[{core:"catseye",glass:["amber","opal",null],twist:2,size:16},{core:"onionskin",glass:["turquoise","opal","cobalt"],twist:3,size:16},{core:"swirl",glass:["oxblood","opal","amber"],twist:3,size:16}];function St(){for(let t of Object.keys(re))T(`core-${t}`).replaceChildren(vt({...A,core:t}));$e=F?F.portrait(A,900,{...De,shadow:!0}):Ne(A,400);for(let t of document.querySelectorAll("[data-size-picture]")){if(!F){t.replaceChildren(Ne(A,400));continue}let e=document.createElement("canvas");e.width=e.height=Math.max(Math.round(900*Math.sqrt(t.dataset.sizePicture/42)),200),e.getContext("2d").drawImage($e,0,0,e.width,e.height),t.replaceChildren(e)}if(!F)$e.onload=qt.refresh;if(et.style.setProperty("--marble",`url("${F?vt(A,72).toDataURL():$e.src}")`),qt.refresh(),Be=null,xt)Kt.refresh()}function uo(){clearTimeout(Ft),Ft=setTimeout(St,K.matches?0:700)}var Kt=Ut({getSprites(t){if(Be)return Be;let e=[A,...lo];return Be=F?{sheet:F.rolling(e,t,96,De),cell:96}:{images:e.map((a)=>Ne(a,96))},Be}}),xt=!1;new IntersectionObserver((t)=>{if(xt=t.at(-1).isIntersecting,xt&&!Be)Kt.refresh()},{rootMargin:"600px"}).observe(T("board"));var qt=Ot(T("rod"),{still:K,getScene:()=>({colors:A.glass.map((t)=>ae[t??"opal"].hex),ink:"24 28 56",marble:$e})}),de=T("bench"),fo=["First glass","Second glass","Third glass"];function je(t,e,a,o){return`<label class="choice choice--${t.replace(/\d/,"")}" title="${a}">
    <input type="radio" name="${t}" value="${e}">${o}<span class="choice__name">${a}</span></label>`}function ho(){T("cores").innerHTML=Object.entries(re).map(([t,e])=>je("core",t,e.name,`<span class="choice__marble" id="core-${t}"></span>`)).join(""),T("glasses").innerHTML=fo.map((t,e)=>{let a=Object.entries(ae).map(([o,r])=>je(`glass${e}`,o,r.name,`<span class="choice__drop" style="--drop: ${r.hex}"></span>`));if(e===2)a.push(je("glass2","","None",'<span class="choice__drop choice__drop--none"></span>'));return`<fieldset class="field"><legend>${t} <span class="field__value" id="glass-name-${e}"></span></legend><div class="drops">${a.join("")}</div></fieldset>`}).join(""),T("size-options").innerHTML=be.map((t)=>je("size",t.mm,`${t.mm} mm`,"")).join(""),T("scale-row").innerHTML=be.map((t)=>`<button class="scale__item" type="button" data-size="${t.mm}" aria-pressed="false" style="--mm: ${t.mm}">
      <span class="scale__marble"><span class="scale__picture" data-size-picture="${t.mm}"></span></span>
      <span class="scale__name">${t.name}</span><span class="scale__mm">${t.mm} mm</span><span class="scale__note">${t.note}</span></button>`).join("")}function Jt(){de.elements.core.value=A.core,A.glass.forEach((a,o)=>{de.elements[`glass${o}`].value=a??""}),de.elements.size.value=String(A.size),de.elements.twist.value=A.twist;let t=be.find((a)=>a.mm===A.size),e=we(A);T("core-note").textContent=re[A.core].note,A.glass.forEach((a,o)=>{T(`glass-name-${o}`).textContent=a?ae[a].name:"None"}),T("twist-name").textContent=pe[A.twist],T("twist").setAttribute("aria-valuetext",pe[A.twist]),T("twist").style.setProperty("--fill",A.twist/(pe.length-1)),T("size-name").textContent=t.name,T("rule-label").textContent=`${A.size} mm`,T("summary").textContent=e,T("price").textContent=ge(ye(A)),se.setAttribute("aria-label",`Your marble: ${e}`);for(let a of document.querySelectorAll(".scale__item"))a.setAttribute("aria-pressed",String(+a.dataset.size===A.size))}function at(t,{kick:e=!0}={}){if(A={core:t.core,glass:[...t.glass],twist:t.twist,size:t.size},_e=Pe(A,_e),yt=Wt(A.size),e&&!K.matches&&U)D=[D[0]+U.studio.d*0.7,D[1]+U.studio.d*0.25];if(jt(),Jt(),!F)ot();if(uo(),U)wt();ne()}de.addEventListener("input",(t)=>{let e=new FormData(de);at({core:e.get("core"),glass:[e.get("glass0"),e.get("glass1"),e.get("glass2")||null],twist:Number(e.get("twist")),size:Number(e.get("size"))},{kick:t.target.name==="core"})});var mo=(t)=>t[Math.floor(Math.random()*t.length)];T("shuffle").addEventListener("click",()=>{let t=Object.keys(ae).sort(()=>Math.random()-0.5),e=Object.keys(re).filter((a)=>a!==A.core);at({core:mo(e),glass:[t[0],t[1],Math.random()<0.75?t[2]:null],twist:1+Math.floor(Math.random()*6),size:A.size})});T("scale-row").addEventListener("click",(t)=>{let e=t.target.closest(".scale__item");if(e)at({...A,size:Number(e.dataset.size)},{kick:!1})});var po=Gt({portrait:vt,onEdit(t){if(t)at(t);T("design").scrollIntoView({behavior:K.matches?"auto":"smooth"}),de.querySelector('input[name="core"]:checked').focus({preventScroll:!0})}});de.addEventListener("submit",(t)=>{t.preventDefault(),po.add(A)});var Je=document.querySelector(".menu-button"),Tt=T("menu"),nt=(t)=>{Je.setAttribute("aria-expanded",String(t)),Tt.classList.toggle("is-open",t)};Je.addEventListener("click",()=>nt(Je.getAttribute("aria-expanded")!=="true"));Tt.addEventListener("click",(t)=>{if(t.target.closest("a"))nt(!1)});document.addEventListener("keydown",(t)=>{if(t.key==="Escape"&&Tt.classList.contains("is-open"))nt(!1),Je.focus()});document.addEventListener("pointerdown",(t)=>{if(!t.target.closest(".top"))nt(!1)});var Re=T("letter"),Ze=T("email"),go=T("letter-status");function Ge(t,e){Re.dataset.state=t,go.textContent=e,Ze.setAttribute("aria-invalid",String(t==="invalid"))}Ze.addEventListener("input",()=>{if(Re.dataset.state!=="sending")Ge("","")});Re.addEventListener("submit",async(t)=>{if(t.preventDefault(),Re.dataset.state==="sending")return;let e=Ze.value.trim();if(!e||!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(e)){Ge("invalid",e?"That address is missing something. It should look like you@example.com.":"Type your email address first."),Ze.focus();return}let a=Re.querySelector("button");Ge("sending","Signing you up"),a.setAttribute("aria-busy","true");try{await ut(ee.newsletterEndpoint,{email:e}),Re.reset(),Ge("done",ee.newsletterEndpoint?`Done. The next letter goes to ${e}.`:`Done. This is a demo, so ${e} was not stored or sent anywhere.`)}catch{Ge("failed","We could not sign you up. Check your connection and press Sign up again.")}a.removeAttribute("aria-busy")});ho();jt();Yt();Jt();ot();et.classList.add("is-ready");document.fonts.load('100px "Bagel Fat One"',"Made").catch(()=>{}).then(()=>{He(),new ResizeObserver(He).observe(bt),addEventListener("resize",He),setTimeout(St,60)});
