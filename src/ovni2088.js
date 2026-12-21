// ovni2088.js — OVNI Prateado Ultra-Realista, Espaçoso, Caminhável com Visão Panorâmica 360° e Pilotável (Solara Sky 2088)
// Carregado via t483.js (lazy-load). Zero dependências externas; 100% PBR + DOM API limpa.
import * as THREE from 'three';
import { WATER_Y, BOUNDS, LANDMARKS, surfaceY, groundY, walkable } from './world.js';
import { canvasTex, clamp, lerp, angDiff } from './util.js';

export const OVNI_SPOT = {
  id: 'ovni2088',
  name: 'Mirante da Ponta Norte (Setor Órion 2088)',
  desc: 'Extremidade norte da praia da ilha, logo após o último posto salva-vidas, de frente para o mar e com vista para as 8 Torres 2088.',
  x: 358,
  z: -648,
};

const OUTER_R = 13.0;     // Diâmetro externo: 26 m
const CABIN_R = 8.2;      // Diâmetro interno da cabine: 16,4 m
const WALK_MAX_R = 7.45;  // Raio caminhável interno
const CONSOLE_R = 1.85;   // Raio do console central holográfico
const CABIN_H = 3.85;     // Pé-direito da cabine panorâmica
const FLOOR_Y = 0.0;      // Piso local da cabine (relativo ao grupo do OVNI)
const HOVER_CLEAR = 2.0;  // Altura do piso do OVNI acima do solo quando estacionado/pairando baixo

const CSS = `
#ovni2088Dock{
  position:fixed;
  left:50%;
  transform:translateX(-50%);
  bottom:calc(env(safe-area-inset-bottom,0px) + 12px);
  z-index:39;
  display:flex;
  flex-direction:column;
  align-items:center;
  gap:6px;
  pointer-events:none;
  font-family:system-ui,-apple-system,Segoe UI,Roboto,sans-serif;
  max-width:min(94vw,540px);
}
#ovni2088Dock[hidden]{display:none!important}
#ovni2088Dock .ovHudBar{
  pointer-events:auto;
  display:flex;
  align-items:center;
  gap:8px;
  flex-wrap:wrap;
  justify-content:center;
  background:linear-gradient(135deg,rgba(8,14,32,.86),rgba(18,28,52,.84));
  backdrop-filter:blur(10px);
  -webkit-backdrop-filter:blur(10px);
  border:1.5px solid rgba(140,235,255,.5);
  border-radius:16px;
  padding:6px 10px;
  color:#eef8ff;
  box-shadow:0 8px 26px rgba(0,0,0,.48), inset 0 1px 0 rgba(255,255,255,.18);
  font-size:12px;
}
#ovni2088Dock .ovStats{
  display:flex;
  align-items:center;
  gap:8px;
  font-weight:700;
  letter-spacing:.2px;
  color:#cfefff;
  font-size:11.5px;
  white-space:nowrap;
}
#ovni2088Dock .ovStats b{color:#7af6ff;font-weight:800}
#ovni2088Dock .ovRow{
  pointer-events:auto;
  display:flex;
  align-items:center;
  justify-content:center;
  flex-wrap:wrap;
  gap:6px;
}
#ovni2088Dock button.ovBtn{
  pointer-events:auto;
  appearance:none;
  border:1.5px solid rgba(180,235,255,.45);
  background:linear-gradient(160deg,rgba(24,42,74,.92),rgba(12,20,42,.92));
  color:#f4fbff;
  font:700 12px/1.15 system-ui,-apple-system,Segoe UI,Roboto,sans-serif;
  padding:8px 11px;
  border-radius:12px;
  cursor:pointer;
  user-select:none;
  -webkit-user-select:none;
  touch-action:none;
  box-shadow:0 4px 14px rgba(0,0,0,.38);
  transition:transform .08s ease, background .15s ease, border-color .15s ease;
  white-space:nowrap;
}
#ovni2088Dock button.ovBtn:active, #ovni2088Dock button.ovBtn.on{
  transform:scale(.95);
  background:linear-gradient(160deg,rgba(45,195,235,.95),rgba(30,90,190,.95));
  border-color:#fff;
  color:#fff;
}
#ovni2088Dock button.ovBtn.prim{
  background:linear-gradient(135deg,#00d4f0,#3a7bff 55%,#7a5cff);
  border-color:rgba(255,255,255,.72);
  box-shadow:0 4px 18px rgba(56,225,255,.42);
}
#ovni2088Dock button.ovBtn.warn{
  background:linear-gradient(135deg,rgba(235,155,35,.92),rgba(190,85,25,.92));
  border-color:rgba(255,228,160,.7);
}
#ovni2088Dock button.ovBtn.exit{
  background:linear-gradient(135deg,rgba(190,46,72,.92),rgba(125,24,48,.92));
  border-color:rgba(255,175,190,.55);
}
#ovni2088Dock .ovHint{
  font-size:11px;
  color:rgba(218,242,255,.88);
  text-align:center;
  text-shadow:0 1px 4px rgba(0,0,0,.8);
}
@media (max-width:600px){
  #ovni2088Dock{max-width:min(94vw,360px);bottom:calc(env(safe-area-inset-bottom,0px) + 10px);gap:4px}
  #ovni2088Dock button.ovBtn{padding:6px 8px;font-size:10.5px;border-radius:10px}
  #ovni2088Dock .ovHudBar{padding:4px 8px;font-size:10.5px}
  #ovni2088Dock .ovHint{display:none}
}
@media (max-height:460px){
  #ovni2088Dock{bottom:calc(env(safe-area-inset-bottom,0px) + 6px);gap:4px}
  #ovni2088Dock button.ovBtn{padding:6px 8px;font-size:10.5px}
  #ovni2088Dock .ovHudBar{padding:4px 8px}
  #ovni2088Dock .ovHint{display:none}
}
`;

function el(tag, cls, txt) {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (txt != null) e.textContent = txt;
  return e;
}

// Textura metálica aeroespacial prateada (painéis concêntricos e juntas radiais)
function makeHullTextures() {
  const colorTex = canvasTex(512, 512, (ctx, W, H) => {
    const g = ctx.createLinearGradient(0, 0, W, H);
    g.addColorStop(0, '#eef4fa');
    g.addColorStop(0.35, '#d6dfe9');
    g.addColorStop(0.65, '#f2f7fc');
    g.addColorStop(1, '#c8d3df');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);
    // Linhas sutis de painéis metálicos escovados
    ctx.strokeStyle = 'rgba(70,90,115,0.22)';
    ctx.lineWidth = 2;
    for (let y = 32; y < H; y += 64) {
      ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke();
    }
    for (let x = 64; x < W; x += 64) {
      ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke();
    }
    // Micro textura escovada horizontal
    ctx.fillStyle = 'rgba(255,255,255,0.08)';
    for (let i = 0; i < 240; i++) {
      ctx.fillRect(0, (i * 2.13) % H, W, 1);
    }
  });
  colorTex.wrapS = colorTex.wrapT = THREE.RepeatWrapping;
  colorTex.repeat.set(6, 2);

  const roughTex = canvasTex(256, 256, (ctx, W, H) => {
    ctx.fillStyle = '#242424';
    ctx.fillRect(0, 0, W, H);
    ctx.strokeStyle = '#5a5a5a';
    ctx.lineWidth = 2;
    for (let y = 16; y < H; y += 32) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); }
    for (let x = 32; x < W; x += 32) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke(); }
  });
  roughTex.wrapS = roughTex.wrapT = THREE.RepeatWrapping;
  roughTex.repeat.set(6, 2);

  const floorTex = canvasTex(512, 512, (ctx, W, H) => {
    const cx = W / 2, cy = H / 2;
    const rad = ctx.createRadialGradient(cx, cy, 18, cx, cy, W / 2);
    rad.addColorStop(0, '#1e2c42');
    rad.addColorStop(0.28, '#2b3b52');
    rad.addColorStop(0.65, '#3b4d64');
    rad.addColorStop(0.88, '#25354a');
    rad.addColorStop(1, '#182436');
    ctx.fillStyle = rad;
    ctx.fillRect(0, 0, W, H);
    // Anéis concêntricos futuristas
    for (const [r, col, lw] of [[72, '#38f2ff', 3], [148, 'rgba(180,220,255,0.35)', 2], [208, '#ffd466', 2.5], [238, '#38f2ff', 4]]) {
      ctx.strokeStyle = col;
      ctx.lineWidth = lw;
      ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.stroke();
    }
    // Raios radiais de piso
    ctx.strokeStyle = 'rgba(180,225,255,0.22)';
    ctx.lineWidth = 2;
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(a) * 60, cy + Math.sin(a) * 60);
      ctx.lineTo(cx + Math.cos(a) * 246, cy + Math.sin(a) * 246);
      ctx.stroke();
    }
  });
  return { colorTex, roughTex, floorTex };
}

