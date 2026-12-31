import { useEffect, useRef, useState, useCallback } from 'react';
import * as THREE from 'three';
import Lenis from 'lenis';

type SceneType = 'home' | 'platform' | 'pricing' | 'cases' | 'audit';

interface Scene3DProps {
  sceneType: SceneType;
  reducedMotion: boolean;
  mobile: boolean;
}

/* ---------- Shared textures ---------- */
function makeBrushedMetalTexture() {
  const c = document.createElement('canvas');
  c.width = 512; c.height = 512;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#9aa0a6';
  ctx.fillRect(0, 0, 512, 512);
  for (let r = 8; r < 390; r += 2) {
    ctx.beginPath();
    ctx.arc(256, 256, r, 0, Math.PI * 2);
    const shade = 148 + Math.floor(Math.random() * 58);
    ctx.strokeStyle = `rgba(${shade},${shade + 4},${shade + 8},0.32)`;
    ctx.lineWidth = 1 + Math.random() * 1.5;
    ctx.stroke();
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  return tex;
}

function makeSlateTexture() {
  const c = document.createElement('canvas');
  c.width = 512; c.height = 512;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#1d2022';
  ctx.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 6500; i++) {
    const x = Math.random() * 512, y = Math.random() * 512;
    const v = 22 + Math.floor(Math.random() * 26);
    ctx.fillStyle = `rgba(${v},${v + 3},${v + 5},0.45)`;
    ctx.fillRect(x, y, 2 + Math.random() * 5, 1 + Math.random() * 3);
  }
  for (let j = 0; j < 16; j++) {
    ctx.beginPath();
    let px = Math.random() * 512, py = Math.random() * 512;
    ctx.moveTo(px, py);
    for (let s = 0; s < 14; s++) {
      px += (Math.random() - 0.5) * 55;
      py += (Math.random() - 0.5) * 55;
      ctx.lineTo(px, py);
    }
    ctx.strokeStyle = 'rgba(10,12,14,0.45)';
    ctx.lineWidth = 1;
    ctx.stroke();
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(4, 4);
  return tex;
}

const brushedTex = makeBrushedMetalTexture();
const slateTex = makeSlateTexture();

/* ---------- Asset builders ---------- */

function buildIndustrialMotor(scale = 1) {
  const g = new THREE.Group();
  const castIron = new THREE.MeshStandardMaterial({ color: 0x2c2f32, metalness: 0.78, roughness: 0.44 });
  const darkIron = new THREE.MeshStandardMaterial({ color: 0x1a1c1e, metalness: 0.72, roughness: 0.5 });
  const brushedSteel = new THREE.MeshStandardMaterial({ color: 0xd0d5da, metalness: 0.94, roughness: 0.22, bumpMap: brushedTex, bumpScale: 0.014 });
  const brassMat = new THREE.MeshStandardMaterial({ color: 0xd4af5a, metalness: 0.9, roughness: 0.26 });

  const body = new THREE.Mesh(new THREE.CylinderGeometry(1.14, 1.14, 1.85, 36), castIron);
  body.rotation.z = Math.PI / 2;
  g.add(body);

  const finGeo = new THREE.BoxGeometry(1.72, 0.045, 0.16);
  for (let i = 0; i < 28; i++) {
    const a = (i / 28) * Math.PI * 2;
    const fin = new THREE.Mesh(finGeo, castIron);
    fin.position.set(0, Math.cos(a) * 1.19, Math.sin(a) * 1.19);
    fin.rotation.x = -a;
    g.add(fin);
  }

  const rearBell = new THREE.Mesh(new THREE.CylinderGeometry(1.22, 1.18, 0.26, 36), darkIron);
  rearBell.rotation.z = Math.PI / 2;
  rearBell.position.x = -0.95;
  g.add(rearBell);

  const flange = new THREE.Mesh(new THREE.CylinderGeometry(1.26, 1.26, 0.16, 40), brushedSteel);
  flange.rotation.z = Math.PI / 2;
  flange.position.x = 0.98;
  g.add(flange);

  const flangeStep = new THREE.Mesh(new THREE.CylinderGeometry(1.08, 1.12, 0.14, 36), castIron);
  flangeStep.rotation.z = Math.PI / 2;
  flangeStep.position.x = 1.05;
  g.add(flangeStep);

  const boltGeo = new THREE.CylinderGeometry(0.05, 0.05, 0.2, 12);
  for (let b = 0; b < 6; b++) {
    const ba = (b / 6) * Math.PI * 2 + 0.3;
    const bolt = new THREE.Mesh(boltGeo, darkIron);
    bolt.rotation.z = Math.PI / 2;
    bolt.position.set(1.02, Math.cos(ba) * 0.98, Math.sin(ba) * 0.98);
    g.add(bolt);
  }

  const recess = new THREE.Mesh(new THREE.CylinderGeometry(0.84, 0.84, 0.08, 32), darkIron);
  recess.rotation.z = Math.PI / 2;
  recess.position.x = 1.12;
  g.add(recess);

  const spokeGeo = new THREE.BoxGeometry(0.09, 0.72, 0.11);
  for (let sp = 0; sp < 6; sp++) {
    const sa = (sp / 6) * Math.PI * 2;
    const spoke = new THREE.Mesh(spokeGeo, castIron);
    spoke.position.set(1.15, Math.cos(sa) * 0.42, Math.sin(sa) * 0.42);
    spoke.rotation.x = -sa;
    g.add(spoke);
  }

  const boss = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.36, 0.24, 24), castIron);
  boss.rotation.z = Math.PI / 2;
  boss.position.x = 1.16;
  g.add(boss);

  const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.17, 0.68, 24), brushedSteel);
  shaft.rotation.z = Math.PI / 2;
  shaft.position.x = 1.45;
  g.add(shaft);

  const shaftKey = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.055, 0.08), darkIron);
  shaftKey.position.set(1.48, 0.17, 0);
  g.add(shaftKey);

  const termBox = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.52, 0.78), castIron);
  termBox.position.set(-0.08, 1.42, 0);
  g.add(termBox);

  const termLid = new THREE.Mesh(new THREE.BoxGeometry(1.04, 0.12, 0.86), darkIron);
  termLid.position.set(-0.08, 1.72, 0);
  g.add(termLid);

  const gland = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.28, 16), brushedSteel);
  gland.rotation.z = Math.PI / 2;
  gland.position.set(0.54, 1.4, 0.12);
  g.add(gland);

  const glandBrass = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.075, 0.08, 16), brassMat);
  glandBrass.rotation.z = Math.PI / 2;
  glandBrass.position.set(0.68, 1.4, 0.12);
  g.add(glandBrass);

  const foot1 = new THREE.Mesh(new THREE.BoxGeometry(1.85, 0.16, 0.34), castIron);
  foot1.position.set(0, -1.26, 0.95);
  g.add(foot1);
  const foot2 = foot1.clone();
  foot2.position.z = -0.95;
  g.add(foot2);

  g.scale.setScalar(scale);
  return g;
}

