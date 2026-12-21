// aerofleet2088.js — Frota de Carros Futurísticos Voadores (+100 anos) e Motos Voadoras Esportivas (Solara Sky / Neon Distrito 2088)
// 6 carros voadores futurísticos tunados + 4 motos voadoras esportivas de cores vibrantes diferentes.
// Chamas dinâmicas nos propulsores: embaixo ao subir + na traseira ao acelerar/turbo.
// Hangar Aéreo 2126 na Orla + App "🚗 Frota Voadora" no celular do jogo. Lazy-load via t483.js (0 KB inicial).
import * as THREE from 'three';
import { WATER_Y, surfaceY, LANDMARKS } from './world.js';
import { clamp } from './util.js';

export const HANGAR_2126 = { x: 332, z: -90 };

export const AERO_VEHICLES_2088 = [
  // ---- 6 CARROS VOADORES FUTURÍSTICOS TUNADOS (+100 ANOS) ----
  {
    id: 'solar-eagle',
    kind: 'car',
    name: 'Águia Solar 2126',
    tagline: 'Hypercar Dourado Solar · Asas Flutuantes',
    bodyColor: 0xffbe2e,
    trimColor: 0x1a1e2e,
    neonColor: 0x00f0ff,
    flameColor: 0xff7b00,
    accentHex: '#ffbe2e',
    maxSpeed: 98,
    accel: 68,
    agility: 2.85,
    climbSpeed: 42,
    wingStyle: 'gull',
  },
  {
    id: 'plasma-cyan',
    kind: 'car',
    name: 'Vórtice Plasma GT',
    tagline: 'Ciano Elétrico · Quad-Turbo Antigravidade',
    bodyColor: 0x00e5ff,
    trimColor: 0x101828,
    neonColor: 0xff2ec4,
    flameColor: 0x00e5ff,
    accentHex: '#00e5ff',
    maxSpeed: 102,
    accel: 72,
    agility: 2.95,
    climbSpeed: 44,
    wingStyle: 'split',
  },
  {
    id: 'ruby-turbo',
    kind: 'car',
    name: 'Rubi Hiper-V 2126',
    tagline: 'Vermelho Rubi · Pós-Combustor Triplo',
    bodyColor: 0xff2442,
    trimColor: 0x18131d,
    neonColor: 0xffd166,
    flameColor: 0xff5500,
    accentHex: '#ff2442',
    maxSpeed: 105,
    accel: 75,
    agility: 2.9,
    climbSpeed: 45,
    wingStyle: 'delta',
  },
  {
    id: 'neon-violet',
    kind: 'car',
    name: 'Nebulosa Roxo Hyper',
    tagline: 'Roxo Neon · Aerofólio Holográfico',
    bodyColor: 0x9b3dff,
    trimColor: 0x151029,
    neonColor: 0x4cff88,
    flameColor: 0xb84dff,
    accentHex: '#9b3dff',
    maxSpeed: 100,
    accel: 70,
    agility: 3.05,
    climbSpeed: 44,
    wingStyle: 'halo',
  },
  {
    id: 'quantum-emerald',
    kind: 'car',
    name: 'Esmeralda Quântico X',
    tagline: 'Verde Esmeralda · Propulsão Quântica',
    bodyColor: 0x00e676,
    trimColor: 0x0d1f1a,
    neonColor: 0x70f8ff,
    flameColor: 0x00ffaa,
    accentHex: '#00e676',
    maxSpeed: 101,
    accel: 73,
    agility: 3.1,
    climbSpeed: 46,
    wingStyle: 'split',
  },
  {
    id: 'titanium-silver',
    kind: 'car',
    name: 'Titânio 2126 Apex',
    tagline: 'Prata Titânio Cromado · Luxo 2126',
    bodyColor: 0xe2ecff,
    trimColor: 0x1c2538,
    neonColor: 0x38a8ff,
    flameColor: 0x38c8ff,
    accentHex: '#cfe0ff',
    maxSpeed: 104,
    accel: 74,
    agility: 2.95,
    climbSpeed: 45,
    wingStyle: 'gull',
  },

  // ---- 4 MOTOS VOADORAS ESPORTIVAS FUTURÍSTICAS ----
  {
    id: 'moto-cyber-red',
    kind: 'moto',
    name: 'Moto Kataná Rubi 2126',
    tagline: 'Superbike Voadora · Anéis Antigravidade',
    bodyColor: 0xff2a55,
    trimColor: 0x171422,
    neonColor: 0x00f5ff,
    flameColor: 0xff6200,
    accentHex: '#ff2a55',
    maxSpeed: 106,
    accel: 82,
    agility: 3.45,
    climbSpeed: 48,
  },
  {
    id: 'moto-cyan-pulse',
    kind: 'moto',
    name: 'Moto Pulso Ciano R1',
    tagline: 'Esportiva Ciano · Turbinas Inclinadas',
    bodyColor: 0x00d9ff,
    trimColor: 0x0e1a2a,
    neonColor: 0xffe033,
    flameColor: 0x00e5ff,
    accentHex: '#00d9ff',
    maxSpeed: 108,
    accel: 84,
    agility: 3.55,
    climbSpeed: 49,
  },
  {
    id: 'moto-gold-comet',
    kind: 'moto',
    name: 'Moto Cometa Dourada',
    tagline: 'Dourado Solar · Jato Esportivo Duplo',
    bodyColor: 0xffb700,
    trimColor: 0x1e1828,
    neonColor: 0xc850ff,
    flameColor: 0xff9500,
    accentHex: '#ffb700',
    maxSpeed: 107,
    accel: 83,
    agility: 3.5,
    climbSpeed: 48,
  },
  {
    id: 'moto-lime-viper',
    kind: 'moto',
    name: 'Moto Víbora Esmeralda',
    tagline: 'Verde Neon · Ultra-Ágil p/ Manobras',
    bodyColor: 0x39ff14,
    trimColor: 0x101c18,
    neonColor: 0xff3fa8,
    flameColor: 0x39ff88,
    accentHex: '#39ff14',
    maxSpeed: 105,
    accel: 86,
    agility: 3.65,
    climbSpeed: 50,
  },
];

