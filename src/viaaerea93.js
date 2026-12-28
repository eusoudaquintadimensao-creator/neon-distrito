// ACDM-93: Via Aérea 2088 — EXCLUSIVO do Neon Distrito 2088 (nunca no Solara Bay).
// Corredor aéreo organizado a 15–20 m de altura diretamente sobre as ruas principais (LINES de world.js),
// com mão e contramão separadas, balizadores/setas holográficas leves, carros e motos futurísticas 3D HD
// com 6 skins, e estouros luminosos de propulsor/escapamento ("surdina") + som sutil via WebAudio.
// Carregado DEPOIS do JOGAR pelo hub src/t483.js do Neon (lazy): 0 KB no download inicial.
// Leveza: geometrias mescladas por material, materiais/texturas compartilhados por skin, pool fixo de veículos,
// quantidade adaptada ao modo (leve/médio/alto), zero alocação por quadro. Sem innerHTML, sem eval, sem rede.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { LINES, surfaceY } from './world.js';
import { clamp, lerp } from './util.js';

export const SKINS_93 = [
  { name: 'Cyber Ciano-Carbono', base: '#12303a', body: '#0fd6ea', accent: '#0a0f14', glow: 0x29f0ff },
  { name: 'Plasma Magenta-Prata', base: '#b9c0cc', body: '#e030b8', accent: '#f1f3f8', glow: 0xff5ad8 },
  { name: 'Ouro Solar-Obsidiana', base: '#141210', body: '#f0b429', accent: '#2a2418', glow: 0xffd166 },
  { name: 'Esmeralda Neon-Titânio', base: '#8d979f', body: '#19d67a', accent: '#3b444c', glow: 0x45ff9a },
  { name: 'Branco Pérola-Azul Elétrico', base: '#eef2f8', body: '#2f6bff', accent: '#c9d4e6', glow: 0x4da6ff },
  { name: 'Rubi Metálico-Cromo', base: '#cfd3da', body: '#d1162f', accent: '#8e1424', glow: 0xff4a5a },
];

const LANE_OFF = 2.6;     // mão e contramão separadas (cada uma 2,6 m do eixo da rua)
const CAR_H = 16.6, MOTO_H = 18.4; // alturas dentro da faixa 15–20 m acima da rua
const VIEW_R = 230;

function skinTexture(s) {
  const c = document.createElement('canvas'); c.width = 512; c.height = 256;
  const x = c.getContext('2d');
  const grd = x.createLinearGradient(0, 0, 0, 256);
  grd.addColorStop(0, s.base); grd.addColorStop(0.5, s.body); grd.addColorStop(1, s.base);
  x.fillStyle = grd; x.fillRect(0, 0, 512, 256);
  // painéis de carroceria HD: linhas de painel, rebites e faixa de acento
  x.strokeStyle = 'rgba(0,0,0,.35)'; x.lineWidth = 2;
  for (let i = 1; i < 8; i++) { x.beginPath(); x.moveTo(i * 64, 0); x.lineTo(i * 64, 256); x.stroke(); }
  x.beginPath(); x.moveTo(0, 70); x.lineTo(512, 70); x.moveTo(0, 186); x.lineTo(512, 186); x.stroke();
  x.fillStyle = s.accent; x.fillRect(0, 118, 512, 20);
  x.fillStyle = 'rgba(255,255,255,.28)'; x.fillRect(0, 40, 512, 6);
  x.fillStyle = 'rgba(255,255,255,.55)';
  for (let i = 0; i < 8; i++) for (const yy of [16, 240]) { x.beginPath(); x.arc(i * 64 + 32, yy, 2.5, 0, Math.PI * 2); x.fill(); }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.anisotropy = 4; t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter;
  return t;
}

function ni(g) { return g.index ? g.toNonIndexed() : g; }