function buildImpeller(radius = 1.85) {
  const g = new THREE.Group();
  const steelMat = new THREE.MeshStandardMaterial({ color: 0xd4d9de, metalness: 0.94, roughness: 0.22, bumpMap: brushedTex, bumpScale: 0.012 });
  const goldEdgeMat = new THREE.MeshStandardMaterial({ color: 0xd4af5a, metalness: 0.9, roughness: 0.25 });
  const darkHole = new THREE.MeshStandardMaterial({ color: 0x0a0b0d, metalness: 0.2, roughness: 0.9 });

  const disc = new THREE.Mesh(new THREE.CylinderGeometry(radius, radius * 0.96, 0.14, 48), steelMat);
  disc.position.y = -0.08;
  g.add(disc);

  const hub = new THREE.Mesh(new THREE.CylinderGeometry(radius * 0.24, radius * 0.28, 0.34, 32), steelMat);
  hub.position.y = 0.08;
  g.add(hub);

  const bore = new THREE.Mesh(new THREE.CylinderGeometry(radius * 0.11, radius * 0.11, 0.38, 24), darkHole);
  bore.position.y = 0.09;
  g.add(bore);

  const keyway = new THREE.Mesh(new THREE.BoxGeometry(radius * 0.055, 0.39, radius * 0.09), darkHole);
  keyway.position.set(0, 0.09, radius * 0.11);
  g.add(keyway);

  for (let i = 0; i < 7; i++) {
    const vaneGroup = new THREE.Group();
    const shape = new THREE.Shape();
    const steps = 18, r0 = radius * 0.23, r1 = radius * 0.98, sweep = 1.15;
    shape.moveTo(r0, 0);
    for (let s = 0; s <= steps; s++) {
      const t = s / steps;
      const r = r0 + (r1 - r0) * t;
      const ang = t * sweep;
      shape.lineTo(Math.cos(ang) * r, Math.sin(ang) * r);
    }
    for (let s2 = steps; s2 >= 0; s2--) {
      const t2 = s2 / steps;
      const r2 = r0 + (r1 - r0) * t2;
      const ang2 = t2 * sweep + 0.055 * (1.1 - t2 * 0.4);
      shape.lineTo(Math.cos(ang2) * r2, Math.sin(ang2) * r2);
    }
    shape.closePath();

    const vaneGeo = new THREE.ExtrudeGeometry(shape, {
      depth: 0.24, bevelEnabled: true, bevelThickness: 0.014, bevelSize: 0.012, bevelSegments: 2
    });
    vaneGeo.rotateX(Math.PI / 2);
    const vane = new THREE.Mesh(vaneGeo, steelMat);
    vane.position.y = 0.14;
    vaneGroup.add(vane);

    const trim = new THREE.Mesh(new THREE.BoxGeometry(radius * 0.04, 0.02, radius * 0.18), goldEdgeMat);
    trim.position.set(Math.cos(sweep) * r1 * 0.92, 0.16, -Math.sin(sweep) * r1 * 0.92);
    vaneGroup.add(trim);

    vaneGroup.rotation.y = (i / 7) * Math.PI * 2;
    g.add(vaneGroup);
  }
  return g;
}

