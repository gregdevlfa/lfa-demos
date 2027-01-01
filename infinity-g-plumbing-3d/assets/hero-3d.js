// Brushed-steel tank water heater with a chrome infinity-loop pipe, studio lit.
// three.js pinned to 0.170.0 on jsDelivr.
import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js';
import { RoomEnvironment } from 'https://cdn.jsdelivr.net/npm/three@0.170.0/examples/jsm/environments/RoomEnvironment.js';

function brushedTexture() {
  const c = document.createElement('canvas');
  c.width = 512; c.height = 512;
  const g = c.getContext('2d');
  g.fillStyle = '#8c8c8c';
  g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 2600; i++) {
    const y = Math.random() * 512;
    const v = 110 + Math.random() * 90;
    g.strokeStyle = 'rgba(' + v + ',' + v + ',' + v + ',' + (0.08 + Math.random() * 0.18) + ')';
    g.lineWidth = 0.6 + Math.random() * 1.2;
    g.beginPath();
    g.moveTo(0, y);
    g.lineTo(512, y + (Math.random() - 0.5) * 1.5);
    g.stroke();
  }
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(1, 1);
  t.colorSpace = THREE.NoColorSpace;
  return t;
}

function labelTexture() {
  const c = document.createElement('canvas');
  c.width = 512; c.height = 300;
  const g = c.getContext('2d');
  g.fillStyle = '#e9e9e6';
  g.fillRect(0, 0, 512, 300);
  g.fillStyle = '#1d1d1d';
  g.fillRect(0, 0, 512, 64);
  g.fillStyle = '#f2f2f2';
  g.font = '700 34px Arial, sans-serif';
  g.fillText('INFINITY G', 24, 44);
  g.fillStyle = '#3a3a3a';
  g.font = '600 22px Arial, sans-serif';
  g.fillText('PLUMBING  ·  WATER HEATERS', 24, 104);
  g.strokeStyle = '#9a9a9a';
  g.lineWidth = 2;
  for (let i = 0; i < 5; i++) {
    g.beginPath(); g.moveTo(24, 140 + i * 26); g.lineTo(i % 2 ? 360 : 470, 140 + i * 26); g.stroke();
  }
  // barcode-like block
  g.fillStyle = '#222';
  for (let x = 380; x < 488; x += 5) { if (Math.random() > 0.4) g.fillRect(x, 200, 2 + Math.random() * 2, 76); }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  return t;
}

function infinityCurve(scale) {
  const pts = [];
  const N = 240;
  for (let i = 0; i < N; i++) {
    const t = (i / N) * Math.PI * 2;
    const d = 1 + Math.sin(t) * Math.sin(t);
    pts.push(new THREE.Vector3((scale * Math.cos(t)) / d, (scale * Math.sin(t) * Math.cos(t)) / d, 0));
  }
  return new THREE.CatmullRomCurve3(pts, true, 'centripetal');
}