export class Ovni2088 {
  constructor(G) {
    this.G = G;
    this.mode = 'outside'; // 'outside' | 'cabin' | 'pilot'
    this.camView = 'pano'; // 'pano' (1ª pessoa panorâmica 360°) | 'third' (3ª pessoa na cabine) | 'ext' (externa em voo)
    this.pilotView = 'ext'; // 'ext' | 'pano'

    // Estado físico do OVNI
    const baseY = Math.max(surfaceY(OVNI_SPOT.x, OVNI_SPOT.z), WATER_Y + 0.5);
    this.x = OVNI_SPOT.x;
    this.z = OVNI_SPOT.z;
    this.y = baseY + HOVER_CLEAR;
    this.h = Math.PI * 0.78; // Virado em direção às 8 Torres / skyline
    this.vx = 0;
    this.vy = 0;
    this.vz = 0;
    this.speed = 0;
    this.roll = 0;
    this.pitch = 0;
    this.hoverPhase = 0;

    // Posição local do jogador dentro da cabine (em coordenadas locais do OVNI)
    this.lx = 0;
    this.lz = -4.2; // Entra na área de observação atrás do console central
    this.lh = 0;    // Orientação do avatar na cabine

    // Controles hold (touch/botões)
    this.hold = { up: false, down: false, turbo: false };
    this.keys = new Set();
    this._near = false;
    this._lastDockState = '';
    this._avoidT = 0;
    this._hudEl = null;

    this._injectCSS();
    this._buildLandingPad(baseY);
    this._buildShip();
    this._buildHUD();
    this._bindKeys();
    this._patchUI();
    
    // Expor referência útil em G para debug/testes e outros sistemas
    G.ovni2088 = this;
  }

  _injectCSS() {
    if (document.getElementById('ovni2088css')) return;
    const s = document.createElement('style');
    s.id = 'ovni2088css';
    s.textContent = CSS;
    document.head.appendChild(s);
  }

  _registerLandmark() {
    if (!LANDMARKS.some(l => l.id === OVNI_SPOT.id)) {
      LANDMARKS.push({
        id: OVNI_SPOT.id,
        name: OVNI_SPOT.name,
        x: OVNI_SPOT.x,
        z: OVNI_SPOT.z,
        r: 28,
        look: [OVNI_SPOT.x, 8, OVNI_SPOT.z],
      });
    }
  }