function buildPrecisionCaliper() {
  const g = new THREE.Group();
  const steelMat = new THREE.MeshStandardMaterial({ color: 0xc2c7cc, metalness: 0.92, roughness: 0.26 });
  const darkSteel = new THREE.MeshStandardMaterial({ color: 0x3a3f44, metalness: 0.85, roughness: 0.38 });
  const brassMat = new THREE.MeshStandardMaterial({ color: 0xd4af5a, metalness: 0.92, roughness: 0.24 });

  const armGeo = new THREE.BoxGeometry(0.18, 0.14, 1.5);
  const arm1 = new THREE.Mesh(armGeo, steelMat); arm1.position.set(-0.18, 0, 0); g.add(arm1);
  const arm2 = new THREE.Mesh(armGeo, steelMat); arm2.position.set(0.18, 0, 0); g.add(arm2);

  const pivot = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.52, 24), darkSteel);
  pivot.rotation.z = Math.PI / 2; pivot.position.set(0, 0.04, -0.55); g.add(pivot);

  const pinGeo = new THREE.CylinderGeometry(0.06, 0.06, 0.56, 16);
  const pin1 = new THREE.Mesh(pinGeo, steelMat);
  pin1.rotation.z = Math.PI / 2; pin1.position.set(0, 0.04, -0.55); g.add(pin1);

  const knobGeo = new THREE.CylinderGeometry(0.1, 0.1, 0.24, 20);
  const knob1 = new THREE.Mesh(knobGeo, steelMat);
  knob1.rotation.z = Math.PI / 2; knob1.position.set(0.34, 0.05, -0.18); g.add(knob1);
  const knob2 = knob1.clone(); knob2.position.set(-0.34, 0.05, -0.18); g.add(knob2);

  const jawGeo = new THREE.BoxGeometry(0.2, 0.18, 0.22);
  const jaw1 = new THREE.Mesh(jawGeo, brassMat); jaw1.position.set(-0.18, 0.01, 0.78); g.add(jaw1);
  const jaw2 = new THREE.Mesh(jawGeo, brassMat); jaw2.position.set(0.18, 0.01, 0.78); g.add(jaw2);

  const lever = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.12, 0.85), steelMat);
  lever.position.set(-0.42, 0.02, -0.95); lever.rotation.y = 0.35; g.add(lever);

  return g;
}

function buildIsometricBlockSystem() {
  const g = new THREE.Group();
  const slabTopMat = new THREE.MeshStandardMaterial({ color: 0xF2EFE6, roughness: 0.65, metalness: 0.05 });
  const slabSideMat = new THREE.MeshStandardMaterial({ color: 0xD9D4C5, roughness: 0.72, metalness: 0.05 });
  const slabDarkMat = new THREE.MeshStandardMaterial({ color: 0x1A1B18, roughness: 0.8, metalness: 0.1 });
  const goldMat = new THREE.MeshBasicMaterial({ color: 0xDFB85A });
  const greyLineMat = new THREE.LineBasicMaterial({ color: 0x4A4B44, transparent: true, opacity: 0.52 });
  const goldLineMat = new THREE.LineBasicMaterial({ color: 0xDFB85A, transparent: true, opacity: 0.78 });

  function addSlab(x: number, y: number, z: number, w: number, h: number, d: number, withGoldEdge: boolean) {
    const geo = new THREE.BoxGeometry(w, h, d);
    const mats = [slabSideMat, slabSideMat, slabTopMat, slabDarkMat, slabSideMat, slabSideMat];
    const m = new THREE.Mesh(geo, mats);
    m.position.set(x, y, z);
    g.add(m);

    const edges = new THREE.LineSegments(
      new THREE.EdgesGeometry(geo),
      new THREE.LineBasicMaterial({ color: withGoldEdge ? 0xDFB85A : 0x2B2C27, transparent: true, opacity: withGoldEdge ? 0.9 : 0.45 })
    );
    edges.position.set(x, y, z);
    g.add(edges);

    if (withGoldEdge) {
      const trim = new THREE.Mesh(new THREE.BoxGeometry(w + 0.02, 0.03, d + 0.02), goldMat);
      trim.position.set(x, y - h / 2, z);
      g.add(trim);
    }
  }

  addSlab(-3.6, 0.0, 0.2, 3.4, 0.22, 2.4, true);
  addSlab(-3.1, 0.34, 0.45, 2.1, 0.22, 1.4, true);
  addSlab(-2.6, 0.68, 0.65, 1.25, 0.2, 0.85, true);
  for (let s = 0; s < 4; s++) addSlab(-1.65 + s * 0.16, 0.18 + s * 0.16, 1.15, 0.45, 0.12, 0.65, true);
  for (let b = 0; b < 6; b++) {
    const bh = 0.35 + b * 0.16;
    const bar = new THREE.Mesh(new THREE.BoxGeometry(0.14, bh, 0.14), slabTopMat);
    bar.position.set(-3.9 + b * 0.24, 0.25 + bh / 2, -1.15);
    g.add(bar);
  }

  addSlab(3.2, 0.0, 0.0, 3.8, 0.24, 2.8, true);
  addSlab(2.9, 0.45, 0.2, 2.5, 0.22, 1.8, true);
  addSlab(3.1, 1.15, 0.1, 3.2, 0.24, 2.2, true);
  addSlab(3.35, 1.52, 0.35, 1.9, 0.24, 1.35, true);
  for (let st = 0; st < 6; st++) addSlab(2.1 + st * 0.16, 0.95 - st * 0.15, 0.85, 0.42, 0.11, 0.6, true);

  const p1 = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.48, 0.16), slabTopMat);
  p1.position.set(4.35, 1.82, -0.55); g.add(p1);
  const p2 = p1.clone(); p2.position.x = 4.58; g.add(p2);

  const gridPts: THREE.Vector3[] = [];
  for (let i = -12; i <= 12; i++) {
    gridPts.push(new THREE.Vector3(i * 1.1, -0.6, -10), new THREE.Vector3(i * 1.1, -0.6, 10));
    gridPts.push(new THREE.Vector3(-10, -0.6, i * 1.1), new THREE.Vector3(10, -0.6, i * 1.1));
  }
  g.add(new THREE.LineSegments(new THREE.BufferGeometry().setFromPoints(gridPts), greyLineMat));

  const goldPts = [
    new THREE.Vector3(-6.2, -0.5, -1), new THREE.Vector3(-6.2, 2.8, -1),
    new THREE.Vector3(-0.5, -0.5, 0), new THREE.Vector3(-0.5, 3.2, 0),
    new THREE.Vector3(-5.5, 0.15, -0.2), new THREE.Vector3(-1.2, 0.15, -0.2),
    new THREE.Vector3(0.8, 1.4, 0.1), new THREE.Vector3(5.4, 1.4, 0.1),
    new THREE.Vector3(2.1, -0.5, -0.9), new THREE.Vector3(2.1, 2.2, -0.9)
  ];
  g.add(new THREE.LineSegments(new THREE.BufferGeometry().setFromPoints(goldPts), goldLineMat));
  return g;
}

