// Home scene: a retro computer floating on a giant lily pad in a foggy pond at
// dusk, among lotus flowers, with orange fireflies drifting through the mist.
// It opens on a slightly distant shot; hovering the computer makes it glow, and
// clicking flies the camera in close. The computer's screen is live HTML pinned
// onto the model with a projective (matrix3d) transform.
//
// Models (all Creative Commons, credited on the page):
//   retro-computer.glb  "Retro Style Computer"            Matthew Grant Johnson  CC BY 4.0
//   mushrooms.glb       "Mushrooms"                       Paulina                CC BY-NC 4.0
//   moss.glb            "Moss"                            Game Piggs             CC BY 4.0
//   geranium.glb        "Geranium flower"                 MyVisoin               CC BY 4.0
//   lilypad.glb         "Lilypad"                         NorahvanNimwegen       CC BY 4.0
//   lotus-leaves.glb    "Modular Lotus Leaf Cluster"      Galaxy Abundant        CC BY 4.0
//   lotus-pink.glb      "Pink Lotus Flower Cluster"       Galaxy Abundant        CC BY 4.0
//   lotus-single.glb    "Single Lotus Flower Cluster"     Galaxy Abundant        CC BY 4.0
//   lotus-blossoms.glb  "Mature Blossom Cluster"          Galaxy Abundant        CC BY 4.0
//   lotus-big.glb       "Mature Lotus Flower Cluster"     Galaxy Abundant        CC BY 4.0
// (all simplified and compressed for the web)
import * as THREE from "three";
import { GLTFLoader, type GLTF } from "three/examples/jsm/loaders/GLTFLoader.js";
import { MeshoptDecoder } from "three/examples/jsm/libs/meshopt_decoder.module.js";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { EffectComposer } from "three/examples/jsm/postprocessing/EffectComposer.js";
import { RenderPass } from "three/examples/jsm/postprocessing/RenderPass.js";
import { OutputPass } from "three/examples/jsm/postprocessing/OutputPass.js";
import { ShaderPass } from "three/examples/jsm/postprocessing/ShaderPass.js";
import { Reflector } from "three/examples/jsm/objects/Reflector.js";

export function webglAvailable() {
  if (new URLSearchParams(location.search).has("nowebgl")) return false;
  try {
    const c = document.createElement("canvas");
    return !!(c.getContext("webgl2") || c.getContext("webgl"));
  } catch {
    return false;
  }
}

export type ViewState = "intro" | "moving" | "close" | "screen";
type Opts = {
  stage: HTMLElement; // full-scene container the canvas fills
  screen: HTMLElement; // HTML screen to pin onto the monitor
  still: boolean; // prefers-reduced-motion
  base: string; // models folder URL
  startClose?: boolean; // returning visitor: skip the intro shot
  onReady?: () => void;
  onState?: (s: ViewState) => void;
  onHover?: (over: boolean, x: number, y: number) => void;
  tag?: HTMLElement; // "click me" bubble kept floating just above the computer
};

let seed = 21;
const rnd = () => {
  seed = (seed * 16807) % 2147483647;
  return (seed - 1) / 2147483646;
};

const NOISE_GLSL = /* glsl */ `
float hash21(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float vnoise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash21(i), hash21(i + vec2(1, 0)), u.x), mix(hash21(i + vec2(0, 1)), hash21(i + vec2(1, 1)), u.x), u.y);
}
float fbm(vec2 p) { float v = 0.0, a = 0.5; for (int i = 0; i < 4; i++) { v += a * vnoise(p); p *= 2.03; a *= 0.5; } return v; }
`;

const FOG = new THREE.Color(0x24403f);

// Final film look: colour fringing, soft teal grade, vignette, grain.
const FilmShader = {
  uniforms: {
    tDiffuse: { value: null },
    uTime: { value: 0 },
    uRes: { value: new THREE.Vector2(1, 1) },
  },
  vertexShader: /* glsl */ `
    varying vec2 vUv;
    void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }
  `,
  fragmentShader: /* glsl */ `
    uniform sampler2D tDiffuse;
    uniform float uTime;
    uniform vec2 uRes;
    varying vec2 vUv;
    float h(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
    void main() {
      vec2 d = vUv - 0.5;
      float r2 = dot(d, d);
      vec2 off = d * (0.006 * r2 * 4.0);
      vec3 col;
      col.r = texture2D(tDiffuse, vUv + off).r;
      col.g = texture2D(tDiffuse, vUv).g;
      col.b = texture2D(tDiffuse, vUv - off).b;
      // faded film: lift the blacks into misty teal, keep highlights warm
      col = mix(vec3(0.045, 0.075, 0.075), vec3(1.0, 0.97, 0.92), col);
      // vignette
      col *= 1.0 - smoothstep(0.16, 0.75, r2 * 1.6) * 0.38;
      // grain
      col += (h(vUv * uRes + fract(uTime) * 61.7) - 0.5) * 0.05;
      gl_FragColor = vec4(col, 1.0);
    }
  `,
};

// --------------------------------------------------------------- helpers --
function normalizeTo(obj: THREE.Object3D, target: { width?: number; height?: number }) {
  // Wrap, center on x/z, put the base at y = 0, and scale to the target size.
  obj.updateMatrixWorld(true);
  const box = new THREE.Box3().setFromObject(obj);
  const size = box.getSize(new THREE.Vector3());
  const center = box.getCenter(new THREE.Vector3());
  obj.position.sub(new THREE.Vector3(center.x, box.min.y, center.z));
  const wrap = new THREE.Group();
  wrap.add(obj);
  const s = target.height ? target.height / size.y : target.width ? target.width / Math.max(size.x, size.z) : 1;
  wrap.scale.setScalar(s);
  return wrap;
}

function fixFoliage(root: THREE.Object3D) {
  root.traverse((o) => {
    const mesh = o as THREE.Mesh;
    if (!mesh.isMesh) return;
    const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
    for (const m of mats as THREE.MeshStandardMaterial[]) {
      m.side = THREE.DoubleSide;
      if (m.transparent || m.alphaTest > 0) {
        m.transparent = false;
        m.alphaTest = Math.max(m.alphaTest, 0.45);
      }
    }
  });
}

