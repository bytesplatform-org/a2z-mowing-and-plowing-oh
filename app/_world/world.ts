"use client";

import * as THREE from "three";
import { gsap } from "../_components/gsap";
import type { WorldDials } from "./store";
import {
  FLAKE_FRAG,
  FLAKE_VERT,
  GRASS_FRAG,
  GRASS_VERT,
  GROUND_FRAG,
  GROUND_VERT,
  SKY_FRAG,
  SKY_VERT,
} from "./shaders";

/* ------------------------------------------------------------ helpers */

const pathX = (z: number) => 4 + Math.sin(z * 0.19 + 0.6) * 1.7;
const pathSlope = (z: number) => 1.7 * 0.19 * Math.cos(z * 0.19 + 0.6);
const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
const smooth = (a: number, b: number, v: number) => {
  const t = clamp01((v - a) / (b - a));
  return t * t * (3 - 2 * t);
};
const C = (hex: string) => new THREE.Color(hex);

/** A value at summer (0), autumn (0.45) and winter (1), blended by season. */
function seasonal<T extends THREE.Color | THREE.Vector3>(s: number, a: T, b: T, c: T, out: T): T {
  if (s <= 0.45) return (out as THREE.Color).copy(a as THREE.Color).lerp(b as THREE.Color, smooth(0, 0.45, s)) as T;
  return (out as THREE.Color).copy(b as THREE.Color).lerp(c as THREE.Color, smooth(0.45, 1, s)) as T;
}

const PAL = {
  zenith: [C("#5fb0e6"), C("#46619e"), C("#050b18")],
  horizon: [C("#f6efd6"), C("#ffb070"), C("#1a2b47")],
  glow: [C("#fff1c4"), C("#ff7a2e"), C("#0d1830")],
  grassBase: [C("#14391a"), C("#34401a"), C("#1b261c")],
  grassTip: [C("#8fd14a"), C("#cf9d3c"), C("#61705a")],
  meadow: [C("#b9c95c"), C("#d6a24a"), C("#6e7058")],
  soil: [C("#2e5a22"), C("#5a5326"), C("#2b3328")],
  light: [new THREE.Vector3(1.05, 1.02, 0.94), new THREE.Vector3(1.1, 0.78, 0.6), new THREE.Vector3(0.22, 0.3, 0.48)],
  tree: [C("#2c5733"), C("#6d5a2a"), C("#7f93a0")],
  roof: [C("#3a2b26"), C("#3a2b26"), C("#e8eef4")],
};

/* camera keyframes: grass-level hero → overhead lawn → down the driveway */
const CAM = [
  { pos: new THREE.Vector3(0, 0.95, 9.6), at: new THREE.Vector3(0.8, 0.8, 0) },
  { pos: new THREE.Vector3(-0.6, 9.5, 13.5), at: new THREE.Vector3(0.4, 0, -2.2) },
  { pos: new THREE.Vector3(8.8, 2.5, 10.8), at: new THREE.Vector3(3.2, 0.5, -6) },
];

const LAWN = { x0: -8, band: 1.6, nb: 10, zn: 10, zf: -13 };

/* ----------------------------------------------------------- geometry */

function bladeGeometry(segments: number) {
  const pos: number[] = [];
  const idx: number[] = [];
  for (let i = 0; i < segments; i++) {
    const y = i / segments;
    const w = 0.5 * Math.pow(1 - y, 0.85);
    pos.push(-w, y, 0, w, y, 0);
  }
  pos.push(0, 1, 0);
  for (let i = 0; i < segments - 1; i++) {
    const a = i * 2;
    idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2);
  }
  const last = (segments - 1) * 2;
  idx.push(last, last + 1, segments * 2);
  const g = new THREE.InstancedBufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setIndex(idx);
  return g;
}

