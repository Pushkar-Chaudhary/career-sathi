import {
  BoxGeometry, CatmullRomCurve3, CircleGeometry, Color, ConeGeometry, CylinderGeometry, DirectionalLight, DoubleSide,
  ExtrudeGeometry, Group, HemisphereLight, InstancedMesh, Mesh, MeshLambertMaterial, Object3D, PCFShadowMap,
  PerspectiveCamera, Scene, ShadowMaterial, Shape, ShapeGeometry, SphereGeometry, TorusGeometry, TubeGeometry,
  Vector3, WebGLRenderer,
} from "three";
import { LAYERS, LAYER_HEIGHT, SUMMIT_HEIGHT, TRAIL_POINTS, layerColor, pointAt, radiusAt, waypointFraction } from "./trailMath";

const CRIMSON = "#d42a4a";
const BLUE = "#123c8c";
const TUBE_SEGMENTS = 420;
const TUBE_SIDES = 6;
const MAX_TURN = 0.55;

const matte = (color, options) => new MeshLambertMaterial({ color, ...options });

function mesh(geometry, material, position = [0, 0, 0], { cast = true, receive = false } = {}) {
  const object = new Mesh(geometry, material);
  object.position.set(...position);
  object.castShadow = cast;
  object.receiveShadow = receive;
  return object;
}

function buildTerraces() {
  const group = new Group();
  for (let k = 0; k < LAYERS; k += 1) {
    const shape = new Shape();
    for (let i = 0; i < 96; i += 1) {
      const angle = (i / 96) * Math.PI * 2;
      const r = radiusAt(k, angle);
      if (i === 0) shape.moveTo(r * Math.cos(angle), -r * Math.sin(angle));
      else shape.lineTo(r * Math.cos(angle), -r * Math.sin(angle));
    }
    const geometry = new ExtrudeGeometry(shape, { depth: LAYER_HEIGHT, bevelEnabled: false });
    geometry.rotateX(-Math.PI / 2);
    group.add(mesh(geometry, [matte(layerColor(k)), matte(layerColor(k, 0.8))], [0, k * LAYER_HEIGHT, 0], { receive: true }));
  }
  return group;
}

function buildTrees() {
  const spots = [];
  let seed = 7;
  const random = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
  for (let tries = 0; tries < 400 && spots.length < 46; tries += 1) {
    const k = Math.floor(random() * 6);
    const angle = random() * Math.PI * 2;
    const r = (radiusAt(k, angle) + radiusAt(k + 1, angle)) / 2;
    const spot = [r * Math.cos(angle), (k + 1) * LAYER_HEIGHT, r * Math.sin(angle)];
    const nearTrail = TRAIL_POINTS.some((point) => Math.hypot(...point.map((value, axis) => value - spot[axis])) < 0.26);
    if (!nearTrail) spots.push([spot, 0.7 + random() * 0.6]);
  }
  const trees = new InstancedMesh(new ConeGeometry(0.095, 0.34, 6), matte("#0a5a4c"), spots.length);
  const dummy = new Object3D();
  spots.forEach(([[x, y, z], scale], index) => {
    dummy.position.set(x, y + 0.17 * scale, z);
    dummy.scale.setScalar(scale);
    dummy.updateMatrix();
    trees.setMatrixAt(index, dummy.matrix);
  });
  trees.castShadow = true;
  return trees;
}

function buildFlag() {
  const group = new Group();
  const pennant = (scale) => {
    const shape = new Shape();
    [[0, 0], [0.62, 0], [0.22, 0.36], [0.6, 0.42], [0, 0.8]].forEach(([x, y], i) => (i ? shape.lineTo(x * scale, y * scale) : shape.moveTo(x, y)));
    return new ShapeGeometry(shape);
  };
  group.add(mesh(new CylinderGeometry(0.022, 0.022, 1.15, 8), matte("#5a4632"), [0, 0.57, 0]));
  group.add(mesh(pennant(1), matte(BLUE, { side: DoubleSide }), [0.02, 0.36, 0]));
  group.add(mesh(pennant(0.8), matte(CRIMSON, { side: DoubleSide }), [0.03, 0.42, 0.012]));
  group.position.y = SUMMIT_HEIGHT;
  return group;
}