/* ---------- Scene builder result type ---------- */

interface SceneResult {
  scene: THREE.Scene;
  camera: THREE.Camera;
  type: SceneType;
  [key: string]: any;
}

/* ---------- Scene builders ---------- */

function createHomeScene(mobile: boolean): SceneResult {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x0B0A08);
  scene.fog = new THREE.FogExp2(0x0B0A08, 0.026);

  const cam = new THREE.PerspectiveCamera(36, 1, 0.1, 100);
  cam.position.set(0, 1.35, 8.6);
  cam.lookAt(1.25, 0.2, 0);

  const floor = new THREE.Mesh(
    new THREE.PlaneGeometry(42, 42),
    new THREE.MeshStandardMaterial({ map: slateTex, color: 0x232120, roughness: 0.78, metalness: 0.2 })
  );
  floor.rotation.x = -Math.PI / 2;
  floor.position.y = -1.38;
  scene.add(floor);

  const scale = mobile ? 0.7 : 1.12;
  const motor = buildIndustrialMotor(scale);
  motor.position.set(2.55, 0.12, -0.4);
  motor.rotation.y = -0.58;
  scene.add(motor);

  const scanRing = new THREE.Mesh(
    new THREE.RingGeometry(1.72, 1.76, 72),
    new THREE.MeshBasicMaterial({ color: 0xE3BA5B, transparent: true, opacity: 0.5, side: THREE.DoubleSide })
  );
  scanRing.rotation.x = -Math.PI / 2;
  scanRing.position.set(2.55, -1.35, -0.4);
  scene.add(scanRing);

  const shockRing = new THREE.Mesh(
    new THREE.RingGeometry(1.5, 1.62, 72),
    new THREE.MeshBasicMaterial({ color: 0xFF6B1A, transparent: true, opacity: 0, side: THREE.DoubleSide })
  );
  shockRing.rotation.x = -Math.PI / 2;
  shockRing.position.set(2.55, -1.34, -0.4);
  scene.add(shockRing);

  scene.add(new THREE.AmbientLight(0x2c2a26, 1.4));
  const keyWarm = new THREE.DirectionalLight(0xffe2b0, 2.6);
  keyWarm.position.set(-4, 6, 5);
  scene.add(keyWarm);
  const rimTop = new THREE.PointLight(0xffc46b, 26, 18);
  rimTop.position.set(1.5, 4.2, -2.2);
  scene.add(rimTop);
  const coolRim = new THREE.PointLight(0x6ba8ff, 16, 20);
  coolRim.position.set(5.5, 1.5, 2.5);
  scene.add(coolRim);

  return { scene, camera: cam, type: 'home', motor, scanRing, shockRing, rimTop };
}