function carGeometries() {
  // chassi esculpido aerodinâmico (perfil lateral extrudado)
  const sh = new THREE.Shape();
  sh.moveTo(-2.3, 0.0); sh.quadraticCurveTo(-2.6, 0.35, -2.1, 0.55); sh.lineTo(-1.2, 0.62);
  sh.quadraticCurveTo(-0.4, 1.12, 0.5, 1.05); sh.quadraticCurveTo(1.3, 0.95, 1.7, 0.55);
  sh.quadraticCurveTo(2.5, 0.45, 2.45, 0.12); sh.quadraticCurveTo(2.2, -0.12, 1.4, -0.14);
  sh.lineTo(-1.6, -0.14); sh.quadraticCurveTo(-2.3, -0.14, -2.3, 0.0);
  const hull = new THREE.ExtrudeGeometry(sh, { depth: 1.7, bevelEnabled: true, bevelThickness: 0.12, bevelSize: 0.14, bevelSegments: 3, curveSegments: 8 });
  hull.rotateY(Math.PI / 2); hull.translate(-0.85, 0, 0); // centraliza a largura (extrusao 1.7) // comprimento ao longo de Z
  const body = [ni(hull)];
  // aerofólio traseiro e aletas laterais
  body.push(ni(new THREE.BoxGeometry(2.3, 0.07, 0.42).translate(0, 0.78, -2.25)));
  for (const s of [-1, 1]) {
    body.push(ni(new THREE.BoxGeometry(0.08, 0.42, 0.5).translate(s * 1.12, 0.58, -2.25)));
    body.push(ni(new THREE.BoxGeometry(0.7, 0.06, 0.9).rotateZ(s * 0.12).translate(s * 1.25, 0.25, -0.2)));
  }
  // cabine/viseira translúcida
  const glass = [ni(new THREE.SphereGeometry(0.72, 18, 10, 0, Math.PI * 2, 0, Math.PI / 2).scale(1, 0.62, 1.55).translate(0, 0.62, 0.15))];
  // turbinas laterais e propulsores traseiros (carcaça escura)
  const dark = [];
  for (const s of [-1, 1]) {
    dark.push(ni(new THREE.CylinderGeometry(0.26, 0.3, 1.1, 14).rotateX(Math.PI / 2).translate(s * 1.2, 0.12, -0.9)));
    dark.push(ni(new THREE.CylinderGeometry(0.2, 0.24, 0.5, 12).rotateX(Math.PI / 2).translate(s * 0.5, 0.1, -2.45)));
  }
  // luzes: faróis dianteiros, lanternas traseiras, bocais luminosos
  const light = [];
  for (const s of [-1, 1]) {
    light.push(ni(new THREE.BoxGeometry(0.42, 0.08, 0.05).translate(s * 0.55, 0.3, 2.42)));
    light.push(ni(new THREE.BoxGeometry(0.5, 0.07, 0.05).translate(s * 0.55, 0.42, -2.5)));
    light.push(ni(new THREE.CircleGeometry(0.2, 14).translate(s * 1.2, 0.12, -1.46)));
    light.push(ni(new THREE.CircleGeometry(0.15, 12).translate(s * 0.5, 0.1, -2.71)));
  }
  light.push(ni(new THREE.BoxGeometry(1.5, 0.04, 3.2).translate(0, -0.16, 0)));
  return { body: mergeGeometries(body), glass: mergeGeometries(glass), dark: mergeGeometries(dark), light: mergeGeometries(light) };
}

