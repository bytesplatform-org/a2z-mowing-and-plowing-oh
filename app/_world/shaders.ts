/**
 * GLSL for the world. Every colour that reaches the screen is worked in linear
 * space and converted once at the end with three's <colorspace_fragment>.
 *
 * Layout of the world (y up, units ≈ metres):
 *  - a lawn x ∈ [-8, 8], z ∈ [-13, 10] that the mower cuts in 10 stripes of 1.6
 *  - wild meadow everywhere else (taller, never cut)
 *  - a driveway following pathX(z) up to a house at z ≈ -20
 */

export const COMMON = /* glsl */ `
float pathX(float z) { return 4.0 + sin(z * 0.19 + 0.6) * 1.7; }

float hash12(vec2 p) {
  vec3 p3 = fract(vec3(p.xyx) * 0.1031);
  p3 += dot(p3, p3.yzx + 33.33);
  return fract((p3.x + p3.y) * p3.z);
}
float vnoise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash12(i), hash12(i + vec2(1.0, 0.0)), u.x),
             mix(hash12(i + vec2(0.0, 1.0)), hash12(i + vec2(1.0, 1.0)), u.x), u.y);
}
float fbm(vec2 p) {
  float v = 0.0;
  float a = 0.5;
  for (int i = 0; i < 4; i++) {
    v += a * vnoise(p);
    p = mat2(0.8, -0.6, 0.6, 0.8) * p * 2.03;
    a *= 0.5;
  }
  return v;
}

// x: 1 where the mower has already been, y: stripe parity (0/1), or -1 outside the lawn
vec2 mowState(vec2 xz, float mow) {
  const float X0 = -8.0;
  const float BAND = 1.6;
  const float NB = 10.0;
  const float ZN = 10.0;
  const float ZF = -13.0;
  if (xz.x < X0 || xz.x > X0 + BAND * NB || xz.y < ZF || xz.y > ZN) return vec2(0.0, -1.0);
  float b = floor((xz.x - X0) / BAND);
  float parity = mod(b, 2.0);
  float t = mow * NB - b;
  float cut = 0.0;
  if (t >= 1.0) cut = 1.0;
  else if (t > 0.0) {
    float front = parity < 0.5 ? mix(ZN, ZF, t) : mix(ZF, ZN, t);
    cut = parity < 0.5 ? step(front, xz.y) : step(xz.y, front);
  }
  return vec2(cut, parity);
}

uniform vec3 uTruckPos;
uniform vec2 uTruckDir;
uniform float uTruckOn;
uniform float uTime;

// headlights and the amber strobe, as light added on the ground plane
vec3 truckLight(vec3 p) {
  vec2 rel = p.xz - uTruckPos.xz;
  float ahead = dot(rel, uTruckDir);
  float side = dot(rel, vec2(uTruckDir.y, -uTruckDir.x));
  float width = 0.55 + max(ahead, 0.0) * 0.36;
  float cone = (1.0 - smoothstep(width * 0.55, width, abs(side)))
             * smoothstep(1.6, 2.8, ahead) * exp(-max(ahead - 2.5, 0.0) * 0.14);
  vec3 head = vec3(1.0, 0.86, 0.6) * cone * 2.2;
  float d = length(rel);
  float flash = pow(0.5 + 0.5 * sin(uTime * 8.0), 5.0);
  vec3 beacon = vec3(1.0, 0.42, 0.04) * exp(-d * d * 0.16) * (0.25 + 1.6 * flash);
  return (head + beacon) * uTruckOn;
}

uniform vec3 uLight;
uniform vec3 uFogCol;
uniform vec2 uFog;
vec3 applyFog(vec3 col, vec3 world) {
  float f = smoothstep(uFog.x, uFog.y, distance(world, cameraPosition));
  return mix(col, uFogCol, f);
}
`;

/* ---------------------------------------------------------------- grass */