  _buildLandingPad(baseY) {
    const pad = new THREE.Group();
    pad.position.set(OVNI_SPOT.x, baseY + 0.06, OVNI_SPOT.z);

    // Base circular metálica prateada no Mirante da Ponta Norte
    const baseMat = new THREE.MeshStandardMaterial({
      color: 0x3b485c,
      metalness: 0.82,
      roughness: 0.28,
    });
    const baseDisk = new THREE.Mesh(new THREE.CylinderGeometry(15.2, 16.4, 0.36, 48), baseMat);
    baseDisk.position.y = 0.12;
    baseDisk.receiveShadow = true;
    pad.add(baseDisk);

    const ringCyanMat = new THREE.MeshBasicMaterial({
      color: 0x45f2ff,
      transparent: true,
      opacity: 0.88,
      toneMapped: false,
    });
    const ringGoldMat = new THREE.MeshBasicMaterial({
      color: 0xffd566,
      transparent: true,
      opacity: 0.82,
      toneMapped: false,
    });

    const outerRing = new THREE.Mesh(new THREE.TorusGeometry(14.5, 0.16, 10, 64), ringCyanMat);
    outerRing.rotation.x = Math.PI / 2;
    outerRing.position.y = 0.33;
    pad.add(outerRing);

    const innerRing = new THREE.Mesh(new THREE.TorusGeometry(9.2, 0.12, 10, 48), ringGoldMat);
    innerRing.rotation.x = Math.PI / 2;
    innerRing.position.y = 0.33;
    pad.add(innerRing);

    // 4 balizadores baixos na borda da plataforma
    const postMat = new THREE.MeshStandardMaterial({ color: 0xd8e4f0, metalness: 0.9, roughness: 0.18 });
    for (let i = 0; i < 4; i++) {
      const a = (i / 4) * Math.PI * 2 + Math.PI / 4;
      const px = Math.cos(a) * 14.8, pz = Math.sin(a) * 14.8;
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.28, 1.0, 12), postMat);
      post.position.set(px, 0.72, pz);
      pad.add(post);
      const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.24, 12, 12), i % 2 === 0 ? ringCyanMat : ringGoldMat);
      bulb.position.set(px, 1.28, pz);
      pad.add(bulb);
    }

    // Feixe de descoberta suave visível à média distância
    const beaconMat = new THREE.MeshBasicMaterial({
      color: 0x62f4ff,
      transparent: true,
      opacity: 0.12,
      side: THREE.DoubleSide,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      toneMapped: false,
    });
    const beacon = new THREE.Mesh(new THREE.CylinderGeometry(1.4, 5.2, 110, 24, 1, true), beaconMat);
    beacon.position.y = 55;
    pad.add(beacon);
    this._beacon = beacon;

    this.G.scene.add(pad);
    this.pad = pad;
  }

  _buildShip() {
    const tex = makeHullTextures();

    // Materiais PBR ultra-realistas prateados
    const hullMat = new THREE.MeshPhysicalMaterial({
      color: 0xe6edf6,
      map: tex.colorTex,
      roughnessMap: tex.roughTex,
      metalness: 0.95,
      roughness: 0.13,
      clearcoat: 1.0,
      clearcoatRoughness: 0.06,
      envMapIntensity: 1.75,
    });

    const darkAlloyMat = new THREE.MeshPhysicalMaterial({
      color: 0x455366,
      metalness: 0.88,
      roughness: 0.24,
      clearcoat: 0.65,
      envMapIntensity: 1.4,
    });

    const chromeMat = new THREE.MeshPhysicalMaterial({
      color: 0xf6faff,
      metalness: 1.0,
      roughness: 0.05,
      clearcoat: 1.0,
      clearcoatRoughness: 0.03,
      envMapIntensity: 2.1,
    });

    // Vidro panorâmico 360° cristalino (quase invisível por dentro, reflexo elegante por fora)
    const glassMat = new THREE.MeshPhysicalMaterial({
      color: 0xcdf6ff,
      metalness: 0.06,
      roughness: 0.04,
      transparent: true,
      opacity: 0.15,
      reflectivity: 0.95,
      clearcoat: 1.0,
      clearcoatRoughness: 0.03,
      side: THREE.DoubleSide,
      depthWrite: false,
      envMapIntensity: 1.8,
    });
    this._glassMat = glassMat;

    const cyanGlow = new THREE.MeshBasicMaterial({
      color: 0x48f5ff,
      toneMapped: false,
    });
    const goldGlow = new THREE.MeshBasicMaterial({
      color: 0xffd566,
      toneMapped: false,
    });

    const root = new THREE.Group();
    root.position.set(this.x, this.y, this.z);
    root.rotation.y = this.h;

    // Grupo interno que inclina (pitch/roll) durante o voo
    const body = new THREE.Group();
    root.add(body);
    this.root = root;
    this.body = body;

    // 1. Casco inferior esculpido (disco voador clássico-futurista de 26 m de diâmetro)
    const lowerPts = [
      new THREE.Vector2(0.01, -1.85),
      new THREE.Vector2(3.6, -1.85),
      new THREE.Vector2(5.2, -1.55),
      new THREE.Vector2(8.8, -1.05),
      new THREE.Vector2(11.8, -0.35),
      new THREE.Vector2(OUTER_R, 0.12),
      new THREE.Vector2(12.6, 0.52),
      new THREE.Vector2(10.5, 0.72),
      new THREE.Vector2(CABIN_R + 0.35, 0.68),
      new THREE.Vector2(CABIN_R + 0.25, 0.0),
    ];
    const lowerHull = new THREE.Mesh(new THREE.LatheGeometry(lowerPts, 64), hullMat);
    lowerHull.castShadow = true;
    lowerHull.receiveShadow = true;
    body.add(lowerHull);

    // 2. Anel equatorial cromado ultra-polido + aro de detalhe escuro
    const rimMain = new THREE.Mesh(new THREE.TorusGeometry(OUTER_R - 0.05, 0.24, 16, 72), chromeMat);
    rimMain.rotation.x = Math.PI / 2;
    rimMain.position.y = 0.22;
    body.add(rimMain);

    const rimSub = new THREE.Mesh(new THREE.TorusGeometry(10.6, 0.14, 12, 64), darkAlloyMat);
    rimSub.rotation.x = Math.PI / 2;
    rimSub.position.y = 0.70;
    body.add(rimSub);

    // 3. 24 Luzes de navegação equatoriais ao redor de todo o disco
    this._navLights = [];
    const navGeo = new THREE.SphereGeometry(0.18, 10, 10);
    for (let i = 0; i < 24; i++) {
      const a = (i / 24) * Math.PI * 2;
      const mat = new THREE.MeshBasicMaterial({
        color: i % 4 === 0 ? 0xffd566 : 0x45f2ff,
        toneMapped: false,
      });
      const m = new THREE.Mesh(navGeo, mat);
      m.position.set(Math.cos(a) * (OUTER_R + 0.04), 0.22, Math.sin(a) * (OUTER_R + 0.04));
      body.add(m);
      this._navLights.push({ mesh: m, mat, phase: i * 0.45, gold: i % 4 === 0 });
    }

    // 4. Núcleo Antigravidade Inferior + Feixe de Embarque
    const gravCore = new THREE.Mesh(new THREE.CylinderGeometry(3.2, 3.6, 0.26, 36), new THREE.MeshBasicMaterial({
      color: 0x60f7ff,
      transparent: true,
      opacity: 0.92,
      toneMapped: false,
    }));
    gravCore.position.y = -1.86;
    body.add(gravCore);
    this._gravCore = gravCore;

    const gravRing1 = new THREE.Mesh(new THREE.TorusGeometry(4.6, 0.14, 12, 48), cyanGlow);
    gravRing1.rotation.x = Math.PI / 2;
    gravRing1.position.y = -1.62;
    body.add(gravRing1);

    const gravRing2 = new THREE.Mesh(new THREE.TorusGeometry(7.2, 0.10, 10, 48), goldGlow);
    gravRing2.rotation.x = Math.PI / 2;
    gravRing2.position.y = -1.25;
    body.add(gravRing2);

    const beamMat = new THREE.MeshBasicMaterial({
      color: 0x52f2ff,
      transparent: true,
      opacity: 0.14,
      side: THREE.DoubleSide,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      toneMapped: false,
    });
    const beam = new THREE.Mesh(new THREE.CylinderGeometry(2.6, 4.8, 7.5, 24, 1, true), beamMat);
    beam.position.y = -5.5;
    body.add(beam);
    this._beam = beam;

    // 5. Piso Espaçoso Caminhável da Cabine (16,4 m de diâmetro!)
    const floorMat = new THREE.MeshPhysicalMaterial({
      map: tex.floorTex,
      color: 0xd8e8f8,
      metalness: 0.72,
      roughness: 0.25,
      clearcoat: 0.5,
      envMapIntensity: 1.2,
    });
    const floor = new THREE.Mesh(new THREE.CylinderGeometry(CABIN_R + 0.22, CABIN_R + 0.22, 0.18, 56), floorMat);
    floor.position.y = FLOOR_Y - 0.09;
    floor.receiveShadow = true;
    body.add(floor);

    // Guarda-corpo panorâmico baixo (0.68 m) para segurança sem bloquear a vista 360°
    const railLow = new THREE.Mesh(new THREE.TorusGeometry(CABIN_R - 0.16, 0.06, 10, 64), chromeMat);
    railLow.rotation.x = Math.PI / 2;
    railLow.position.y = 0.68;
    body.add(railLow);

    const railGlow = new THREE.Mesh(new THREE.TorusGeometry(CABIN_R - 0.12, 0.03, 8, 64), cyanGlow);
    railGlow.rotation.x = Math.PI / 2;
    railGlow.position.y = 0.04;
    body.add(railGlow);

    // 6. Parede / Cúpula Panorâmica 360° em Vidro Curvo Ultra-Cristalino
    const domePts = [
      new THREE.Vector2(CABIN_R + 0.15, 0.62),
      new THREE.Vector2(CABIN_R + 0.28, 1.55),
      new THREE.Vector2(CABIN_R + 0.05, 2.65),
      new THREE.Vector2(CABIN_R - 0.95, 3.65),
      new THREE.Vector2(CABIN_R - 2.35, 4.18),
    ];
    const glassDome = new THREE.Mesh(new THREE.LatheGeometry(domePts, 64), glassMat);
    body.add(glassDome);

    // 7. Coroa / Teto Prateado Superior + 6 Nervuras Estruturais Ultra-Finas (visão livre 360°!)
    const crownPts = [
      new THREE.Vector2(CABIN_R - 2.2, 4.12),
      new THREE.Vector2(CABIN_R - 3.0, 4.55),
      new THREE.Vector2(3.6, 4.95),
      new THREE.Vector2(1.6, 5.15),
      new THREE.Vector2(0.01, 5.20),
    ];
    const crown = new THREE.Mesh(new THREE.LatheGeometry(crownPts, 56), hullMat);
    crown.castShadow = true;
    body.add(crown);

    const crownRim = new THREE.Mesh(new THREE.TorusGeometry(CABIN_R - 2.25, 0.16, 12, 56), chromeMat);
    crownRim.rotation.x = Math.PI / 2;
    crownRim.position.y = 4.14;
    body.add(crownRim);

    const ceilingLightRing = new THREE.Mesh(new THREE.TorusGeometry(4.2, 0.07, 8, 48), cyanGlow);
    ceilingLightRing.rotation.x = Math.PI / 2;
    ceilingLightRing.position.y = 4.42;
    body.add(ceilingLightRing);

    // 6 nervuras metálicas bem finas ligando o anel inferior ao teto
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2 + Math.PI / 6;
      const rib = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.08, 3.85, 8), chromeMat);
      rib.position.set(Math.cos(a) * (CABIN_R - 0.55), 2.42, Math.sin(a) * (CABIN_R - 0.55));
      rib.rotation.z = Math.cos(a) * 0.28;
      rib.rotation.x = -Math.sin(a) * 0.28;
      body.add(rib);
    }

    // 8. Console Central Holográfico de Pilotagem + Assento Futurista
    const consoleGroup = new THREE.Group();
    body.add(consoleGroup);

    const pedBase = new THREE.Mesh(new THREE.CylinderGeometry(1.35, 1.55, 0.24, 32), darkAlloyMat);
    pedBase.position.y = 0.12;
    consoleGroup.add(pedBase);

    const pedRing = new THREE.Mesh(new THREE.TorusGeometry(1.48, 0.04, 8, 36), goldGlow);
    pedRing.rotation.x = Math.PI / 2;
    pedRing.position.y = 0.24;
    consoleGroup.add(pedRing);

    // Mesa de comando curva voltada para +Z (frente da nave)
    const desk = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 0.72, 0.88, 24, 1, false, -Math.PI * 0.42, Math.PI * 0.84), chromeMat);
    desk.position.set(0, 0.68, 0.55);
    consoleGroup.add(desk);

    const holoScreen = new THREE.Mesh(
      new THREE.CylinderGeometry(1.06, 1.06, 0.38, 24, 1, true, -Math.PI * 0.38, Math.PI * 0.76),
      new THREE.MeshBasicMaterial({
        color: 0x38f2ff,
        transparent: true,
        opacity: 0.42,
        side: THREE.DoubleSide,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        toneMapped: false,
      })
    );
    holoScreen.position.set(0, 1.32, 0.52);
    consoleGroup.add(holoScreen);

    // Globo holográfico giratório no centro do console
    const holoOrb = new THREE.Mesh(
      new THREE.IcosahedronGeometry(0.32, 1),
      new THREE.MeshBasicMaterial({
        color: 0x62f7ff,
        wireframe: true,
        transparent: true,
        opacity: 0.85,
        toneMapped: false,
      })
    );
    holoOrb.position.set(0, 1.56, 0.85);
    consoleGroup.add(holoOrb);
    this._holoOrb = holoOrb;

    // Assento de piloto futurista (no centro, voltado para +Z)
    const seatMat = new THREE.MeshStandardMaterial({ color: 0x1a2436, metalness: 0.45, roughness: 0.4 });
    const seatPed = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.3, 0.45, 16), chromeMat);
    seatPed.position.set(0, 0.34, -0.35);
    consoleGroup.add(seatPed);
    const seatCush = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.14, 0.72), seatMat);
    seatCush.position.set(0, 0.58, -0.35);
    consoleGroup.add(seatCush);
    const seatBack = new THREE.Mesh(new THREE.BoxGeometry(0.72, 0.96, 0.14), seatMat);
    seatBack.position.set(0, 1.04, -0.68);
    seatBack.rotation.x = -0.15;
    consoleGroup.add(seatBack);

    // 3 Bancos baixos curvos de observação panorâmica junto à borda (não obstruem a vista!)
    const benchMat = new THREE.MeshStandardMaterial({ color: 0x223047, metalness: 0.5, roughness: 0.38 });
    for (const ang of [Math.PI * 0.35, -Math.PI * 0.35, Math.PI]) {
      const bench = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.36, 0.62), benchMat);
      bench.position.set(Math.sin(ang) * (CABIN_R - 1.15), 0.22, Math.cos(ang) * (CABIN_R - 1.15));
      bench.rotation.y = ang;
      body.add(bench);
    }

    // Luz interna suave para destacar o interior prateado e o avatar
    const cabinLight = new THREE.PointLight(0x9eeeff, 2.2, 18, 1.4);
    cabinLight.position.set(0, 3.6, 0);
    body.add(cabinLight);

    this.G.scene.add(root);
  }

  _buildHUD() {
    const dock = el('div');
    dock.id = 'ovni2088Dock';
    dock.hidden = true;

    const bar = el('div', 'ovHudBar');
    const stats = el('div', 'ovStats');
    bar.appendChild(stats);

    const row = el('div', 'ovRow');
    const hint = el('div', 'ovHint');

    dock.append(bar, row, hint);
    document.body.appendChild(dock);

    this._hudEl = dock;
    this._barEl = bar;
    this._statsEl = stats;
    this._rowEl = row;
    this._hintEl = hint;
  }

  _mkBtn(label, cls, onClick, holdKey) {
    const b = el('button', 'ovBtn' + (cls ? ' ' + cls : ''), label);
    b.type = 'button';
    if (holdKey) {
      const down = (e) => { e.preventDefault(); e.stopPropagation(); this.hold[holdKey] = true; b.classList.add('on'); };
      const up = (e) => { e.preventDefault(); e.stopPropagation(); this.hold[holdKey] = false; b.classList.remove('on'); };
      b.addEventListener('pointerdown', down);
      b.addEventListener('pointerup', up);
      b.addEventListener('pointercancel', up);
      b.addEventListener('pointerleave', up);
    } else {
      b.addEventListener('click', (e) => { e.preventDefault(); e.stopPropagation(); onClick(); });
    }
    return b;
  }

  _rebuildDock(stateKey) {
    if (this._lastDockState === stateKey) return;
    this._lastDockState = stateKey;
    const row = this._rowEl;
    row.textContent = '';

    if (stateKey === 'near') {
      this._barEl.hidden = true;
      row.appendChild(this._mkBtn('🛸 Entrar no OVNI', 'prim', () => this.enterCabin()));
      this._hintEl.textContent = this.G.touch ? 'Nave prateada 360° pronta para embarque' : 'Aperte E ou clique para entrar no OVNI';
    } else if (stateKey === 'cabin') {
      this._barEl.hidden = false;
      row.append(
        this._mkBtn('🕹️ Pilotar OVNI', 'prim', () => this.startPilot()),
        this._mkBtn(this.camView === 'pano' ? '👁 3ª Pessoa' : '👁 Panorâmica 360°', '', () => this.toggleCabinCam()),
        this._mkBtn('🚪 Sair do OVNI', 'exit', () => this.exitShip()),
      );
      this._hintEl.textContent = this.G.touch
        ? 'Caminhe na cabine com o analógico · Arraste a tela para visão panorâmica 360°'
        : 'WASD caminha na cabine · Mouse/Q olha em 360° · E/P pilota · V alterna visão';
    } else if (stateKey === 'pilot') {
      this._barEl.hidden = false;
      row.append(
        this._mkBtn('▲ Subir', '', null, 'up'),
        this._mkBtn('▼ Descer', '', null, 'down'),
        this._mkBtn('⚡ Turbo', 'warn', null, 'turbo'),
        this._mkBtn('🚶 Caminhar na Cabine', 'prim', () => this.stopPilotToCabin()),
        this._mkBtn(this.pilotView === 'pano' ? '👁 Vista Externa' : '👁 Visão 360° Cabine', '', () => this.togglePilotCam()),
        this._mkBtn('🚪 Sair', 'exit', () => this.exitShip()),
      );
      this._hintEl.textContent = this.G.touch
        ? 'Analógico dirige · ▲▼ altitude · ⚡ Turbo · Toque "Caminhar na Cabine" para passear no ar!'
        : 'WASD voa · Espaço sobe · Shift/C desce · T/N turbo · V visão 360°/externa · E caminha na cabine';
    }
    this._avoidHud();
  }

  _avoidHud() {
    const dock = this._hudEl;
    if (!dock || dock.hidden) return;
    const W = window.innerWidth, H = window.innerHeight;
    dock.style.top = '';
    dock.style.bottom = '';
    dock.style.right = '';
    dock.style.left = '50%';
    dock.style.transform = 'translateX(-50%)';

    const ids = ['stickZone', 'btns', 'topBar', 'topR', 'mapw', 'edgeCol', 'st2088Hud', 'st2088Voice'];
    const obs = [];
    for (const id of ids) {
      const e = document.getElementById(id);
      if (!e || e.hidden) continue;
      const cs = getComputedStyle(e);
      if (cs.display === 'none' || cs.visibility === 'hidden' || parseFloat(cs.opacity) < 0.05) continue;
      const parts = (id === 'btns' || id === 'topBar' || id === 'edgeCol') ? [...e.querySelectorAll('button')] : [e];
      for (const k of parts) {
        if (k.hidden) continue;
        const r = k.getBoundingClientRect();
        if (r.width > 6 && r.height > 6) obs.push(r);
      }
    }

    const r = dock.getBoundingClientRect();
    const dw = r.width, dh = r.height;
    const overlaps = (top, bottom, left, right) =>
      left < 4 || right > W - 4 || top < 4 || bottom > H - 4 ||
      obs.some(o => left < o.right + 4 && right > o.left - 4 && top < o.bottom + 4 && bottom > o.top - 4);

    // 1. Posição padrão (inferior central — ótima no desktop)
    if (!overlaps(r.top, r.bottom, r.left, r.right)) return;

    // 2. Candidatos limpos para celular em pé e deitado (sem tocar em stickZone, btns, mapw ou topBar)
    const candidates = [
      // Centro-alto (abaixo do minimapa/barra superior, acima do stickZone)
      { left: (W - dw) / 2, top: 185 },
      { left: (W - dw) / 2, top: 215 },
      { left: (W - dw) / 2, top: 245 },
      { left: (W - dw) / 2, top: 155 },
      { left: (W - dw) / 2, top: 120 },
      { left: (W - dw) / 2, top: 76 },
      // Direita-alta (excelente em celular deitado, à direita do stickZone e abaixo do topR)
      { left: W - dw - 10, top: 72 },
      { left: W - dw - 10, top: 112 },
      { left: W - dw - 10, top: 168 },
      // Faixa média acima dos botões
      { left: (W - dw) / 2, top: Math.max(72, H - dh - 180) },
      { left: W - dw - 10, top: Math.max(72, H - dh - 160) },
    ];

    for (const c of candidates) {
      const l = Math.max(6, Math.min(W - dw - 6, c.left));
      const t = Math.max(6, Math.min(H - dh - 6, c.top));
      if (!overlaps(t, t + dh, l, l + dw)) {
        dock.style.bottom = 'auto';
        dock.style.transform = 'none';
        dock.style.left = Math.round(l) + 'px';
        dock.style.top = Math.round(t) + 'px';
        return;
      }
    }
  }

  _bindKeys() {
    window.addEventListener('keydown', (e) => {
      this.keys.add(e.code);
      if (this.G.paused || this.G.phoneOpen) return;
      if (this.mode === 'cabin') {
        if (e.code === 'KeyV') { e.preventDefault(); this.toggleCabinCam(); }
        else if (e.code === 'KeyP') { e.preventDefault(); this.startPilot(); }
        else if (e.code === 'Escape') { this.exitShip(); }
      } else if (this.mode === 'pilot') {
        if (e.code === 'KeyV') { e.preventDefault(); this.togglePilotCam(); }
        else if (e.code === 'KeyE') { e.preventDefault(); this.stopPilotToCabin(); }
      }
    });
    window.addEventListener('keyup', (e) => {
      this.keys.delete(e.code);
    });
    window.addEventListener('resize', () => this._avoidHud());
  }

  _patchUI() {
    const ui = this.G.ui;
    if (!ui) return;
    const self = this;

    // 1. Blip discreto 🛸 no minimapa e mapa grande (acompanha o OVNI onde ele estiver!)
    if (ui.blips && !ui._ovniBlipsPatched) {
      ui._ovniBlipsPatched = true;
      const origBlips = ui.blips.bind(ui);
      ui.blips = function (ctx, X, Z, scale, mini) {
        origBlips(ctx, X, Z, scale, mini);
        try {
          const px = X(self.x), pz = Z(self.z);
          const r = mini ? 7 : 9;
          ctx.save();
          ctx.fillStyle = 'rgba(10,22,42,0.88)';
          ctx.strokeStyle = '#5ef4ff';
          ctx.lineWidth = 1.6;
          ctx.beginPath();
          ctx.arc(px, pz, r, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
          ctx.font = `${mini ? 11 : 14}px sans-serif`;
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText('🛸', px, pz + 0.5);
          ctx.restore();
        } catch (e) { }
      };
    }

    // 2. App discreto "🛸 Sinal OVNI" no celular do jogo
    if (ui.phoneHome && !ui._ovniPhonePatched) {
      ui._ovniPhonePatched = true;
      const origHome = ui.phoneHome.bind(ui);
      ui.phoneHome = function () {
        origHome();
        try {
          const apps = document.querySelector('#phBody .apps');
          if (!apps || apps.querySelector('[data-p="ovni2088"]')) return;
          const btn = el('button', 'app');
          btn.type = 'button';
          btn.id = 'ovni2088PhoneBtn';
          btn.dataset.p = 'ovni2088';
          btn.setAttribute('aria-label', 'Sinal OVNI: localizar ou ir até o OVNI prateado');
          const ic = el('i', null, '🛸');
          ic.style.background = 'linear-gradient(135deg,#8fd8ff,#3b82f6 55%,#7c3aed)';
          btn.append(ic, document.createTextNode('Sinal OVNI'));
          btn.onclick = () => self.openPhoneApp();
          const t88 = apps.querySelector('[data-p="torres2088"]');
          if (t88 && t88.nextSibling) apps.insertBefore(btn, t88.nextSibling);
          else apps.insertBefore(btn, apps.firstChild);
        } catch (e) { }
      };
      if (ui.phonePage) {
        const origPage = ui.phonePage.bind(ui);
        ui.phonePage = (p) => { if (p === 'ovni2088') { self.openPhoneApp(); return; } origPage(p); };
      }
    }
  }

  openPhoneApp() {
    const G = this.G;
    const p = G.player;
    const dist = Math.round(Math.hypot(this.x - p.x, this.z - p.z));
    const dx = this.x - p.x, dz = this.z - p.z;
    const dirs = ['Norte', 'Nordeste', 'Leste', 'Sudeste', 'Sul', 'Sudoeste', 'Oeste', 'Noroeste'];
    // No sistema do jogo: -Z é Norte, +X é Leste
    const ang = Math.atan2(dx, -dz);
    const dirName = dirs[((Math.round(ang / (Math.PI / 4)) % 8) + 8) % 8];

    const back = document.getElementById('phBack');
    const body = document.getElementById('phBody');
    if (back) back.hidden = false;
    if (!body) return;

    body.textContent = '';
    const wrap = el('div');
    wrap.style.cssText = 'display:flex;flex-direction:column;gap:10px;padding:4px 2px;color:#eef8ff;font-family:system-ui,-apple-system,sans-serif';

    const card = el('div');
    card.style.cssText = 'background:linear-gradient(145deg,rgba(14,28,58,.92),rgba(26,18,54,.9));border:1.5px solid rgba(94,244,255,.5);border-radius:14px;padding:12px';

    const title = el('div', null, '🛸 Sinal OVNI — Nave Prateada 2088');
    title.style.cssText = 'font-weight:900;font-size:15px;color:#7df7ff;margin-bottom:6px';

    const info = el('div', null, `Local estratégico: ${OVNI_SPOT.name}. ${OVNI_SPOT.desc}`);
    info.style.cssText = 'font-size:12.5px;line-height:1.4;color:#d9ecff;margin-bottom:8px';

    const radar = el('div', null, `📡 Distância atual: ${dist} m · Direção: ${dirName} · Altitude da nave: ${Math.round(this.y)} m`);
    radar.style.cssText = 'font-size:12px;font-weight:700;color:#ffd566;background:rgba(0,0,0,.32);padding:7px 9px;border-radius:10px';

    card.append(title, info, radar);

    const btnGo = el('button', null, '📍 Ir até perto do OVNI');
    btnGo.type = 'button';
    btnGo.style.cssText = 'padding:11px 12px;border-radius:12px;border:1.5px solid rgba(255,255,255,.65);background:linear-gradient(135deg,#00d4f0,#3a7bff,#7a5cff);color:#fff;font-weight:800;font-size:13px;cursor:pointer';
    btnGo.onclick = () => {
      this.teleportNearShip();
      if (G.ui && G.ui.closePhone) G.ui.closePhone();
      else { const ph = document.getElementById('phone'); if (ph) ph.hidden = true; G.phoneOpen = false; }
    };

    const btnReset = el('button', null, '🔄 Chamar OVNI para a Ponta Norte');
    btnReset.type = 'button';
    btnReset.style.cssText = 'padding:10px 12px;border-radius:12px;border:1px solid rgba(140,235,255,.45);background:rgba(20,36,64,.9);color:#dff6ff;font-weight:700;font-size:12.5px;cursor:pointer';
    btnReset.onclick = () => {
      this.resetToSpot();
      G.ui && G.ui.toast('🛸 OVNI chamado de volta ao <b>Mirante da Ponta Norte</b>!', 2400);
      this.openPhoneApp();
    };

    wrap.append(card, btnGo, btnReset);
    body.appendChild(wrap);
  }

  teleportNearShip() {
    const G = this.G;
    if (this.mode !== 'outside') this.exitShip(true);
    const p = G.player;
    if (p.vehicle) {
      const v = p.vehicle;
      v.driver = null; v.parked = true; p.vehicle = null;
      G.scene.add(G.hero.g); G.hero.g.visible = true; G.hero.g.scale.setScalar(1);
    }
    const tx = this.x - Math.sin(this.h) * 14;
    const tz = this.z - Math.cos(this.h) * 14;
    const gx = Math.max(BOUNDS.x0 + 20, Math.min(BOUNDS.x1 - 20, tx));
    const gz = Math.max(BOUNDS.z0 + 20, Math.min(BOUNDS.z1 - 20, tz));
    const sy = Math.max(surfaceY(gx, gz), WATER_Y + 0.5);
    p.x = gx; p.z = gz; p.y = sy; p.vx = p.vz = p.vy = 0;
    p.h = Math.atan2(this.x - gx, this.z - gz);
    G.hero.g.position.set(p.x, p.y, p.z);
    G.hero.g.rotation.set(0, p.h, 0);
    G.camYaw = p.h;
    G.camPitch = 0.14;
    if (G.snapCam) G.snapCam();
    G.ui && G.ui.toast('🛸 Você chegou ao <b>Mirante do OVNI</b>! Aproxime-se ou aperte <b>E</b> para entrar.', 3200);
  }

  resetToSpot() {
    const baseY = Math.max(surfaceY(OVNI_SPOT.x, OVNI_SPOT.z), WATER_Y + 0.5);
    this.x = OVNI_SPOT.x;
    this.z = OVNI_SPOT.z;
    this.y = baseY + HOVER_CLEAR;
    this.h = Math.PI * 0.78;
    this.vx = this.vy = this.vz = this.speed = 0;
    this.roll = this.pitch = 0;
    this.root.position.set(this.x, this.y, this.z);
    this.root.rotation.y = this.h;
    this.body.rotation.set(0, 0, 0);
  }

  // ---- Transições de modo ----
  enterCabin() {
    const G = this.G;
    const p = G.player;
    if (p.vehicle) return;
    this.mode = 'cabin';
    this.camView = 'pano';
    this.lx = 0;
    this.lz = -4.2;
    this.lh = 0;
    this.hold.up = this.hold.down = this.hold.turbo = false;

    // Coloca o avatar dentro do grupo do OVNI
    this.body.add(G.hero.g);
    G.hero.g.scale.setScalar(1);
    G.hero.g.position.set(this.lx, FLOOR_Y, this.lz);
    G.hero.g.rotation.set(0, this.lh, 0);
    G.hero.g.visible = false; // Oculto na visão panorâmica 1ª pessoa

    G.camYaw = this.h;
    G.camPitch = 0.04;
    this._rebuildDock('cabin');
    this._hudEl.hidden = false;
    this._avoidHud();
    G.ui && G.ui.toast('🛸 Bem-vindo a bordo! Caminhe pela cabine panorâmica 360° ou assuma o console para pilotar.', 3400);
  }

  startPilot() {
    const G = this.G;
    if (this.mode === 'outside') this.enterCabin();
    this.mode = 'pilot';
    this.pilotView = 'ext';
    this.hold.up = this.hold.down = this.hold.turbo = false;

    // Senta o avatar no assento do piloto no console central
    this.body.add(G.hero.g);
    G.hero.g.visible = true;
    G.hero.g.scale.setScalar(1);
    G.hero.g.position.set(0, FLOOR_Y + 0.14, -0.35);
    G.hero.g.rotation.set(0, 0, 0);
    if (G.hero.pose) G.hero.pose('drive', 0, 0.2);

    G.camYaw = this.h;
    G.camPitch = 0.22;
    this._rebuildDock('pilot');
    this._hudEl.hidden = false;
    this._avoidHud();
    G.ui && G.ui.toast('🕹️ Comando do OVNI ativado! Suba sobre a cidade e toque "Caminhar na Cabine" para observar no ar.', 3400);
  }

  stopPilotToCabin() {
    const G = this.G;
    if (this.mode !== 'pilot') return;
    this.mode = 'cabin';
    this.camView = 'pano';
    this.hold.up = this.hold.down = this.hold.turbo = false;
    // Freia suavemente para pairar estável no piloto automático
    this.vx *= 0.2; this.vz *= 0.2; this.vy = 0;

    this.lx = 0;
    this.lz = -3.4;
    this.lh = 0;
    this.body.add(G.hero.g);
    G.hero.g.position.set(this.lx, FLOOR_Y, this.lz);
    G.hero.g.rotation.set(0, this.lh, 0);
    G.hero.g.visible = false;

    G.camYaw = this.h;
    G.camPitch = 0.04;
    this._rebuildDock('cabin');
    this._avoidHud();
    const alt = Math.max(0, Math.round(this.y - Math.max(surfaceY(this.x, this.z), WATER_Y)));
    G.ui && G.ui.toast(
      alt > 6
        ? `✨ Piloto automático ativo a ${alt} m! Caminhe pela cabine e aproveite a visão panorâmica 360°!`
        : '🚶 Você levantou do console. Caminhe livremente pela cabine panorâmica 360°!',
      3200
    );
  }

  toggleCabinCam() {
    this.camView = this.camView === 'pano' ? 'third' : 'pano';
    this.G.hero.g.visible = this.camView === 'third';
    this._lastDockState = '';
    this._rebuildDock('cabin');
    this.G.ui && this.G.ui.toast(this.camView === 'pano' ? '👁 Visão Panorâmica 360° (1ª pessoa)' : '👁 Visão Interna da Cabine (3ª pessoa)', 1800);
  }

  togglePilotCam() {
    this.pilotView = this.pilotView === 'ext' ? 'pano' : 'ext';
    this.G.hero.g.visible = this.pilotView === 'ext';
    this._lastDockState = '';
    this._rebuildDock('pilot');
    this.G.ui && this.G.ui.toast(this.pilotView === 'pano' ? '👁 Pilotando de dentro da Cabine Panorâmica 360°' : '👁 Vista Externa do OVNI Prateado', 1800);
  }

  exitShip(silent) {
    const G = this.G;
    if (this.mode === 'outside') return;
    this.mode = 'outside';
    this.hold.up = this.hold.down = this.hold.turbo = false;
    this.vx = this.vy = this.vz = this.speed = 0;

    // Devolve o avatar para a cena principal em um ponto seguro no solo próximo ao OVNI
    G.scene.add(G.hero.g);
    G.hero.g.visible = true;
    G.hero.g.scale.setScalar(1);
    G.hero.g.rotation.set(0, this.h, 0);

    let spot = null;
    for (let r = 14; r <= 42 && !spot; r += 4) {
      for (let i = 0; i < 12; i++) {
        const a = this.h + Math.PI + (i / 12) * Math.PI * 2;
        const tx = this.x + Math.sin(a) * r;
        const tz = this.z + Math.cos(a) * r;
        if (walkable(tx, tz) && surfaceY(tx, tz) > WATER_Y + 0.15) {
          spot = [tx, tz];
          break;
        }
      }
    }
    if (!spot) {
      // Se estiver sobre o mar aberto, pousa suavemente no Mirante da Ponta Norte
      spot = [OVNI_SPOT.x - 14, OVNI_SPOT.z + 10];
    }

    const p = G.player;
    p.x = spot[0];
    p.z = spot[1];
    p.y = Math.max(surfaceY(p.x, p.z), WATER_Y + 0.2);
    p.h = Math.atan2(this.x - p.x, this.z - p.z);
    p.vx = p.vz = p.vy = 0;
    G.hero.g.position.set(p.x, p.y, p.z);
    G.hero.g.rotation.set(0, p.h, 0);
    G.camYaw = p.h;
    G.camPitch = 0.16;
    if (G.snapCam) G.snapCam();

    this._lastDockState = '';
    this._hudEl.hidden = true;
    if (!silent) G.ui && G.ui.toast('🛸 Você saiu do OVNI pelo feixe de desembarque com segurança!', 2400);
  }

  // ---- Ganchos do t483.js ----
  act() {
    if (this.G.paused || this.G.phoneOpen) return false;
    if (this.mode === 'outside' && this._near && !this.G.player.vehicle) {
      this.enterCabin();
      return true;
    }
    if (this.mode === 'cabin') {
      const distConsole = Math.hypot(this.lx, this.lz);
      if (distConsole < 3.6) this.startPilot();
      else this.exitShip();
      return true;
    }
    if (this.mode === 'pilot') {
      this.stopPilotToCabin();
      return true;
    }
    return false;
  }

  drive(dt, mx, my, input) {
    if (this.mode === 'outside') return false;
    const G = this.G;
    const p = G.player;

    if (this.mode === 'cabin') {
      // Caminhar livremente pela cabine espaçosa (16,4 m de diâmetro!)
      // Teclas Q/E giram a visão panorâmica 360° suavemente no desktop
      if (this.keys.has('KeyQ')) G.camYaw += dt * 1.9;
      if (this.keys.has('KeyE') && false) G.camYaw -= dt * 1.9; // E é usado para ação

      const mag = Math.min(1, Math.hypot(mx, my));
      const walkSpeed = 4.6;
      if (mag > 0.06) {
        // Direção relativa à câmera, convertida para coordenadas locais do OVNI
        const worldAng = G.camYaw + Math.atan2(-mx, my);
        const localAng = worldAng - this.h;
        let nx = this.lx + Math.sin(localAng) * walkSpeed * mag * dt;
        let nz = this.lz + Math.cos(localAng) * walkSpeed * mag * dt;

        // Limite circular da parede de vidro panorâmico
        const r = Math.hypot(nx, nz);
        if (r > WALK_MAX_R) {
          nx = (nx / r) * WALK_MAX_R;
          nz = (nz / r) * WALK_MAX_R;
        }
        // Evita atravessar o console central holográfico
        const r2 = Math.hypot(nx, nz);
        if (r2 < CONSOLE_R && r2 > 0.001) {
          nx = (nx / r2) * CONSOLE_R;
          nz = (nz / r2) * CONSOLE_R;
        }
        this.lx = nx;
        this.lz = nz;
        this.lh = localAng;
      }

      G.hero.g.position.set(this.lx, FLOOR_Y, this.lz);
      G.hero.g.rotation.set(0, this.lh, 0);
      if (G.hero.pose) G.hero.pose(mag > 0.06 ? 'walk' : 'idle', mag * 0.7, dt);

      // Mantém o jogador (para minimapa/LOD/culling) sincronizado com a posição real no mundo
      const cosH = Math.cos(this.h), sinH = Math.sin(this.h);
      p.x = this.x + this.lx * cosH + this.lz * sinH;
      p.z = this.z - this.lx * sinH + this.lz * cosH;
      p.y = this.y + FLOOR_Y;
      p.h = this.h + this.lh;
      p.vx = p.vz = p.vy = 0;

      // Piloto automático mantém o OVNI pairando suave e nivelado
      this.vx = lerp(this.vx, 0, Math.min(1, dt * 3.5));
      this.vz = lerp(this.vz, 0, Math.min(1, dt * 3.5));
      this.vy = lerp(this.vy, 0, Math.min(1, dt * 3.5));
      this.roll = lerp(this.roll, 0, Math.min(1, dt * 4));
      this.pitch = lerp(this.pitch, 0, Math.min(1, dt * 4));
      this.speed = Math.hypot(this.vx, this.vz);
      G.engine = null;
      G.skid = 0;
      return true;
    }

    if (this.mode === 'pilot') {
      const up = this.hold.up || this.keys.has('Space') || !!(input && input.hb);
      const down = this.hold.down || this.keys.has('ShiftLeft') || this.keys.has('ShiftRight') || this.keys.has('KeyC') || !!(input && input.down);
      const turbo = this.hold.turbo || this.keys.has('KeyT') || this.keys.has('KeyN') || this.keys.has('KeyB') || !!(input && input.nitro);

      // Giro suave (yaw) + movimento pra frente/trás
      const turnRate = turbo ? 1.85 : 2.15;
      if (Math.abs(mx) > 0.06) {
        this.h -= mx * turnRate * dt;
      }

      const maxSpd = turbo ? 175 : 95;
      const accel = turbo ? 145 : 85;
      const fwdX = Math.sin(this.h), fwdZ = Math.cos(this.h);

      if (Math.abs(my) > 0.06) {
        this.vx += fwdX * my * accel * dt;
        this.vz += fwdZ * my * accel * dt;
      } else {
        // Amortecimento antigravidade suave para pairar estável ao soltar
        const damp = Math.exp(-dt * 2.6);
        this.vx *= damp;
        this.vz *= damp;
      }

      const hSpd = Math.hypot(this.vx, this.vz);
      if (hSpd > maxSpd) {
        const k = maxSpd / hSpd;
        this.vx *= k;
        this.vz *= k;
      }
      this.speed = Math.hypot(this.vx, this.vz);

      // Controle vertical suave (antigravidade)
      const vTarget = up ? (turbo ? 55 : 34) : down ? -32 : 0;
      this.vy = lerp(this.vy, vTarget, Math.min(1, dt * 4.5));

      this.x = clamp(this.x + this.vx * dt, BOUNDS.x0 + 30, BOUNDS.x1 - 30);
      this.z = clamp(this.z + this.vz * dt, BOUNDS.z0 + 30, BOUNDS.z1 - 30);

      const floorLim = Math.max(surfaceY(this.x, this.z), WATER_Y + 0.6) + HOVER_CLEAR;
      this.y = clamp(this.y + this.vy * dt, floorLim, 680);
      if (this.y <= floorLim + 0.05 && this.vy < 0) this.vy = 0;

      // Inclinação cinematográfica leve no casco
      const targetPitch = clamp(my * 0.14 + (turbo && my > 0 ? 0.06 : 0), -0.18, 0.22);
      const targetRoll = clamp(-mx * 0.22, -0.26, 0.26);
      this.pitch = lerp(this.pitch, targetPitch, Math.min(1, dt * 4.5));
      this.roll = lerp(this.roll, targetRoll, Math.min(1, dt * 4.5));

      // Sincroniza avatar e jogador
      p.x = this.x; p.y = this.y + FLOOR_Y; p.z = this.z; p.h = this.h;
      p.vx = this.vx; p.vz = this.vz; p.vy = this.vy;
      if (G.hero.pose) G.hero.pose('drive', 0, dt);

      // Câmera acompanha suavemente a direção do voo se o jogador não estiver olhando ao redor
      G.camYaw += angDiff(G.camYaw, this.h) * Math.min(1, dt * 2.2);
      G.engine = null;
      G.skid = 0;
      return true;
    }

    return false;
  }

  cam(camera, dt) {
    if (this.mode === 'outside') return false;
    const G = this.G;

    if (this.mode === 'cabin') {
      const cosH = Math.cos(this.h), sinH = Math.sin(this.h);
      const wx = this.x + this.lx * cosH + this.lz * sinH;
      const wz = this.z - this.lx * sinH + this.lz * cosH;
      const wy = this.y + FLOOR_Y;

      if (this.camView === 'pano') {
        // Câmera Panorâmica 360° em 1ª pessoa: dentro da cabine vendo o mundo inteiro lá fora!
        const eyeY = wy + 1.68;
        const yaw = G.camYaw;
        const pit = clamp(G.camPitch, -0.58, 0.68);
        camera.position.set(wx, eyeY, wz);
        camera.lookAt(
          wx + Math.sin(yaw) * Math.cos(pit) * 20,
          eyeY - Math.sin(pit) * 20,
          wz + Math.cos(yaw) * Math.cos(pit) * 20
        );
        const targetFov = window.innerHeight > window.innerWidth ? 82 : 76;
        if (Math.abs(camera.fov - targetFov) > 0.1) {
          camera.fov = lerp(camera.fov, targetFov, Math.min(1, dt * 6));
          camera.updateProjectionMatrix();
        }
      } else {
        // 3ª pessoa dentro da cabine (nunca atravessa a parede panorâmica)
        const yaw = G.camYaw;
        const pit = clamp(G.camPitch, -0.15, 0.55);
        const dist = 3.2;
        let cx = wx - Math.sin(yaw) * Math.cos(pit) * dist;
        let cz = wz - Math.cos(yaw) * Math.cos(pit) * dist;
        const cy = clamp(wy + 1.65 + Math.sin(pit) * dist, wy + 0.6, wy + CABIN_H - 0.35);
        // Garante que a câmera fique dentro do raio interno da cúpula
        const dx = cx - this.x, dz = cz - this.z;
        const cr = Math.hypot(dx, dz);
        if (cr > CABIN_R - 0.6) {
          cx = this.x + (dx / cr) * (CABIN_R - 0.6);
          cz = this.z + (dz / cr) * (CABIN_R - 0.6);
        }
        camera.position.set(cx, cy, cz);
        camera.lookAt(wx, wy + 1.45, wz);
      }
      return true;
    }

    if (this.mode === 'pilot') {
      if (this.pilotView === 'pano') {
        // Pilotagem em 1ª pessoa panorâmica 360° de dentro da cabine!
        const eyeY = this.y + FLOOR_Y + 1.62;
        const yaw = G.camYaw;
        const pit = clamp(G.camPitch, -0.5, 0.55);
        camera.position.set(this.x, eyeY, this.z);
        camera.lookAt(
          this.x + Math.sin(yaw) * Math.cos(pit) * 30,
          eyeY - Math.sin(pit) * 30,
          this.z + Math.cos(yaw) * Math.cos(pit) * 30
        );
        const targetFov = (window.innerHeight > window.innerWidth ? 82 : 76) + Math.min(10, this.speed * 0.06);
        if (Math.abs(camera.fov - targetFov) > 0.1) {
          camera.fov = lerp(camera.fov, targetFov, Math.min(1, dt * 4));
          camera.updateProjectionMatrix();
        }
      } else {
        // Vista externa cinematográfica do OVNI prateado voando
        const portrait = window.innerHeight > window.innerWidth;
        const D = (portrait ? 34 : 28) + Math.min(10, this.speed * 0.05);
        const yaw = G.camYaw;
        const pit = clamp(G.camPitch, -0.15, 0.72);
        const cx = this.x - Math.sin(yaw) * Math.cos(pit) * D;
        const cz = this.z - Math.cos(yaw) * Math.cos(pit) * D;
        const floor = Math.max(surfaceY(cx, cz), WATER_Y) + 1.2;
        const cy = Math.max(floor, this.y + 3.2 + Math.sin(pit) * D);
        camera.position.lerp(new THREE.Vector3(cx, cy, cz), Math.min(1, dt * 9));
        camera.lookAt(this.x, this.y + 1.6, this.z);
        const targetFov = (portrait ? 72 : 62) + Math.min(14, this.speed * 0.08);
        if (Math.abs(camera.fov - targetFov) > 0.1) {
          camera.fov = lerp(camera.fov, targetFov, Math.min(1, dt * 4));
          camera.updateProjectionMatrix();
        }
      }
      return true;
    }

    return false;
  }

  update(dt, t) {
    this.hoverPhase += dt * 1.8;
    const hoverBob = Math.sin(this.hoverPhase) * (this.mode === 'pilot' ? 0.08 : 0.22);

    // Atualiza posição/rotação da nave
    this.root.position.set(this.x, this.y + hoverBob, this.z);
    this.root.rotation.y = this.h;
    this.body.rotation.x = this.pitch;
    this.body.rotation.z = this.roll;

    // Animação das 24 luzes equatoriais e globo holográfico
    if (this._holoOrb) {
      this._holoOrb.rotation.y = t * 1.1;
      this._holoOrb.rotation.x = Math.sin(t * 0.7) * 0.35;
    }
    if (this._navLights) {
      const boost = this.hold.turbo ? 2.4 : 1.0;
      for (const n of this._navLights) {
        const pulse = 0.55 + 0.45 * Math.sin(t * 3.8 * boost + n.phase);
        n.mesh.scale.setScalar(0.85 + pulse * 0.35);
      }
    }

    // Feixe inferior visível quando próximo ao solo
    const groundAlt = this.y - Math.max(surfaceY(this.x, this.z), WATER_Y);
    if (this._beam) {
      this._beam.visible = groundAlt < 14;
      this._beam.material.opacity = clamp(0.16 * (1 - groundAlt / 14), 0.02, 0.16);
    }
    // Feixe de descoberta do Mirante da Ponta Norte some quando o OVNI já decolou de lá
    if (this._beacon) {
      const atPad = Math.hypot(this.x - OVNI_SPOT.x, this.z - OVNI_SPOT.z) < 25 && groundAlt < 12;
      const dPl = Math.hypot(this.G.player.x - this.x, this.G.player.z - this.z);
      this._beacon.visible = atPad && this.mode === 'outside' && dPl > 32;
    }

    // Transparência do vidro panorâmico: ultra-cristalino por dentro, reflexo prateado elegante por fora
    if (this._glassMat) {
      const inside = this.mode === 'cabin' || (this.mode === 'pilot' && this.pilotView === 'pano');
      this._glassMat.opacity = inside ? 0.09 : 0.22;
    }

    // Atualiza HUD apenas quando relevante (perto, dentro ou pilotando)
    const G = this.G;
    const uiBlocked = !G.started || G.paused || G.phoneOpen || G.raceMenu || G.garageOpen || G.homeIntro;

    if (this.mode === 'outside') {
      const p = G.player;
      const d = Math.hypot(p.x - this.x, p.z - this.z);
      this._near = !p.vehicle && d < 20 && Math.abs(p.y - this.y) < 12;
      if (this._near && !uiBlocked) {
        this._hudEl.hidden = false;
        this._rebuildDock('near');
      } else {
        this._hudEl.hidden = true;
      }
    } else {
      this._hudEl.hidden = uiBlocked;
      if (!uiBlocked) {
        const kmh = Math.round(this.speed * 3.6);
        const alt = Math.max(0, Math.round(this.y - Math.max(surfaceY(this.x, this.z), WATER_Y)));
        const modeTxt = this.mode === 'pilot' ? '🛸 PILOTANDO' : '🚶 CABINE 360°';
        this._statsEl.textContent = `${modeTxt}  ·  Vel: ${kmh} km/h  ·  Alt: ${alt} m`;
        this._avoidT -= dt;
        if (this._avoidT <= 0) {
          this._avoidT = 0.6;
          this._avoidHud();
        }
      }
    }
  }
}