function buildGrass(count: number, uniforms: Record<string, THREE.IUniform>) {
  const g = bladeGeometry(4);
  const root = new Float32Array(count * 3);
  const shape = new Float32Array(count * 4);
  let i = 0;
  while (i < count) {
    // denser near the camera, thinning toward the tree line
    const z = 11 - Math.pow(Math.random(), 1.25) * 31;
    const x = (Math.random() * 2 - 1) * (12 + (11 - z) * 0.35);
    if (Math.abs(x - pathX(z)) < 0.95 && z > -19.3) continue;
    if (z < -17.5 && Math.abs(x - 3.6) < 2.6) continue; // the house sits here
    root[i * 3] = x;
    root[i * 3 + 1] = z;
    root[i * 3 + 2] = Math.random();
    shape[i * 4] = 0.38 + Math.random() * 0.34;
    shape[i * 4 + 1] = 0.05 + Math.random() * 0.045;
    shape[i * 4 + 2] = Math.random() * Math.PI;
    shape[i * 4 + 3] = Math.random();
    i++;
  }
  g.setAttribute("aRoot", new THREE.InstancedBufferAttribute(root, 3));
  g.setAttribute("aShape", new THREE.InstancedBufferAttribute(shape, 4));
  g.instanceCount = count;
  const m = new THREE.ShaderMaterial({ vertexShader: GRASS_VERT, fragmentShader: GRASS_FRAG, uniforms, side: THREE.DoubleSide });
  const mesh = new THREE.Mesh(g, m);
  mesh.frustumCulled = false;
  return mesh;
}

function buildWeather(count: number, kind: 0 | 1, uniforms: Record<string, THREE.IUniform>) {
  const boxMin = new THREE.Vector3(-8, 0, -16);
  const boxSize = new THREE.Vector3(24, 10, 28);
  const seed = new Float32Array(count * 4);
  for (let i = 0; i < count; i++) {
    seed[i * 4] = boxMin.x + Math.random() * boxSize.x;
    seed[i * 4 + 1] = boxMin.y + Math.random() * boxSize.y;
    seed[i * 4 + 2] = boxMin.z + Math.random() * boxSize.z;
    seed[i * 4 + 3] = Math.random();
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(new Float32Array(count * 3), 3));
  g.setAttribute("aSeed", new THREE.Float32BufferAttribute(seed, 4));
  const m = new THREE.ShaderMaterial({
    vertexShader: FLAKE_VERT,
    fragmentShader: FLAKE_FRAG,
    uniforms: {
      ...uniforms,
      uKind: { value: kind },
      uAmount: { value: 0 },
      uSize: { value: kind ? 120 : 70 },
      uBoxMin: { value: boxMin },
      uBoxSize: { value: boxSize },
    },
    transparent: true,
    depthWrite: false,
  });
  const pts = new THREE.Points(g, m);
  pts.frustumCulled = false;
  return pts;
}

function lambert(hex: string, extra: THREE.MeshLambertMaterialParameters = {}) {
  return new THREE.MeshLambertMaterial({ color: hex, ...extra });
}

/** A chunky zero-turn style mower in the crew's red. Forward is +z. */
function buildMower() {
  const g = new THREE.Group();
  const orange = lambert("#d81e26");
  const dark = lambert("#1c2420");
  const tyre = lambert("#121212");
  const box = (w: number, h: number, d: number, m: THREE.Material, x: number, y: number, z: number) => {
    const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m);
    b.position.set(x, y, z);
    g.add(b);
    return b;
  };
  box(1.25, 0.14, 1.05, dark, 0, 0.2, 0.1); // cutting deck
  box(0.8, 0.34, 1.5, orange, 0, 0.5, 0); // body
  box(0.7, 0.28, 0.55, orange, 0, 0.72, 0.42); // hood
  box(0.55, 0.1, 0.5, dark, 0, 0.74, -0.38); // seat
  box(0.55, 0.42, 0.1, dark, 0, 0.95, -0.62); // backrest
  const column = box(0.06, 0.5, 0.06, dark, 0, 0.95, 0.1);
  column.rotation.x = -0.4;
  const wheel = (r: number, w: number, x: number, z: number) => {
    const c = new THREE.Mesh(new THREE.CylinderGeometry(r, r, w, 16), tyre);
    c.rotation.z = Math.PI / 2;
    c.position.set(x, r, z);
    g.add(c);
  };
  wheel(0.3, 0.22, -0.5, -0.45);
  wheel(0.3, 0.22, 0.5, -0.45);
  wheel(0.18, 0.14, -0.42, 0.62);
  wheel(0.18, 0.14, 0.42, 0.62);
  g.scale.setScalar(1.05);
  return g;
}