export const GRASS_VERT = /* glsl */ `
attribute vec3 aRoot;   // x, z, random
attribute vec4 aShape;  // height, width, facing angle, tint
uniform float uGrow;
uniform float uMow;
uniform vec3 uPointer;  // x, z, strength
varying float vY;
varying float vTint;
varying vec2 vMow;
varying vec3 vWorld;

${COMMON}

void main() {
  vec2 xz = aRoot.xy;
  float rnd = aRoot.z;
  vec2 m = mowState(xz, uMow);
  float lawn = step(0.0, m.y);

  float h = aShape.x * mix(1.45, 1.0, lawn);
  h *= mix(1.0, 0.34, m.x);
  h *= smoothstep(rnd * 0.55, rnd * 0.55 + 0.45, uGrow);

  float y = position.y;
  float w = aShape.y * mix(1.0, 1.2, m.x);
  vec3 local = vec3(position.x * w, y * h, 0.0);
  float a = aShape.z;
  local.xz = mat2(cos(a), -sin(a), sin(a), cos(a)) * local.xz;

  float wind = vnoise(xz * 0.22 + vec2(uTime * 0.45, uTime * 0.15)) - 0.5;
  float gust = vnoise(xz * 0.06 - vec2(uTime * 0.12, 0.0));
  vec2 bend = vec2(0.6, 0.22) * (wind * 1.3 + gust * 0.7 - 0.2) * mix(1.0, 0.3, m.x);
  // cut grass leans the way the mower went, which is what makes stripes show
  bend.y += lawn * m.x * (m.y < 0.5 ? -0.35 : 0.35);

  vec2 dp = xz - uPointer.xy;
  float pd = length(dp);
  bend += (dp / max(pd, 1e-3)) * exp(-pd * pd * 0.8) * uPointer.z * 1.4;

  float k = y * y;
  vec3 world = vec3(xz.x, 0.0, xz.y) + local + vec3(bend.x, 0.0, bend.y) * k * h;
  world.y -= dot(bend, bend) * k * h * 0.3;

  vY = y;
  vTint = aShape.w;
  vMow = m;
  vWorld = world;
  gl_Position = projectionMatrix * viewMatrix * vec4(world, 1.0);
}
`;

export const GRASS_FRAG = /* glsl */ `
uniform vec3 uBase;
uniform vec3 uTip;
uniform vec3 uMeadow;
uniform vec3 uSnowCol;
uniform float uSnow;
varying float vY;
varying float vTint;
varying vec2 vMow;
varying vec3 vWorld;

${COMMON}

void main() {
  // snow buries the lower part of every blade
  float snowLine = uSnow * 0.24 * (0.75 + 0.5 * vnoise(vWorld.xz * 1.7));
  if (vWorld.y < snowLine) discard;

  float lawn = step(0.0, vMow.y);
  vec3 tip = mix(uMeadow, uTip, lawn);
  vec3 col = mix(uBase, tip, smoothstep(0.0, 1.0, vY));
  col *= 0.78 + 0.44 * vTint;
  col *= mix(1.0, vMow.y < 0.5 ? 1.28 : 0.74, vMow.x * lawn);
  col = mix(col, uSnowCol, uSnow * smoothstep(0.3, 1.0, vY) * 0.6);

  vec3 lit = col * uLight * (0.45 + 0.55 * vY);
  lit += col * truckLight(vWorld) * 1.6;
  gl_FragColor = vec4(applyFog(lit, vWorld), 1.0);
  #include <colorspace_fragment>
}
`;

/* --------------------------------------------------------------- ground */

export const GROUND_VERT = /* glsl */ `
varying vec3 vWorld;
void main() {
  vec4 w = modelMatrix * vec4(position, 1.0);
  vWorld = w.xyz;
  gl_Position = projectionMatrix * viewMatrix * w;
}
`;