export function getAeroSpec(id) {
  return AERO_VEHICLES_2088.find(v => v.id === id) || AERO_VEHICLES_2088[0];
}

function el(tag, cls, txt) {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (txt != null) e.textContent = txt;
  return e;
}

// Cria um conjunto de chama volumétrica (núcleo branco-dourado + halo colorido pulsante)
function createFlameJet(outerColor, radius, length) {
  const g = new THREE.Group();
  const outerGeo = new THREE.ConeGeometry(radius, length, 10, 1, true);
  outerGeo.translate(0, -length * 0.5, 0);
  const outerMat = new THREE.MeshBasicMaterial({
    color: outerColor,
    transparent: true,
    opacity: 0.78,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    side: THREE.DoubleSide,
    toneMapped: false,
  });
  const outer = new THREE.Mesh(outerGeo, outerMat);

  const innerGeo = new THREE.ConeGeometry(radius * 0.54, length * 0.72, 8, 1, true);
  innerGeo.translate(0, -length * 0.36, 0);
  const innerMat = new THREE.MeshBasicMaterial({
    color: 0xfff8dc,
    transparent: true,
    opacity: 0.95,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    side: THREE.DoubleSide,
    toneMapped: false,
  });
  const inner = new THREE.Mesh(innerGeo, innerMat);

  g.add(outer, inner);
  g.userData = { outer, inner, outerMat, innerMat, baseColor: outerColor };
  return g;
}