/** The red pickup from the logo, with a steel plow blade and an amber strobe. Forward is +z. */
function buildTruck() {
  const g = new THREE.Group();
  const body = lambert("#c8161e");
  const dark = lambert("#1d2622");
  const tyre = lambert("#101010");
  const blade = lambert("#d9dde0");
  const glass = lambert("#25384f");
  const box = (w: number, h: number, d: number, m: THREE.Material, x: number, y: number, z: number) => {
    const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m);
    b.position.set(x, y, z);
    g.add(b);
    return b;
  };
  box(1.6, 0.36, 3.9, dark, 0, 0.62, 0); // chassis
  box(1.6, 0.55, 1.45, body, 0, 1.06, 1.05); // hood
  box(1.6, 0.95, 1.35, body, 0, 1.4, -0.1); // cab
  box(1.5, 0.5, 0.05, glass, 0, 1.55, 0.58); // windshield
  box(1.6, 0.5, 1.75, body, 0, 1.03, -1.6); // bed
  const plow = box(2.7, 0.7, 0.14, blade, 0, 0.5, 2.25);
  plow.rotation.y = 0.32;
  box(0.6, 0.12, 0.5, dark, 0, 0.5, 1.95); // mount
  const lamp = lambert("#ffffff", { emissive: new THREE.Color("#fff2c8"), emissiveIntensity: 2 });
  box(0.3, 0.14, 0.04, lamp, -0.55, 1.08, 1.79);
  box(0.3, 0.14, 0.04, lamp, 0.55, 1.08, 1.79);
  const beaconMat = lambert("#ff8a00", { emissive: new THREE.Color("#ff7a00"), emissiveIntensity: 1 });
  box(0.5, 0.14, 0.22, beaconMat, 0, 1.95, -0.1);
  const wheel = (x: number, z: number) => {
    const c = new THREE.Mesh(new THREE.CylinderGeometry(0.4, 0.4, 0.3, 18), tyre);
    c.rotation.z = Math.PI / 2;
    c.position.set(x, 0.4, z);
    g.add(c);
  };
  wheel(-0.8, 1.15);
  wheel(0.8, 1.15);
  wheel(-0.8, -1.35);
  wheel(0.8, -1.35);
  const beacon = new THREE.PointLight("#ff8a1a", 0, 9, 1.6);
  beacon.position.set(0, 2.3, -0.1);
  g.add(beacon);
  return { group: g, beacon, beaconMat };
}

