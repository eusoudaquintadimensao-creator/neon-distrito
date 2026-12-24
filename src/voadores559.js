// voadores559.js — 10 Carros Voadores Futuristas + 15 Corridas Aéreas Exclusivas do Neon Distrito 2088
// Geometria e materiais compartilhados, InstancedMesh para pads e tráfego aéreo, zero texturas novas,
// zero luzes dinâmicas, zero rAF próprio, 100% DOM API (sem innerHTML/eval), saves validados com FNV-1a.
// Lazy-load após Jogar via src/t483.js (0 KB no download inicial).
import * as THREE from 'three';
import { BOXES, WATER_Y, surfaceY, walkable, HOOKS } from './world.js';
import { heliCollide, AIRSPACE, deckInfo } from './heli.js';
import { clamp, lerp } from './util.js';
import { TOWERS_2088 } from './torres2088.js';

function fnv1a(str) {
  let h = 0x811c9dc5;
  for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 0x01000193); }
  return (h >>> 0).toString(16).padStart(8, '0');
}
function makeEl(tag, cls, text) {
  const el = document.createElement(tag);
  if (cls) el.className = cls;
  if (text != null) el.textContent = String(text);
  return el;
}

const V559_OWN_KEYS = new Set(['KeyF', 'KeyK', 'KeyV', 'KeyR', 'KeyH', 'KeyJ', 'KeyL']); // ACDM-80
const STORE_KEY = 'voadores559_v1';
const SHOW_INV = 11, HIDE_INV = 16;

// ---- 10 CARROS VOADORES FUTURISTAS ORIGINAIS (ZERO MARCAS) ----
export const FLYING_CARS_559 = [
  { id: 'nebula-vx1', name: 'Nébula VX-1', tag: 'Asas Gaivota · 4 Jatos Ventrais', style: 'gull', body: 0x00e5ff, trim: 0x111a2c, neon: 0x67f8ff, flame: 0x00e5ff, hex: '#00e5ff', maxSpd: 54, pad: [308, -60], padName: 'Praça Orla Sul' },
  { id: 'solaris-88', name: 'Solaris Hyper-88', tag: 'Dourado Solar · Duplo Aerofólio', style: 'delta', body: 0xffc42e, trim: 0x1b1610, neon: 0xffe47a, flame: 0xff9500, hex: '#ffc42e', maxSpd: 56, pad: [252, -135], padName: 'Esplanada Central' },
  { id: 'prisma-pulse', name: 'Prisma Pulse GT', tag: 'Anéis Gravitacionais · Cupê Baixo', style: 'ring', body: 0xff2ec4, trim: 0x191026, neon: 0xff7ae0, flame: 0xff3fa8, hex: '#ff2ec4', maxSpd: 55, pad: [220, -240], padName: 'Av. Holofote' },
  { id: 'kripton-stratos', name: 'Kripton Stratos', tag: 'Delta Recortada · Cauda em V', style: 'split', body: 0x22ff88, trim: 0x0f1f1a, neon: 0x88ffc0, flame: 0x22ffaa, hex: '#22ff88', maxSpd: 55, pad: [348, -280], padName: 'Marina Norte' },
  { id: 'ion-tempestade', name: 'Íon Tempestade', tag: 'Corrida Larga · Difusor Quádruplo', style: 'razor', body: 0x2f7dff, trim: 0x0f172a, neon: 0x7cb8ff, flame: 0x4da6ff, hex: '#2f7dff', maxSpd: 57, pad: [312, 165], padName: 'Largo do Farol' },
  { id: 'fenix-rubi', name: 'Fênix Rubi-X', tag: 'Flecha Negativa · Turbina Central', style: 'arrow', body: 0xff2a4b, trim: 0x1e0e14, neon: 0xff8095, flame: 0xff5522, hex: '#ff2a4b', maxSpd: 58, pad: [355, -390], padName: 'Orla Norte' },
  { id: 'lumen-mirage', name: 'Lúmen Mirage', tag: 'Pérola Futurista · Dossel 360°', style: 'bubble', body: 0xe8f4ff, trim: 0x1a2638, neon: 0x29f0ff, flame: 0x66f0ff, hex: '#8be9ff', maxSpd: 53, pad: [140, -180], padName: 'Alameda Cristal' },
  { id: 'vortice-ametista', name: 'Vórtice Ametista', tag: 'Asas Empilhadas · Barra LED', style: 'biplane', body: 0xa855f7, trim: 0x1a102e, neon: 0xd8a8ff, flame: 0xc066ff, hex: '#b870ff', maxSpd: 55, pad: [175, 90], padName: 'Distrito Sul' },
  { id: 'ambar-cometa', name: 'Âmbar Cometa', tag: 'Muscle Aéreo · Pós-Combustor Duplo', style: 'muscle', body: 0xff7a18, trim: 0x21140c, neon: 0xffb86c, flame: 0xff6600, hex: '#ff8a33', maxSpd: 56, pad: [375, 35], padName: 'Píer Leste' },
  { id: 'tita-horizonte', name: 'Titã Horizonte', tag: 'Hyper-GT 6 Jatos · Estabilizador', style: 'hex', body: 0x94a3b8, trim: 0x0f172a, neon: 0x22ffd8, flame: 0x33ffd8, hex: '#6ee7d8', maxSpd: 58, pad: [-120, -120], padName: 'Mirante Oeste' },
];

// ---- 15 CORRIDAS AÉREAS EXCLUSIVAS DE CARROS VOADORES (DISTINTAS DAS 20 AEROCORRIDAS E AVIÕES) ----
export const FLYING_RACES_559 = [
  { id: 'fv01', laps: 6, num: 1, name: 'Circuito Antigravidade Sul', zone: 'Orla Sul', diff: 'Fácil', prizes: [1200, 750, 420], r: 12, color: 0x00e5ff, pts: [[310, 42, 180], [345, 52, 80], [360, 60, -25], [330, 54, -120], [270, 58, -90], [250, 50, 20], [275, 46, 120], [305, 44, 175]] },
  { id: 'fv02', laps: 6, num: 2, name: 'Corredor Ciano da Holofote', zone: 'Av. Holofote', diff: 'Fácil', prizes: [1350, 850, 480], r: 12, color: 0x29f0ff, pts: [[230, 68, -260], [230, 76, -150], [230, 82, -40], [230, 76, 70], [160, 86, 110], [140, 80, -10], [150, 74, -140], [195, 70, -240]] },
  { id: 'fv03', laps: 5, num: 3, name: 'Anel dos Arranha-Céus Leste', zone: 'Centro Leste', diff: 'Médio', prizes: [1500, 950, 540], r: 12, color: 0xffc42e, pts: [[260, 95, -200], [315, 108, -260], [350, 118, -170], [340, 112, -50], [290, 105, 40], [210, 112, 20], [185, 116, -90], [210, 104, -185], [255, 98, -205]] },
  { id: 'fv04', laps: 6, num: 4, name: 'Rota das Nuvens da Marina', zone: 'Marina Lúmen', diff: 'Fácil', prizes: [1400, 880, 500], r: 12, color: 0x22ff88, pts: [[360, 55, -290], [420, 68, -360], [470, 78, -270], [460, 70, -150], [415, 62, -90], [370, 66, -175], [355, 60, -245], [360, 56, -285]] },
  { id: 'fv05', laps: 4, num: 5, name: 'Slalom Relâmpago da Baía', zone: 'Baía Central', diff: 'Médio', prizes: [1600, 1000, 560], r: 12, color: 0xff2ec4, pts: [[440, 48, 200], [500, 62, 110], [445, 72, 10], [515, 68, -90], [450, 64, -190], [510, 58, -280], [430, 52, -230], [420, 48, -60], [435, 48, 130]] },
  { id: 'fv06', laps: 4, num: 6, name: 'Espiral Estratosférica Norte', zone: 'Setor Norte', diff: 'Médio', prizes: [1750, 1100, 620], r: 12, color: 0xa855f7, pts: [[280, 75, -420], [350, 98, -470], [400, 122, -410], [360, 146, -340], [280, 168, -360], [240, 188, -430], [300, 160, -490], [355, 125, -455], [295, 90, -425]] },
  { id: 'fv07', laps: 7, num: 7, name: 'Trilha Supersônica do Píer', zone: 'Píer & Costa Leste', diff: 'Fácil', prizes: [1450, 920, 520], r: 12, color: 0xff7a18, pts: [[385, 40, 50], [455, 50, 50], [530, 58, 10], [555, 54, -95], [495, 48, -165], [415, 44, -125], [390, 42, -35], [385, 40, 40]] },
  { id: 'fv08', laps: 5, num: 8, name: 'Circuito Prisma de Alta Altitude', zone: 'Céu Central 160m+', diff: 'Difícil', prizes: [1900, 1200, 680], r: 12, color: 0x67f8ff, pts: [[180, 168, -180], [280, 185, -240], [340, 200, -140], [310, 212, -10], [210, 205, 80], [110, 195, 30], [80, 182, -90], [120, 174, -175], [175, 170, -185]] },
  { id: 'fv09', laps: 4, num: 9, name: 'Desafio Horizonte Oeste', zone: 'Distrito Oeste', diff: 'Médio', prizes: [1800, 1150, 640], r: 12, color: 0x2f7dff, pts: [[-110, 88, -130], [-195, 102, -210], [-240, 114, -100], [-210, 108, 30], [-130, 98, 110], [-40, 95, 50], [-30, 102, -65], [-75, 94, -135], [-108, 90, -132]] },
  { id: 'fv10', laps: 7, num: 10, name: 'Copa Vórtice do Farol', zone: 'Ponta do Farol', diff: 'Fácil', prizes: [1550, 980, 550], r: 12, color: 0xff2a4b, pts: [[315, 52, 195], [385, 68, 250], [450, 82, 195], [440, 74, 105], [370, 66, 75], [300, 60, 110], [285, 55, 165], [312, 52, 192]] },
  { id: 'fv11', laps: 5, num: 11, name: 'Expresso Turbinado das Pontes', zone: 'Pontes & Canais', diff: 'Médio', prizes: [1850, 1180, 660], r: 12, color: 0x22ffd8, pts: [[160, 65, -360], [260, 78, -370], [365, 86, -330], [410, 74, -220], [360, 66, -110], [250, 72, -130], [165, 80, -205], [140, 74, -295], [158, 66, -355]] },
  { id: 'fv12', laps: 3, num: 12, name: 'Circuito Nebulosa 2088', zone: 'Anel Perimetral', diff: 'Difícil', prizes: [2100, 1320, 740], r: 12, color: 0xd8a8ff, pts: [[320, 128, -380], [440, 142, -260], [460, 148, -60], [390, 136, 150], [220, 132, 210], [60, 138, 130], [-40, 144, -40], [-10, 140, -230], [130, 134, -360], [310, 130, -382]] },
  { id: 'fv13', laps: 3, num: 13, name: 'Grande Zigue-Zague Neon', zone: 'Zigue-Zague Aéreo', diff: 'Médio', prizes: [1950, 1240, 700], r: 12, color: 0xffb86c, pts: [[120, 115, 180], [240, 126, 120], [135, 134, 40], [265, 142, -30], [145, 138, -120], [275, 130, -210], [160, 122, -290], [95, 118, -140], [115, 116, 60]] },
  { id: 'fv14', laps: 4, num: 14, name: 'Ascensão Titânica 260m', zone: 'Subida Espiral', diff: 'Difícil', prizes: [2200, 1400, 780], r: 12, color: 0xffe47a, pts: [[290, 80, -80], [360, 115, -140], [340, 150, -230], [240, 185, -245], [165, 218, -180], [185, 245, -85], [275, 265, -45], [350, 230, -110], [315, 155, -105]] },
  { id: 'fv15', laps: 4, num: 15, name: 'Grande Prêmio Hipervoo 2088', zone: 'Volta Completa Metrópole', diff: 'Lendário', prizes: [2600, 1650, 920], r: 13, color: 0x00f5d4, pts: [[340, 110, 160], [450, 130, 30], [460, 150, -180], [350, 172, -360], [170, 186, -420], [-20, 178, -320], [-140, 162, -140], [-90, 148, 80], [90, 134, 210], [325, 115, 170]] },
];