export const GROUND_FRAG = /* glsl */ `
uniform vec3 uSoil;
uniform vec3 uPave;
uniform vec3 uWet;
uniform vec3 uSnowCol;
uniform float uSnow;
uniform float uMow;
uniform float uPlowZ;
varying vec3 vWorld;

${COMMON}

void main() {
  vec2 xz = vWorld.xz;
  float n = fbm(xz * 0.35);
  vec3 col = uSoil * (0.75 + 0.45 * n);

  vec2 m = mowState(xz, uMow);
  if (m.y >= 0.0) col *= mix(1.0, m.y < 0.5 ? 1.22 : 0.8, m.x);

  float d = abs(xz.x - pathX(xz.y));
  float onPath = (1.0 - smoothstep(0.8, 0.92, d)) * smoothstep(-19.2, -18.8, xz.y) * (1.0 - smoothstep(10.5, 11.0, xz.y));
  vec3 pave = uPave * (0.85 + 0.25 * vnoise(xz * 7.0)) * (1.0 - 0.18 * smoothstep(0.6, 0.85, d));
  float behind = 1.0 - smoothstep(uPlowZ - 0.2, uPlowZ + 0.1, xz.y);
  float cleared = onPath * behind;
  vec3 wet = uWet * (0.75 + 0.4 * vnoise(xz * 11.0));
  wet += step(0.985, hash12(floor(xz * 40.0))) * 0.25; // salt
  vec3 path = mix(pave, wet, uSnow);
  col = mix(col, path, onPath);

  // snow: patchy at first, then a full blanket; the plow leaves banks on both sides
  float cover = smoothstep(n - 0.12, n + 0.12, uSnow * 1.25 - 0.1) * (1.0 - cleared);
  float bank = smoothstep(0.82, 0.98, d) * (1.0 - smoothstep(1.0, 1.55, d)) * behind;
  vec3 snow = uSnowCol * (0.88 + 0.12 * fbm(xz * 0.9 + 3.0)) * (1.0 + bank * 0.14);
  snow *= 1.0 - 0.22 * smoothstep(0.8, 0.9, d) * (1.0 - smoothstep(0.9, 1.05, d)) * behind; // shadow at the bank's foot
  col = mix(col, snow, cover);

  vec3 tl = truckLight(vWorld);
  vec3 lit = col * uLight + col * tl * 1.4;
  lit += cleared * uSnow * tl * 0.12; // wet asphalt catches the light
  gl_FragColor = vec4(applyFog(lit, vWorld), 1.0);
  #include <colorspace_fragment>
}
`;

/* ------------------------------------------------------------------ sky */

export const SKY_VERT = /* glsl */ `
varying vec3 vDir;
void main() {
  vDir = position;
  vec4 p = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  gl_Position = p.xyww;
}
`;

export const SKY_FRAG = /* glsl */ `
uniform vec3 uZenith;
uniform vec3 uHorizon;
uniform vec3 uGlow;
uniform vec3 uSunDir;
uniform float uStars;
uniform float uClouds;
uniform float uTime;
varying vec3 vDir;

float hash13(vec3 p) {
  p = fract(p * 0.1031);
  p += dot(p, p.zyx + 31.32);
  return fract((p.x + p.y) * p.z);
}
float vn(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  float a = hash13(vec3(i, 1.0));
  float b = hash13(vec3(i + vec2(1.0, 0.0), 1.0));
  float c = hash13(vec3(i + vec2(0.0, 1.0), 1.0));
  float d = hash13(vec3(i + vec2(1.0, 1.0), 1.0));
  return mix(mix(a, b, u.x), mix(c, d, u.x), u.y);
}

void main() {
  vec3 d = normalize(vDir);
  float h = clamp(d.y, -0.2, 1.0);
  vec3 col = mix(uHorizon, uZenith, pow(smoothstep(-0.02, 0.65, h), 0.75));

  float sun = max(dot(d, normalize(uSunDir)), 0.0);
  col += uGlow * (pow(sun, 6.0) * 0.55 + pow(sun, 380.0) * 2.0);

  vec2 cp = d.xz / max(d.y, 0.04) * 0.9 + vec2(uTime * 0.01, 0.0);
  float cl = vn(cp) * 0.6 + vn(cp * 2.3) * 0.3 + vn(cp * 5.1) * 0.1;
  float cloud = smoothstep(0.5, 0.78, cl) * smoothstep(0.02, 0.3, h) * uClouds;
  col = mix(col, mix(uHorizon, vec3(1.0), 0.55), cloud * 0.7);

  vec3 q = floor(d * 220.0);
  float star = step(0.9965, hash13(q)) * smoothstep(0.06, 0.35, h);
  float tw = 0.55 + 0.45 * sin(uTime * 2.0 + hash13(q + 7.0) * 40.0);
  col += vec3(0.9, 0.95, 1.0) * star * tw * uStars;

  gl_FragColor = vec4(col, 1.0);
  #include <colorspace_fragment>
}
`;