function buildHouse() {
  const g = new THREE.Group();
  const walls = lambert("#efe5cf");
  const roofMat = lambert("#3a2b26");
  const trim = lambert("#2c3a30");
  const windowMat = lambert("#2a2f2a", { emissive: new THREE.Color("#ffbe5c"), emissiveIntensity: 0 });
  const body = new THREE.Mesh(new THREE.BoxGeometry(4.4, 2.3, 3), walls);
  body.position.y = 1.15;
  g.add(body);
  const tri = new THREE.Shape();
  tri.moveTo(-2.55, 0);
  tri.lineTo(2.55, 0);
  tri.lineTo(0, 1.6);
  tri.closePath();
  const roofGeo = new THREE.ExtrudeGeometry(tri, { depth: 3.5, bevelEnabled: false });
  roofGeo.translate(0, 0, -1.75);
  const roof = new THREE.Mesh(roofGeo, roofMat);
  roof.position.y = 2.3;
  g.add(roof);
  const chimney = new THREE.Mesh(new THREE.BoxGeometry(0.4, 1.1, 0.4), trim);
  chimney.position.set(1.3, 3.3, -0.5);
  g.add(chimney);
  const door = new THREE.Mesh(new THREE.BoxGeometry(0.7, 1.3, 0.05), trim);
  door.position.set(0, 0.65, 1.52);
  g.add(door);
  for (const x of [-1.4, 1.4]) {
    const w = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.7, 0.05), windowMat);
    w.position.set(x, 1.35, 1.52);
    g.add(w);
  }
  g.position.set(3.5, 0, -21);
  g.rotation.y = -0.12;
  return { group: g, roofMat, windowMat };
}

function buildTrees() {
  const spots: [number, number, number][] = [];
  for (let i = 0; i < 70; i++) {
    const z = -24 - Math.random() * 10;
    const x = -30 + Math.random() * 60;
    if (Math.abs(x - 3.5) < 4 && z > -27) continue;
    spots.push([x, z, 0.8 + Math.random() * 0.9]);
  }
  for (let i = 0; i < 26; i++) {
    const side = i % 2 ? 1 : -1;
    const z = -20 + Math.random() * 22;
    const x = side * (15 + Math.random() * 8) + (side > 0 ? 3 : 0);
    spots.push([x, z, 0.8 + Math.random() * 0.7]);
  }
  const foliageGeo = new THREE.ConeGeometry(1, 2.8, 7);
  foliageGeo.translate(0, 1.4 + 0.5, 0);
  const trunkGeo = new THREE.CylinderGeometry(0.14, 0.18, 0.6, 6);
  trunkGeo.translate(0, 0.3, 0);
  const foliageMat = lambert("#2c5733");
  const trunkMat = lambert("#3b2a20");
  const foliage = new THREE.InstancedMesh(foliageGeo, foliageMat, spots.length);
  const trunks = new THREE.InstancedMesh(trunkGeo, trunkMat, spots.length);
  const m = new THREE.Matrix4();
  const tint = new THREE.Color();
  spots.forEach(([x, z, s], i) => {
    m.makeScale(s, s * (0.9 + Math.random() * 0.4), s).setPosition(x, 0, z);
    foliage.setMatrixAt(i, m);
    trunks.setMatrixAt(i, m);
    foliage.setColorAt(i, tint.setHSL(0, 0, 0.8 + Math.random() * 0.35));
  });
  const g = new THREE.Group();
  g.add(foliage, trunks);
  return { group: g, foliageMat };
}

/* -------------------------------------------------------------- start */

export type WorldHandle = { stop: () => void; setRunning: (on: boolean) => void };