function motoGeometries() {
  const body = [];
  const tank = new THREE.SphereGeometry(0.42, 16, 10); tank.scale(0.8, 0.62, 2.3); tank.translate(0, 0.55, 0.1);
  body.push(ni(tank));
  body.push(ni(new THREE.ConeGeometry(0.3, 1.1, 12).rotateX(Math.PI / 2).translate(0, 0.5, 1.35)));  // carenagem frontal
  body.push(ni(new THREE.ConeGeometry(0.26, 0.9, 12).rotateX(-Math.PI / 2).translate(0, 0.58, -1.25))); // rabeta
  for (const s of [-1, 1]) body.push(ni(new THREE.BoxGeometry(0.55, 0.05, 0.7).rotateZ(s * -0.18).translate(s * 0.55, 0.42, -0.1)));
  const glass = [ni(new THREE.SphereGeometry(0.3, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2).scale(1, 0.8, 1.4).rotateX(-0.5).translate(0, 0.72, 0.75))];
  const dark = [];
  for (const s of [-1, 1]) dark.push(ni(new THREE.CylinderGeometry(0.11, 0.14, 0.7, 10).rotateX(Math.PI / 2).translate(s * 0.26, 0.32, -1.55)));
  dark.push(ni(new THREE.BoxGeometry(0.62, 0.05, 0.08).translate(0, 0.86, 0.95))); // guidão
  // piloto estilizado inclinado para frente
  const rider = [];
  const torso = new THREE.CapsuleGeometry(0.17, 0.42, 4, 10); torso.rotateX(0.95); torso.translate(0, 0.98, -0.15); rider.push(ni(torso));
  rider.push(ni(new THREE.SphereGeometry(0.17, 12, 9).translate(0, 1.2, 0.28)));
  for (const s of [-1, 1]) {
    const arm = new THREE.CapsuleGeometry(0.055, 0.42, 3, 8); arm.rotateX(1.25); arm.rotateZ(s * 0.25); arm.translate(s * 0.2, 0.98, 0.38); rider.push(ni(arm));
    const leg = new THREE.CapsuleGeometry(0.07, 0.4, 3, 8); leg.rotateX(1.1); leg.translate(s * 0.2, 0.62, -0.55); rider.push(ni(leg));
  }
  const light = [];
  light.push(ni(new THREE.CircleGeometry(0.12, 12).translate(0, 0.52, 1.9)));
  light.push(ni(new THREE.BoxGeometry(0.26, 0.06, 0.04).translate(0, 0.62, -1.7)));
  for (const s of [-1, 1]) light.push(ni(new THREE.CircleGeometry(0.09, 10).translate(s * 0.26, 0.32, -1.91)));
  light.push(ni(new THREE.BoxGeometry(0.5, 0.03, 1.8).translate(0, 0.12, 0)));
  return { body: mergeGeometries(body), glass: mergeGeometries(glass), dark: mergeGeometries(dark), rider: mergeGeometries(rider), light: mergeGeometries(light) };
}

export class ViaAerea93 {
  constructor(G) {
    this.G = G;
    const lvl = (G.Q && G.Q.level) || 'medium';
    this.level = lvl;
    this.maxN = lvl === 'low' ? 10 : lvl === 'high' ? 20 : 14;
    this.root = new THREE.Group(); this.root.name = 'viaaerea93'; G.scene.add(this.root);
    this._buildLanes();
    this._buildMarkers();
    this._buildVehicles();
    this._buildBackfire();
    this.t = 0; this.sndCool = 0; this.bursts = 0; this.sounds = 0;
    const self = this;
    G.viaaerea93 = {
      info() { return self.info(); },
      skins: SKINS_93.map(s => s.name),
      burstNear() { return self._forceBurst(); },
    };
  }

  _buildLanes() {
    // ruas principais urbanas: cada LINHA vira duas faixas aéreas (dir +1 e dir -1)
    this.lanes = [];
    for (const l of LINES) {
      if (l.kind !== 'city') continue;
      for (const dir of [1, -1]) {
        const lane = { axis: l.axis, c: l.c, a: l.a, b: l.b, dir, name: l.name, len: l.b - l.a };
        if (l.axis === 'z') { lane.x = l.c + (dir > 0 ? LANE_OFF : -LANE_OFF); lane.h = dir > 0 ? 0 : Math.PI; }
        else { lane.z = l.c + (dir > 0 ? -LANE_OFF : LANE_OFF); lane.h = dir > 0 ? Math.PI / 2 : -Math.PI / 2; }
        this.lanes.push(lane);
      }
    }
  }

  _lanePos(lane, s, out) {
    // s em metros a partir do início no sentido da faixa
    if (lane.axis === 'z') { out.x = lane.x; out.z = lane.dir > 0 ? lane.a + s : lane.b - s; }
    else { out.z = lane.z; out.x = lane.dir > 0 ? lane.a + s : lane.b - s; }
    return out;
  }