/* -------------------------------------------------------------- weather */

export const FLAKE_VERT = /* glsl */ `
attribute vec4 aSeed;
uniform float uTime;
uniform float uAmount;
uniform float uKind;    // 0 snow, 1 leaves
uniform float uSize;
uniform vec3 uBoxMin;
uniform vec3 uBoxSize;
varying float vRnd;
varying float vAlpha;
varying float vAngle;
void main() {
  vec3 p = aSeed.xyz;
  float r = aSeed.w;
  bool leaf = uKind > 0.5;
  float fall = uTime * (leaf ? 0.55 + r * 0.35 : 0.8 + r * 0.7);
  p.y = mod(p.y - fall - uBoxMin.y, uBoxSize.y) + uBoxMin.y;
  p.x += sin(uTime * (0.6 + r) + r * 20.0) * (leaf ? 0.9 : 0.25) + (leaf ? uTime * 0.6 : 0.0);
  p.x = mod(p.x - uBoxMin.x, uBoxSize.x) + uBoxMin.x;
  p.z += cos(uTime * (0.5 + r) + r * 13.0) * 0.3;

  vec4 mv = viewMatrix * vec4(p, 1.0);
  gl_Position = projectionMatrix * mv;
  float near = smoothstep(0.6, 2.4, -mv.z);
  gl_PointSize = uSize * (0.55 + r * 0.9) / -mv.z;
  vAlpha = step(r, uAmount) * near;
  vRnd = r;
  vAngle = uTime * (1.0 + r * 3.0) + r * 6.2831;
}
`;

export const FLAKE_FRAG = /* glsl */ `
uniform float uKind;
uniform vec3 uLight;
varying float vRnd;
varying float vAlpha;
varying float vAngle;
void main() {
  if (vAlpha < 0.01) discard;
  vec2 c = gl_PointCoord - 0.5;
  vec3 col;
  float a;
  if (uKind < 0.5) {
    a = 1.0 - smoothstep(0.12, 0.5, length(c));
    col = vec3(1.0) * mix(uLight, vec3(1.0), 0.6);
  } else {
    float s = sin(vAngle);
    float co = cos(vAngle);
    vec2 q = mat2(co, -s, s, co) * c;
    float e = length(q / vec2(0.48, 0.2));
    a = 1.0 - smoothstep(0.85, 1.0, e);
    vec3 orange = vec3(0.92, 0.32, 0.04);
    vec3 red = vec3(0.6, 0.08, 0.03);
    vec3 gold = vec3(0.95, 0.62, 0.08);
    col = vRnd < 0.4 ? orange : vRnd < 0.7 ? gold : red;
    col *= uLight * (0.8 + 0.3 * q.x);
  }
  gl_FragColor = vec4(col, a * vAlpha);
  #include <colorspace_fragment>
}
`;