// Three objects for what the climb is made of: learning, skills and opportunities.
function buildFloaters() {
  const cap = new Group();
  const board = mesh(new BoxGeometry(0.82, 0.06, 0.82), matte(BLUE));
  board.rotation.y = Math.PI / 4;
  cap.add(board, mesh(new CylinderGeometry(0.29, 0.31, 0.24, 20), matte("#0d2d6b"), [0, -0.14, 0]));
  cap.add(mesh(new CylinderGeometry(0.014, 0.014, 0.34, 6), matte(CRIMSON), [0.5, -0.14, 0.05]), mesh(new SphereGeometry(0.05, 10, 8), matte(CRIMSON), [0.5, -0.32, 0.05]));

  const cog = new Group();
  const teeth = new Shape();
  for (let i = 0; i < 64; i += 1) {
    const angle = (i / 64) * Math.PI * 2;
    const r = i % 8 < 4 ? 0.36 : 0.27;
    if (i === 0) teeth.moveTo(r, 0);
    else teeth.lineTo(r * Math.cos(angle), r * Math.sin(angle));
  }
  const hole = new Shape();
  hole.absarc(0, 0, 0.12, 0, Math.PI * 2, true);
  teeth.holes.push(hole);
  cog.add(mesh(new ExtrudeGeometry(teeth, { depth: 0.16, bevelEnabled: false, curveSegments: 16 }), matte("#1896a0")));

  const briefcase = new Group();
  briefcase.add(mesh(new BoxGeometry(0.78, 0.5, 0.2), matte(CRIMSON)), mesh(new BoxGeometry(0.8, 0.05, 0.22), matte("#a51c38"), [0, 0.04, 0]));
  briefcase.add(mesh(new TorusGeometry(0.13, 0.028, 8, 16, Math.PI), matte("#7d1429"), [0, 0.25, 0]), mesh(new BoxGeometry(0.1, 0.1, 0.24), matte("#fff"), [0, 0.04, 0]));

  return [
    { object: cap, home: [-3.05, 2.55, 0.6], tilt: [0.32, 0.3, 0.12], phase: 0 },
    { object: cog, home: [2.35, 3.35, -0.3], tilt: [0.1, -0.35, 0], phase: 2 },
    { object: briefcase, home: [3.35, 1.85, 0.7], tilt: [0.15, -0.45, -0.08], phase: 4 },
  ];
}

function buildClouds() {
  const material = matte("#ffffff", { emissive: new Color("#b9d6ea"), emissiveIntensity: 0.35 });
  return [[-2.6, 1.5, -2.3, 0.9], [2.7, 2.35, -2.4, 0.75], [-1.7, 3.5, -2.8, 0.55]].map(([x, y, z, scale]) => {
    const cloud = new Group();
    [[-0.55, 0, 0.34], [0, 0.13, 0.48], [0.58, 0, 0.36]].forEach(([dx, dy, r]) => cloud.add(mesh(new SphereGeometry(r, 18, 12), material, [dx, dy, 0], { cast: false })));
    cloud.scale.set(scale, scale * 0.72, scale);
    cloud.position.set(x, y, z);
    return cloud;
  });
}

/**
 * Draws the trail into `host` and keeps the HTML waypoint buttons in `pins` aligned with it.
 * Throws when WebGL is unavailable, so the caller can keep the static drawing.
 */