// Constrói o modelo 3D ultra-futurístico (+100 anos) de Carro Voador ou Moto Voadora Esportiva
export function buildAeroVehicleMesh(spec, opts = {}) {
  const root = new THREE.Group();
  const body = new THREE.Group();
  root.add(body);

  const paintMat = new THREE.MeshPhysicalMaterial({
    color: spec.bodyColor,
    metalness: 0.86,
    roughness: 0.16,
    clearcoat: 1.0,
    clearcoatRoughness: 0.08,
  });
  const trimMat = new THREE.MeshStandardMaterial({
    color: spec.trimColor,
    metalness: 0.65,
    roughness: 0.34,
  });
  const chromeMat = new THREE.MeshStandardMaterial({
    color: 0xdce8ff,
    metalness: 0.94,
    roughness: 0.12,
  });
  const glassMat = new THREE.MeshPhysicalMaterial({
    color: 0x0b2038,
    metalness: 0.2,
    roughness: 0.06,
    transmission: 0.45,
    transparent: true,
    opacity: 0.72,
    clearcoat: 1.0,
  });
  const neonMat = new THREE.MeshBasicMaterial({
    color: spec.neonColor,
    toneMapped: false,
  });
  const tailMat = new THREE.MeshBasicMaterial({
    color: 0xff2957,
    toneMapped: false,
  });
  const headMat = new THREE.MeshBasicMaterial({
    color: 0xfff8e6,
    toneMapped: false,
  });

  const bottomFlames = [];
  const rearFlames = [];
  const rings = [];

  if (spec.kind === 'car') {
    // ---- CARRO VOADOR FUTURÍSTICO (+100 ANOS) ----
    const chassis = new THREE.Mesh(new THREE.BoxGeometry(2.15, 0.42, 4.95), trimMat);
    chassis.position.set(0, 0.46, 0);
    body.add(chassis);

    const hull = new THREE.Mesh(new THREE.BoxGeometry(2.04, 0.46, 4.55), paintMat);
    hull.position.set(0, 0.78, -0.05);
    body.add(hull);

    const nose = new THREE.Mesh(new THREE.BoxGeometry(1.88, 0.28, 1.55), paintMat);
    nose.position.set(0, 0.66, 1.98);
    nose.rotation.x = 0.16;
    body.add(nose);

    for (const side of [-1, 1]) {
      const pod = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.44, 4.2), paintMat);
      pod.position.set(side * 1.18, 0.62, -0.05);
      body.add(pod);

      const strip = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.09, 4.1), neonMat);
      strip.position.set(side * 1.41, 0.64, -0.05);
      body.add(strip);

      const wingW = spec.wingStyle === 'gull' ? 0.95 : 0.75;
      const wing = new THREE.Mesh(new THREE.BoxGeometry(wingW, 0.08, 1.45), paintMat);
      wing.position.set(side * (1.45 + wingW * 0.35), 0.74, -0.65);
      wing.rotation.z = side * (spec.wingStyle === 'gull' ? 0.22 : -0.1);
      body.add(wing);

      const wingTip = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.12, 1.4), neonMat);
      wingTip.position.set(side * (1.45 + wingW * 0.8), 0.78, -0.65);
      body.add(wingTip);
    }

    const canopy = new THREE.Mesh(new THREE.BoxGeometry(1.56, 0.56, 2.35), glassMat);
    canopy.position.set(0, 1.18, -0.15);
    body.add(canopy);

    const roof = new THREE.Mesh(new THREE.BoxGeometry(1.34, 0.12, 1.75), paintMat);
    roof.position.set(0, 1.48, -0.22);
    body.add(roof);

    const spL = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.55, 0.32), trimMat);
    spL.position.set(-0.88, 1.24, -2.18);
    const spR = spL.clone();
    spR.position.x = 0.88;
    const spBar = new THREE.Mesh(new THREE.BoxGeometry(2.35, 0.1, 0.46), paintMat);
    spBar.position.set(0, 1.52, -2.28);
    spBar.rotation.x = -0.14;
    const spNeon = new THREE.Mesh(new THREE.BoxGeometry(2.26, 0.05, 0.08), neonMat);
    spNeon.position.set(0, 1.52, -2.52);
    body.add(spL, spR, spBar, spNeon);

    const headBar = new THREE.Mesh(new THREE.BoxGeometry(1.76, 0.11, 0.12), headMat);
    headBar.position.set(0, 0.66, 2.74);
    const tailBar = new THREE.Mesh(new THREE.BoxGeometry(1.96, 0.12, 0.12), tailMat);
    tailBar.position.set(0, 0.86, -2.48);
    body.add(headBar, tailBar);

    const underNeon = new THREE.Mesh(new THREE.BoxGeometry(1.7, 0.05, 3.9), neonMat);
    underNeon.position.set(0, 0.24, 0);
    body.add(underNeon);

    // 4 Turbinas Antigravidade com CHAMAS INFERIORES (saem embaixo ao subir!)
    const podPos = [
      [-1.18, 0.26, 1.48],
      [1.18, 0.26, 1.48],
      [-1.18, 0.26, -1.52],
      [1.18, 0.26, -1.52],
    ];
    for (const [px, py, pz] of podPos) {
      const nozzle = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.42, 0.24, 14), chromeMat);
      nozzle.position.set(px, py, pz);
      body.add(nozzle);

      const ring = new THREE.Mesh(new THREE.TorusGeometry(0.4, 0.055, 8, 20), neonMat);
      ring.rotation.x = Math.PI / 2;
      ring.position.set(px, py - 0.1, pz);
      body.add(ring);
      rings.push(ring);

      const flame = createFlameJet(spec.flameColor, 0.34, 2.45);
      flame.position.set(px, py - 0.12, pz);
      body.add(flame);
      bottomFlames.push(flame);
    }

    // 3 ou 4 Pós-combustores traseiros com CHAMAS TRASEIRAS (saem atrás ao acelerar/turbo!)
    const rearXs = spec.wingStyle === 'delta' ? [-0.62, 0, 0.62] : [-0.72, -0.26, 0.26, 0.72];
    for (const rx of rearXs) {
      const exhaust = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.2, 0.38, 12), chromeMat);
      exhaust.rotation.x = Math.PI / 2;
      exhaust.position.set(rx, 0.62, -2.52);
      body.add(exhaust);

      const rFlame = createFlameJet(spec.flameColor, 0.22, 2.95);
      rFlame.rotation.x = -Math.PI / 2;
      rFlame.position.set(rx, 0.62, -2.68);
      body.add(rFlame);
      rearFlames.push(rFlame);
    }
  } else {
    // ---- MOTO VOADORA ESPORTIVA FUTURÍSTICA (+100 ANOS) ----
    const core = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.52, 2.85), trimMat);
    core.position.set(0, 0.76, 0);
    body.add(core);

    const fairing = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.44, 1.95), paintMat);
    fairing.position.set(0, 0.96, 0.32);
    fairing.rotation.x = 0.14;
    body.add(fairing);

    const nose = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.28, 0.95), paintMat);
    nose.position.set(0, 0.88, 1.48);
    nose.rotation.x = 0.32;
    body.add(nose);

    const visor = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.36, 0.85), glassMat);
    visor.position.set(0, 1.26, 0.82);
    visor.rotation.x = -0.45;
    body.add(visor);

    const handlebar = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 1.08, 8), chromeMat);
    handlebar.rotation.z = Math.PI / 2;
    handlebar.position.set(0, 1.18, 0.58);
    body.add(handlebar);

    const seat = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.18, 0.95), trimMat);
    seat.position.set(0, 1.06, -0.35);
    const tailFin = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.2, 0.95), paintMat);
    tailFin.position.set(0, 1.12, -1.24);
    tailFin.rotation.x = -0.18;
    body.add(seat, tailFin);

    for (const side of [-1, 1]) {
      const fin = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.07, 1.1), paintMat);
      fin.position.set(side * 0.58, 0.82, 0.1);
      fin.rotation.z = side * -0.18;
      body.add(fin);

      const nBar = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.08, 2.35), neonMat);
      nBar.position.set(side * 0.42, 0.82, 0.05);
      body.add(nBar);
    }

    const headLight = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.12, 0.12), headMat);
    headLight.position.set(0, 0.92, 1.92);
    const tailLight = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.1, 0.1), tailMat);
    tailLight.position.set(0, 1.14, -1.7);
    body.add(headLight, tailLight);

    // 2 Anéis Antigravidade flutuantes + CHAMAS INFERIORES ao subir!
    for (const pz of [1.18, -1.12]) {
      const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.38, 0.2, 14), chromeMat);
      hub.position.set(0, 0.34, pz);
      body.add(hub);

      const ring = new THREE.Mesh(new THREE.TorusGeometry(0.44, 0.06, 8, 22), neonMat);
      ring.rotation.x = Math.PI / 2;
      ring.position.set(0, 0.26, pz);
      body.add(ring);
      rings.push(ring);

      const bFlame = createFlameJet(spec.flameColor, 0.3, 2.25);
      bFlame.position.set(0, 0.24, pz);
      body.add(bFlame);
      bottomFlames.push(bFlame);
    }

    // 2 Turbinas traseiras esportivas com CHAMAS TRASEIRAS ao acelerar!
    for (const rx of [-0.24, 0.24]) {
      const pipe = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.16, 0.45, 10), chromeMat);
      pipe.rotation.x = Math.PI / 2;
      pipe.position.set(rx, 0.82, -1.62);
      body.add(pipe);

      const rFlame = createFlameJet(spec.flameColor, 0.19, 2.65);
      rFlame.rotation.x = -Math.PI / 2;
      rFlame.position.set(rx, 0.82, -1.82);
      body.add(rFlame);
      rearFlames.push(rFlame);
    }
  }

  if (opts.withAiRider) {
    const riderMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.4 });
    const helmMat = new THREE.MeshPhysicalMaterial({ color: spec.neonColor, metalness: 0.7, roughness: 0.15, clearcoat: 1 });
    const torso = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.52, 0.26), riderMat);
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.18, 10, 10), helmMat);
    if (spec.kind === 'moto') {
      torso.position.set(0, 1.38, -0.2);
      torso.rotation.x = 0.35;
      head.position.set(0, 1.72, -0.06);
    } else {
      torso.position.set(0, 1.06, -0.1);
      head.position.set(0, 1.38, -0.1);
    }
    body.add(torso, head);
  }

  return {
    root,
    body,
    bottomFlames,
    rearFlames,
    rings,
    spec,
    seatOffset: spec.kind === 'moto' ? { x: 0, y: 0.96, z: -0.22 } : { x: 0, y: 0.62, z: -0.1 },
  };
}