function createPlatformScene(mobile: boolean): SceneResult {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x151614);

  const aspect = window.innerWidth / window.innerHeight;
  const d = mobile ? 7.2 : 5.6;
  const cam = new THREE.OrthographicCamera(-d * aspect, d * aspect, d, -d, 0.1, 100);
  cam.position.set(12, 9.5, 12);
  cam.lookAt(0, 0.4, 0);

  const isoSystem = buildIsometricBlockSystem();
  isoSystem.position.set(-0.4, -0.1, 0);
  scene.add(isoSystem);

  const pulseCubes: { mesh: THREE.Mesh; offset: number }[] = [];
  const cubeMat = new THREE.MeshBasicMaterial({ color: 0xDFB85A });
  for (let i = 0; i < 4; i++) {
    const pc = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.16, 0.16), cubeMat);
    scene.add(pc);
    pulseCubes.push({ mesh: pc, offset: i * 0.25 });
  }

  scene.add(new THREE.AmbientLight(0xffffff, 1.85));
  const dLight = new THREE.DirectionalLight(0xfff5e0, 1.4);
  dLight.position.set(6, 12, 8);
  scene.add(dLight);

  return { scene, camera: cam, type: 'platform', isoSystem, pulseCubes, isOrtho: true };
}

function createPricingScene(_mobile: boolean): SceneResult {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x0C0D0B);
  scene.fog = new THREE.FogExp2(0x0C0D0B, 0.032);

  const cam = new THREE.PerspectiveCamera(38, 1, 0.1, 100);
  cam.position.set(0, 2.8, 10.2);
  cam.lookAt(0, 0.5, 0);

  const group = new THREE.Group();

  const ironMat = new THREE.MeshStandardMaterial({ color: 0x242624, metalness: 0.82, roughness: 0.36 });
  const boneMat = new THREE.MeshStandardMaterial({ color: 0xEAE7DF, metalness: 0.1, roughness: 0.6 });
  const goldMat = new THREE.MeshStandardMaterial({ color: 0xE3BA5B, metalness: 0.88, roughness: 0.25, emissive: 0xE3BA5B, emissiveIntensity: 0.35 });
  const steelMat = new THREE.MeshStandardMaterial({ color: 0xC2C7CC, metalness: 0.9, roughness: 0.24 });

  const baseSlab = new THREE.Mesh(new THREE.BoxGeometry(2.7, 0.28, 2.0), ironMat);
  baseSlab.position.set(-3.1, -0.7, 0);
  group.add(baseSlab);
  const basePlate = new THREE.Mesh(new THREE.BoxGeometry(2.5, 0.06, 1.8), boneMat);
  basePlate.position.set(-3.1, -0.54, 0);
  group.add(basePlate);

  const midSlab = new THREE.Mesh(new THREE.BoxGeometry(3.1, 0.36, 2.2), steelMat);
  midSlab.position.set(0, 0.45, 0);
  group.add(midSlab);
  const midCap = new THREE.Mesh(new THREE.BoxGeometry(2.85, 0.1, 1.95), boneMat);
  midCap.position.set(0, 0.68, 0);
  group.add(midCap);
  const midGoldRing = new THREE.Mesh(new THREE.BoxGeometry(3.18, 0.04, 2.28), goldMat);
  midGoldRing.position.set(0, 0.28, 0);
  group.add(midGoldRing);

  const pillar = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 1.5, 24), goldMat);
  pillar.position.set(0, 1.35, 0);
  group.add(pillar);

  const topSlab = new THREE.Mesh(new THREE.BoxGeometry(1.85, 0.32, 1.55), ironMat);
  topSlab.position.set(3.05, 0.35, 0);
  group.add(topSlab);
  const topCap = new THREE.Mesh(new THREE.BoxGeometry(1.65, 0.18, 1.35), boneMat);
  topCap.position.set(3.05, 0.58, 0);
  group.add(topCap);

  const beamGeo = new THREE.BoxGeometry(1.0, 0.025, 0.05);
  const beam1 = new THREE.Mesh(beamGeo, goldMat);
  beam1.position.set(-1.55, 0.0, 0.4); beam1.rotation.z = 0.35; group.add(beam1);
  const beam2 = new THREE.Mesh(beamGeo, goldMat);
  beam2.position.set(1.55, 0.45, 0.4); beam2.rotation.z = -0.12; group.add(beam2);

  const grid = new THREE.GridHelper(22, 44, 0x2a2b26, 0x141512);
  grid.position.y = -1.35;
  group.add(grid);

  scene.add(group);

  scene.add(new THREE.AmbientLight(0xffffff, 1.1));
  const key = new THREE.DirectionalLight(0xfff2d6, 2.6);
  key.position.set(-4, 8, 6);
  scene.add(key);
  const midSpot = new THREE.PointLight(0xFFC86B, 24, 16);
  midSpot.position.set(0, 3.2, 2.5);
  scene.add(midSpot);

  return { scene, camera: cam, type: 'pricing', group, pillar, midSpot, midSlab };
}