export function createTrailScene({ host, pins, count, decor, reducedMotion, onReady }) {
  const renderer = new WebGLRenderer({ antialias: true, alpha: true, powerPreference: "low-power" });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, window.innerWidth < 768 ? 1.5 : 2));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = PCFShadowMap;
  renderer.shadowMap.autoUpdate = false;
  renderer.domElement.setAttribute("aria-hidden", "true");
  host.appendChild(renderer.domElement);

  const scene = new Scene();
  const camera = new PerspectiveCamera(28, 1, 0.1, 60);
  const hill = new Group();
  scene.add(hill, new HemisphereLight("#ffffff", "#8fb7c9", 2.1));

  // The sun turns with the hill, so the shadow map only has to be rendered once.
  const sun = new DirectionalLight("#fff6e6", 2.3);
  sun.position.set(-4.5, 7, 5);
  sun.castShadow = true;
  sun.shadow.mapSize.set(1024, 1024);
  Object.assign(sun.shadow.camera, { left: -4.6, right: 4.6, top: 4.6, bottom: -4.6, near: 1, far: 18 });
  sun.shadow.bias = -0.0008;
  sun.shadow.normalBias = 0.02;
  hill.add(sun, sun.target);

  const curve = new CatmullRomCurve3(TRAIL_POINTS.filter((_, i) => i % 3 === 0).map((point) => new Vector3(...point)));
  const path = mesh(new TubeGeometry(curve, TUBE_SEGMENTS, 0.04, TUBE_SIDES), matte("#ffffff"), undefined, { cast: false });
  const walked = mesh(new TubeGeometry(curve, TUBE_SEGMENTS, 0.052, TUBE_SIDES), matte(CRIMSON, { emissive: new Color(CRIMSON), emissiveIntensity: 0.3 }), undefined, { cast: false });
  const ground = mesh(new CircleGeometry(6, 48), new ShadowMaterial({ color: "#0b2f63", opacity: 0.16 }), undefined, { cast: false, receive: true });
  ground.rotation.x = -Math.PI / 2;
  hill.add(buildTerraces(), buildTrees(), buildFlag(), path, walked, ground);

  const poles = Array.from({ length: count }, (_, index) => {
    const [x, y, z] = pointAt(waypointFraction(index, count));
    hill.add(mesh(new CylinderGeometry(0.018, 0.018, 0.4, 6), matte("#17324f"), [x, y + 0.2, z]));
    return new Vector3(x, y + 0.44, z);
  });

  const floaters = decor ? buildFloaters() : [];
  floaters.forEach(({ object, home, tilt }) => { object.position.set(...home); object.rotation.set(...tilt); object.traverse((child) => { child.castShadow = false; }); scene.add(object); });
  const clouds = decor ? buildClouds() : [];
  clouds.forEach((cloud) => scene.add(cloud));

  let width = 0;
  let height = 0;
  let progress = 0;
  let target = 0;
  let turn = 0;
  let turnTarget = 0;
  let frame = 0;
  let lastTime = 0;
  let visible = true;
  let drag = null;
  let ready = false;
  const projected = new Vector3();

  const draw = (time) => {
    frame = 0;
    // Ease by elapsed time, so slow phones reach the same place in the same moment.
    const elapsed = Math.min(0.25, (time - lastTime) / 1000);
    lastTime = time;
    const ease = (rate) => (reducedMotion ? 1 : 1 - Math.exp(-rate * elapsed));
    progress += (target - progress) * ease(4);
    turn += (turnTarget - turn) * ease(7);
    const seconds = time / 1000;
    hill.rotation.y = turn + (reducedMotion ? 0 : Math.sin(seconds * 0.35) * 0.05);
    walked.geometry.setDrawRange(0, Math.round(progress * TUBE_SEGMENTS) * TUBE_SIDES * 6);
    if (!reducedMotion) {
      floaters.forEach(({ object, home, tilt, phase }) => {
        object.position.y = home[1] + Math.sin(seconds * 0.9 + phase) * 0.1;
        object.rotation.y = tilt[1] + Math.sin(seconds * 0.5 + phase) * 0.22;
      });
      clouds.forEach((cloud, index) => { cloud.position.x += Math.cos(seconds * 0.2 + index * 2) * 0.0009; });
    }
    renderer.render(scene, camera);
    hill.updateMatrixWorld();
    poles.forEach((pole, index) => {
      const item = pins.children[index];
      if (!item) return;
      projected.copy(pole).applyMatrix4(hill.matrixWorld).project(camera);
      item.style.transform = `translate(${((projected.x + 1) / 2) * width}px, ${((1 - projected.y) / 2) * height}px)`;
    });
    if (!ready) { ready = true; onReady(); }
    if (visible && !reducedMotion) schedule();
  };
  function schedule() { if (!frame && visible && width) frame = requestAnimationFrame(draw); }

  const resizeObserver = new ResizeObserver(() => {
    width = host.clientWidth;
    height = host.clientHeight;
    if (!width || !height) return;
    renderer.setSize(width, height);
    camera.aspect = width / height;
    const half = Math.tan((camera.fov * Math.PI) / 360);
    const distance = Math.max((decor ? 4.15 : 3.7) / (half * camera.aspect), 3.02 / half) + 1.5;
    camera.position.set(0, 1.7 + distance * 0.27, distance * 0.96);
    camera.lookAt(0, 1.6, 0);
    camera.updateProjectionMatrix();
    renderer.shadowMap.needsUpdate = true;
    schedule();
  });
  resizeObserver.observe(host);

  const visibilityObserver = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; schedule(); });
  visibilityObserver.observe(host);

  const onDown = (event) => { drag = { x: event.clientX, turn: turnTarget }; };
  const onMove = (event) => {
    if (!drag) return;
    turnTarget = Math.max(-MAX_TURN, Math.min(MAX_TURN, drag.turn + (event.clientX - drag.x) * 0.006));
    schedule();
  };
  const onUp = () => { drag = null; };
  host.addEventListener("pointerdown", onDown);
  window.addEventListener("pointermove", onMove);
  window.addEventListener("pointerup", onUp);
  window.addEventListener("pointercancel", onUp);

  return {
    setProgress(value) { target = value; schedule(); },
    dispose() {
      cancelAnimationFrame(frame);
      visible = false;
      resizeObserver.disconnect();
      visibilityObserver.disconnect();
      host.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("pointercancel", onUp);
      scene.traverse((object) => {
        object.geometry?.dispose();
        [object.material].flat().forEach((material) => material?.dispose());
      });
      sun.shadow.map?.dispose();
      renderer.dispose();
      renderer.forceContextLoss();
      renderer.domElement.remove();
    },
  };
}