function padTexture() {
  // Lily-pad face: green with radiating veins and a darker edge.
  const c = document.createElement("canvas");
  c.width = c.height = 512;
  const g = c.getContext("2d")!;
  const grd = g.createRadialGradient(256, 256, 10, 256, 256, 256);
  grd.addColorStop(0, "#7fae5a");
  grd.addColorStop(0.75, "#5d8f45");
  grd.addColorStop(1, "#3e6a33");
  g.fillStyle = grd;
  g.fillRect(0, 0, 512, 512);
  g.strokeStyle = "rgba(200, 230, 160, 0.28)";
  g.lineWidth = 2;
  for (let i = 0; i < 28; i++) {
    const a = (i / 28) * Math.PI * 2;
    g.beginPath();
    g.moveTo(256, 256);
    g.quadraticCurveTo(256 + Math.cos(a + 0.08) * 140, 256 + Math.sin(a + 0.08) * 140, 256 + Math.cos(a) * 256, 256 + Math.sin(a) * 256);
    g.stroke();
  }
  for (let i = 0; i < 900; i++) {
    g.fillStyle = `rgba(30, 60, 25, ${Math.random() * 0.08})`;
    g.fillRect(Math.random() * 512, Math.random() * 512, 3, 3);
  }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

function glowTexture() {
  const c = document.createElement("canvas");
  c.width = c.height = 64;
  const g = c.getContext("2d")!;
  const grd = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  grd.addColorStop(0, "rgba(255,255,255,1)");
  grd.addColorStop(0.25, "rgba(255,255,255,0.55)");
  grd.addColorStop(1, "rgba(255,255,255,0)");
  g.fillStyle = grd;
  g.fillRect(0, 0, 64, 64);
  return new THREE.CanvasTexture(c);
}

// ------------------------------------------------------------------ main --
export async function mountPond({ stage, screen, still, base, startClose, onReady, onState, onHover, tag }: Opts) {
  const small = Math.min(innerWidth, innerHeight) < 700 || matchMedia("(pointer: coarse)").matches;

  const renderer = new THREE.WebGLRenderer({ antialias: !small, alpha: false, powerPreference: "high-performance" });
  renderer.setPixelRatio(Math.min(devicePixelRatio, small ? 1.25 : 1.5));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  const canvas = renderer.domElement;
  canvas.className = "greenhouse-canvas";
  canvas.setAttribute("aria-hidden", "true");

  const scene = new THREE.Scene();
  scene.background = FOG;
  scene.fog = new THREE.FogExp2(FOG, 0.2);
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environmentIntensity = 0.3;

  const time = { uTime: { value: 0 } };

  // Dusk light: cool moonlight, teal sky bounce, and a warm glow off the screen.
  scene.add(new THREE.HemisphereLight(0x9fc4c0, 0x0e1f1c, 0.9));
  const moon = new THREE.DirectionalLight(0xc9dcff, 1.3);
  moon.position.set(-2.5, 4, 1.5);
  scene.add(moon);
  const rim = new THREE.DirectionalLight(0xffb27a, 0.5);
  rim.position.set(3, 1.5, -3);
  scene.add(rim);

  // ---- load models ----
  const loader = new GLTFLoader();
  loader.setMeshoptDecoder(MeshoptDecoder);
  const load = (name: string) => loader.loadAsync(`${base}/${name}.glb`).catch(() => undefined as GLTF | undefined);
  const [computerG, shroomG, mossG, geraniumG, lilypadG, leavesG, pinkG, singleG, blossomG, bigG, farLeavesG, farPinkG, farBlossomG] = await Promise.all([
    load("retro-computer"),
    load("mushrooms"),
    load("moss"),
    load("geranium"),
    load("lilypad"),
    load("lotus-leaves"),
    load("lotus-pink"),
    load("lotus-single"),
    load("lotus-blossoms"),
    load("lotus-big"),
    load("far-lotus-leaves"),
    load("far-lotus-pink"),
    load("far-lotus-blossoms"),
  ]);
  if (!computerG) throw new Error("computer model failed to load");
  for (const g of [geraniumG, farLeavesG, farPinkG, farBlossomG, leavesG, pinkG, singleG, blossomG, bigG]) if (g) fixFoliage(g.scene);

  // The pad, the computer and its moss float together and glow on hover.
  const workstation = new THREE.Group();
  scene.add(workstation);

  // ---- giant lily pad ----
  const compW = 1.1;
  const padW = compW * 1.8;
  let padTop = 0.03;
  if (lilypadG) {
    fixFoliage(lilypadG.scene);
    const pad = normalizeTo(lilypadG.scene, { width: padW });
    pad.position.y = 0.006;
    pad.rotation.y = Math.PI * 0.5; // the notch points away from the camera
    workstation.add(pad);
    pad.updateMatrixWorld(true);
    // Rest the computer on the pad's surface near its middle.
    const ray = new THREE.Raycaster(new THREE.Vector3(0, 2, 0), new THREE.Vector3(0, -1, 0));
    const hit = ray.intersectObject(pad, true)[0];
    padTop = hit ? hit.point.y : new THREE.Box3().setFromObject(pad).max.y;
  } else {
    // A giant Victoria-style pad: flat disc with a notch and an upturned rim.
    const notch = 0.18;
    const top = new THREE.CircleGeometry(padW / 2, 72, notch, Math.PI * 2 - notch * 2);
    top.rotateX(-Math.PI / 2);
    const rim = new THREE.CylinderGeometry(padW / 2, padW / 2 - 0.02, 0.045, 72, 1, true, Math.PI / 2 + notch, Math.PI * 2 - notch * 2);
    rim.translate(0, 0.0225, 0);
    const tex = padTexture();
    const padMat = new THREE.MeshStandardMaterial({ map: tex, roughness: 0.55, side: THREE.DoubleSide });
    const rimMat = new THREE.MeshStandardMaterial({ color: 0x5d2f3a, roughness: 0.6, side: THREE.DoubleSide });
    const pad = new THREE.Group();
    const disc = new THREE.Mesh(top, padMat);
    disc.position.y = 0.012;
    disc.rotation.y = Math.PI / 2; // notch points toward the back
    pad.add(disc, new THREE.Mesh(rim, rimMat));
    workstation.add(pad);
    padTop = 0.014;
  }

  // ---- computer on the pad ----
  const computer = normalizeTo(computerG.scene, { width: compW });
  computer.position.set(0, padTop, -0.04);
  workstation.add(computer);
  computer.updateMatrixWorld(true);
  const cbox = new THREE.Box3().setFromObject(computer);
  const csize = cbox.getSize(new THREE.Vector3());

  let screenMesh: THREE.Mesh | undefined;
  let monitorMesh: THREE.Mesh | undefined;
  let keyboardMesh: THREE.Mesh | undefined;
  computer.traverse((o) => {
    const m = o as THREE.Mesh;
    if (!m.isMesh) return;
    if (m.name.includes("Screen")) screenMesh = m;
    if (m.name.includes("MonitorAndPC")) monitorMesh = m;
    if (m.name.includes("Keyboard")) keyboardMesh = m;
  });
  if (screenMesh) screenMesh.material = new THREE.MeshBasicMaterial({ color: 0xdfeee6 });
  // The screen lights the pad and the plants nearby.
  const screenLight = new THREE.PointLight(0xcff5e6, 1.2, 2.5, 2);
  screenLight.position.set(0, padTop + csize.y * 0.6, cbox.max.z + 0.25);
  workstation.add(screenLight);

  // ---- nature taking over the computer: moss and geraniums ----
  // Clumps of the textured moss model (Game Piggs); plain green bumps if it fails to load.
  let mossGeo: THREE.BufferGeometry = new THREE.IcosahedronGeometry(1, 2);
  let mossMat: THREE.Material = new THREE.MeshStandardMaterial({ color: 0x5f8a4c, roughness: 1 });
  {
    let mossMesh: THREE.Mesh | undefined;
    mossG?.scene.updateMatrixWorld(true);
    mossG?.scene.traverse((o) => {
      if ((o as THREE.Mesh).isMesh && !mossMesh) mossMesh = o as THREE.Mesh;
    });
    if (mossMesh) {
      mossGeo = mossMesh.geometry.clone().applyMatrix4(mossMesh.matrixWorld);
      mossGeo.computeBoundingSphere();
      const bs = mossGeo.boundingSphere!;
      mossGeo.translate(-bs.center.x, -bs.center.y, -bs.center.z);
      mossGeo.scale(1 / bs.radius, 1 / bs.radius, 1 / bs.radius);
      mossMat = mossMesh.material as THREE.Material;
    }
  }
  const unit = csize.x / 100;
  const tints = [0xffffff, 0xe8f2dc, 0xf4fbe8, 0xdbe8cc].map((c) => new THREE.Color(c));
  // One instanced batch of moss clumps: [position, radius, height factor]
  const addMoss = (spots: [THREE.Vector3, number, number][]) => {
    if (!spots.length) return;
    const moss = new THREE.InstancedMesh(mossGeo, mossMat, spots.length);
    const d = new THREE.Object3D();
    spots.forEach(([p, r, hf], i) => {
      d.position.copy(p).add(new THREE.Vector3(0, r * 0.25 * hf, 0));
      d.scale.set(r, r * hf, r);
      d.rotation.set((rnd() - 0.5) * 0.3, rnd() * 6.28, (rnd() - 0.5) * 0.3);
      d.updateMatrix();
      moss.setMatrixAt(i, d.matrix);
      moss.setColorAt(i, tints[i % tints.length]);
    });
    workstation.add(moss);
  };
  const down = new THREE.Vector3(0, -1, 0);
  const downRay = new THREE.Raycaster();
  const castDown = (mesh: THREE.Mesh, x: number, z: number, fromY: number) => {
    downRay.set(new THREE.Vector3(x, fromY, z), down);
    return downRay.intersectObject(mesh, false)[0]?.point;
  };

  // Moss blanketing the top of the monitor.
  const topSpots: THREE.Vector3[] = [];
  const mb = monitorMesh ? new THREE.Box3().setFromObject(monitorMesh) : cbox.clone();
  if (monitorMesh) {
    const hits: THREE.Vector3[] = [];
    for (let i = 0; i < 2400 && hits.length < 650; i++) {
      const p = castDown(monitorMesh, THREE.MathUtils.lerp(mb.min.x, mb.max.x, rnd()), THREE.MathUtils.lerp(mb.min.z, mb.max.z, rnd()), mb.max.y + 1);
      if (p && p.y > mb.max.y - csize.y * 0.06) hits.push(p);
    }
    addMoss(hits.filter((_, i) => i % 2 === 0).map((p) => [p, unit * (2.6 + rnd() * 2.6), 0.6 + rnd() * 0.35]));
    const byX = [...hits].sort((a, b) => a.x - b.x);
    if (byX.length) topSpots.push(byX[Math.floor(byX.length * 0.15)]);
  }

  // Moss creeping over the keyboard in a few patches, thickest at the corners.
  // (The keyboard mesh also holds the cable running behind the computer, so find
  // the keys themselves: the raised part in front of the monitor.)
  let kb: THREE.Box3 | undefined;
  if (keyboardMesh) {
    const all = new THREE.Box3().setFromObject(keyboardMesh);
    const keys = new THREE.Box3();
    for (let i = 0; i < 1500; i++) {
      const p = castDown(keyboardMesh, THREE.MathUtils.lerp(all.min.x, all.max.x, rnd()), THREE.MathUtils.lerp(mb.max.z - 0.02, all.max.z, rnd()), all.max.y + 1);
      if (p && p.y > padTop + 0.012) keys.expandByPoint(p);
    }
    if (!keys.isEmpty()) kb = keys;
  }
  if (keyboardMesh && kb) {
    const w = kb.max.x - kb.min.x;
    const dz = kb.max.z - kb.min.z;
    const patches = [
      { x: kb.min.x + w * 0.06, z: kb.min.z + dz * 0.2, s: w * 0.16 },
      { x: kb.max.x - w * 0.05, z: kb.max.z - dz * 0.15, s: w * 0.12 },
      { x: kb.min.x + w * 0.55, z: kb.min.z + dz * 0.05, s: w * 0.08 },
    ];
    const spots: [THREE.Vector3, number, number][] = [];
    for (let i = 0; i < 3000 && spots.length < 110; i++) {
      const x = THREE.MathUtils.lerp(kb.min.x, kb.max.x, rnd());
      const z = THREE.MathUtils.lerp(kb.min.z, kb.max.z, rnd());
      const k = Math.max(...patches.map((p) => Math.exp(-((x - p.x) ** 2 + (z - p.z) ** 2) / (p.s * p.s))));
      if (rnd() > k) continue;
      const p = castDown(keyboardMesh, x, z, kb.max.y + 1);
      if (p) spots.push([p, unit * (1.3 + rnd() * 1.8) * (0.6 + k * 0.7), 0.5 + rnd() * 0.35]);
    }
    addMoss(spots);
  }

  // A ring of moss around the foot of the computer, climbing a little up its sides.
  {
    const spots: [THREE.Vector3, number, number][] = [];
    // footprint of the computer where it meets the pad
    const foot = new THREE.Box3();
    if (monitorMesh)
      for (let i = 0; i < 1500; i++) {
        const p = castDown(monitorMesh, THREE.MathUtils.lerp(mb.min.x, mb.max.x, rnd()), THREE.MathUtils.lerp(mb.min.z, mb.max.z, rnd()), padTop + csize.y * 0.12);
        if (p) foot.expandByPoint(p);
      }
    if (foot.isEmpty()) foot.copy(mb);
    const edge = 0.01;
    const x0 = foot.min.x - edge, x1 = foot.max.x + edge, z0 = foot.min.z - edge, z1 = foot.max.z + edge;
    const perim = 2 * (x1 - x0 + (z1 - z0));
    for (let i = 0; i < 120; i++) {
      let t = rnd() * perim;
      let x: number, z: number;
      if (t < x1 - x0) { x = x0 + t; z = z1; }
      else if ((t -= x1 - x0) < z1 - z0) { x = x1; z = z1 - t; }
      else if ((t -= z1 - z0) < x1 - x0) { x = x1 - t; z = z0; }
      else { t -= x1 - x0; x = x0; z = z0 + t; }
      // leave the front open where the keyboard sits
      if (kb && z > z1 - 0.005 && x > kb.min.x && x < kb.max.x && rnd() < 0.7) continue;
      const corner = Math.min(Math.abs(x - x0), Math.abs(x - x1)) < 0.06 && Math.min(Math.abs(z - z0), Math.abs(z - z1)) < 0.06;
      const climb = corner ? rnd() * csize.y * 0.1 : rnd() * csize.y * 0.03;
      spots.push([new THREE.Vector3(x, padTop + climb, z), unit * (2.2 + rnd() * 2.4) * (corner ? 1.3 : 1), 0.55 + rnd() * 0.4]);
    }
    addMoss(spots);
  }

  // Geraniums sprouting at the base and from the corners of the keyboard.
  const sprout = (g: GLTF | undefined, x: number, y: number, z: number, height: number, rot: number, tilt = 0) => {
    if (!g) return;
    const obj = normalizeTo(g.scene.clone(true), { height });
    obj.position.set(x, y, z);
    obj.rotation.set(tilt * Math.sin(rot), rot, tilt * Math.cos(rot));
    workstation.add(obj);
  };
  // A little clump of stems, leaning out at different angles.
  const clump = (x: number, y: number, z: number, height: number, n: number) => {
    for (let i = 0; i < n; i++)
      sprout(geraniumG, x + (rnd() - 0.5) * 0.06, y, z + (rnd() - 0.5) * 0.06, height * (0.7 + rnd() * 0.5), rnd() * 6.28, 0.1 + rnd() * 0.25);
  };
  const footBox = monitorMesh ? new THREE.Box3().setFromObject(monitorMesh) : mb;
  clump(footBox.min.x + 0.02, padTop, footBox.max.z - 0.06, csize.y * 0.3, 5);
  clump(footBox.max.x - 0.03, padTop, footBox.min.z + 0.08, csize.y * 0.36, 6);
  clump(footBox.max.x + 0.0, padTop, footBox.max.z - 0.1, csize.y * 0.22, 3);
  if (kb) clump(kb.min.x + 0.03, kb.max.y - 0.006, kb.min.z + 0.02, csize.y * 0.13, 3);
  if (kb) clump(kb.max.x - 0.03, kb.max.y - 0.006, kb.max.z - 0.03, csize.y * 0.1, 2);

  // A few tiny mushrooms on the pad's edge and the monitor
  const place = (g: GLTF | undefined, parent: THREE.Object3D, x: number, z: number, size: { width?: number; height?: number }, rot: number, y = 0) => {
    if (!g) return;
    const obj = normalizeTo(g.scene.clone(true), size);
    obj.position.set(x, y, z);
    obj.rotation.y = rot;
    parent.add(obj);
    return obj;
  };
  place(shroomG, workstation, -padW * 0.36, padW * 0.12, { height: 0.09 }, 0.6, padTop);
  place(shroomG, workstation, padW * 0.33, padW * 0.2, { height: 0.06 }, 2.1, padTop);
  if (shroomG && topSpots[0]) {
    const obj = normalizeTo(shroomG.scene.clone(true), { height: csize.y * 0.14 });
    obj.position.copy(topSpots[0]).add(new THREE.Vector3(0, csize.x * 0.03, 0)); // sit on the moss
    obj.rotation.y = 0.4;
    workstation.add(obj);
  }

  // Warm hover glow: own copies of the workstation's materials.
  const glowMats: THREE.MeshStandardMaterial[] = [];
  workstation.traverse((o) => {
    const mesh = o as THREE.Mesh;
    if (!mesh.isMesh || mesh === screenMesh) return;
    const clone = (m: THREE.Material) => {
      const c = m.clone() as THREE.MeshStandardMaterial;
      if ("emissive" in c) {
        c.emissive = new THREE.Color(0xffa050);
        c.emissiveIntensity = 0;
        glowMats.push(c);
      }
      return c;
    };
    mesh.material = Array.isArray(mesh.material) ? mesh.material.map(clone) : clone(mesh.material);
  });
  const hoverLight = new THREE.PointLight(0xffa860, 0, 2.4, 2);
  hoverLight.position.set(0, padTop + csize.y + 0.3, 0.4);
  scene.add(hoverLight);

  // ---- pond water: a real mirror reflection, rippled and darkened ----
  const reflScale = small ? 0.25 : 0.5;
  const water = new Reflector(new THREE.PlaneGeometry(40, 40), {
    textureWidth: Math.round(innerWidth * devicePixelRatio * reflScale),
    textureHeight: Math.round(innerHeight * devicePixelRatio * reflScale),
    clipBias: 0.003,
    shader: {
      name: "PondWater",
      uniforms: {
        color: { value: null },
        tDiffuse: { value: null },
        textureMatrix: { value: null },
        uTime: { value: 0 },
        uFog: { value: FOG },
        uFogDensity: { value: 0.2 },
        uPadR: { value: padW / 2 },
        uTex: { value: null },
        uTexK: { value: 0 },
      },
      vertexShader: /* glsl */ `
        uniform mat4 textureMatrix;
        varying vec4 vUv; varying vec3 vW;
        void main() {
          vUv = textureMatrix * vec4(position, 1.0);
          vW = (modelMatrix * vec4(position, 1.0)).xyz;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: /* glsl */ `
        uniform sampler2D tDiffuse; uniform float uTime; uniform vec3 uFog; uniform float uFogDensity; uniform float uPadR;
        uniform sampler2D uTex; uniform float uTexK;
        varying vec4 vUv; varying vec3 vW;
        ${NOISE_GLSL}
        float h(vec2 p) {
          float t = uTime * 0.25;
          float v = fbm(p * 2.2 + vec2(t, -t * 0.7)) * 0.6 + fbm(p * 5.5 - vec2(t * 1.3, t)) * 0.4;
          // small rings spreading from the floating pad
          float r = length(p);
          v += sin(r * 26.0 - uTime * 1.4) * 0.12 * smoothstep(uPadR + 0.9, uPadR, r) * smoothstep(uPadR - 0.05, uPadR + 0.08, r);
          return v;
        }
        void main() {
          vec2 p = vW.xz;
          float e = 0.02;
          vec2 n = vec2(h(p + vec2(e, 0.0)) - h(p - vec2(e, 0.0)), h(p + vec2(0.0, e)) - h(p - vec2(0.0, e))) / (2.0 * e);
          // the water photo, at two drifting scales so it never visibly repeats
          vec2 q1 = p * 0.45 + vec2(uTime * 0.012, uTime * 0.008);
          vec2 q2 = p * 0.8 * mat2(0.8, -0.6, 0.6, 0.8) - vec2(uTime * 0.009, -uTime * 0.014);
          float w1 = dot(texture2D(uTex, q1, 1.5).rgb, vec3(0.333));
          float w2 = dot(texture2D(uTex, q2, 1.5).rgb, vec3(0.333));
          float wt = (w1 + w2) * 0.5;
          vec2 tn = vec2(dFdx(wt), dFdy(wt));
          vec3 V0 = normalize(cameraPosition - vW);
          float near = smoothstep(0.05, 0.45, V0.y); // fade toward the horizon
          vec4 uv = vUv;
          uv.xy += n * 0.012 * uv.w + (vec2(w1, w2) - 0.45) * 0.03 * uTexK * near * uv.w;
          vec3 refl = texture2DProj(tDiffuse, uv).rgb;
          vec3 V = normalize(cameraPosition - vW);
          float fres = 0.22 + 0.78 * pow(1.0 - max(V.y, 0.0), 4.0);
          vec3 deep = vec3(0.012, 0.035, 0.035);
          vec3 col = mix(deep, refl * vec3(0.8, 0.9, 0.88), fres);
          // fine sheen on the ripples
          col += vec3(0.5, 0.65, 0.62) * pow(clamp(length(n) * 0.35, 0.0, 1.0), 3.0) * 0.08;
          // pale highlights on the photo's ripple crests, tinted toward the fog
          col += mix(uFog * 2.4, vec3(0.75, 0.82, 0.78), 0.4) * smoothstep(0.5, 0.8, wt) * 0.06 * uTexK * near;
          float d = length(vW - cameraPosition);
          float f = 1.0 - exp(-uFogDensity * uFogDensity * d * d);
          gl_FragColor = vec4(mix(col, uFog, f), 1.0);
          #include <colorspace_fragment>
        }
      `,
    },
  });
  water.rotation.x = -Math.PI / 2;
  scene.add(water);
  const waterU = (water.material as THREE.ShaderMaterial).uniforms;
  new THREE.TextureLoader().load(`${base.replace(/models\/?$/, "textures")}/pond-water.jpg`, (tex) => {
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 4;
    waterU.uTex.value = tex;
    waterU.uTexK.value = 1;
    requestRender();
  });

  // ---- lotus and lily pads around the pond, framing the computer ----
  const plants = new THREE.Group();
  scene.add(plants);
  // sink: how far below the water the model's base sits, as a share of its height
  const plant = (g: GLTF | undefined, x: number, z: number, size: { width?: number; height?: number }, rot: number, sink = 0) => {
    const obj = place(g, plants, x, z, size, rot);
    if (!obj) return;
    obj.updateMatrixWorld(true);
    const h = new THREE.Box3().setFromObject(obj).getSize(new THREE.Vector3()).y;
    obj.position.y = 0.004 - h * sink;
  };
  // floating leaf clusters, near and far
  for (const [x, z, w, r] of [
    [-1.55, 0.55, 1.5, 0.3], [1.6, 0.75, 1.4, 1.7], [-0.4, 1.55, 1.1, 2.6], [0.9, 1.9, 1.2, 4.0],
    [-2.4, -1.0, 1.8, 5.1], [2.3, -1.3, 1.7, 0.9], [-0.9, -1.6, 1.4, 2.2], [0.8, -2.2, 1.6, 3.3],
    [-2.0, 2.4, 1.3, 1.2], [2.2, 2.6, 1.2, 5.6], [-3.4, 0.6, 2.0, 0.4], [3.4, 0.2, 2.0, 2.9],
    [0.0, -3.6, 2.4, 1.6], [-2.6, -3.2, 2.2, 4.4], [2.8, -3.5, 2.2, 0.7],
  ] as const)
    plant(leavesG, x, z, { width: w }, r, 0.03);
  // pink lotus clusters: front left and back right of the pad (like the photo)
  plant(pinkG, -1.25, 0.35, { height: 1.05 }, 0.5, 0.02);
  plant(pinkG, 1.35, -0.75, { height: 1.25 }, 2.4, 0.02);
  // single blooms close to the camera
  plant(singleG, -1.75, 2.25, { height: 0.75 }, 1.1, 0.02);
  plant(singleG, 1.85, 2.05, { height: 0.7 }, 3.9, 0.02);
  // big clusters at the sides
  plant(bigG, -2.9, -1.4, { height: 1.4 }, 0.2, 0.02);
  plant(bigG, 3.0, -0.9, { height: 1.3 }, 3.0, 0.02);
  // taller blossoms fading into the fog behind
  plant(blossomG, -1.1, -2.8, { height: 1.6 }, 0.9, 0.02);
  plant(blossomG, 1.4, -3.4, { height: 1.8 }, 2.7, 0.02);
  plant(blossomG, -3.2, -2.4, { height: 1.7 }, 4.2, 0.02);
  plant(blossomG, 3.4, -2.2, { height: 1.5 }, 5.0, 0.02);
  plant(blossomG, 0.2, -5.0, { height: 2.0 }, 1.8, 0.02);

  // A field of lilies receding into the mist: each row further back is wider,
  // a little smaller than perspective alone would make it, and paler.
  {
    const ROWS = 8;
    for (let row = 0; row < ROWS; row++) {
      const z = THREE.MathUtils.lerp(-3.2, -10, row / (ROWS - 1));
      const spread = THREE.MathUtils.lerp(3, 7, row / (ROWS - 1));
      const count = Math.round(THREE.MathUtils.lerp(4, 10, row / (ROWS - 1)) * (small ? 0.5 : 1));
      const shrink = 1 - 0.07 * row;
      const fade = THREE.MathUtils.lerp(0.25, 0.88, Math.pow(row / (ROWS - 1), 0.8));
      for (let i = 0; i < count; i++) {
        let x = THREE.MathUtils.lerp(-spread, spread, (i + 0.5) / count) + (rnd() - 0.5) * (spread / count) * 1.4;
        if (row < 2 && Math.abs(x) < 0.6) x += Math.sign(x || 1) * 0.8; // calm gap behind the computer
        const zz = z + (rnd() - 0.5) * 0.7;
        const pick = rnd();
        const k = shrink * (0.85 + rnd() * 0.3);
        const [g, size, sink] =
          pick < 0.5
            ? [farLeavesG, { width: 1.6 * k }, 0.03]
            : pick < 0.8
              ? [farPinkG, { height: 1.15 * k }, 0.02]
              : [farBlossomG, { height: 1.6 * k }, 0.02];
        const obj = place(g, plants, x, zz, size, rnd() * Math.PI * 2);
        if (!obj) continue;
        obj.updateMatrixWorld(true);
        obj.position.y = 0.004 - new THREE.Box3().setFromObject(obj).getSize(new THREE.Vector3()).y * sink;
        // Melt into the mist: pull the colour toward the fog and glow faintly with it.
        obj.traverse((o) => {
          const mesh = o as THREE.Mesh;
          if (!mesh.isMesh) return;
          const fadeMat = (mm: THREE.Material) => {
            const c = mm.clone() as THREE.MeshStandardMaterial;
            // A steady per-row fade instead of the scene fog, which would erase them.
            c.fog = false;
            c.color?.lerp(FOG, fade);
            if (c.emissive) c.emissive.copy(FOG).multiplyScalar(fade * 0.9);
            return c;
          };
          mesh.material = Array.isArray(mesh.material) ? mesh.material.map(fadeMat) : fadeMat(mesh.material);
        });
      }
    }
  }

  // ---- drifting fog banks ----
  const fogMat = new THREE.ShaderMaterial({
    uniforms: { uTime: time.uTime, uFog: { value: FOG.clone().multiplyScalar(2.1) } },
    transparent: true,
    depthWrite: false,
    vertexShader: /* glsl */ `
      varying vec2 vUv; varying vec3 vW;
      void main() { vUv = uv; vW = (modelMatrix * vec4(position, 1.0)).xyz; gl_Position = projectionMatrix * viewMatrix * vec4(vW, 1.0); }
    `,
    fragmentShader: /* glsl */ `
      uniform float uTime; uniform vec3 uFog; varying vec2 vUv; varying vec3 vW;
      ${NOISE_GLSL}
      void main() {
        float n = fbm(vec2(vW.x * 0.35 + uTime * 0.025, vW.y * 0.9 + vW.z * 0.3));
        float edge = smoothstep(0.0, 0.25, vUv.x) * smoothstep(1.0, 0.75, vUv.x) * smoothstep(0.0, 0.2, vUv.y) * smoothstep(1.0, 0.35, vUv.y);
        gl_FragColor = vec4(uFog, smoothstep(0.3, 0.7, n) * edge * 0.7);
        #include <colorspace_fragment>
      }
    `,
  });
  for (const [z, y, w, hgt] of [[-1.4, 0.3, 8, 1.6], [-2.0, 0.15, 9, 1.0], [-2.4, 0.55, 10, 1.6], [-3.0, 0.2, 11, 1.2], [-3.4, 0.7, 12, 1.6], [-4.6, 0.9, 15, 1.8], [-6.0, 1.6, 22, 4.5], [-7.5, 2.4, 28, 6], [1.0, 0.1, 9, 1.6], [2.2, 0.08, 10, 1.6]] as const) {
    const bank = new THREE.Mesh(new THREE.PlaneGeometry(w, hgt), fogMat);
    bank.position.set(0, y, z);
    if (hgt > 3) bank.renderOrder = 1;
    bank.renderOrder = 2;
    scene.add(bank);
  }

  // ---- fireflies: glowing orange specks wandering through the mist ----
  const flyCount = small ? 70 : 140;
  const flyGeo = new THREE.BufferGeometry();
  const fp = new Float32Array(flyCount * 3);
  const fs = new Float32Array(flyCount);
  for (let i = 0; i < flyCount; i++) {
    const near = i < flyCount * 0.3; // a third of them gather around the computer
    fp[i * 3] = near ? (rnd() - 0.5) * 2.2 : (rnd() - 0.5) * 8;
    fp[i * 3 + 1] = near ? 0.15 + rnd() * 1.1 : 0.1 + rnd() * 2.2;
    fp[i * 3 + 2] = near ? (rnd() - 0.5) * 1.8 : THREE.MathUtils.lerp(-5, 2.6, rnd());
    fs[i] = rnd() * 100;
  }
  flyGeo.setAttribute("position", new THREE.BufferAttribute(fp, 3));
  flyGeo.setAttribute("aSeed", new THREE.BufferAttribute(fs, 1));
  const flyMat = (glint: boolean) =>
    new THREE.ShaderMaterial({
      uniforms: { uTime: time.uTime, uMap: { value: glowTexture() }, uScale: { value: 1 }, uGlint: { value: glint ? 1 : 0 } },
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      vertexShader: /* glsl */ `
        uniform float uTime; uniform float uScale; uniform float uGlint;
        attribute float aSeed;
        varying float vGlow;
        void main() {
          float s = aSeed;
          vec3 p = position;
          // slow wandering loops
          p.x += sin(uTime * 0.21 + s) * 0.35 + sin(uTime * 0.53 + s * 2.1) * 0.12;
          p.y += sin(uTime * 0.37 + s * 1.3) * 0.18;
          p.z += cos(uTime * 0.19 + s * 0.7) * 0.35;
          // each one pulses on its own rhythm
          float pulse = 0.5 + 0.5 * sin(uTime * (1.2 + fract(s) * 1.6) + s * 4.0);
          vGlow = 0.25 + 0.75 * pulse * pulse;
          float height = p.y;
          if (uGlint > 0.5) {
            // reflection: a faint smear on the water right below, fading with height
            p.y = 0.004;
            vGlow *= 0.35 * exp(-height * 2.2);
          }
          vec4 mv = modelViewMatrix * vec4(p, 1.0);
          gl_Position = projectionMatrix * mv;
          gl_PointSize = uScale * (0.026 + fract(s * 7.3) * 0.018) * (uGlint > 0.5 ? 1.4 : 1.0) / -mv.z;
        }
      `,
      fragmentShader: /* glsl */ `
        uniform sampler2D uMap; varying float vGlow;
        void main() {
          float a = texture2D(uMap, gl_PointCoord).a;
          vec3 core = vec3(1.0, 0.62, 0.22);
          vec3 halo = vec3(1.0, 0.26, 0.0);
          vec3 col = mix(halo, core, smoothstep(0.55, 0.95, a));
          gl_FragColor = vec4(col * a * vGlow * 3.2, 1.0);
        }
      `,
    });
  const flies = new THREE.Points(flyGeo, flyMat(false));
  flies.frustumCulled = false;
  flies.renderOrder = 3;
  scene.add(flies);
  const flyMats = [flies.material] as THREE.ShaderMaterial[];

  // ---- camera: two still shots and a smooth flight between them ----
  type Pose = { pos: THREE.Vector3; look: THREE.Vector3; fov: number };
  const camera = new THREE.PerspectiveCamera(45, 1, 0.05, 40);
  const padCenter = new THREE.Vector3(0, padTop + csize.y * 0.35, 0);
  // Intro: a little distant, low over the water, looking slightly down at the pad.
  const introPose = (): Pose => {
    const fov = 45;
    const tanV = Math.tan(THREE.MathUtils.degToRad(fov / 2));
    const fitW = (padW * 1.35) / 2 / (tanV * camera.aspect); // the pad fits the width on narrow screens
    const dist = Math.max(3.4, fitW);
    return {
      pos: new THREE.Vector3(0, padTop + 1.0, dist),
      look: new THREE.Vector3(0, padTop + csize.y * 0.45, 0),
      fov,
    };
  };
  // Close: the computer big and centred, screen readable.
  const closePose = (): Pose => {
    const fov = 50;
    const tanV = Math.tan(THREE.MathUtils.degToRad(fov / 2));
    const target = new THREE.Vector3(0, cbox.min.y + csize.y * 0.5, (cbox.min.z + cbox.max.z) / 2);
    const distH = csize.y / 0.55 / (2 * tanV);
    const distW = csize.x / 0.78 / (2 * tanV * camera.aspect);
    const dist = Math.max(distH, distW);
    return {
      pos: new THREE.Vector3(0, target.y + 0.02, target.z + dist),
      look: new THREE.Vector3(target.x, target.y + 0.04, target.z),
      fov,
    };
  };
  let state: ViewState = startClose ? "close" : "intro";
  // Screen: looking straight at the CRT, the screen nearly filling the view.
  const screenPose = (): Pose => {
    const fov = 40;
    if (!screenMesh || corners.length !== 4) return closePose();
    const w = corners.map((c) => c.clone().applyMatrix4(screenMesh!.matrixWorld));
    const center = w.reduce((a, b) => a.add(b), new THREE.Vector3()).multiplyScalar(0.25);
    const xs = w.map((p) => p.x), ys = w.map((p) => p.y);
    const sw = Math.max(...xs) - Math.min(...xs);
    const sh = Math.max(...ys) - Math.min(...ys);
    const tanV = Math.tan(THREE.MathUtils.degToRad(fov / 2));
    const dist = Math.max(sh / 0.88 / (2 * tanV), sw / 0.92 / (2 * tanV * camera.aspect));
    return { pos: new THREE.Vector3(center.x, center.y, center.z + dist), look: center, fov };
  };
  let flight: { from: Pose; to: ViewState; start: number; dur: number } | null = null;
  const currentLook = new THREE.Vector3();
  const applyPose = (p: Pose) => {
    camera.position.copy(p.pos);
    camera.fov = p.fov;
    camera.updateProjectionMatrix();
    currentLook.copy(p.look);
    camera.lookAt(p.look);
  };
  const poseFor = (s: ViewState) => (s === "close" ? closePose() : s === "screen" ? screenPose() : introPose());
  const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

  // ---- screen corners (model space) ----
  const corners: THREE.Vector3[] = [];
  if (screenMesh) {
    screenMesh.geometry.computeBoundingBox();
    const sb = screenMesh.geometry.boundingBox!;
    const ext = sb.getSize(new THREE.Vector3());
    const axes = (["x", "y", "z"] as const).filter((a) => ext[a] > 1e-6);
    const flat = (["x", "y", "z"] as const).find((a) => !axes.includes(a)) ?? "z";
    const [a, b] = axes.length >= 2 ? axes : (["x", "y"] as const);
    const inset = 0.035;
    for (const [u, v] of [[0, 0], [1, 0], [1, 1], [0, 1]]) {
      const p = new THREE.Vector3();
      p[a] = THREE.MathUtils.lerp(sb.min[a], sb.max[a], inset + u * (1 - 2 * inset));
      p[b] = THREE.MathUtils.lerp(sb.min[b], sb.max[b], inset + v * (1 - 2 * inset));
      p[flat] = sb.max[flat];
      corners.push(p);
    }
  }
  // The screen's layout box matches how big the CRT appears once zoomed in, so a
  // page opened on it lays out like a real browser of that size, at 1:1 scale.
  const ASPECT = 1280 / 945;
  let BASE_W = 1280;
  let BASE_H = 945;
  const sizeScreen = (vw: number, vh: number) => {
    const h = Math.round(Math.min(vh * 0.88, (vw * 0.92) / ASPECT));
    BASE_H = Math.max(560, h);
    BASE_W = Math.round(BASE_H * ASPECT);
    screen.style.width = `${BASE_W}px`;
    screen.style.height = `${BASE_H}px`;
  };
  // Anchor for the "click me" bubble: just above the top of the computer.
  const tagAnchor = new THREE.Vector3((cbox.min.x + cbox.max.x) / 2, cbox.max.y + csize.y * 0.06, (cbox.min.z + cbox.max.z) / 2);
  const tagPt = new THREE.Vector3();
  const placeTag = () => {
    if (!tag) return;
    tagPt.copy(tagAnchor);
    workstation.localToWorld(tagPt).project(camera);
    const x = (tagPt.x * 0.5 + 0.5) * canvas.clientWidth;
    const y = (-tagPt.y * 0.5 + 0.5) * canvas.clientHeight;
    tag.style.left = `${x.toFixed(1)}px`;
    tag.style.top = `${y.toFixed(1)}px`;
  };
  const placeScreen = () => {
    placeTag();
    if (!screenMesh || corners.length !== 4) return;
    const w = canvas.clientWidth;
    const h = canvas.clientHeight;
    const pts = corners.map((c) => {
      const p = c.clone().applyMatrix4(screenMesh!.matrixWorld).project(camera);
      return { x: (p.x * 0.5 + 0.5) * w, y: (-p.y * 0.5 + 0.5) * h };
    });
    const tl = pts.reduce((m, p) => (p.x + p.y < m.x + m.y ? p : m));
    const br = pts.reduce((m, p) => (p.x + p.y > m.x + m.y ? p : m));
    const tr = pts.reduce((m, p) => (p.x - p.y > m.x - m.y ? p : m));
    const bl = pts.reduce((m, p) => (p.x - p.y < m.x - m.y ? p : m));
    // Looking straight on the quad is a parallelogram: use a 2D matrix so the
    // browser rasterizes the text at full resolution instead of scaling a bitmap.
    const px = tr.x + bl.x - tl.x, py = tr.y + bl.y - tl.y;
    if (Math.hypot(px - br.x, py - br.y) < 1) {
      const a = (tr.x - tl.x) / BASE_W, b = (tr.y - tl.y) / BASE_W;
      const c = (bl.x - tl.x) / BASE_H, d = (bl.y - tl.y) / BASE_H;
      screen.style.transform = `matrix(${a},${b},${c},${d},${tl.x},${tl.y})`;
    } else screen.style.transform = matrix3d(BASE_W, BASE_H, [tl, tr, br, bl]);
  };

  // ---- post-processing ----
  const composer = new EffectComposer(renderer);
  composer.addPass(new RenderPass(scene, camera));
  composer.addPass(new OutputPass());
  const film = new ShaderPass(FilmShader);
  composer.addPass(film);

  const resize = () => {
    const w = stage.clientWidth;
    const h = stage.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    composer.setSize(w, h);
    film.uniforms.uRes.value.set(w, h);
    camera.aspect = w / h;
    sizeScreen(w, h);
    if (!flight) applyPose(poseFor(state));
    camera.updateProjectionMatrix();
    scene.updateMatrixWorld(true);
    placeScreen();
    requestRender();
  };

  // ---- hover glow and click on the floating computer ----
  const ray = new THREE.Raycaster();
  const ndc = new THREE.Vector2();
  let hoverTarget = 0;
  let hover = 0;
  const hitWorkstation = (clientX: number, clientY: number) => {
    const r = canvas.getBoundingClientRect();
    ndc.set(((clientX - r.left) / r.width) * 2 - 1, -((clientY - r.top) / r.height) * 2 + 1);
    ray.setFromCamera(ndc, camera);
    return ray.intersectObject(workstation, true).length > 0;
  };
  stage.addEventListener("pointermove", (e) => {
    if (state !== "intro") return;
    const over = hitWorkstation(e.clientX, e.clientY);
    hoverTarget = over ? 1 : 0;
    stage.style.cursor = over ? "pointer" : "";
    const r = stage.getBoundingClientRect();
    onHover?.(over, e.clientX - r.left, e.clientY - r.top);
    requestRender();
  });
  stage.addEventListener("pointerleave", () => {
    hoverTarget = 0;
    stage.style.cursor = "";
    onHover?.(false, 0, 0);
    requestRender();
  });
  stage.addEventListener("click", (e) => {
    if (state === "intro" && hitWorkstation(e.clientX, e.clientY)) enter();
  });

  const setState = (s: ViewState) => {
    state = s;
    onState?.(s);
  };
  const flyTo = (to: ViewState) => {
    if (flight || state === to) return;
    hoverTarget = 0;
    stage.style.cursor = "";
    onHover?.(false, 0, 0);
    if (still) {
      setState(to);
      applyPose(poseFor(to));
      scene.updateMatrixWorld(true);
      placeScreen();
      requestRender();
      return;
    }
    const short = to === "screen" || state === "screen";
    flight = { from: { pos: camera.position.clone(), look: currentLook.clone(), fov: camera.fov }, to, start: performance.now(), dur: short ? 1200 : 1800 };
    setState("moving");
  };
  const enter = () => flyTo("close");
  const zoomScreen = () => flyTo("screen");
  const back = () => flyTo(state === "screen" ? "close" : "intro");

  // Gentle floating: the pad bobs in the intro, and settles when you sit down
  // so the clickable screen holds still.
  let bob = state === "intro" ? 1 : 0;
  const clock = new THREE.Clock();
  const step = () => {
    const t = still ? 4 : clock.getElapsedTime();
    time.uTime.value = t;
    film.uniforms.uTime.value = t;
    waterU.uTime.value = t;
    const scale = renderer.domElement.height / (2 * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)));
    for (const m of flyMats) m.uniforms.uScale.value = scale;
    // hover glow eases in and out
    hover += (hoverTarget - hover) * 0.15;
    for (const m of glowMats) m.emissiveIntensity = hover * 0.16;
    hoverLight.intensity = hover * 1.6;
    // float
    const bobTarget = state === "intro" || (flight && flight.to === "intro") ? 1 : 0;
    bob += (bobTarget - bob) * 0.04;
    if (!still) {
      workstation.position.y = Math.sin(t * 0.8) * 0.012 * bob;
      workstation.rotation.z = Math.sin(t * 0.55 + 1) * 0.008 * bob;
      workstation.rotation.x = Math.sin(t * 0.47) * 0.006 * bob;
    }
    // camera flight
    if (flight) {
      const k = Math.min(1, (performance.now() - flight.start) / flight.dur);
      const e = ease(k);
      const to = poseFor(flight.to);
      camera.position.lerpVectors(flight.from.pos, to.pos, e);
      if (flight.dur > 1500) camera.position.y += Math.sin(Math.PI * e) * 0.1; // gentle arc
      currentLook.lerpVectors(flight.from.look, to.look, e);
      camera.fov = THREE.MathUtils.lerp(flight.from.fov, to.fov, e);
      camera.updateProjectionMatrix();
      camera.lookAt(currentLook);
      if (k >= 1) {
        const done = flight.to;
        flight = null;
        setState(done);
      }
    }
    workstation.updateMatrixWorld(true);
    placeScreen();
    composer.render();
  };
  // With reduced motion there's no loop: render on demand only.
  let pending = 0;
  const requestRender = () => {
    if (!still || pending) return;
    pending = requestAnimationFrame(() => {
      pending = 0;
      step();
      if (Math.abs(hoverTarget - hover) > 0.01) requestRender();
    });
  };

  if (import.meta.env.DEV) (window as any).__pond = { scene, camera, composer, renderer, step, plants };
  applyPose(poseFor(state));
  stage.prepend(canvas);
  onReady?.();
  onState?.(state);
  new ResizeObserver(resize).observe(stage);
  resize();

  if (!still) {
    let visible = true;
    let raf = 0;
    const loop = () => {
      step();
      raf = requestAnimationFrame(loop);
    };
    const update = () => {
      const run = visible && !document.hidden;
      if (run && !raf) raf = requestAnimationFrame(loop);
      if (!run && raf) {
        cancelAnimationFrame(raf);
        raf = 0;
      }
    };
    new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      update();
    }).observe(stage);
    document.addEventListener("visibilitychange", update);
    update();
  }

  return { enter, back, zoomScreen, get state() { return state; } };
}

// CSS matrix3d mapping a w×h box onto four screen points (projective transform).
function matrix3d(w: number, h: number, dst: { x: number; y: number }[]) {
  const src = [
    [0, 0],
    [w, 0],
    [w, h],
    [0, h],
  ];
  const A: number[][] = [];
  const B: number[] = [];
  for (let i = 0; i < 4; i++) {
    const [sx, sy] = src[i];
    const { x: dx, y: dy } = dst[i];
    A.push([sx, sy, 1, 0, 0, 0, -sx * dx, -sy * dx]);
    B.push(dx);
    A.push([0, 0, 0, sx, sy, 1, -sx * dy, -sy * dy]);
    B.push(dy);
  }
  const [a, b, c, d, e, f, g, hh] = solve(A, B);
  const m = [a, d, 0, g, b, e, 0, hh, 0, 0, 1, 0, c, f, 0, 1];
  return `matrix3d(${m.map((v) => v.toFixed(8)).join(",")})`;
}

function solve(A: number[][], B: number[]) {
  const n = B.length;
  const M = A.map((row, i) => [...row, B[i]]);
  for (let col = 0; col < n; col++) {
    let piv = col;
    for (let r = col + 1; r < n; r++) if (Math.abs(M[r][col]) > Math.abs(M[piv][col])) piv = r;
    [M[col], M[piv]] = [M[piv], M[col]];
    for (let r = 0; r < n; r++) {
      if (r === col) continue;
      const f = M[r][col] / M[col][col];
      for (let k = col; k <= n; k++) M[r][k] -= f * M[col][k];
    }
  }
  return M.map((row, i) => row[n] / row[i]);
}