// Atualiza as chamas dinâmicas em tempo real:
// - bottomFlames: saem forte na parte de baixo ao SUBIR
// - rearFlames: saem forte na traseira ao IR PARA FRENTE / TURBO
export function updateAeroFlames(rig, state, dt, t) {
  const pulse = 0.86 + 0.18 * Math.sin(t * 36 + (state.phase || 0));
  const pulse2 = 0.84 + 0.2 * Math.cos(t * 42 + (state.phase || 0));

  const climbing = clamp((state.ascend || 0) * 1.15 + Math.max(0, (state.vy || 0) * 0.055), 0, 1.6);
  const hoverIdle = state.active ? 0.24 : 0.08;
  const bottomPower = clamp(hoverIdle + climbing * 1.15 + (state.turbo ? 0.25 : 0), 0.05, 1.9);

  for (const fl of rig.bottomFlames) {
    fl.visible = state.active || bottomPower > 0.06;
    const lenScale = bottomPower * pulse;
    const radScale = 0.65 + bottomPower * 0.42;
    fl.scale.set(radScale, lenScale, radScale);
    fl.userData.outerMat.opacity = clamp(0.32 + bottomPower * 0.46, 0.2, 0.95);
    fl.userData.innerMat.opacity = clamp(0.4 + bottomPower * 0.52, 0.25, 1.0);
    fl.userData.outerMat.color.setHex(climbing > 0.22 ? 0xff8c1a : fl.userData.baseColor);
  }

  const fwd = clamp((state.forward || 0) * 1.0 + Math.max(0, (state.speed || 0) / 72), 0, 1.5);
  const rearPower = state.turbo ? clamp(1.38 + fwd * 0.55, 1.38, 2.2) : fwd;

  for (const fl of rig.rearFlames) {
    fl.visible = rearPower > 0.08;
    if (fl.visible) {
      const lenScale = clamp(0.28 + rearPower * 1.08, 0.22, 2.4) * pulse2;
      const radScale = 0.62 + Math.min(1.1, rearPower * 0.55);
      fl.scale.set(radScale, lenScale, radScale);
      fl.userData.outerMat.opacity = clamp(0.35 + rearPower * 0.5, 0.25, 0.96);
      fl.userData.innerMat.opacity = clamp(0.45 + rearPower * 0.5, 0.35, 1.0);
      fl.userData.outerMat.color.setHex(state.turbo ? 0x00e5ff : 0xff6a00);
    }
  }

  for (let i = 0; i < rig.rings.length; i++) {
    const r = rig.rings[i];
    const s = 0.96 + 0.07 * Math.sin(t * 7 + i * 1.5) + (climbing > 0.2 ? 0.08 : 0);
    r.scale.set(s, s, 1);
  }

  return { bottomPower, rearPower };
}