// ---- CORREDORES DE TRÁFEGO AÉREO MULTI-ALTITUDE ----
const TRAFFIC_CORRIDORS = [
  { alt: 58, spd: 26, pts: [[380, -340], [420, 180], [210, 210], [190, -340]] },
  { alt: 92, spd: 31, pts: [[280, -400], [460, -220], [440, 140], [140, 160], [80, -240]] },
  { alt: 128, spd: 35, pts: [[-120, -300], [320, -360], [470, -40], [330, 220], [-80, 170]] },
  { alt: 168, spd: 38, pts: [[360, 240], [-140, 200], [-180, -260], [280, -420], [480, -120]] },
  { alt: 212, spd: 42, pts: [[-60, -380], [410, -360], [500, 80], [180, 260], [-160, 60]] },
];

// ---- VALIDAÇÃO DE ALTURA LIVRE DE PRÉDIOS, 8 TORRES 2088 E PONTE ----
function buildingTopAt(x, z, margin) {
  let top = Math.max(surfaceY(x, z), WATER_Y + 2);
  const dk = deckInfo(x, z);
  if (dk && dk.top > top) top = dk.top;
  for (let i = 0; i < BOXES.length; i++) {
    const b = BOXES[i];
    if (b.boatOnly) continue;
    if (x >= b.x0 - margin && x <= b.x1 + margin && z >= b.z0 - margin && z <= b.z1 + margin) {
      if (b.h > top) top = b.h;
    }
  }
  for (let i = 0; i < TOWERS_2088.length; i++) {
    const tw = TOWERS_2088[i];
    const d = Math.hypot(x - tw.x, z - tw.z);
    if (d < 34 + margin) {
      const th = (tw.height || 460) + 18;
      if (th > top) top = th;
    }
  }
  return top;
}

function clearPoint(x, y, z, margin) {
  const minClear = buildingTopAt(x, z, margin) + margin + 8;
  return [x, Math.max(y, minClear), z];
}

function clearRouteWaypoints(rawPts, margin, closed = false) {
  const pts = rawPts.map(([x, y, z]) => clearPoint(x, y, z, margin));
  const segCount = closed ? pts.length : pts.length - 1;
  for (let pass = 0; pass < 3; pass++) {
    for (let i = 0; i < segCount; i++) {
      const a = pts[i], b = pts[(i + 1) % pts.length];
      const dist = Math.hypot(b[0] - a[0], b[2] - a[2]);
      const steps = Math.max(4, Math.ceil(dist / 10));
      let req = 0;
      for (let k = 0; k <= steps; k++) {
        const u = k / steps;
        const sx = lerp(a[0], b[0], u), sz = lerp(a[2], b[2], u), sy = lerp(a[1], b[1], u);
        const need = buildingTopAt(sx, sz, Math.max(10, margin * 0.65)) + 10;
        if (need > sy && need > req) req = need;
      }
      if (req > 0) {
        if (a[1] < req) a[1] = req;
        if (b[1] < req) b[1] = req;
      }
    }
  }
  return pts;
}

function clearPadPos(x, z) {
  let px = x, pz = z;
  for (let step = 0; step < 12; step++) {
    const p = { x: px, z: pz };
    const hit = heliCollide(p, 5.0, surfaceY(px, pz) + 1.5);
    if (!hit) break;
    px = p.x + hit.x * 2;
    pz = p.z + hit.z * 2;
  }
  return [px, pz];
}

function towerCollide(pos, r, y) {
  for (let i = 0; i < TOWERS_2088.length; i++) {
    const tw = TOWERS_2088[i];
    const th = (tw.height || 460) + 10;
    if (y > th) continue;
    const dx = pos.x - tw.x, dz = pos.z - tw.z;
    const minD = 26 + r;
    const d = Math.hypot(dx, dz);
    if (d < minD) {
      const nx = d > 1e-4 ? dx / d : 1, nz = d > 1e-4 ? dz / d : 0;
      pos.x = tw.x + nx * minD;
      pos.z = tw.z + nz * minD;
      return { x: nx, z: nz };
    }
  }
  return null;
}

// ---- CACHE DE GEOMETRIAS E MATERIAIS COMPARTILHADOS (0 TEXTURAS) ----
let SHARED = null;
function getShared() {
  if (SHARED) return SHARED;
  SHARED = {
    geo: {
      hull: new THREE.BoxGeometry(2.1, 0.56, 4.7),
      nose: new THREE.BoxGeometry(1.75, 0.38, 1.35),
      cabin: new THREE.BoxGeometry(1.56, 0.54, 2.05),
      wingFlat: new THREE.BoxGeometry(4.4, 0.12, 1.45),
      wingDelta: new THREE.BoxGeometry(4.8, 0.12, 2.0),
      wingNarrow: new THREE.BoxGeometry(3.8, 0.12, 1.05),
      fin: new THREE.BoxGeometry(0.14, 0.72, 1.2),
      spoiler: new THREE.BoxGeometry(2.3, 0.1, 0.42),
      ringSide: new THREE.TorusGeometry(0.62, 0.11, 8, 16),
      thruster: new THREE.CylinderGeometry(0.24, 0.3, 0.45, 10).rotateX(Math.PI / 2),
      vJet: new THREE.CylinderGeometry(0.22, 0.28, 0.22, 8),
      neonBar: new THREE.BoxGeometry(2.05, 0.09, 0.16),
      neonSide: new THREE.BoxGeometry(0.09, 0.12, 3.8),
      flameRearOut: new THREE.ConeGeometry(0.32, 2.35, 8).rotateX(-Math.PI / 2).translate(0, 0, -1.18),
      flameRearIn: new THREE.ConeGeometry(0.16, 1.55, 8).rotateX(-Math.PI / 2).translate(0, 0, -0.78),
      flameUnderOut: new THREE.ConeGeometry(0.28, 1.65, 8).rotateX(Math.PI).translate(0, -0.82, 0),
      flameUnderIn: new THREE.ConeGeometry(0.15, 1.05, 8).rotateX(Math.PI).translate(0, -0.52, 0),
      padRing: new THREE.RingGeometry(3.0, 3.8, 24).rotateX(-Math.PI / 2),
      trafficBody: new THREE.BoxGeometry(1.9, 0.52, 4.2),
      trafficGlow: new THREE.BoxGeometry(2.0, 0.12, 0.35),
      raceRing: new THREE.TorusGeometry(1, 0.048, 10, 28),
      guideArrow: new THREE.ConeGeometry(0.95, 2.4, 6).rotateX(Math.PI / 2),
    },
    mat: {
      dark: new THREE.MeshStandardMaterial({ color: 0x182235, emissive: 0x091122, emissiveIntensity: 0.35, roughness: 0.45, metalness: 0.6 }),
      glass: new THREE.MeshStandardMaterial({ color: 0x224468, emissive: 0x0c2848, emissiveIntensity: 0.45, roughness: 0.12, metalness: 0.8, transparent: true, opacity: 0.84 }),
      metal: new THREE.MeshStandardMaterial({ color: 0x9fb3c8, emissive: 0x1e2c3d, emissiveIntensity: 0.25, roughness: 0.25, metalness: 0.75 }),
      flameCore: new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.96, toneMapped: false }),
      flameOrange: new THREE.MeshBasicMaterial({ color: 0xff7b00, transparent: true, opacity: 0.9, toneMapped: false }),
      paint: new Map(),
      neon: new Map(),
      flame: new Map(),
    },
  };
  return SHARED;
}

function getPaintMat(hex) {
  const m = getShared().mat.paint;
  if (!m.has(hex)) m.set(hex, new THREE.MeshStandardMaterial({ color: hex, emissive: hex, emissiveIntensity: 0.36, roughness: 0.28, metalness: 0.45 }));
  return m.get(hex);
}
function getNeonMat(hex) {
  const m = getShared().mat.neon;
  if (!m.has(hex)) m.set(hex, new THREE.MeshBasicMaterial({ color: hex, toneMapped: false }));
  return m.get(hex);
}
function getFlameMat(hex) {
  const m = getShared().mat.flame;
  if (!m.has(hex)) m.set(hex, new THREE.MeshBasicMaterial({ color: hex, transparent: true, opacity: 0.88, toneMapped: false }));
  return m.get(hex);
}