function createCasesScene(mobile: boolean): SceneResult {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x141718);
  scene.fog = new THREE.FogExp2(0x141718, 0.026);

  const cam = new THREE.PerspectiveCamera(40, 1, 0.1, 100);
  cam.position.set(0, 6.2, 8.2);
  cam.lookAt(0, 0, 0);

  const slatePlane = new THREE.Mesh(
    new THREE.PlaneGeometry(32, 32),
    new THREE.MeshStandardMaterial({ map: slateTex, color: 0x9da2a6, roughness: 0.82, metalness: 0.16 })
  );
  slatePlane.rotation.x = -Math.PI / 2;
  slatePlane.position.y = -0.22;
  scene.add(slatePlane);

  const impeller = buildImpeller(mobile ? 1.2 : 1.85);
  impeller.position.set(-2.1, 0.05, 0.1);
  impeller.rotation.x = 0.14;
  scene.add(impeller);

  const ringColors = [0xE3BA5B, 0xE3BA5B, 0x5CA4FF, 0xFF453A];
  const categoryRings: THREE.Mesh[] = [];
  for (let r = 0; r < 4; r++) {
    const rad = 1.1 + r * 0.72;
    const ring = new THREE.Mesh(
      new THREE.TorusGeometry(rad, 0.025, 12, 90),
      new THREE.MeshStandardMaterial({ color: ringColors[r], metalness: 0.85, roughness: 0.25 })
    );
    ring.rotation.x = Math.PI / 2;
    ring.position.set(1.95, 0.02 + r * 0.03, 0.15);
    scene.add(ring);
    categoryRings.push(ring);
  }

  const pipGeo = new THREE.SphereGeometry(0.075, 12, 12);
  const pips: { mesh: THREE.Mesh; ang: number; rad: number; ringIdx: number; speed: number }[] = [];
  const pipCount = mobile ? 20 : 50;
  for (let i = 0; i < pipCount; i++) {
    const ringIdx = i < 15 ? 0 : (i < 30 ? 1 : (i < 42 ? 2 : 3));
    const ang = Math.random() * Math.PI * 2;
    const rad2 = 1.1 + ringIdx * 0.72;
    const pipMat = new THREE.MeshBasicMaterial({ color: 0xF5D27A });
    pipMat.color.setHex(ringColors[ringIdx]);
    const pip = new THREE.Mesh(pipGeo, pipMat);
    pip.position.set(1.95 + Math.cos(ang) * rad2, 0.12, 0.15 + Math.sin(ang) * rad2);
    scene.add(pip);
    pips.push({ mesh: pip, ang, rad: rad2, ringIdx, speed: 0.15 + Math.random() * 0.25 });
  }

  const bridge = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.04, 0.12), new THREE.MeshStandardMaterial({ color: 0xC2C7CC, metalness: 0.9, roughness: 0.25 }));
  bridge.position.set(0.05, 0.04, 0.15);
  scene.add(bridge);

  scene.add(new THREE.AmbientLight(0xffffff, 1.0));
  const key = new THREE.DirectionalLight(0xfff4e2, 2.9);
  key.position.set(-5, 9, 4);
  scene.add(key);
  const fill = new THREE.PointLight(0x5CA4FF, 14, 20);
  fill.position.set(3.5, 3, -2);
  scene.add(fill);

  return { scene, camera: cam, type: 'cases', impeller, categoryRings, pips };
}

function createAuditScene(mobile: boolean): SceneResult {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x101213);
  scene.fog = new THREE.FogExp2(0x101213, 0.025);

  const cam = new THREE.PerspectiveCamera(38, 1, 0.1, 100);
  cam.position.set(0, 4.4, 9.4);
  cam.lookAt(0.5, 0.1, 0);

  const slatePlane = new THREE.Mesh(
    new THREE.PlaneGeometry(32, 32),
    new THREE.MeshStandardMaterial({ map: slateTex, color: 0x9da2a6, roughness: 0.84, metalness: 0.14 })
  );
  slatePlane.rotation.x = -Math.PI / 2;
  slatePlane.position.y = -0.3;
  scene.add(slatePlane);

  const drumGroup = new THREE.Group();
  const steelMat = new THREE.MeshStandardMaterial({ color: 0xD4D9DE, metalness: 0.94, roughness: 0.2, bumpMap: brushedTex, bumpScale: 0.014 });
  const goldMat = new THREE.MeshStandardMaterial({ color: 0xE3BA5B, metalness: 0.9, roughness: 0.24 });

  const drum = new THREE.Mesh(new THREE.CylinderGeometry(0.85, 0.85, 0.85, 36), steelMat);
  drumGroup.add(drum);

  for (let d = 0; d < 14; d++) {
    const a = (d / 14) * Math.PI * 2;
    const groove = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.88, 0.1), goldMat);
    groove.position.set(Math.cos(a) * 0.87, 0, Math.sin(a) * 0.87);
    groove.rotation.y = -a;
    drumGroup.add(groove);
  }
  drumGroup.position.set(-1.65, 0.35, 0.1);
  scene.add(drumGroup);

  const caliper = buildPrecisionCaliper();
  caliper.position.set(1.55, 0.2, 0.05);
  caliper.rotation.y = 0.42;
  caliper.scale.setScalar(mobile ? 1.0 : 1.28);
  scene.add(caliper);

  const laserGeo = new THREE.BufferGeometry().setFromPoints([
    new THREE.Vector3(-0.65, 0.36, 0.1), new THREE.Vector3(0.95, 0.26, 0.28)
  ]);
  const laserLine = new THREE.Line(laserGeo, new THREE.LineBasicMaterial({ color: 0x5CA4FF, transparent: true, opacity: 0.85 }));
  scene.add(laserLine);

  scene.add(new THREE.AmbientLight(0xffffff, 0.95));
  const key = new THREE.DirectionalLight(0xfff5e4, 3.1);
  key.position.set(-5, 9, 5);
  scene.add(key);
  const warm = new THREE.PointLight(0xFFC86B, 18, 20);
  warm.position.set(0.5, 3, 2);
  scene.add(warm);

  return { scene, camera: cam, type: 'audit', drumGroup, caliper, laserLine };
}