  _buildMarkers() {
    // balizadores holográficos translúcidos: setas de direção no piso da via aérea + arcos leves nos cruzamentos
    const arrow = new THREE.Shape();
    arrow.moveTo(0, 1.6); arrow.lineTo(0.9, 0.2); arrow.lineTo(0.35, 0.2); arrow.lineTo(0.35, -1.6); arrow.lineTo(-0.35, -1.6); arrow.lineTo(-0.35, 0.2); arrow.lineTo(-0.9, 0.2); arrow.closePath();
    const ag = new THREE.ShapeGeometry(arrow); ag.rotateX(-Math.PI / 2);
    const items = [];
    for (const lane of this.lanes) {
      for (let s = 25; s < lane.len - 10; s += 50) items.push([lane, s]);
    }
    const mat = new THREE.MeshBasicMaterial({ color: 0x4df3ff, transparent: true, opacity: 0.32, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, toneMapped: false });
    const im = new THREE.InstancedMesh(ag, mat, items.length);
    const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), up = new THREE.Vector3(0, 1, 0), sc = new THREE.Vector3(1, 1, 1), p = new THREE.Vector3(), o = { x: 0, z: 0 };
    items.forEach(([lane, s], i) => {
      this._lanePos(lane, s, o);
      const gy = surfaceY(o.x, o.z);
      p.set(o.x, (Number.isFinite(gy) ? gy : 0) + 15.3, o.z);
      q.setFromAxisAngle(up, lane.h);
      im.setMatrixAt(i, m4.compose(p, q, sc));
    });
    im.instanceMatrix.needsUpdate = true;
    im.frustumCulled = true;
    im.renderOrder = 2;
    this.arrows = im; this.root.add(im);
    // linhas-guia laterais finas do corredor (uma por faixa), bem translúcidas
    const lines = [];
    for (const lane of this.lanes) {
      const o1 = { x: 0, z: 0 }, o2 = { x: 0, z: 0 };
      this._lanePos(lane, 0, o1); this._lanePos(lane, lane.len, o2);
      for (const side of [-3.0, 3.0]) {
        const ox = lane.axis === 'z' ? side : 0, oz = lane.axis === 'z' ? 0 : side;
        lines.push(o1.x + ox, 15.1, o1.z + oz, o2.x + ox, 15.1, o2.z + oz);
      }
    }
    const lg = new THREE.BufferGeometry(); lg.setAttribute('position', new THREE.Float32BufferAttribute(lines, 3));
    const lm = new THREE.LineSegments(lg, new THREE.LineBasicMaterial({ color: 0x7a8cff, transparent: true, opacity: 0.22, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false }));
    this.guides = lm; this.root.add(lm);
    // arcos holográficos nos cruzamentos das avenidas principais
    const arcG = new THREE.TorusGeometry(5.2, 0.09, 6, 28, Math.PI);
    const arcM = new THREE.MeshBasicMaterial({ color: 0xff5ad8, transparent: true, opacity: 0.3, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false });
    const cross = [];
    for (const l of LINES) if (l.kind === 'city' && l.axis === 'z') for (const o of LINES) if (o.kind === 'city' && o.axis === 'x' && o.c >= l.a && o.c <= l.b && l.c >= o.a && l.c <= o.b) cross.push([l, o]);
    const arcs = new THREE.InstancedMesh(arcG, arcM, cross.length * 2);
    let k = 0;
    for (const [l, o] of cross) for (const ax of [0, 1]) {
      p.set(l.c, 15.2, o.c);
      q.setFromAxisAngle(up, ax ? Math.PI / 2 : 0);
      arcs.setMatrixAt(k++, m4.compose(p, q, sc));
    }
    arcs.instanceMatrix.needsUpdate = true;
    this.arcs = arcs; this.root.add(arcs);
    this.markerCount = items.length; this.crossCount = cross.length;
  }

  _buildVehicles() {
    this.skins = SKINS_93.map(s => { const t = skinTexture(s); return new THREE.MeshStandardMaterial({ map: t, roughness: 0.28, metalness: 0.55, emissive: 0xffffff, emissiveMap: t, emissiveIntensity: 0.42 }); });
    this.glassMat = new THREE.MeshPhysicalMaterial({ color: 0x9fe8ff, roughness: 0.05, metalness: 0.1, transparent: true, opacity: 0.48, clearcoat: 1, clearcoatRoughness: 0.05 });
    this.darkMat = new THREE.MeshStandardMaterial({ color: 0x1a1d24, roughness: 0.4, metalness: 0.8 });
    this.riderMat = new THREE.MeshStandardMaterial({ color: 0x3a4466, roughness: 0.5, metalness: 0.3, emissive: 0x2a3355, emissiveIntensity: 0.6 });
    this.lightMats = SKINS_93.map(s => new THREE.MeshBasicMaterial({ color: s.glow, toneMapped: false }));
    const cg = carGeometries(), mg = motoGeometries();
    this.vehicles = [];
    const n = this.maxN;
    for (let i = 0; i < n; i++) {
      const moto = i % 3 === 2; // ~1/3 motos futurísticas
      const skin = i % SKINS_93.length;
      const g = new THREE.Group();
      const geo = moto ? mg : cg;
      g.add(new THREE.Mesh(geo.body, this.skins[skin]));
      g.add(new THREE.Mesh(geo.glass, this.glassMat));
      g.add(new THREE.Mesh(geo.dark, this.darkMat));
      if (moto) g.add(new THREE.Mesh(geo.rider, this.riderMat));
      g.add(new THREE.Mesh(geo.light, this.lightMats[skin]));
      g.scale.setScalar(moto ? 2.5 : 2.2);
      this.root.add(g);
      const lane = this.lanes[(i * 5) % this.lanes.length];
      this.vehicles.push({ g, moto, skin, lane, s: ((i * 97) % Math.max(1, lane.len)), spd: moto ? 24 + (i % 3) * 3 : 19 + (i % 4) * 2.5, x: 0, y: 0, z: 0, burst: 0, burstCool: 2 + (i % 5), prevD: 1e9, bob: i * 0.9 });
    }
    this._o = { x: 0, z: 0 };
  }

  _buildBackfire() {
    // estouros: pool de clarões aditivos (núcleo + chama) posicionados no escapamento
    this.pool = [];
    const geo = new THREE.ConeGeometry(0.32, 1.3, 8, 1, true); geo.rotateX(-Math.PI / 2); geo.translate(0, 0, -0.65);
    for (let i = 0; i < 10; i++) {
      const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color: 0x66c8ff, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false }));
      m.visible = false; m.frustumCulled = true; this.root.add(m);
      const core = new THREE.Mesh(new THREE.SphereGeometry(0.28, 8, 6), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false }));
      m.add(core);
      this.pool.push({ m, core, life: 0, max: 0.22 });
    }
    this.sparkGeo = null;
  }

  _fireBurst(v) {
    let slot = null;
    for (const s of this.pool) if (s.life <= 0) { slot = s; break; }
    if (!slot) return;
    const back = v.moto ? 2.0 : 2.8;
    const s = Math.sin(v.g.rotation.y), c = Math.cos(v.g.rotation.y);
    slot.m.position.set(v.x - s * back, v.y + (v.moto ? 0.4 : 0.1), v.z - c * back);
    slot.m.rotation.set(0, v.g.rotation.y, 0);
    slot.life = slot.max = v.moto ? 0.26 : 0.2;
    slot.m.visible = true;
    const col = v.moto ? (this.bursts % 2 ? 0xff8a2a : 0x5ab8ff) : 0x9a6bff;
    slot.m.material.color.setHex(col);
    slot.m.scale.setScalar(v.moto ? 2.4 : 2.0); slot.base = v.moto ? 2.4 : 2.0;
    this.bursts++;
    v.burst = slot.life;
    const p = this.G.player;
    if (p && Math.hypot(p.x - v.x, p.z - v.z) < 70) this._sound(v, Math.hypot(p.x - v.x, p.z - v.z));
  }

  _sound(v, d) {
    const A = this.G.audio;
    if (!A || !A.ok || !A.ctx || A.muted || A.ctx.state !== 'running' || this.sndCool > 0) return;
    try {
      const c = A.ctx, t0 = c.currentTime;
      const g = c.createGain();
      const vol = 0.16 * clamp(1 - d / 70, 0.08, 1);
      g.gain.setValueAtTime(0.0001, t0);
      g.gain.exponentialRampToValueAtTime(vol, t0 + 0.008);
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + (v.moto ? 0.16 : 0.12));
      const lp = c.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = v.moto ? 1800 : 1200;
      const o = c.createOscillator(); o.type = 'sawtooth';
      o.frequency.setValueAtTime(v.moto ? 190 : 130, t0);
      o.frequency.exponentialRampToValueAtTime(v.moto ? 70 : 55, t0 + 0.14);
      o.connect(lp); lp.connect(g); g.connect(A.bus || A.master || c.destination);
      o.start(t0); o.stop(t0 + 0.2);
      this.sndCool = 0.45; this.sounds++;
    } catch (e) { }
  }

  _forceBurst() {
    const p = this.G.player; let best = null, bd = 1e9;
    for (const v of this.vehicles) { const d = Math.hypot(v.x - p.x, v.z - p.z); if (d < bd) { bd = d; best = v; } }
    if (best) this._fireBurst(best);
    return best ? { moto: best.moto, dist: Math.round(bd) } : null;
  }

  _respawn(v, px, pz) {
    // escolhe uma faixa que passe perto do jogador
    let best = null, bs = 0, bd = 1e9;
    for (let k = 0; k < 6; k++) {
      const lane = this.lanes[(Math.random() * this.lanes.length) | 0];
      let s;
      if (lane.axis === 'z') s = lane.dir > 0 ? pz - lane.a : lane.b - pz;
      else s = lane.dir > 0 ? px - lane.a : lane.b - px;
      s += (Math.random() - 0.5) * 260;
      s = clamp(s, 0, lane.len);
      this._lanePos(lane, s, this._o);
      const d = Math.hypot(this._o.x - px, this._o.z - pz);
      if (d < bd) { bd = d; best = lane; bs = s; }
    }
    v.lane = best; v.s = bs;
  }

  update(dt, t) {
    const G = this.G, p = G.player; if (!p || !G.started) return;
    dt = Math.max(0, Math.min(0.05, dt || 0));
    this.t += dt; this.sndCool = Math.max(0, this.sndCool - dt);
    const px = p.x, pz = p.z;
    for (let i = 0; i < this.vehicles.length; i++) {
      const v = this.vehicles[i];
      v.s += v.spd * dt;
      this._lanePos(v.lane, v.s, this._o);
      let d = Math.hypot(this._o.x - px, this._o.z - pz);
      if (v.s > v.lane.len || d > VIEW_R + 60) { this._respawn(v, px, pz); this._lanePos(v.lane, v.s, this._o); d = Math.hypot(this._o.x - px, this._o.z - pz); v.prevD = 1e9; }
      const gy = surfaceY(this._o.x, this._o.z);
      const base = Number.isFinite(gy) ? gy : 0;
      v.x = this._o.x; v.z = this._o.z;
      v.y = base + (v.moto ? MOTO_H : CAR_H) + Math.sin(this.t * 1.7 + v.bob) * 0.25;
      v.g.position.set(v.x, v.y, v.z);
      v.g.rotation.set(0, v.lane.h, 0);
      v.g.rotation.z = Math.sin(this.t * 0.9 + v.bob) * 0.04;
      v.g.visible = d < VIEW_R;
      // estouro ao acelerar / passar perto do jogador
      v.burstCool -= dt;
      const approaching = v.prevD > 38 && d <= 38;
      if (v.burstCool <= 0 && d < 120) {
        this._fireBurst(v); v.burstCool = 2.5 + Math.random() * 3;
      }
      v.prevD = d;
    }
    for (const s of this.pool) {
      if (s.life <= 0) continue;
      s.life -= dt;
      const u = clamp(s.life / s.max, 0, 1);
      s.m.material.opacity = 0.9 * u;
      s.core.material.opacity = u;
      const bs = s.base || 1; s.m.scale.set(bs * (0.6 + (1 - u) * 0.9), bs * (0.6 + (1 - u) * 0.9), bs * (0.5 + (1 - u) * 1.4));
      if (s.life <= 0) s.m.visible = false;
    }
  }

  info() {
    const p = this.G.player;
    let cars = 0, motos = 0, vis = 0, minH = 1e9, maxH = -1e9, activeBursts = 0;
    const skins = new Set();
    let nearest = null, nd = 1e9;
    for (const v of this.vehicles) {
      if (v.moto) motos++; else cars++;
      if (v.g.visible) vis++;
      skins.add(SKINS_93[v.skin].name);
      const gy = surfaceY(v.x, v.z);
      const h = v.y - (Number.isFinite(gy) ? gy : 0);
      if (h < minH) minH = h; if (h > maxH) maxH = h;
      const d = Math.hypot(v.x - p.x, v.z - p.z); if (d < nd) { nd = d; nearest = v; }
    }
    for (const s of this.pool) if (s.life > 0) activeBursts++;
    return {
      lanes: this.lanes.length, markers: this.markerCount, crossings: this.crossCount, level: this.level,
      total: this.vehicles.length, cars, motos, visible: vis, skins: [...skins],
      heightMin: +minH.toFixed(2), heightMax: +maxH.toFixed(2),
      bursts: this.bursts, activeBursts, sounds: this.sounds,
      nearest: nearest ? { moto: nearest.moto, skin: SKINS_93[nearest.skin].name, lane: nearest.lane.name, dist: Math.round(nd), x: +nearest.x.toFixed(1), y: +nearest.y.toFixed(1), z: +nearest.z.toFixed(1) } : null,
    };
  }
}