function buildFlyingCarMesh(spec, withFlames) {
  const S = getShared();
  const G = S.geo, M = S.mat;
  const paintM = getPaintMat(spec.body);
  const trimM = getPaintMat(spec.trim);
  const neonM = getNeonMat(spec.neon);
  const g = new THREE.Group();

  const hull = new THREE.Mesh(G.hull, paintM); hull.position.set(0, 0.72, 0); g.add(hull);
  const nose = new THREE.Mesh(G.nose, paintM); nose.position.set(0, 0.62, 2.55); nose.rotation.x = 0.08; g.add(nose);
  const cab = new THREE.Mesh(G.cabin, M.glass); cab.position.set(0, 1.12, 0.25); g.add(cab);

  if (spec.style === 'gull') {
    const w = new THREE.Mesh(G.wingFlat, trimM); w.position.set(0, 0.76, -0.35); g.add(w);
    for (const sx of [-1, 1]) { const f = new THREE.Mesh(G.fin, paintM); f.position.set(sx * 2.15, 1.05, -0.5); f.rotation.z = -sx * 0.35; g.add(f); }
  } else if (spec.style === 'delta') {
    const w = new THREE.Mesh(G.wingDelta, paintM); w.position.set(0, 0.66, -0.75); g.add(w);
    const sp = new THREE.Mesh(G.spoiler, neonM); sp.position.set(0, 1.24, -2.05); g.add(sp);
  } else if (spec.style === 'ring') {
    for (const sx of [-1, 1]) {
      const rg = new THREE.Mesh(G.ringSide, neonM); rg.position.set(sx * 1.45, 0.68, -0.2); rg.rotation.x = Math.PI / 2; g.add(rg);
    }
  } else if (spec.style === 'split') {
    const w = new THREE.Mesh(G.wingDelta, trimM); w.position.set(0, 0.7, -0.6); g.add(w);
    for (const sx of [-1, 1]) { const f = new THREE.Mesh(G.fin, neonM); f.position.set(sx * 0.95, 1.16, -2.05); f.rotation.z = sx * 0.42; g.add(f); }
  } else if (spec.style === 'razor') {
    const w = new THREE.Mesh(G.wingFlat, paintM); w.position.set(0, 0.58, -0.2); g.add(w);
    const sp = new THREE.Mesh(G.spoiler, trimM); sp.position.set(0, 1.22, -2.15); g.add(sp);
  } else if (spec.style === 'arrow') {
    for (const sx of [-1, 1]) {
      const w = new THREE.Mesh(G.wingNarrow, paintM); w.position.set(sx * 1.1, 0.72, 0.25); w.rotation.y = sx * 0.32; g.add(w);
    }
    const f = new THREE.Mesh(G.fin, neonM); f.position.set(0, 1.25, -2.0); g.add(f);
  } else if (spec.style === 'bubble') {
    cab.scale.set(1.12, 1.18, 1.22);
    const w = new THREE.Mesh(G.wingNarrow, trimM); w.position.set(0, 0.62, -0.4); g.add(w);
  } else if (spec.style === 'biplane') {
    const w1 = new THREE.Mesh(G.wingFlat, paintM); w1.position.set(0, 0.58, -0.35); g.add(w1);
    const w2 = new THREE.Mesh(G.wingNarrow, neonM); w2.position.set(0, 1.28, -0.65); g.add(w2);
  } else if (spec.style === 'muscle') {
    hull.scale.set(1.12, 1.15, 1.04);
    const sp = new THREE.Mesh(G.spoiler, paintM); sp.position.set(0, 1.2, -2.15); g.add(sp);
  } else {
    const w = new THREE.Mesh(G.wingFlat, M.metal); w.position.set(0, 0.7, -0.5); g.add(w);
    for (const sx of [-1, 1]) { const f = new THREE.Mesh(G.fin, paintM); f.position.set(sx * 1.5, 1.15, -1.9); f.rotation.z = sx * 0.1; g.add(f); }
  }

  const head = new THREE.Mesh(G.neonBar, neonM); head.position.set(0, 0.66, 3.22); g.add(head);
  const tail = new THREE.Mesh(G.neonBar, neonM); tail.position.set(0, 0.74, -2.38); g.add(tail);
  for (const sx of [-1, 1]) {
    const sb = new THREE.Mesh(G.neonSide, neonM); sb.position.set(sx * 1.08, 0.68, 0); g.add(sb);
  }

  const rearPos = [[-0.58, 0.66, -2.42], [0.58, 0.66, -2.42]];
  if (spec.style === 'arrow' || spec.style === 'hex') rearPos.push([0, 0.76, -2.46]);
  for (const [rx, ry, rz] of rearPos) {
    const th = new THREE.Mesh(G.thruster, M.dark); th.position.set(rx, ry, rz); g.add(th);
  }
  const underPos = [[-0.82, 0.42, 1.35], [0.82, 0.42, 1.35], [-0.82, 0.42, -1.35], [0.82, 0.42, -1.35]];
  for (const [ux, uy, uz] of underPos) {
    const vj = new THREE.Mesh(G.vJet, M.dark); vj.position.set(ux, uy, uz); g.add(vj);
  }

  const flames = { rear: [], under: [] };
  if (withFlames) {
    const fMat = getFlameMat(spec.flame);
    for (const [rx, ry, rz] of rearPos) {
      const fg = new THREE.Group(); fg.position.set(rx, ry, rz - 0.12);
      const o = new THREE.Mesh(G.flameRearOut, fMat);
      const i = new THREE.Mesh(G.flameRearIn, M.flameCore);
      fg.add(o, i); fg.visible = false; g.add(fg);
      flames.rear.push(fg);
    }
    for (const [ux, uy, uz] of underPos) {
      const fg = new THREE.Group(); fg.position.set(ux, uy - 0.06, uz);
      const o = new THREE.Mesh(G.flameUnderOut, M.flameOrange);
      const i = new THREE.Mesh(G.flameUnderIn, M.flameCore);
      fg.add(o, i); fg.visible = false; g.add(fg);
      flames.under.push(fg);
    }
  }
  g.userData.flames = flames;
  return g;
}

export class Voadores559 {
  constructor(G) {
    this.G = G;
    this.isNeon = !!(G && (G.isNeon || (typeof document !== 'undefined' && /neon/i.test(document.title || ''))));
    this.root = new THREE.Group();
    this.root.name = 'voadores559';
    if (G && G.scene) G.scene.add(this.root);

    this.cars = FLYING_CARS_559.map((spec, idx) => {
      const [px, pz] = clearPadPos(spec.pad[0], spec.pad[1]);
      return { ...spec, index: idx, padX: px, padZ: pz, padY: Math.max(surfaceY(px, pz), WATER_Y + 0.5) };
    });

    this.races = FLYING_RACES_559.map((r, idx) => ({
      ...r,
      index: idx,
      waypoints: clearRouteWaypoints(r.pts, r.r + 6, true),
    }));

    this.progress = this._load();
    this.stats = {
      entered: 0, exitedGround: 0, exitedAir: 0,
      maneuvers: { loop: 0, roll: 0, spin360: 0, turbo: 0 },
      racesStarted: 0, racesFinished: 0, racesQuit: 0,
      prizesPaid: 0, fameRecords: 0,
    };

    this.active = false;
    this.carIdx = 0;
    this._snapCam = false;
    this.craft = {
      x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, h: 0,
      pitch: 0, roll: 0,
      turboT: 0, hover: false,
      maneuver: null,
    };
    this.flameState = { underActive: false, rearActive: false, turboBoost: false, underScale: 0, rearScale: 0 };
    this.keys = { up: false, down: false, strafeL: false, strafeR: false, turbo: false, hover: false };

    this.parkedMeshes = [];
    this.activeMesh = null;
    this.race = null;
    this.raceGroup = null;
    this.inviteCarIdx = null;
    this.declinedCarIdx = null;
    this.selOpen = false;
    this._t = 0;
    this._heldNotes = [];
    this._noteObs = null;

    this._buildPadsAndCars();
    this._buildTraffic();
    this._buildUI();
    this._bindKeys();
    this._hookMap();
    this._patchPhone();

    if (G) G.voadores559 = this;
  }

  _core(p) {
    return this.races.map(r => {
      const e = p.races[r.id] || {};
      return r.id + ':' + (e.bestPlace || 0) + ':' + (e.bestTime || 0) + ':' + (e.runs || 0);
    }).join('|') + '|wins:' + (p.wins || 0);
  }
  _sign(p) { return fnv1a('voadores559::neon2088::' + this._core(p)); }
  _empty() { return { races: {}, wins: 0, tamperRejected: false }; }
  _load() {
    try {
      const raw = localStorage.getItem(STORE_KEY);
      if (!raw) return this._empty();
      const o = JSON.parse(raw);
      if (!o || typeof o !== 'object' || !o.races || typeof o.races !== 'object' || typeof o.sig !== 'string') {
        return Object.assign(this._empty(), { tamperRejected: true });
      }
      const clean = { races: {}, wins: 0 };
      for (const r of this.races) {
        const e = o.races[r.id];
        if (!e || typeof e !== 'object') continue;
        const bp = Number(e.bestPlace), bt = Number(e.bestTime), ru = Number(e.runs);
        if (!Number.isInteger(bp) || bp < 1 || bp > 4) continue;
        if (!Number.isFinite(bt) || bt < 0 || bt > 1e5) continue;
        if (!Number.isInteger(ru) || ru < 0 || ru > 1e6) continue;
        clean.races[r.id] = { bestPlace: bp, bestTime: Math.round(bt * 10) / 10, runs: ru };
      }
      const ow = Number(o.wins);
      if (!Number.isInteger(ow) || ow < 0 || ow > 1e6) return Object.assign(this._empty(), { tamperRejected: true });
      clean.wins = ow;
      if (o.sig !== this._sign(clean)) return Object.assign(this._empty(), { tamperRejected: true });
      return Object.assign(clean, { tamperRejected: false });
    } catch (e) {
      return Object.assign(this._empty(), { tamperRejected: true });
    }
  }
  _save() {
    try {
      const p = this.progress;
      localStorage.setItem(STORE_KEY, JSON.stringify({ v: 1, races: p.races, wins: p.wins || 0, sig: this._sign(p) }));
    } catch (e) { }
  }
  reloadProgress() { this.progress = this._load(); return this.progress; }