export class AeroFleet2088 {
  constructor(G) {
    this.G = G;
    this.specs = AERO_VEHICLES_2088;
    this.selectedId = AERO_VEHICLES_2088[0].id;
    this.hangarGroup = new THREE.Group();
    this.showcase = [];
    this._nearHangar = false;

    this._buildHangar();
    this._patchPhoneAndMap();
    G.aeroFleet = this;
  }

  _buildHangar() {
    const G = this.G;
    const baseY = Math.max(surfaceY(HANGAR_2126.x, HANGAR_2126.z), WATER_Y + 0.3);
    this.hangarY = baseY;
    this.hangarGroup.position.set(HANGAR_2126.x, baseY, HANGAR_2126.z);

    const padMat = new THREE.MeshStandardMaterial({ color: 0x161f33, metalness: 0.72, roughness: 0.28 });
    const pad = new THREE.Mesh(new THREE.CylinderGeometry(16.5, 17.8, 0.55, 32), padMat);
    pad.position.y = 0.25;
    this.hangarGroup.add(pad);

    const ringOuter = new THREE.Mesh(
      new THREE.TorusGeometry(16.2, 0.24, 10, 48),
      new THREE.MeshBasicMaterial({ color: 0x00f0ff, toneMapped: false })
    );
    ringOuter.rotation.x = Math.PI / 2;
    ringOuter.position.y = 0.58;
    this.hangarGroup.add(ringOuter);

    const ringInner = new THREE.Mesh(
      new THREE.TorusGeometry(9.6, 0.14, 8, 36),
      new THREE.MeshBasicMaterial({ color: 0xffbe2e, toneMapped: false })
    );
    ringInner.rotation.x = Math.PI / 2;
    ringInner.position.y = 0.56;
    this.hangarGroup.add(ringInner);

    const arch = new THREE.Mesh(
      new THREE.TorusGeometry(11.5, 0.26, 10, 32, Math.PI),
      new THREE.MeshBasicMaterial({ color: 0x00e5ff, toneMapped: false })
    );
    arch.position.set(0, 0.5, -10.5);
    this.hangarGroup.add(arch);

    const beam = new THREE.Mesh(
      new THREE.CylinderGeometry(0.45, 2.2, 46, 12, 1, true),
      new THREE.MeshBasicMaterial({
        color: 0xffbe2e,
        transparent: true,
        opacity: 0.14,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        side: THREE.DoubleSide,
        toneMapped: false,
      })
    );
    beam.position.y = 23;
    this.hangarGroup.add(beam);
    this._beacon = beam;

    const showIds = [
      { id: 'solar-eagle', x: -6.2, z: -2.2, rot: 0.45 },
      { id: 'plasma-cyan', x: 6.2, z: -2.2, rot: -0.45 },
      { id: 'moto-cyber-red', x: 0, z: 5.5, rot: 0 },
    ];
    for (let i = 0; i < showIds.length; i++) {
      const item = showIds[i];
      const spec = getAeroSpec(item.id);
      const rig = buildAeroVehicleMesh(spec);
      rig.root.position.set(item.x, 1.35, item.z);
      rig.root.rotation.y = item.rot;
      this.hangarGroup.add(rig.root);
      this.showcase.push({ rig, baseY: 1.35, phase: i * 2.1, spec });
    }

    G.scene.add(this.hangarGroup);

    LANDMARKS.push({
      id: 'hangar2126',
      name: 'Hangar Frota Voadora 2126',
      x: HANGAR_2126.x,
      z: HANGAR_2126.z,
      r: 20,
      look: [HANGAR_2126.x, baseY + 4, HANGAR_2126.z],
    });
  }