export async function mountHero(canvas, stage) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, preserveDrawingBuffer: true, powerPreference: 'high-performance' });
  const isMobile = () => window.innerWidth < 960;
  const setSize = () => {
    const w = stage.clientWidth, h = stage.clientHeight;
    const cap = isMobile() ? 1.5 : 2;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, cap));
    renderer.setSize(w, h, false);
    camera.aspect = w / Math.max(1, h);
    // keep the whole sculpture in frame on narrow / tall stages
    const fit = isMobile() ? 1.22 : 1.0;
    const aspectFix = Math.max(1, 0.95 / camera.aspect);
    camera.position.z = 9.6 * fit * aspectFix;
    camera.lookAt(0, 0.1, 0);
    camera.updateProjectionMatrix();
    // desktop: slide the sculpture toward the right edge, clear of the headline
    rig.position.x = isMobile() ? 0 : 1.85;
    rig.scale.setScalar(isMobile() ? 1.02 : 0.88);
    // mobile: lift the sculpture so its base clears the sticky call bar
    rig.userData.baseY = isMobile() ? 0.62 : 0;
    rig.position.y = rig.userData.baseY;
  };
  renderer.setClearColor(0x000000, 0);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 100);
  camera.position.set(0, 0.45, 9.6);
  camera.lookAt(0, 0.1, 0);

  const pmrem = new THREE.PMREMGenerator(renderer);
  const env = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environment = env;

  const brushed = brushedTexture();
  const steel = new THREE.MeshStandardMaterial({ color: 0xd6d8da, metalness: 0.92, roughness: 0.36, roughnessMap: brushed, envMapIntensity: 1.15 });
  const steelDark = new THREE.MeshStandardMaterial({ color: 0x9a9da0, metalness: 0.9, roughness: 0.42, roughnessMap: brushed });
  const chrome = new THREE.MeshPhysicalMaterial({ color: 0xf4f6f8, metalness: 1, roughness: 0.06, clearcoat: 0.6, envMapIntensity: 1.5 });
  const black = new THREE.MeshStandardMaterial({ color: 0x1b1b1b, metalness: 0.3, roughness: 0.55 });
  const brass = new THREE.MeshStandardMaterial({ color: 0xc9b27a, metalness: 1, roughness: 0.28 });

  const rig = new THREE.Group(); // parallax
  scene.add(rig);
  const spin = new THREE.Group(); // slow rotation
  rig.add(spin);

  // ---- Infinity loop pipe behind the tank ----
  const loopCurve = infinityCurve(1.95);
  const loop = new THREE.Mesh(new THREE.TubeGeometry(loopCurve, 320, 0.075, 20, true), chrome);
  loop.position.set(0.05, 0.35, -1.3);
  spin.add(loop);

  // water beads travelling around the loop
  const beads = [];
  const beadGeo = new THREE.SphereGeometry(0.07, 16, 12);
  const beadMat = new THREE.MeshPhysicalMaterial({ color: 0xd6ecfb, metalness: 0.1, roughness: 0.05, transmission: 0.6, thickness: 0.2, transparent: true, opacity: 0.9 });
  for (let i = 0; i < 7; i++) {
    const b = new THREE.Mesh(beadGeo, beadMat);
    loop.add(b);
    beads.push({ mesh: b, offset: i / 7 });
  }

  // ---- Tank water heater ----
  const tank = new THREE.Group();
  spin.add(tank);
  const R = 0.92, H = 2.55;
  const body = new THREE.Mesh(new THREE.CylinderGeometry(R, R, H, 96, 1, true), steel);
  tank.add(body);

  // domed top and bottom
  const domeTop = new THREE.Mesh(new THREE.SphereGeometry(R, 64, 24, 0, Math.PI * 2, 0, Math.PI / 2), steel);
  domeTop.scale.y = 0.34;
  domeTop.position.y = H / 2;
  tank.add(domeTop);
  const domeBot = new THREE.Mesh(new THREE.SphereGeometry(R, 64, 24, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), steelDark);
  domeBot.scale.y = 0.26;
  domeBot.position.y = -H / 2;
  tank.add(domeBot);

  // seam rings
  [H / 2 - 0.28, -H / 2 + 0.22].forEach((y) => {
    const ring = new THREE.Mesh(new THREE.TorusGeometry(R + 0.004, 0.012, 8, 128), steelDark);
    ring.rotation.x = Math.PI / 2;
    ring.position.y = y;
    tank.add(ring);
  });

  // label
  const label = new THREE.Mesh(
    new THREE.CylinderGeometry(R + 0.006, R + 0.006, 0.62, 64, 1, true, -0.55, 1.1),
    new THREE.MeshStandardMaterial({ map: labelTexture(), metalness: 0.15, roughness: 0.6 })
  );
  label.position.y = 0.42;
  tank.add(label);

  // access panels (lower front)
  const panel = new THREE.Mesh(new THREE.CylinderGeometry(R + 0.008, R + 0.008, 0.42, 48, 1, true, -0.34, 0.68), steelDark);
  panel.position.y = -0.72;
  tank.add(panel);
  [-0.22, 0.22].forEach((a) => {
    const screw = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.02, 12), chrome);
    screw.rotation.x = Math.PI / 2;
    screw.rotation.z = a;
    screw.position.set(Math.sin(a) * (R + 0.02), -0.72, Math.cos(a) * (R + 0.02));
    screw.lookAt(screw.position.clone().multiplyScalar(2).setY(-0.72));
    tank.add(screw);
  });

  // thermostat dial
  const dial = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.13, 0.05, 32), black);
  dial.rotation.x = Math.PI / 2;
  dial.position.set(0, -0.2, R + 0.02);
  tank.add(dial);
  const knob = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.1, 0.02), chrome);
  knob.position.set(0, -0.17, R + 0.055);
  tank.add(knob);

  // top fittings: cold inlet and hot outlet with chrome pipes and elbows
  const fitting = (x) => {
    const f = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.09, 0.16, 24), brass);
    f.position.set(x, H / 2 + 0.26, 0);
    tank.add(f);
    const pipe = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.62, 24), chrome);
    pipe.position.set(x, H / 2 + 0.62, 0);
    tank.add(pipe);
    const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.075, 0.05, 24), chrome);
    collar.position.set(x, H / 2 + 0.42, 0);
    tank.add(collar);
  };
  fitting(-0.36);
  fitting(0.36);

  // T&P relief valve on the side with discharge pipe down
  const tp = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.2, 20), brass);
  tp.rotation.z = Math.PI / 2;
  tp.position.set(R + 0.08, 0.86, 0);
  tank.add(tp);
  const tpLever = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.025, 0.05), chrome);
  tpLever.position.set(R + 0.2, 0.93, 0);
  tpLever.rotation.z = 0.35;
  tank.add(tpLever);
  const down = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 1.9, 16), chrome);
  down.position.set(R + 0.2, -0.12, 0);
  tank.add(down);
  const elbow = new THREE.Mesh(new THREE.TorusGeometry(0.1, 0.04, 12, 24, Math.PI / 2), chrome);
  elbow.position.set(R + 0.1, 0.78, 0);
  elbow.rotation.z = 0;
  tank.add(elbow);

  // drain valve near bottom
  const drain = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.18, 16), brass);
  drain.rotation.z = Math.PI / 2;
  drain.position.set(R + 0.07, -1.02, 0.25);
  tank.add(drain);

  tank.position.set(-0.15, -0.25, 0.25);
  tank.rotation.y = -0.35;

  // studio lights
  const key = new THREE.DirectionalLight(0xffffff, 2.2);
  key.position.set(3.5, 5, 4);
  scene.add(key);
  const rim = new THREE.DirectionalLight(0xdfe9f2, 1.6);
  rim.position.set(-4, 2.5, -3);
  scene.add(rim);
  const fill = new THREE.HemisphereLight(0xffffff, 0x222222, 0.5);
  scene.add(fill);

  setSize();
  const ro = new ResizeObserver(() => { setSize(); renderOnce(); });
  ro.observe(stage);

  // interaction state
  const pointer = { x: 0, y: 0, tx: 0, ty: 0 };
  const onPointer = (e) => {
    const r = stage.getBoundingClientRect();
    const cx = e.touches ? e.touches[0].clientX : e.clientX;
    const cy = e.touches ? e.touches[0].clientY : e.clientY;
    pointer.tx = ((cx - r.left) / r.width - 0.5) * 2;
    pointer.ty = ((cy - r.top) / r.height - 0.5) * 2;
  };
  window.addEventListener('pointermove', onPointer, { passive: true });

  let visible = true, running = false, raf = 0, last = performance.now(), t = 0, first = true;
  const clock = new THREE.Clock();

  function frame(now) {
    raf = 0;
    if (!running) return;
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    t += dt;
    spin.rotation.y = Math.sin(t * 0.22) * 0.42 - 0.1;
    pointer.x += (pointer.tx - pointer.x) * 0.05;
    pointer.y += (pointer.ty - pointer.y) * 0.05;
    rig.rotation.y = pointer.x * 0.16;
    rig.rotation.x = pointer.y * 0.08;
    rig.position.y = (rig.userData.baseY || 0) + Math.sin(t * 0.6) * 0.035;
    beads.forEach((b) => {
      const u = (t * 0.06 + b.offset) % 1;
      const p = loopCurve.getPoint(u);
      b.mesh.position.copy(p);
    });
    renderer.render(scene, camera);
    if (first) { first = false; stage.classList.add('is-live'); }
    raf = requestAnimationFrame(frame);
  }
  function renderOnce() { renderer.render(scene, camera); }
  function play() {
    if (running || !visible || document.hidden) return;
    running = true;
    last = performance.now();
    raf = requestAnimationFrame(frame);
  }
  function pause() {
    running = false;
    if (raf) cancelAnimationFrame(raf);
    raf = 0;
  }

  new IntersectionObserver((entries) => {
    visible = entries[0].isIntersecting;
    visible ? play() : pause();
  }, { threshold: 0.02 }).observe(stage);
  document.addEventListener('visibilitychange', () => { document.hidden ? pause() : play(); });
  canvas.addEventListener('webglcontextlost', (e) => { e.preventDefault(); pause(); stage.classList.remove('is-live'); });

  // debug hook for QA poster capture
  window.__igHero = { renderer, scene, camera, spin, renderOnce };
  play();
}