const sceneBuilders: Record<SceneType, (mobile: boolean) => SceneResult> = {
  home: createHomeScene,
  platform: createPlatformScene,
  pricing: createPricingScene,
  cases: createCasesScene,
  audit: createAuditScene,
};

export function Scene3D({ sceneType, reducedMotion, mobile }: Scene3DProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [renderer, setRenderer] = useState<THREE.WebGLRenderer | null>(null);
  const [activeScene, setActiveScene] = useState<SceneResult | null>(null);
  const clockRef = useRef(new THREE.Clock());
  const pointerRef = useRef({ x: 0, y: 0, tx: 0, ty: 0 });
  const pointerStrengthRef = useRef(1.0);
  const pulseRef = useRef(1.0);
  const rafRef = useRef<number>(0);

  const resizeScene = useCallback(() => {
    if (!renderer || !activeScene) return;
    const w = window.innerWidth;
    const h = window.innerHeight;
    renderer.setSize(w, h, false);

    if (activeScene.isOrtho) {
      const aspect = w / h;
      const d = mobile ? 7.2 : 5.6;
      const cam = activeScene.camera as THREE.OrthographicCamera;
      cam.left = -d * aspect;
      cam.right = d * aspect;
      cam.top = d;
      cam.bottom = -d;
      cam.updateProjectionMatrix();
    } else {
      const cam = activeScene.camera as THREE.PerspectiveCamera;
      cam.aspect = w / h;
      cam.updateProjectionMatrix();
    }
  }, [renderer, activeScene, mobile]);

  const animate = useCallback(() => {
    rafRef.current = requestAnimationFrame(animate);
    if (!renderer || !activeScene) return;

    const t = clockRef.current.getElapsedTime();
    pointerRef.current.x += (pointerRef.current.tx - pointerRef.current.x) * 0.055;
    pointerRef.current.y += (pointerRef.current.ty - pointerRef.current.y) * 0.055;
    pointerStrengthRef.current *= 0.96;
    pulseRef.current *= 0.93;

    if (reducedMotion) {
      renderer.render(activeScene.scene, activeScene.camera);
      return;
    }

    if (activeScene.type === 'home') {
      const s = activeScene as any;
      s.motor.rotation.y = -0.58 + pointerRef.current.x * 0.14;
      s.motor.rotation.x = -pointerRef.current.y * 0.07;
      s.scanRing.scale.setScalar(1 + Math.sin(t * 2.0) * 0.02);
      s.shockRing.scale.setScalar(1 + (1 - pulseRef.current) * 1.6);
      s.shockRing.material.opacity = pulseRef.current * 0.8;
      s.rimTop.intensity = 26 + Math.sin(t * 2.1) * 4 + pulseRef.current * 30;

      s.camera.position.x += (pointerRef.current.x * 0.55 - s.camera.position.x) * 0.03;
      s.camera.position.y += (1.35 + pointerRef.current.y * 0.3 - s.camera.position.y) * 0.03;
      s.camera.lookAt(1.25, 0.2, 0);
    }

    if (activeScene.type === 'platform') {
      const s = activeScene as any;
      s.isoSystem.rotation.y = Math.sin(t * 0.22) * 0.035 + pointerRef.current.x * 0.12;
      s.isoSystem.rotation.x = pointerRef.current.y * 0.07;
      s.isoSystem.position.y = -0.1 + Math.sin(t * 1.1) * 0.06;

      s.pulseCubes.forEach((pc: { mesh: THREE.Mesh; offset: number }) => {
        const p = (t * 0.3 + pc.offset) % 1;
        pc.mesh.position.set(-3.2 + p * 6.4, 0.45 + Math.sin(p * Math.PI) * 0.85, 0.45);
        pc.mesh.scale.setScalar(0.7 + 0.4 * Math.sin(p * Math.PI));
      });
    }

    if (activeScene.type === 'pricing') {
      const s = activeScene as any;
      s.group.rotation.y = Math.sin(t * 0.35) * 0.08 + pointerRef.current.x * 0.16;
      s.group.position.y = Math.sin(t * 1.1) * 0.08;
      s.pillar.scale.y = 1 + Math.sin(t * 2.4) * 0.08 + pulseRef.current * 0.35;
      s.midSpot.intensity = 24 + Math.sin(t * 2.0) * 5;

      s.camera.position.x += (pointerRef.current.x * 0.75 - s.camera.position.x) * 0.03;
      s.camera.position.y += (2.8 + pointerRef.current.y * 0.35 - s.camera.position.y) * 0.03;
      s.camera.lookAt(0, 0.5, 0);
    }

    if (activeScene.type === 'cases') {
      const s = activeScene as any;
      s.impeller.rotation.y = t * 0.28 + pulseRef.current * 0.5;
      s.categoryRings.forEach((r: THREE.Mesh, idx: number) => {
        r.rotation.z = t * (0.1 + idx * 0.04) * (idx % 2 === 0 ? 1 : -1);
      });
      s.pips.forEach((p: { ang: number; rad: number; speed: number; mesh: THREE.Mesh }) => {
        const a = p.ang + t * p.speed;
        p.mesh.position.x = 1.95 + Math.cos(a) * p.rad;
        p.mesh.position.z = 0.15 + Math.sin(a) * p.rad;
      });
      s.camera.position.x += (pointerRef.current.x * 0.75 - s.camera.position.x) * 0.03;
      s.camera.position.y += (6.2 + pointerRef.current.y * 0.35 - s.camera.position.y) * 0.03;
      s.camera.lookAt(0, 0, 0);
    }

    if (activeScene.type === 'audit') {
      const s = activeScene as any;
      s.drumGroup.rotation.y = t * 0.32;
      s.caliper.position.x = 1.55 + Math.sin(t * 1.4) * 0.06 - pulseRef.current * 0.1;
      s.laserLine.material.opacity = 0.55 + 0.4 * Math.sin(t * 2.8);
      s.camera.position.x += (pointerRef.current.x * 0.7 - s.camera.position.x) * 0.03;
      s.camera.position.y += (4.4 + pointerRef.current.y * 0.3 - s.camera.position.y) * 0.03;
      s.camera.lookAt(0.5, 0.1, 0);
    }

    renderer.render(activeScene.scene, activeScene.camera);
  }, [renderer, activeScene, reducedMotion, mobile]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const r = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: false, powerPreference: 'high-performance' });
    r.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
    r.setSize(window.innerWidth, window.innerHeight);
    r.setClearColor(0x0B0A08, 1);

    const builder = sceneBuilders[sceneType];
    const built = builder(mobile);
    setActiveScene(built);
    setRenderer(r);

    let lenisInstance: Lenis | null = null;
    if (!reducedMotion && typeof window !== 'undefined' && (window as any).Lenis) {
      lenisInstance = new Lenis({ duration: 1.15, smoothWheel: true, wheelMultiplier: 0.9 });
      (function raf(time: number) {
        lenisInstance!.raf(time);
        rafRef.current = requestAnimationFrame(raf);
      })(0);
    }

    const handleResize = () => resizeScene();
    window.addEventListener('resize', handleResize);
    window.addEventListener('pointermove', (e: PointerEvent) => {
      pointerRef.current.tx = (e.clientX / window.innerWidth) * 2 - 1;
      pointerRef.current.ty = -(e.clientY / window.innerHeight) * 2 + 1;
      pointerStrengthRef.current = 1.0;
    }, { passive: true });
    window.addEventListener('pointerdown', () => {
      pulseRef.current = 1.0;
      if (!activeScene) return;
      const s = activeScene as any;
      if (s.type === 'pricing' && s.midSlab) {
        s.midSlab.scale.set(1.04, 1.25, 1.04);
        setTimeout(() => {
          if (activeScene && (activeScene as any).midSlab) (activeScene as any).midSlab.scale.set(1, 1, 1);
        }, 180);
      }
      if (s.type === 'audit' && s.caliper) {
        s.caliper.scale.setScalar(1.36);
        setTimeout(() => {
          if (activeScene && (activeScene as any).caliper) (activeScene as any).caliper.scale.setScalar(1.28);
        }, 180);
      }
    }, { passive: true });

    rafRef.current = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(rafRef.current);
      window.removeEventListener('resize', handleResize);
      r.dispose();
      setRenderer(null);
      setActiveScene(null);
      if (lenisInstance) lenisInstance.destroy();
    };
  }, [sceneType, reducedMotion, mobile, resizeScene, animate]);

  return (
    <div className="scene3d-wrapper" style={{ position: 'fixed', inset: 0, zIndex: 0, touchAction: 'pan-y' }}>
      <canvas ref={canvasRef} className="scene3d-canvas" aria-hidden="true" />
    </div>
  );
}

export default Scene3D;