  _patchPhoneAndMap() {
    const ui = this.G.ui;
    if (!ui) return;
    const self = this;

    if (ui.drawMini && !ui._aeroMiniPatched) {
      ui._aeroMiniPatched = true;
      const origMini = ui.drawMini.bind(ui);
      ui.drawMini = function (G) {
        origMini(G);
        try {
          const c = document.getElementById('mini');
          if (!c) return;
          const ctx = c.getContext('2d');
          const p = G.player;
          const dx = HANGAR_2126.x - p.x;
          const dz = HANGAR_2126.z - p.z;
          const sc = 0.24;
          const mx = 110 + dx * sc;
          const my = 110 + dz * sc;
          if (mx > 8 && mx < 212 && my > 8 && my < 212) {
            ctx.save();
            ctx.fillStyle = '#ffbe2e';
            ctx.beginPath();
            ctx.arc(mx, my, 4.5, 0, Math.PI * 2);
            ctx.fill();
            ctx.strokeStyle = '#00f0ff';
            ctx.lineWidth = 1.5;
            ctx.stroke();
            ctx.restore();
          }
        } catch (_) {}
      };
    }

    if (ui.phoneHome && !ui._aeroFleetPhonePatched) {
      ui._aeroFleetPhonePatched = true;
      const origHome = ui.phoneHome.bind(ui);
      ui.phoneHome = function () {
        origHome();
        try {
          const apps = document.querySelector('#phBody .apps');
          if (!apps || apps.querySelector('[data-p="aerofleet2088"]')) return;
          const btn = el('button', 'app');
          btn.dataset.p = 'aerofleet2088';
          const ic = el('span', 'ic', '🚗');
          ic.style.background = 'linear-gradient(135deg,#ffbe2e,#ff5500)';
          btn.append(ic, document.createTextNode('Frota Voadora'));
          const ov = apps.querySelector('[data-p="ovni2088"]');
          if (ov && ov.nextSibling) apps.insertBefore(btn, ov.nextSibling);
          else apps.insertBefore(btn, apps.firstChild);
        } catch (_) {}
      };

      if (ui.phonePage) {
        const origPage = ui.phonePage.bind(ui);
        ui.phonePage = (p) => {
          if (p === 'aerofleet2088') {
            self.openPhoneApp();
            return;
          }
          origPage(p);
        };
      }
    }
  }