export function startWorld(
  canvas: HTMLCanvasElement,
  dials: WorldDials,
  opts: { still: boolean; onReady: () => void; onFail: () => void },
): WorldHandle {
  let renderer: THREE.WebGLRenderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: "high-performance" });
  } catch {
    opts.onFail();
    return { stop: () => {}, setRunning: () => {} };
  }

  const small = window.innerWidth < 768;
  const cores = navigator.hardwareConcurrency || 4;
  const bladeCount = small ? 26000 : cores >= 8 ? 90000 : 55000;
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, small ? 1.5 : 1.75));

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(40, 1, 0.1, 200);

  const shared = {
    uTime: { value: 0 },
    uTruckPos: { value: new THREE.Vector3(0, 0, -40) },
    uTruckDir: { value: new THREE.Vector2(0, 1) },
    uTruckOn: { value: 0 },
    uLight: { value: new THREE.Vector3(1, 1, 1) },
    uFogCol: { value: new THREE.Color() },
    uFog: { value: new THREE.Vector2(14, 46) },
    uSnow: { value: 0 },
    uSnowCol: { value: C("#e9f0f7") },
    uMow: { value: 0 },
  };

  const grassU = {
    ...shared,
    uGrow: { value: 0 },
    uPointer: { value: new THREE.Vector3(0, 0, 0) },
    uBase: { value: new THREE.Color() },
    uTip: { value: new THREE.Color() },
    uMeadow: { value: new THREE.Color() },
  };
  const grass = buildGrass(bladeCount, grassU);
  scene.add(grass);

  const groundU = {
    ...shared,
    uSoil: { value: new THREE.Color() },
    uPave: { value: C("#cbc3ad") },
    uWet: { value: C("#2a2f35") },
    uPlowZ: { value: -40 },
  };
  const ground = new THREE.Mesh(
    new THREE.PlaneGeometry(160, 160).rotateX(-Math.PI / 2),
    new THREE.ShaderMaterial({ vertexShader: GROUND_VERT, fragmentShader: GROUND_FRAG, uniforms: groundU }),
  );
  scene.add(ground);

  const skyU = {
    uTime: shared.uTime,
    uZenith: { value: new THREE.Color() },
    uHorizon: { value: new THREE.Color() },
    uGlow: { value: new THREE.Color() },
    uSunDir: { value: new THREE.Vector3(-0.4, 0.18, -1) },
    uStars: { value: 0 },
    uClouds: { value: 1 },
  };
  const sky = new THREE.Mesh(
    new THREE.SphereGeometry(120, 32, 16),
    new THREE.ShaderMaterial({ vertexShader: SKY_VERT, fragmentShader: SKY_FRAG, uniforms: skyU, side: THREE.BackSide, depthWrite: false }),
  );
  sky.renderOrder = -1;
  scene.add(sky);

  const weatherU = { uTime: shared.uTime, uLight: shared.uLight };
  const snow = buildWeather(small ? 1800 : 4200, 0, weatherU);
  const leaves = buildWeather(small ? 220 : 520, 1, weatherU);
  scene.add(snow, leaves);

  scene.fog = new THREE.Fog("#ffffff", 14, 46);
  const hemi = new THREE.HemisphereLight("#ffffff", "#3b5a2c", 1.4);
  const sun = new THREE.DirectionalLight("#fff3dc", 2.2);
  sun.position.set(-6, 10, 6);
  scene.add(hemi, sun);

  const mower = buildMower();
  mower.visible = false;
  scene.add(mower);
  const truck = buildTruck();
  truck.group.visible = false;
  scene.add(truck.group);
  const house = buildHouse();
  scene.add(house.group);
  const trees = buildTrees();
  scene.add(trees.group);

  /* ----- pointer: a gust that parts the grass where the cursor is */
  const ndc = new THREE.Vector2(0, 0);
  const ray = new THREE.Raycaster();
  const groundPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
  const hit = new THREE.Vector3();
  const look = { x: 0, y: 0 };
  let push = 0;
  const onMove = (e: PointerEvent) => {
    ndc.set((e.clientX / window.innerWidth) * 2 - 1, -(e.clientY / window.innerHeight) * 2 + 1);
    push = 1;
  };
  window.addEventListener("pointermove", onMove, { passive: true });

  const resize = () => {
    const w = window.innerWidth;
    const h = window.innerHeight;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    // keep the composition on tall phones by widening the lens
    camera.fov = w / h < 0.8 ? 58 : 40;
    camera.updateProjectionMatrix();
  };
  resize();
  window.addEventListener("resize", resize);

  /* ----- per-frame */
  const camPos = new THREE.Vector3();
  const camAt = new THREE.Vector3();
  const tmp = new THREE.Vector3();
  const mowerTarget = new THREE.Vector3();
  let mowerHeading = Math.PI;
  let time = 0;
  let readyFired = false;
  const light = new THREE.Vector3();

  const frame = (_t: number, deltaMs: number) => {
    const dt = Math.min(deltaMs / 1000, 0.05);
    if (!opts.still) time += dt;
    const s = dials.season;

    // camera rig
    const k = Math.min(2, Math.max(0, dials.cam));
    const seg = k < 1 ? 0 : 1;
    const f = smooth(0, 1, k - seg);
    camPos.lerpVectors(CAM[seg].pos, CAM[seg + 1].pos, f);
    camAt.lerpVectors(CAM[seg].at, CAM[seg + 1].at, f);
    const sink = 1 - dials.grow;
    camPos.y -= sink * 0.62;
    camAt.y -= sink * 0.45;
    look.x += (ndc.x - look.x) * 0.04;
    look.y += (ndc.y - look.y) * 0.04;
    camPos.x += look.x * 0.45;
    camPos.y += look.y * 0.18;
    camera.position.copy(camPos);
    camera.lookAt(camAt);

    // palette
    seasonal(s, PAL.zenith[0], PAL.zenith[1], PAL.zenith[2], skyU.uZenith.value);
    seasonal(s, PAL.horizon[0], PAL.horizon[1], PAL.horizon[2], skyU.uHorizon.value);
    seasonal(s, PAL.glow[0], PAL.glow[1], PAL.glow[2], skyU.uGlow.value);
    seasonal(s, PAL.grassBase[0], PAL.grassBase[1], PAL.grassBase[2], grassU.uBase.value);
    seasonal(s, PAL.grassTip[0], PAL.grassTip[1], PAL.grassTip[2], grassU.uTip.value);
    seasonal(s, PAL.meadow[0], PAL.meadow[1], PAL.meadow[2], grassU.uMeadow.value);
    seasonal(s, PAL.soil[0], PAL.soil[1], PAL.soil[2], groundU.uSoil.value);
    seasonal(s, PAL.light[0], PAL.light[1], PAL.light[2], light);
    shared.uLight.value.copy(light);
    shared.uFogCol.value.copy(skyU.uHorizon.value);
    (scene.fog as THREE.Fog).color.copy(skyU.uHorizon.value);
    skyU.uSunDir.value.set(-0.4, 0.2 - smooth(0.2, 0.7, s) * 0.32, -1);
    skyU.uStars.value = smooth(0.65, 1, s);
    skyU.uClouds.value = 1 - smooth(0.4, 0.8, s) * 0.85;
    hemi.intensity = 1.5 - smooth(0.3, 1, s) * 1.15;
    sun.intensity = 2.4 - smooth(0.2, 0.9, s) * 2.2;
    sun.color.copy(skyU.uGlow.value);
    seasonal(s, PAL.tree[0], PAL.tree[1], PAL.tree[2], trees.foliageMat.color);
    seasonal(s, PAL.roof[0], PAL.roof[1], PAL.roof[2], house.roofMat.color);
    house.windowMat.emissiveIntensity = smooth(0.35, 0.9, s) * 2.2;

    // the higher the camera, the further the haze sits back
    const lift = k <= 1 ? smooth(0, 1, k) : 1 - smooth(1, 2, k);
    shared.uFog.value.set(14 + lift * 16, 46 + lift * 26);
    (scene.fog as THREE.Fog).near = shared.uFog.value.x;
    (scene.fog as THREE.Fog).far = shared.uFog.value.y;

    const snowAmt = smooth(0.55, 0.95, s);
    shared.uSnow.value = snowAmt;
    shared.uMow.value = dials.mow;
    shared.uTime.value = time;
    (snow.material as THREE.ShaderMaterial).uniforms.uAmount.value = smooth(0.52, 0.82, s);
    (leaves.material as THREE.ShaderMaterial).uniforms.uAmount.value = smooth(0.12, 0.3, s) * (1 - smooth(0.52, 0.66, s));
    grassU.uGrow.value = dials.grow;

    // pointer gust (grass level only; it fades as the camera climbs)
    ray.setFromCamera(ndc, camera);
    if (ray.ray.intersectPlane(groundPlane, hit)) grassU.uPointer.value.set(hit.x, hit.z, push * (1 - smooth(0.2, 0.8, k)));
    push *= 0.97;

    // mower: rides the current stripe's cut line
    const mowing = dials.mow > 0.001 && dials.mow < 0.999 && s < 0.2;
    mower.visible = mowing;
    if (mowing) {
      const p = dials.mow * LAWN.nb;
      const b = Math.min(LAWN.nb - 1, Math.floor(p));
      const t = p - b;
      const even = b % 2 === 0;
      mowerTarget.set(LAWN.x0 + (b + 0.5) * LAWN.band, 0, even ? LAWN.zn + (LAWN.zf - LAWN.zn) * t : LAWN.zf + (LAWN.zn - LAWN.zf) * t);
      if (mower.position.distanceTo(mowerTarget) > 4) mower.position.copy(mowerTarget);
      mower.position.lerp(mowerTarget, 1 - Math.exp(-dt * 16));
      const want = even ? Math.PI : 0;
      mowerHeading += (want - mowerHeading) * (1 - Math.exp(-dt * 8));
      mower.rotation.y = mowerHeading;
      mower.position.y = Math.sin(time * 40) * 0.008;
    }

    // plow truck: comes down the drive toward the camera, blade first
    const truckShown = s > 0.55;
    truck.group.visible = truckShown;
    const bladeZ = -17.6 + dials.plow * 27.5;
    const tz = bladeZ - 2.3;
    const slope = pathSlope(tz);
    const dir = tmp.set(slope, 0, 1).normalize();
    truck.group.position.set(pathX(tz), 0, tz);
    truck.group.rotation.y = Math.atan2(dir.x, dir.z);
    const on = smooth(0.55, 0.85, s);
    const flash = Math.pow(0.5 + 0.5 * Math.sin(time * 8), 5);
    truck.beacon.intensity = truckShown ? on * (2 + flash * 18) : 0;
    truck.beaconMat.emissiveIntensity = 0.4 + flash * 3;
    shared.uTruckOn.value = truckShown ? on : 0;
    shared.uTruckPos.value.set(pathX(tz), 0, tz);
    shared.uTruckDir.value.set(dir.x, dir.z);
    groundU.uPlowZ.value = dials.plow > 0.001 ? bladeZ : -40;

    renderer.render(scene, camera);

    if (!readyFired) {
      readyFired = true;
      opts.onReady();
    }
  };

  /* ----- run only while a window section is on screen */
  let running = false;
  const setRunning = (on: boolean) => {
    if (on === running) return;
    running = on;
    if (on) gsap.ticker.add(frame);
    else gsap.ticker.remove(frame);
  };
  const onVisibility = () => {
    if (document.hidden) gsap.ticker.remove(frame);
    else if (running) gsap.ticker.add(frame);
  };
  document.addEventListener("visibilitychange", onVisibility);

  const onLost = (e: Event) => {
    e.preventDefault();
    setRunning(false);
    opts.onFail();
  };
  canvas.addEventListener("webglcontextlost", onLost);

  // one frame straight away so the first paint has the world in it
  try {
    frame(0, 16);
  } catch {
    opts.onFail();
  }

  return {
    setRunning,
    stop: () => {
      setRunning(false);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("resize", resize);
      document.removeEventListener("visibilitychange", onVisibility);
      canvas.removeEventListener("webglcontextlost", onLost);
      scene.traverse((o) => {
        const mesh = o as THREE.Mesh;
        mesh.geometry?.dispose();
        const mat = mesh.material as THREE.Material | THREE.Material[] | undefined;
        if (Array.isArray(mat)) mat.forEach((m) => m.dispose());
        else mat?.dispose();
      });
      renderer.dispose();
    },
  };
}