  _buildPadsAndCars() {
    const S = getShared();
    this.padMesh = new THREE.InstancedMesh(S.geo.padRing, new THREE.MeshBasicMaterial({ color: 0x00f0ff, side: THREE.DoubleSide, transparent: true, opacity: 0.78, toneMapped: false }), this.cars.length);
    this.padMesh.frustumCulled = false;
    const mat4 = new THREE.Matrix4(), q = new THREE.Quaternion(), sc = new THREE.Vector3(1, 1, 1), col = new THREE.Color();
    this.cars.forEach((c, i) => {
      mat4.compose(new THREE.Vector3(c.padX, c.padY + 0.08, c.padZ), q, sc);
      this.padMesh.setMatrixAt(i, mat4);
      this.padMesh.setColorAt(i, col.setHex(c.neon));
      const m = buildFlyingCarMesh(c, false);
      m.position.set(c.padX, c.padY + 0.25, c.padZ);
      m.rotation.y = (i * 0.63) % (Math.PI * 2);
      this.root.add(m);
      this.parkedMeshes.push(m);
    });
    this.padMesh.instanceMatrix.needsUpdate = true;
    this.root.add(this.padMesh);
  }

  _buildTraffic() {
    const S = getShared();
    const COUNT = 24;
    this.trafficAgents = [];
    this.trafficRoutes = TRAFFIC_CORRIDORS.map(cor => {
      const raw = cor.pts.map(([x, z]) => [x, cor.alt, z]);
      const pts = clearRouteWaypoints(raw, 16, true);
      return { spd: cor.spd, pts };
    });
    for (let i = 0; i < COUNT; i++) {
      const rIdx = i % this.trafficRoutes.length;
      const rt = this.trafficRoutes[rIdx];
      const seg = Math.floor((i / COUNT) * rt.pts.length) % rt.pts.length;
      const t = ((i * 0.37) % 1);
      const a = rt.pts[seg], b = rt.pts[(seg + 1) % rt.pts.length];
      const x = lerp(a[0], b[0], t), y = lerp(a[1], b[1], t), z = lerp(a[2], b[2], t);
      const spec = FLYING_CARS_559[i % FLYING_CARS_559.length];
      this.trafficAgents.push({ rIdx, seg, t, x, y, z, h: Math.atan2(b[0] - a[0], b[2] - a[2]), spd: rt.spd * (0.9 + (i % 4) * 0.06), color: spec.body, neon: spec.neon, offX: 0, offY: 0, offZ: 0 });
    }
    this.trafficBody = new THREE.InstancedMesh(S.geo.trafficBody, new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0x223344, emissiveIntensity: 0.35, roughness: 0.3, metalness: 0.5 }), COUNT);
    this.trafficGlow = new THREE.InstancedMesh(S.geo.trafficGlow, new THREE.MeshBasicMaterial({ color: 0xffffff, toneMapped: false }), COUNT);
    this.trafficBody.frustumCulled = false;
    this.trafficGlow.frustumCulled = false;
    const col = new THREE.Color();
    for (let i = 0; i < COUNT; i++) {
      this.trafficBody.setColorAt(i, col.setHex(this.trafficAgents[i].color));
      this.trafficGlow.setColorAt(i, col.setHex(this.trafficAgents[i].neon));
    }
    this.root.add(this.trafficBody, this.trafficGlow);
    this._tMat = new THREE.Matrix4();
    this._tPos = new THREE.Vector3();
    this._tQuat = new THREE.Quaternion();
    this._tEuler = new THREE.Euler();
    this._tScale = new THREE.Vector3(1, 1, 1);
    this._tZero = new THREE.Vector3(0, 0, 0);
  }

  _updateTraffic(dt, camera) {
    const cx = camera ? camera.position.x : 0, cz = camera ? camera.position.z : 0;
    const px = this.active ? this.craft.x : (this.G && this.G.player ? this.G.player.x : 9e5);
    const py = this.active ? this.craft.y : (this.G && this.G.player ? this.G.player.y : 9e5);
    const pz = this.active ? this.craft.z : (this.G && this.G.player ? this.G.player.z : 9e5);

    for (let i = 0; i < this.trafficAgents.length; i++) {
      const a = this.trafficAgents[i];
      const rt = this.trafficRoutes[a.rIdx];
      const p0 = rt.pts[a.seg], p1 = rt.pts[(a.seg + 1) % rt.pts.length];
      const dx = p1[0] - p0[0], dy = p1[1] - p0[1], dz = p1[2] - p0[2];
      const len = Math.max(1, Math.hypot(dx, dy, dz));
      a.t += (a.spd * dt) / len;
      while (a.t >= 1) { a.t -= 1; a.seg = (a.seg + 1) % rt.pts.length; }
      const q0 = rt.pts[a.seg], q1 = rt.pts[(a.seg + 1) % rt.pts.length];
      let nx = lerp(q0[0], q1[0], a.t), ny = lerp(q0[1], q1[1], a.t), nz = lerp(q0[2], q1[2], a.t);

      const bTop = buildingTopAt(nx, nz, 8);
      if (ny < bTop + 14) ny = bTop + 14;
      const dp = Math.hypot(nx - px, ny - py, nz - pz);
      if (dp < 22 && dp > 0.01) {
        const push = (22 - dp) * 0.7;
        a.offX = lerp(a.offX, ((nx - px) / dp) * push, clamp(dt * 4, 0, 1));
        a.offY = lerp(a.offY, Math.max(4, ((ny - py) / dp) * push), clamp(dt * 4, 0, 1));
        a.offZ = lerp(a.offZ, ((nz - pz) / dp) * push, clamp(dt * 4, 0, 1));
      } else {
        a.offX = lerp(a.offX, 0, clamp(dt * 2, 0, 1));
        a.offY = lerp(a.offY, 0, clamp(dt * 2, 0, 1));
        a.offZ = lerp(a.offZ, 0, clamp(dt * 2, 0, 1));
      }
      a.x = nx + a.offX; a.y = ny + a.offY; a.z = nz + a.offZ;
      const safeTop = buildingTopAt(a.x, a.z, 6);
      if (a.y < safeTop + 10) a.y = safeTop + 10;
      a.h = Math.atan2(q1[0] - q0[0], q1[2] - q0[2]);

      const distCam = Math.hypot(a.x - cx, a.z - cz);
      if (distCam > 680) {
        this._tMat.compose(this._tPos.set(0, -500, 0), this._tQuat, this._tZero);
        this.trafficBody.setMatrixAt(i, this._tMat);
        this.trafficGlow.setMatrixAt(i, this._tMat);
      } else {
        this._tEuler.set(0, a.h, 0);
        this._tQuat.setFromEuler(this._tEuler);
        this._tMat.compose(this._tPos.set(a.x, a.y, a.z), this._tQuat, this._tScale);
        this.trafficBody.setMatrixAt(i, this._tMat);
        this._tPos.set(a.x - Math.sin(a.h) * 2.15, a.y, a.z - Math.cos(a.h) * 2.15);
        this._tMat.compose(this._tPos, this._tQuat, this._tScale);
        this.trafficGlow.setMatrixAt(i, this._tMat);
      }
    }
    this.trafficBody.instanceMatrix.needsUpdate = true;
    this.trafficGlow.instanceMatrix.needsUpdate = true;
  }

  _buildUI() {
    if (!document.getElementById('voadores559Css')) {
      const st = makeEl('style'); st.id = 'voadores559Css';
      st.textContent = [
        '#v559Invite,#v559Hud,#v559Result{position:fixed;left:50%;transform:translateX(-50%);z-index:25;font-family:system-ui,-apple-system,sans-serif;color:#f1f5f9;background:rgba(8,14,28,.9);border:1.5px solid rgba(0,229,255,.45);border-radius:13px;backdrop-filter:blur(6px);box-sizing:border-box;pointer-events:auto}',
        '#v559Invite{top:62px;width:min(330px,80vw);padding:8px 10px;text-align:center}',
        '#v559Invite .t{font-weight:800;font-size:13.5px;color:#67f8ff}',
        '#v559Invite .s{font-size:11.5px;opacity:.88;margin:2px 0 6px}',
        '#v559Invite button,#v559Result button,#v559Hud button{font:700 12px system-ui,sans-serif;border-radius:9px;border:1px solid rgba(255,255,255,.32);padding:5px 11px;margin:0 3px;color:#08101c;background:#00e5ff;cursor:pointer;touch-action:manipulation}',
        '#v559Invite button.no,#v559Hud button{background:rgba(255,255,255,.14);color:#f1f5f9}',
        '#v559Hud{top:62px;padding:4px 10px;font-size:11.5px;display:flex;gap:8px;align-items:center;white-space:nowrap;border-radius:99px;max-width:94vw}',
        '#v559Hud button{padding:2px 8px;font-size:11px;margin:0;background:rgba(239,68,68,.88);color:#fff}',
        '#v559Result{top:66px;width:min(350px,84vw);padding:11px 12px;text-align:center}',
        '#v559Result .p{font-size:21px;font-weight:900;color:#ffe47a}',
        '#v559Sel{position:fixed;inset:0;z-index:58;display:flex;align-items:center;justify-content:center;background:rgba(4,8,18,.72);padding:14px;box-sizing:border-box;pointer-events:auto}',
        '#v559Sel[hidden],#v559Invite[hidden],#v559Hud[hidden],#v559Result[hidden]{display:none!important}',
        '#v559Sel .vBox{width:min(560px,94vw);max-height:min(82vh,540px);display:flex;flex-direction:column;gap:8px;padding:12px 14px;border-radius:16px;background:rgba(10,16,32,.97);border:1.5px solid rgba(0,229,255,.55);color:#f1f5f9;font-family:system-ui,-apple-system,sans-serif;box-shadow:0 16px 40px rgba(0,0,0,.65);overflow:hidden}',
        '#v559Sel .vHdr{display:flex;align-items:center;justify-content:space-between;gap:8px}',
        '#v559Sel .vTabs{display:flex;gap:6px}',
        '#v559Sel .vTab{padding:5px 11px;border-radius:9px;border:1px solid rgba(255,255,255,.25);background:rgba(255,255,255,.08);color:#e2e8f0;font:700 12px system-ui,sans-serif;cursor:pointer}',
        '#v559Sel .vTab.on{background:#00e5ff;color:#08101c;border-color:#00e5ff}',
        '#v559Sel .vClose{padding:4px 10px;border-radius:9px;border:1px solid rgba(255,255,255,.25);background:rgba(255,255,255,.12);color:#fff;font:800 13px system-ui,sans-serif;cursor:pointer}',
        '#v559Sel .vList{overflow-y:auto;display:grid;grid-template-columns:repeat(auto-fill,minmax(220px,1fr));gap:7px;padding-right:2px}',
        '#v559Sel .vCard{display:flex;align-items:center;justify-content:space-between;gap:8px;padding:7px 9px;border-radius:11px;background:rgba(255,255,255,.06);border:1px solid rgba(255,255,255,.14)}',
        '#v559Sel .vCard .vNm{font:800 12.5px system-ui,sans-serif;color:#fff}',
        '#v559Sel .vCard .vSub{font:500 10.5px system-ui,sans-serif;color:#94a3b8}',
        '#v559Sel .vCard button{padding:5px 9px;border-radius:8px;border:none;background:#00e5ff;color:#08101c;font:800 11.5px system-ui,sans-serif;cursor:pointer;flex-shrink:0}',
        'body.v559-flying #adCard,body.v559-flying #fm529Toast{display:none!important}',
        'body.v559-flying #fs544,body.v559-flying #fs544Tip{display:none!important}', // ACDM-80: "Tela inteira" não pode cobrir o analógico esquerdo no celular em pé
        '@media(max-width:460px){#v559Invite{width:236px}#v559Hud{font-size:10.5px;gap:5px;padding:3px 7px}}',
      ].join('');
      document.head.appendChild(st);
    }

    const inv = makeEl('div'); inv.id = 'v559Invite'; inv.hidden = true;
    this.invTitle = makeEl('div', 't'); this.invSub = makeEl('div', 's');
    const row = makeEl('div');
    const bFly = makeEl('button', '', '🚀 Pilotar'); bFly.id = 'v559Enter';
    const bSel = makeEl('button', 'no', '📋 Frota & 15 Corridas'); bSel.id = 'v559OpenSel';
    const bNo = makeEl('button', 'no', 'Fechar'); bNo.id = 'v559Dismiss';
    bFly.addEventListener('click', () => { if (this.inviteCarIdx != null) this.enterCar(this.inviteCarIdx); });
    bSel.addEventListener('click', () => this.openSelector('cars'));
    bNo.addEventListener('click', () => { this.declinedCarIdx = this.inviteCarIdx; this._hideInvite(); });
    row.append(bFly, bSel, bNo);
    inv.append(this.invTitle, this.invSub, row);
    document.body.appendChild(inv); this.invEl = inv;

    const hud = makeEl('div'); hud.id = 'v559Hud'; hud.hidden = true;
    this.hudTxt = makeEl('span');
    const quit = makeEl('button', '', '✖ Desistir'); quit.id = 'v559Quit';
    quit.addEventListener('click', () => this.quitRace());
    hud.append(this.hudTxt, quit);
    document.body.appendChild(hud); this.hudEl = hud;

    const res = makeEl('div'); res.id = 'v559Result'; res.hidden = true;
    this.resPlace = makeEl('div', 'p'); this.resTxt = makeEl('div', 's');
    const bOk = makeEl('button', '', 'Continuar'); bOk.id = 'v559ResOk';
    bOk.addEventListener('click', () => { this.resEl.hidden = true; this._cleanupRace(); });
    res.append(this.resPlace, this.resTxt, bOk);
    document.body.appendChild(res); this.resEl = res;

    const sel = makeEl('div'); sel.id = 'v559Sel'; sel.hidden = true;
    const box = makeEl('div', 'vBox');
    const hdr = makeEl('div', 'vHdr');
    const tabs = makeEl('div', 'vTabs');
    this.tabCars = makeEl('button', 'vTab on', '🚀 10 Carros Voadores');
    this.tabRaces = makeEl('button', 'vTab', '🏁 15 Corridas Aéreas');
    this.tabCars.addEventListener('click', () => this._renderSelector('cars'));
    this.tabRaces.addEventListener('click', () => this._renderSelector('races'));
    tabs.append(this.tabCars, this.tabRaces);
    const bCl = makeEl('button', 'vClose', '✕'); bCl.addEventListener('click', () => this.closeSelector());
    hdr.append(tabs, bCl);
    this.selList = makeEl('div', 'vList');
    box.append(hdr, this.selList);
    sel.appendChild(box);
    document.body.appendChild(sel); this.selEl = sel;
  }

  _renderSelector(tab) {
    this.tabCars.classList.toggle('on', tab === 'cars');
    this.tabRaces.classList.toggle('on', tab === 'races');
    while (this.selList.firstChild) this.selList.removeChild(this.selList.firstChild);
    if (tab === 'cars') {
      this.cars.forEach((c, idx) => {
        const card = makeEl('div', 'vCard');
        const left = makeEl('div');
        left.append(makeEl('div', 'vNm', (idx + 1) + '. ' + c.name), makeEl('div', 'vSub', c.tag + ' · ' + c.padName));
        const btn = makeEl('button', '', 'Pilotar');
        btn.style.background = c.hex;
        btn.addEventListener('click', () => { this.closeSelector(); this.enterCar(idx, true); });
        card.append(left, btn);
        this.selList.appendChild(card);
      });
    } else {
      this.races.forEach((r, idx) => {
        const rec = this.progress.races[r.id];
        const card = makeEl('div', 'vCard');
        const left = makeEl('div');
        const recTxt = rec ? ' · Melhor: ' + rec.bestPlace + 'º (' + rec.bestTime + 's)' : '';
        left.append(
          makeEl('div', 'vNm', r.num + '. ' + r.name),
          makeEl('div', 'vSub', r.zone + ' · ' + r.diff + ' · 1º $' + r.prizes[0] + recTxt)
        );
        const btn = makeEl('button', '', 'Correr');
        btn.addEventListener('click', () => { this.closeSelector(); this.startRace(idx); });
        card.append(left, btn);
        this.selList.appendChild(card);
      });
    }
  }

  openSelector(tab = 'cars') {
    this.selOpen = true;
    this._hideInvite();
    this._renderSelector(tab);
    this.selEl.hidden = false;
  }
  closeSelector() {
    this.selOpen = false;
    this.selEl.hidden = true;
    this._resumeIfStuck(); // ACDM-80: fechar o seletor nunca deixa o jogo pausado
  }

  // ACDM-80: fecha o celular do jogo do jeito certo (também despausa o jogo)
  _closePhoneProperly() {
    const G = this.G;
    if (!G) return;
    if (G.ui && typeof G.ui.closePhone === 'function') { G.ui.closePhone(); return; }
    const ph = document.getElementById('phone');
    if (ph) ph.hidden = true;
    G.phoneOpen = false;
    G.paused = false;
  }

  // ACDM-80: se o jogo ficou pausado sem nenhum menu aberto (celular, mapa, foto, pausa, garagem...), volta a rodar
  _resumeIfStuck() {
    const G = this.G;
    if (!G || !G.paused) return;
    if (G.phoneOpen || G.pauseOpen || G.garageOpen || G.giftOpen || G.raceMenu || G.rotaOpen || G.homeIntro) return;
    const shown = (id) => { const el = document.getElementById(id); return !!el && !el.hidden; };
    if (shown('phone') || shown('bigmap') || shown('photo') || shown('recPanel') || shown('pauseMenu') || shown('pause')) return;
    if (this.selOpen) return;
    G.paused = false;
  }

  _patchPhone() {
    const ui = this.G && this.G.ui;
    if (!ui || ui._voadores559Patched) return;
    ui._voadores559Patched = true;
    const self = this;
    if (ui.phoneHome) {
      const origHome = ui.phoneHome.bind(ui);
      ui.phoneHome = function () {
        origHome();
        const apps = document.querySelector('#phBody .apps');
        if (!apps || apps.querySelector('[data-p="voadores559"]')) return;
        const btn = makeEl('button', 'app');
        btn.setAttribute('data-p', 'voadores559');
        const ic = makeEl('span', 'ic', '🚀');
        btn.append(ic, document.createTextNode('Voadores 2088'));
        btn.addEventListener('click', () => {
          self._closePhoneProperly();
          self.openSelector('cars');
        });
        apps.insertBefore(btn, apps.firstChild);
      };
    }
  }

  _bindKeys() {
    if (this._keysBound) return;
    this._keysBound = true;
    this._onKD = (e) => {
      if (!this.G || !this.G.started) return;
      const tag = e.target && e.target.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA') return;
      const k = e.code;
      if (k === 'KeyK' && !this.race) { this.selOpen ? this.closeSelector() : this.openSelector('cars'); return; }
      if (!this.active) return;
      if (k === 'Space' || k === 'KeyR') this.keys.up = true;
      else if (k === 'ControlLeft' || k === 'ControlRight' || k === 'KeyV') this.keys.down = true;
      else if (k === 'KeyQ' || k === 'KeyJ') this.keys.strafeL = true;
      else if (k === 'KeyC' || k === 'KeyL') this.keys.strafeR = true;
      else if (k === 'ShiftLeft' || k === 'ShiftRight') { this.keys.turbo = true; this.triggerManeuver('turbo'); }
      else if (k === 'KeyH') this.craft.hover = !this.craft.hover;
      else if (k === 'Digit1') this.triggerManeuver('loop');
      else if (k === 'Digit2') this.triggerManeuver('roll');
      else if (k === 'Digit3') this.triggerManeuver('spin360');
      else if (k === 'KeyF' || k === 'KeyE') this.exitCar();
    };
    this._onKU = (e) => {
      const k = e.code;
      if (k === 'Space' || k === 'KeyR') this.keys.up = false;
      else if (k === 'ControlLeft' || k === 'ControlRight' || k === 'KeyV') this.keys.down = false;
      else if (k === 'KeyQ' || k === 'KeyJ') this.keys.strafeL = false;
      else if (k === 'KeyC' || k === 'KeyL') this.keys.strafeR = false;
      else if (k === 'ShiftLeft' || k === 'ShiftRight') this.keys.turbo = false;
    };
    window.addEventListener('keydown', this._onKD);
    window.addEventListener('keyup', this._onKU);
    // ACDM-80: com o carro voador ativo (ou o seletor aberto), as teclas F/K/V/R/H/J/L são só do voador.
    // Captura antes do main.js para não abrir foto/pausa, teleportar ao Circuito Plasma, gravar vídeo,
    // trocar rádio, buzinar, ligar jetpack nem soltar o flash da corrida de rua.
    this._onKDCap = (e) => {
      if (!this.G || !this.G.started) return;
      if (!(this.active || this.selOpen)) return;
      const tag = e.target && e.target.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || (e.target && e.target.isContentEditable)) return;
      const k = e.code;
      if (!V559_OWN_KEYS.has(k)) return;
      if (this.G.pauseOpen || this.G.phoneOpen) return;
      e.stopImmediatePropagation();
      if (k === 'Space' || k.startsWith('Arrow')) e.preventDefault();
      if (e.repeat && k !== 'KeyR' && k !== 'KeyV' && k !== 'KeyJ' && k !== 'KeyL') return;
      this._onKD(e);
    };
    window.addEventListener('keydown', this._onKDCap, true);
  }

  _hideInvite() {
    if (this.invEl && !this.invEl.hidden) this.invEl.hidden = true;
    this.inviteCarIdx = null;
  }

  _holdSolNotes(on) {
    if (on) {
      const take = (el) => {
        if (!el || el.nodeType !== 1 || !el.classList || !el.classList.contains('solNote')) return;
        if (this._heldNotes.some(h => h.el === el)) return;
        const parent = el.parentNode;
        if (parent) parent.removeChild(el);
        this._heldNotes.push({ el, parent });
      };
      document.querySelectorAll('.solNote').forEach(take);
      if (!this._noteObs) {
        this._noteObs = new MutationObserver((muts) => {
          for (const m of muts) m.addedNodes.forEach(take);
          if (this.G && this.G.notePush && !document.querySelector('.solNote')) { try { this.G.notePush(null); } catch (e) { } }
        });
        this._noteObs.observe(document.body, { childList: true });
      }
      if (this.G && this.G.notePush && !document.querySelector('.solNote')) { try { this.G.notePush(null); } catch (e) { } }
    } else {
      if (this._noteObs) { this._noteObs.disconnect(); this._noteObs = null; }
      while (this._heldNotes.length) {
        const h = this._heldNotes.shift();
        if (h && h.el && !h.el.isConnected && !h.el.classList.contains('out')) {
          (h.parent || document.body).appendChild(h.el);
        }
      }
    }
  }

  enterCar(idx, teleportFromHere = false) {
    const G = this.G;
    if (!G || !G.player) return false;
    const c = this.cars[clamp(idx | 0, 0, this.cars.length - 1)];
    if (!c) return false;
    if (G.player.vehicle) {
      try { if (G.exitVehicle) G.exitVehicle(); else G.player.vehicle.driver = null; G.player.vehicle = null; } catch (e) { }
    }
    if (G.bail && G.bail.mode) G.bail.cancel();

    this.carIdx = c.index;
    this.active = true;
    this._snapCam = true;
    document.body.classList.add('v559-flying');
    this._holdSolNotes(true);
    this._hideInvite();
    this.closeSelector();

    this.parkedMeshes.forEach((m, i) => { m.visible = (i !== this.carIdx); });
    if (this.activeMesh) { this.root.remove(this.activeMesh); this.activeMesh = null; }
    this.activeMesh = buildFlyingCarMesh(c, true);
    this.root.add(this.activeMesh);

    const startX = teleportFromHere ? G.player.x : c.padX;
    const startZ = teleportFromHere ? G.player.z : c.padZ;
    const baseFloor = Math.max(surfaceY(startX, startZ), WATER_Y + 0.5);
    const safeY = teleportFromHere ? Math.max(G.player.y + 1.2, baseFloor + 0.6) : c.padY + 0.35;

    this.craft.x = startX; this.craft.y = safeY; this.craft.z = startZ;
    this.craft.vx = 0; this.craft.vy = 0; this.craft.vz = 0;
    this.craft.h = G.player.h || 0;
    this.craft.pitch = 0; this.craft.roll = 0;
    this.craft.turboT = 0; this.craft.hover = false; this.craft.maneuver = null;
    this.keys = { up: false, down: false, strafeL: false, strafeR: false, turbo: false, hover: false };

    if (G.hero && G.hero.g) G.hero.g.visible = false;
    this.activeMesh.position.set(this.craft.x, this.craft.y, this.craft.z);
    this.activeMesh.rotation.set(0, this.craft.h, 0);
    this.stats.entered++;
    this._resumeIfStuck(); // ACDM-80
    if (G.ui && G.ui.toast) {
      const touch = !!G.touch;
      G.ui.toast(touch
        ? '🚀 ' + c.name + ' pronto! Analógico direito para cima sobe · esquerdo para frente avança · ↩ Sair'
        : '🚀 ' + c.name + ' pronto! Espaço ou R sobe · Ctrl ou V desce · W/S avança · A/D gira · H paira · 1/2/3 manobras · F ou E sai', 3200);
    }
    return true;
  }

  exitCar() {
    if (!this.active) return false;
    const G = this.G, p = G && G.player;
    const H = this.craft;
    if (this.race) this.quitRace();

    this.active = false;
    document.body.classList.remove('v559-flying');
    this._holdSolNotes(false);
    if (this.activeMesh) { this.root.remove(this.activeMesh); this.activeMesh = null; }
    this.parkedMeshes.forEach((m) => { m.visible = true; });
    this._setFlames(false, false, false, 0, 0);

    if (!p) return true;
    if (G.hero && G.hero.g) G.hero.g.visible = true;

    const floorY = Math.max(surfaceY(H.x, H.z), WATER_Y);
    const alt = H.y - floorY;

    if (alt > 4.5 && G.bail) {
      p.x = H.x; p.y = H.y; p.z = H.z; p.h = H.h;
      G.bail.mode = 'fall';
      G.bail.t = 0;
      G.bail.open = 0;
      G.bail.vx = H.vx * 0.45;
      G.bail.vz = H.vz * 0.45;
      G.bail.vy = Math.min(2, H.vy * 0.3);
      if (G.bail.stats) G.bail.stats.chutes++;
      this.stats.exitedAir++;
      if (G.ui && G.ui.toast) G.ui.toast('🪂 Saltou do carro voador! Paraquedas abrindo automaticamente.', 2400);
    } else {
      const sx = H.x - Math.cos(H.h) * 2.6, sz = H.z + Math.sin(H.h) * 2.6;
      const safeX = walkable(sx, sz) ? sx : this.cars[this.carIdx].padX;
      const safeZ = walkable(sx, sz) ? sz : this.cars[this.carIdx].padZ;
      p.x = safeX; p.z = safeZ; p.y = Math.max(surfaceY(safeX, safeZ), WATER_Y + 0.1);
      p.vx = 0; p.vy = 0; p.vz = 0; p.grounded = true;
      if (G.hero && G.hero.g) { G.hero.g.position.set(p.x, p.y, p.z); G.hero.g.rotation.set(0, p.h, 0); }
      this.stats.exitedGround++;
      if (G.ui && G.ui.toast) G.ui.toast('Saiu do carro voador em segurança.', 1800);
    }
    return true;
  }

  triggerManeuver(type) {
    if (!this.active) return false;
    const H = this.craft;
    if (type === 'turbo') {
      H.turboT = 2.6;
      this.stats.maneuvers.turbo++;
      return true;
    }
    const norm = type === 'radical' ? 'spin360' : type;
    if (norm !== 'loop' && norm !== 'roll' && norm !== 'spin360') return false;
    const dur = norm === 'loop' ? 1.05 : norm === 'roll' ? 0.9 : 0.85;
    H.maneuver = { type: norm, t: 0, dur };
    this.stats.maneuvers[norm]++;
    if (this.race && !this.race.done) {
      const add = Math.min(80, Math.max(0, 400 - this.race.maneuverBonus));
      if (add > 0) {
        this.race.maneuverBonus += add;
        this.race.maneuverCount++;
        if (this.G.ui && this.G.ui.toast) this.G.ui.toast('✨ Manobra radical! Bônus +$' + add, 1400);
      }
    }
    return true;
  }

  _setFlames(underActive, rearActive, turboBoost, underScale, rearScale) {
    this.flameState.underActive = !!underActive;
    this.flameState.rearActive = !!rearActive;
    this.flameState.turboBoost = !!turboBoost;
    this.flameState.underScale = underScale;
    this.flameState.rearScale = rearScale;
    if (!this.activeMesh || !this.activeMesh.userData.flames) return;
    const fl = this.activeMesh.userData.flames;
    const pulse = 0.88 + Math.sin(this._t * 36) * 0.14;
    for (let i = 0; i < fl.under.length; i++) {
      const f = fl.under[i];
      f.visible = !!underActive;
      if (underActive) f.scale.set(1.0, underScale * pulse, 1.0);
    }
    for (let i = 0; i < fl.rear.length; i++) {
      const f = fl.rear[i];
      f.visible = !!rearActive;
      if (rearActive) {
        const w = turboBoost ? 1.32 : 1.0;
        f.scale.set(w, w, rearScale * pulse);
      }
    }
  }
  getFlameState() { return { ...this.flameState }; }

  drive(dt, mx, my, input) {
    if (!this.active) return false;
    dt = clamp(dt || 0.016, 0.001, 0.05);
    const G = this.G, p = G && G.player;
    const H = this.craft;
    const spec = this.cars[this.carIdx];
    const ds = G && G.dualStick534 && G.dualStick534.active && G.dualStick534.mode === 'voador559' ? G.dualStick534 : null;
    const hover = H.hover || !!(ds && ds.hoverBrake);

    if (H.turboT > 0) H.turboT = Math.max(0, H.turboT - dt);
    const turboOn = H.turboT > 0 || this.keys.turbo;

    const fwdIn = hover ? 0 : clamp((my || 0) + (ds ? ds.ly : 0), -1, 1);
    const kbStrafe = (this.keys.strafeR ? 1 : 0) - (this.keys.strafeL ? 1 : 0);
    const strafeIn = hover ? 0 : clamp(kbStrafe + (ds ? ds.lx : 0), -1, 1);
    const yawIn = clamp((mx || 0) + (ds ? ds.rx : 0), -1, 1);

    H.h -= yawIn * dt * 1.9;

    const maxSpd = spec.maxSpd * (turboOn ? 1.55 : 1.0);
    const sinH = Math.sin(H.h), cosH = Math.cos(H.h);
    const effFwd = turboOn && fwdIn >= 0 ? Math.max(fwdIn, 0.85) : fwdIn;
    const targetVx = (sinH * effFwd - cosH * strafeIn * 0.65) * maxSpd;
    const targetVz = (cosH * effFwd + sinH * strafeIn * 0.65) * maxSpd;
    const damp = hover ? 6.5 : 3.2;
    H.vx = lerp(H.vx, targetVx, clamp(dt * damp, 0, 1));
    H.vz = lerp(H.vz, targetVz, clamp(dt * damp, 0, 1));

    const upPressed = this.keys.up || !!(input && input.jump);
    if (input && input.jump) input.jump = false; // ACDM-80: consome o Pular (senão o carro subia para sempre)
    const dnPressed = this.keys.down;
    const climbIn = hover ? 0 : clamp((upPressed ? 1 : 0) - (dnPressed ? 1 : 0) + (ds ? ds.ry : 0), -1, 1);
    const targetVy = climbIn >= 0 ? climbIn * 24 : climbIn * 22;
    H.vy = lerp(H.vy, targetVy, clamp(dt * (hover ? 6.5 : 3.8), 0, 1));

    H.x = clamp(H.x + H.vx * dt, AIRSPACE.x0, AIRSPACE.x1);
    H.z = clamp(H.z + H.vz * dt, AIRSPACE.z0, AIRSPACE.z1);
    H.y = clamp(H.y + H.vy * dt, -5, 520);

    const pos = { x: H.x, z: H.z };
    const hitB = heliCollide(pos, 2.8, H.y + 0.5);
    const hitT = towerCollide(pos, 2.8, H.y + 0.5);
    if (hitB || hitT) {
      const h2 = hitB || hitT;
      H.x = pos.x; H.z = pos.z;
      const vn = H.vx * h2.x + H.vz * h2.z;
      if (vn < 0) { H.vx -= 1.3 * vn * h2.x; H.vz -= 1.3 * vn * h2.z; }
      H.vx *= 0.65; H.vz *= 0.65;
    }

    const floorY = Math.max(surfaceY(H.x, H.z), WATER_Y + 0.6);
    if (H.y < floorY) {
      H.y = floorY;
      if (H.vy < 0) H.vy = 0;
      H.vx *= 0.88; H.vz *= 0.88;
    }

    H.pitch = lerp(H.pitch, effFwd * 0.22, clamp(dt * 4, 0, 1));
    H.roll = lerp(H.roll, clamp(yawIn * 0.24 + strafeIn * 0.24, -0.34, 0.34), clamp(dt * 4.5, 0, 1));

    let extraPitch = 0, extraRoll = 0, extraYaw = 0;
    if (H.maneuver) {
      H.maneuver.t += dt;
      const u = clamp(H.maneuver.t / H.maneuver.dur, 0, 1);
      const ang = u * Math.PI * 2;
      if (H.maneuver.type === 'loop') extraPitch = -ang;
      else if (H.maneuver.type === 'roll') extraRoll = ang;
      else if (H.maneuver.type === 'spin360') extraYaw = ang;
      if (u >= 1) H.maneuver = null;
    }

    if (this.activeMesh) {
      this.activeMesh.position.set(H.x, H.y, H.z);
      this.activeMesh.rotation.order = 'YXZ';
      this.activeMesh.rotation.set(H.pitch + extraPitch, H.h + extraYaw, H.roll + extraRoll);
    }

    const underOn = !hover && (climbIn > 0.05 || H.vy > 1.5);
    const rearOn = !hover && (effFwd > 0.05 || turboOn);
    const underSc = underOn ? clamp(0.75 + Math.max(climbIn, H.vy / 24) * 0.95, 0.75, 1.75) : 0;
    const rearSc = rearOn ? (turboOn ? 1.95 : clamp(0.75 + effFwd * 0.85, 0.75, 1.55)) : 0;
    this._setFlames(underOn, rearOn, turboOn && rearOn, underSc, rearSc);

    if (p) { p.x = H.x; p.y = H.y + 1.1; p.z = H.z; p.h = H.h; }
    return true;
  }

  cam(camera, dt) {
    if (!this.active || !camera) return false;
    const H = this.craft;
    const dist = 9.5, up = 2.9;
    const tx = H.x - Math.sin(H.h) * dist;
    const ty = H.y + up;
    const tz = H.z - Math.cos(H.h) * dist;
    if (this._snapCam) {
      camera.position.set(tx, ty, tz);
      this._snapCam = false;
    } else {
      const k = clamp((dt || 0.016) * 8.5, 0, 1);
      camera.position.x = lerp(camera.position.x, tx, k);
      camera.position.y = lerp(camera.position.y, ty, k);
      camera.position.z = lerp(camera.position.z, tz, k);
    }
    camera.lookAt(H.x + Math.sin(H.h) * 14, H.y + 0.6, H.z + Math.cos(H.h) * 14);
    return true;
  }

  startRace(idx) {
    const def = this.races[clamp(idx | 0, 0, this.races.length - 1)];
    if (!def) return false;
    this._resumeIfStuck(); // ACDM-80
    this._cleanupRace();
    if (!this.active) this.enterCar(this.carIdx, false);
    this._hideInvite();
    this.closeSelector();
    this.resEl.hidden = true;
    this._holdSolNotes(true);

    const wps = def.waypoints;
    const p0 = wps[0], p1 = wps[1];
    const startH = Math.atan2(p1[0] - p0[0], p1[2] - p0[2]);
    this.craft.x = p0[0] - Math.sin(startH) * 14;
    this.craft.y = p0[1];
    this.craft.z = p0[2] - Math.cos(startH) * 14;
    this.craft.vx = 0; this.craft.vy = 0; this.craft.vz = 0;
    this.craft.h = startH; this.craft.hover = false; this._snapCam = true;
    if (this.activeMesh) {
      this.activeMesh.position.set(this.craft.x, this.craft.y, this.craft.z);
      this.activeMesh.rotation.set(0, startH, 0);
    }

    const grp = new THREE.Group();
    grp.name = 'v559Race_' + def.id;
    const S = getShared();
    const ringMatNext = new THREE.MeshBasicMaterial({ color: 0xffe47a, toneMapped: false });
    const ringMatIdle = new THREE.MeshBasicMaterial({ color: def.color, transparent: true, opacity: 0.55, toneMapped: false });
    const rings = wps.map((wp, i) => {
      const m = new THREE.Mesh(S.geo.raceRing, i === 0 ? ringMatNext : ringMatIdle);
      m.position.set(wp[0], wp[1], wp[2]);
      m.scale.setScalar(def.r);
      const nxt = wps[(i + 1) % wps.length];
      m.lookAt(nxt[0], nxt[1], nxt[2]);
      grp.add(m);
      return m;
    });

    const arrowMat = new THREE.MeshBasicMaterial({ color: 0x00f5d4, toneMapped: false });
    const arrows = [];
    for (let i = 0; i < 6; i++) {
      const a = new THREE.Mesh(S.geo.guideArrow, arrowMat);
      grp.add(a);
      arrows.push(a);
    }

    const gpsGeo = new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(), new THREE.Vector3()]);
    const gpsMat = new THREE.LineBasicMaterial({ color: 0xffe47a });
    const gpsLine = new THREE.Line(gpsGeo, gpsMat);
    gpsLine.frustumCulled = false;
    grp.add(gpsLine);

    const rivals = [];
    for (let r = 0; r < 3; r++) {
      const rSpec = this.cars[(this.carIdx + r + 1) % this.cars.length];
      const mesh = buildFlyingCarMesh(rSpec, true);
      const side = (r - 1) * 11;
      const rx = this.craft.x - Math.cos(startH) * side + Math.sin(startH) * (12 + r * 6);
      const ry = this.craft.y + (r - 1) * 2.5;
      const rz = this.craft.z + Math.sin(startH) * side + Math.cos(startH) * (12 + r * 6);
      mesh.position.set(rx, ry, rz);
      mesh.rotation.y = startH;
      if (mesh.userData.flames) {
        mesh.userData.flames.rear.forEach(f => { f.visible = true; });
      }
      grp.add(mesh);
      rivals.push({
        name: rSpec.name, mesh, x: rx, y: ry, z: rz, h: startH,
        wp: 0, lap: 0, spd: 42 + r * 11, done: false, finishT: 0,
      });
    }

    this.root.add(grp);
    this.raceGroup = grp;
    this.race = {
      def, wps, rings, ringMatNext, ringMatIdle, arrows, arrowMat, gpsLine, gpsGeo, gpsMat,
      rivals, nextWp: 0, lap: 0, totalLaps: def.laps || 1, elapsed: 0, place: 1, done: false, paid: false,
      maneuverBonus: 0, maneuverCount: 0, result: null,
    };
    this.stats.racesStarted++;
    this.hudEl.hidden = false;
    this._updateRaceHud();
    if (this.G.ui && this.G.ui.toast) this.G.ui.toast('🏁 ' + def.name + ' (' + wps.length + ' argolas) · Passe pelas argolas douradas!', 2600);
    return true;
  }

  _updateRace(dt) {
    const R = this.race;
    if (!R || R.done) return;
    R.elapsed += dt;
    const H = this.craft;
    const tgt = R.wps[R.nextWp];

    const dx = tgt[0] - H.x, dy = tgt[1] - H.y, dz = tgt[2] - H.z;
    for (let i = 0; i < R.arrows.length; i++) {
      const f = (i + 1) / (R.arrows.length + 1);
      const a = R.arrows[i];
      a.position.set(H.x + dx * f, H.y + dy * f + Math.sin(this._t * 6 + i) * 0.4, H.z + dz * f);
      a.lookAt(tgt[0], tgt[1], tgt[2]);
    }
    const posAttr = R.gpsGeo.attributes.position;
    posAttr.setXYZ(0, H.x, H.y + 0.8, H.z);
    posAttr.setXYZ(1, tgt[0], tgt[1], tgt[2]);
    posAttr.needsUpdate = true;

    const camPos = this.G && this.G.camera ? this.G.camera.position : null;
    for (let i = 0; i < R.rings.length; i++) {
      const rg = R.rings[i];
      const isNext = (i === R.nextWp);
      const isUpcoming = (i === (R.nextWp + 1) % R.wps.length) || (i === (R.nextWp + 2) % R.wps.length);
      let show = isNext || isUpcoming;
      if (show && camPos) {
        const dc = Math.hypot(rg.position.x - camPos.x, rg.position.y - camPos.y, rg.position.z - camPos.z);
        if (dc < R.def.r * 1.35) show = false; // evita aro colado na lente cobrindo a visão
      }
      rg.visible = show;
      rg.material = isNext ? R.ringMatNext : R.ringMatIdle;
      if (isNext) rg.scale.setScalar(R.def.r * (1 + Math.sin(this._t * 6) * 0.05));
      else rg.scale.setScalar(R.def.r);
    }

    const distToRing = Math.hypot(H.x - tgt[0], H.y - tgt[1], H.z - tgt[2]);
    if (distToRing <= R.def.r + 4.5) {
      R.nextWp++;
      if (R.nextWp >= R.wps.length) {
        R.nextWp = 0;
        R.lap++;
        if (R.lap >= R.totalLaps) {
          this._finishRace();
          return;
        }
      }
    }

    for (let i = 0; i < R.rivals.length; i++) {
      const rv = R.rivals[i];
      if (rv.done) continue;
      const rw = R.wps[rv.wp];
      const rdx = rw[0] - rv.x, rdy = rw[1] - rv.y, rdz = rw[2] - rv.z;
      const rd = Math.hypot(rdx, rdy, rdz);
      if (rd < R.def.r * 0.75) {
        rv.wp++;
        if (rv.wp >= R.wps.length) {
          rv.wp = 0;
          rv.lap++;
          if (rv.lap >= R.totalLaps) { rv.done = true; rv.finishT = R.elapsed; continue; }
        }
      } else if (rd > 0.01) {
        const step = Math.min(rd, rv.spd * dt);
        rv.x += (rdx / rd) * step;
        rv.y += (rdy / rd) * step;
        rv.z += (rdz / rd) * step;
        rv.h = Math.atan2(rdx, rdz);
      }
      rv.mesh.position.set(rv.x, rv.y, rv.z);
      rv.mesh.rotation.y = rv.h;
    }

    const pProg = R.lap * R.wps.length + R.nextWp;
    const pScore = pProg * 10000 - distToRing;
    let place = 1;
    for (let i = 0; i < R.rivals.length; i++) {
      const rv = R.rivals[i];
      const rProg = rv.lap * R.wps.length + rv.wp;
      const rScore = rv.done ? 9e9 - rv.finishT : rProg * 10000 - Math.hypot(rv.x - R.wps[rv.wp][0], rv.y - R.wps[rv.wp][1], rv.z - R.wps[rv.wp][2]);
      if (rScore > pScore) place++;
    }
    R.place = place;
    this._updateRaceHud();
  }

  _updateRaceHud() {
    const R = this.race;
    if (!R || !this.hudTxt) return;
    const bonusTxt = R.maneuverBonus > 0 ? ' · ✨+$' + R.maneuverBonus : '';
    this.hudTxt.textContent = '🏁 ' + R.place + 'º/4 · Volta ' + Math.min(R.lap + 1, R.totalLaps) + '/' + R.totalLaps + ' · Argola ' + Math.min(R.nextWp + 1, R.wps.length) + '/' + R.wps.length + bonusTxt;
  }

  _finishRace() {
    const R = this.race;
    if (!R || R.done) return;
    R.done = true;
    const finishedRivals = R.rivals.filter(rv => rv.done).length;
    R.place = clamp(1 + finishedRivals, 1, 4);
    const basePrize = R.place <= 3 ? R.def.prizes[R.place - 1] : 180;
    const totalPrize = basePrize + R.maneuverBonus;
    const secs = Math.round(R.elapsed * 10) / 10;

    if (!R.paid) {
      R.paid = true;
      if (this.G && this.G.addMoney) this.G.addMoney(totalPrize);
      this.stats.prizesPaid++;
      const fama = (this.G && this.G.fama529) || (this.G && this.G.nov && this.G.nov.get && this.G.nov.get('fama529'));
      if (fama && fama.recordRace) {
        try {
          fama.recordRace({
            category: 'voadores2088',
            name: R.def.name,
            place: R.place,
            medal: R.place === 1 ? 'gold' : R.place === 2 ? 'silver' : R.place === 3 ? 'bronze' : 'none',
            prize: totalPrize,
            score: Math.round(1000 + R.maneuverBonus),
            vehicleLabel: this.cars[this.carIdx].name,
          });
          this.stats.fameRecords++;
        } catch (e) { }
      }
      const prev = this.progress.races[R.def.id];
      this.progress.races[R.def.id] = {
        bestPlace: prev ? Math.min(prev.bestPlace, R.place) : R.place,
        bestTime: prev ? Math.min(prev.bestTime, secs) : secs,
        runs: prev ? prev.runs + 1 : 1,
      };
      if (R.place === 1) this.progress.wins = (this.progress.wins || 0) + 1;
      this._save();
      R.result = { place: R.place, basePrize, maneuverBonus: R.maneuverBonus, totalPrize, secs };
    }
    this.stats.racesFinished++;
    this.hudEl.hidden = true;
    if (!this.active) this._holdSolNotes(false);
    this.resPlace.textContent = R.place + 'º lugar · ' + secs + 's';
    this.resTxt.textContent = R.def.name + ' · Prêmio $' + basePrize + (R.maneuverBonus ? ' + Manobras $' + R.maneuverBonus : '') + ' = $' + totalPrize;
    this.resEl.hidden = false;
    this._disposeRaceVisuals();
  }

  quitRace() {
    if (!this.race) return false;
    this.stats.racesQuit++;
    this._cleanupRace();
    if (this.G && this.G.ui && this.G.ui.toast) this.G.ui.toast('Corrida aérea encerrada.', 1800);
    return true;
  }

  _disposeRaceVisuals() {
    const R = this.race;
    if (this.raceGroup) {
      this.root.remove(this.raceGroup);
      this.raceGroup = null;
    }
    if (R) {
      try { R.ringMatNext.dispose(); R.ringMatIdle.dispose(); R.arrowMat.dispose(); R.gpsGeo.dispose(); R.gpsMat.dispose(); } catch (e) { }
    }
  }

  _cleanupRace() {
    this._disposeRaceVisuals();
    this.race = null;
    if (this.hudEl) this.hudEl.hidden = true;
    if (!this.active) this._holdSolNotes(false);
  }

  _hookMap() {
    if (!HOOKS || !Array.isArray(HOOKS.map)) return;
    this._mapFn = (ctx, X, Z) => {
      if (!this.race || this.race.done) return;
      const R = this.race;
      const H = this.craft;
      const tgt = R.wps[R.nextWp];
      if (!tgt) return;
      ctx.save();
      ctx.strokeStyle = '#ffe47a';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(X(H.x), Z(H.z));
      ctx.lineTo(X(tgt[0]), Z(tgt[2]));
      ctx.stroke();
      ctx.fillStyle = '#00f5d4';
      ctx.beginPath();
      ctx.arc(X(tgt[0]), Z(tgt[2]), 5, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    };
    HOOKS.map.push(this._mapFn);
  }

  act() {
    if (this.active) { this.exitCar(); return true; }
    if (this.inviteCarIdx != null) { this.enterCar(this.inviteCarIdx); return true; }
    return false;
  }

  update(dt, t, camera) {
    this._t += dt;
    this._updateTraffic(dt, camera);
    if (this.race && !this.race.done) this._updateRace(dt);

    const G = this.G, p = G && G.player;
    if (!p || !G.started || this.active || this.race || this.selOpen || p.vehicle || G.pauseOpen || G.phoneOpen) {
      this._hideInvite();
      return;
    }
    const tb = document.getElementById('topBar');
    const busy = !!document.querySelector('.solNote') || (!!tb && (!!tb._np || (window.innerWidth > 900 && tb.getBoundingClientRect().bottom > 60))) ||
      (document.getElementById('d558Invite') && !document.getElementById('d558Invite').hidden) ||
      (document.getElementById('prompt') && !document.getElementById('prompt').hidden) ||
      (document.getElementById('note') && !document.getElementById('note').hidden);
    if (busy) { this._hideInvite(); return; }

    let near = -1, bestD = SHOW_INV;
    for (let i = 0; i < this.cars.length; i++) {
      const c = this.cars[i];
      const d = Math.hypot(p.x - c.padX, p.z - c.padZ);
      if (d < bestD) { bestD = d; near = i; }
    }
    if (near === -1) {
      if (this.inviteCarIdx != null) {
        const cur = this.cars[this.inviteCarIdx];
        if (Math.hypot(p.x - cur.padX, p.z - cur.padZ) > HIDE_INV) this._hideInvite();
      }
      this.declinedCarIdx = null;
      return;
    }
    if (this.declinedCarIdx === near) return;
    if (this.inviteCarIdx !== near) {
      this.inviteCarIdx = near;
      const c = this.cars[near];
      this.invTitle.textContent = '🚀 ' + c.name;
      this.invSub.textContent = c.tag + ' · ' + c.padName;
      this.invEl.hidden = false;
    }
  }

  checkClearance() {
    let ringHits = 0, segHits = 0, trafficHits = 0;
    for (const r of this.races) {
      const wps = r.waypoints;
      for (let i = 0; i < wps.length; i++) {
        const [x, y, z] = wps[i];
        if (y <= buildingTopAt(x, z, r.r)) ringHits++;
        {
          const [bx, by, bz] = wps[(i + 1) % wps.length];
          const steps = Math.max(4, Math.ceil(Math.hypot(bx - x, bz - z) / 10));
          for (let k = 0; k <= steps; k++) {
            const u = k / steps;
            const sx = lerp(x, bx, u), sy = lerp(y, by, u), sz = lerp(z, bz, u);
            if (sy <= buildingTopAt(sx, sz, 6)) segHits++;
          }
        }
      }
    }
    for (const a of this.trafficAgents) {
      if (a.y <= buildingTopAt(a.x, a.z, 3)) trafficHits++;
    }
    return { ringHits, segHits, trafficHits };
  }

  inspect() {
    const R = this.race;
    return {
      active: this.active,
      carIdx: this.carIdx,
      carName: this.cars[this.carIdx] ? this.cars[this.carIdx].name : null,
      carsCount: this.cars.length,
      racesCount: this.races.length,
      trafficCount: this.trafficAgents.length,
      craft: { x: Math.round(this.craft.x), y: Math.round(this.craft.y), z: Math.round(this.craft.z), vx: +this.craft.vx.toFixed(1), vy: +this.craft.vy.toFixed(1), vz: +this.craft.vz.toFixed(1), hover: this.craft.hover, turboT: +this.craft.turboT.toFixed(2), maneuver: this.craft.maneuver ? this.craft.maneuver.type : null },
      flames: this.getFlameState(),
      race: R ? { id: R.def.id, name: R.def.name, nextWp: R.nextWp, totalWp: R.wps.length, place: R.place, done: R.done, paid: R.paid, maneuverBonus: R.maneuverBonus, rivals: R.rivals.length, ringsVisible: R.rings.filter(m => m.visible).length, arrows: R.arrows.length, gps: !!R.gpsLine } : null,
      progress: this.progress,
      stats: this.stats,
      raceGroupPresent: !!this.raceGroup,
    };
  }
}