  openPhoneApp() {
    const G = this.G;
    const body = document.getElementById('phBody');
    const titleEl = document.getElementById('phTitle');
    if (!body) return;
    if (titleEl) titleEl.textContent = '🚗 Frota Voadora 2126';
    body.textContent = '';

    const wrap = el('div');
    wrap.style.cssText = 'display:flex;flex-direction:column;gap:8px;padding:4px 2px;color:#eef8ff;font-family:system-ui,-apple-system,sans-serif';

    const hdr = el('div');
    hdr.style.cssText = 'background:linear-gradient(135deg,rgba(255,190,46,.18),rgba(0,229,255,.15));border:1px solid rgba(255,190,46,.45);border-radius:12px;padding:9px 10px;font-size:11.5px;line-height:1.35';
    const hTitle = el('div', '', '🚀 6 Carros Voadores + 4 Motos Esportivas');
    hTitle.style.cssText = 'font-weight:800;font-size:13px;color:#ffd166;margin-bottom:3px';
    const hSub = el('div', '', 'Escolha um veículo futurístico (+100 anos) para voar agora pela cidade ou disputar as 20 Corridas Aéreas!');
    hdr.append(hTitle, hSub);
    wrap.appendChild(hdr);

    const closePhone = () => {
      if (G.ui && G.ui.closePhone) G.ui.closePhone();
      else {
        const ph = document.getElementById('phone');
        if (ph) ph.hidden = true;
        G.phoneOpen = false;
      }
    };

    const btnRaces = el('button', '', '🏁 Abrir as 20 Corridas Aéreas');
    btnRaces.style.cssText = 'padding:9px 10px;border-radius:11px;border:1px solid rgba(0,240,255,.65);background:linear-gradient(135deg,#00b4d8,#5e60ce);color:#fff;font-weight:800;font-size:12px;cursor:pointer';
    btnRaces.onclick = () => {
      if (G.aeroRace) G.aeroRace.openPhoneApp();
    };
    wrap.appendChild(btnRaces);

    for (const v of this.specs) {
      const card = el('div');
      card.style.cssText = 'display:flex;align-items:center;justify-content:space-between;gap:8px;padding:8px 9px;border-radius:11px;background:rgba(14,22,40,.9);border:1px solid rgba(255,255,255,.14)';

      const left = el('div');
      left.style.cssText = 'display:flex;align-items:center;gap:8px;min-width:0';

      const swatch = el('div', '', v.kind === 'moto' ? '🏍️' : '🚗');
      swatch.style.cssText = 'width:32px;height:32px;border-radius:9px;display:flex;align-items:center;justify-content:center;font-size:16px;flex-shrink:0;background:' + v.accentHex + ';box-shadow:0 0 10px ' + v.accentHex + '66';

      const txt = el('div');
      txt.style.cssText = 'min-width:0';
      const nm = el('div', '', v.name);
      nm.style.cssText = 'font-weight:800;font-size:12px;color:#fff;white-space:nowrap;overflow:hidden;text-overflow:ellipsis';
      const tg = el('div', '', v.tagline);
      tg.style.cssText = 'font-size:10px;color:#a8c7e8;white-space:nowrap;overflow:hidden;text-overflow:ellipsis';
      txt.append(nm, tg);
      left.append(swatch, txt);

      const flyBtn = el('button', '', 'Voar');
      flyBtn.style.cssText = 'padding:6px 10px;border-radius:9px;border:none;background:' + v.accentHex + ';color:#08101c;font-weight:900;font-size:11px;cursor:pointer;flex-shrink:0';
      flyBtn.onclick = () => {
        this.selectedId = v.id;
        closePhone();
        if (G.aeroRace) G.aeroRace.startFreeFlight(v.id);
      };

      card.append(left, flyBtn);
      wrap.appendChild(card);
    }

    const btnHangar = el('button', '', '📍 Ir para o Hangar 2126 (Orla)');
    btnHangar.style.cssText = 'padding:8px 10px;border-radius:10px;border:1px solid rgba(255,255,255,.24);background:rgba(255,255,255,.08);color:#e2f2ff;font-weight:700;font-size:11.5px;cursor:pointer';
    btnHangar.onclick = () => {
      closePhone();
      const p = G.player;
      p.x = HANGAR_2126.x - 14;
      p.z = HANGAR_2126.z + 12;
      p.y = Math.max(surfaceY(p.x, p.z), WATER_Y + 0.3);
      p.vx = p.vy = p.vz = 0;
      if (G.hero && G.hero.g) G.hero.g.position.set(p.x, p.y, p.z);
      if (G.snapCam) G.snapCam();
      G.ui && G.ui.toast('🚀 Bem-vindo ao Hangar da Frota Voadora 2126!', 2600);
    };
    wrap.appendChild(btnHangar);

    body.appendChild(wrap);
  }

  act() {
    if (this.G.paused || this.G.phoneOpen) return false;
    if (this._nearHangar && this.G.aeroRace && this.G.aeroRace.mode === 'idle') {
      this.G.aeroRace.startFreeFlight(this.selectedId);
      return true;
    }
    return false;
  }

  update(dt, t) {
    for (const s of this.showcase) {
      s.rig.root.position.y = s.baseY + Math.sin(t * 2.2 + s.phase) * 0.22;
      s.rig.root.rotation.y += dt * 0.28;
      updateAeroFlames(s.rig, { active: true, ascend: 0.12, forward: 0, speed: 0, turbo: false, phase: s.phase }, dt, t);
    }

    const G = this.G;
    const p = G.player;
    const d = Math.hypot(p.x - HANGAR_2126.x, p.z - HANGAR_2126.z);
    if (this._beacon) this._beacon.visible = d > 28;
    const inAero = G.aeroRace && G.aeroRace.mode !== 'idle';
    this._nearHangar = !inAero && !p.vehicle && d < 18;
  }
}
