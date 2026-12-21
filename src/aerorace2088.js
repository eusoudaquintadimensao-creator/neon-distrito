// aerorace2088.js — 20 Corridas Aéreas Únicas + Voo Livre da Frota Futurística 2126 (Solara Sky / Neon Distrito 2088)
// 6 competidores, argolas luminosas, faixa amarela guia 3D, flechas 3D, moedas, vidros quebráveis com som realista,
// ⚡ Raio para paralisar o rival da frente, manobras radicais (Giro 360° e Looping), dois analógicos + botões próximos ao dedo esquerdo,
// botão claro de Sair da Corrida e sistema de prêmios ($) + medalhas salvos em localStorage.
// 100% DOM API (zero innerHTML, zero eval), lazy-load via t483.js (0 KB inicial).
import * as THREE from 'three';
import { WATER_Y, surfaceY, walkable, BOUNDS } from './world.js';
import { clamp, lerp } from './util.js';
import { AERO_VEHICLES_2088, getAeroSpec, buildAeroVehicleMesh, updateAeroFlames, HANGAR_2126 } from './aerofleet2088.js';

const STORAGE_KEY = 'aero2088_progress_v1';

// ---- 20 CORRIDAS AÉREAS TOTALMENTE DISTINTAS (ZERO REPETIÇÃO) ----
export const AERO_RACES_2088 = [
  {
    id: 'r01-orla-dourada', num: 1, name: 'Circuito Orla Dourada',
    zone: 'Ocean Drive & Praia', difficulty: 'Fácil',
    prize1: 1500, prize2: 950, prize3: 550, ringRadius: 12,
    glassIndices: [2, 5, 7],
    waypoints: [
      [345, 26, 260], [368, 34, 150], [385, 42, 30], [372, 36, -90],
      [355, 46, -210], [395, 38, -320], [425, 32, -180], [412, 28, -20], [388, 30, 140],
    ],
  },
  {
    id: 'r02-slalom-8-torres', num: 2, name: 'Slalom das 8 Torres 2088',
    zone: 'Distrito Oceânico · 8 Torres', difficulty: 'Médio',
    prize1: 2200, prize2: 1400, prize3: 800, ringRadius: 12,
    glassIndices: [1, 4, 6, 8],
    waypoints: [
      [-520, 145, -750], [-440, 168, -780], [-360, 195, -760], [-280, 220, -790],
      [-185, 245, -830], [-245, 215, -895], [-330, 185, -865], [-415, 160, -895], [-495, 140, -830],
    ],
  },
  {
    id: 'r03-ponte-violeta', num: 3, name: 'Desafio Ponte Violeta',
    zone: 'Ponte Violeta & Baía Sul', difficulty: 'Fácil',
    prize1: 2000, prize2: 1250, prize3: 700, ringRadius: 12,
    glassIndices: [2, 4, 7],
    waypoints: [
      [110, 28, 455], [10, 44, 445], [-115, 18, 445], [-240, 48, 450],
      [-370, 32, 448], [-465, 58, 405], [-320, 68, 380], [-140, 52, 395], [40, 36, 415],
    ],
  },
  {
    id: 'r04-espiral-farol', num: 4, name: 'Espiral do Farol de Lúmen',
    zone: 'Farol de Lúmen · Costa Sul', difficulty: 'Médio',
    prize1: 2400, prize2: 1500, prize3: 900, ringRadius: 12,
    glassIndices: [2, 5, 8],
    waypoints: [
      [270, 26, 560], [295, 42, 650], [200, 62, 725], [105, 80, 665],
      [125, 102, 555], [230, 122, 540], [275, 138, 635], [185, 105, 695], [135, 64, 600],
    ],
  },
  {
    id: 'r05-canion-arranha-ceus', num: 5, name: 'Cânion dos Arranha-Céus',
    zone: 'Centro Neon & Torre Aurora', difficulty: 'Médio',
    prize1: 2600, prize2: 1650, prize3: 950, ringRadius: 11.5,
    glassIndices: [1, 3, 6, 8],
    waypoints: [
      [85, 58, 220], [120, 74, 110], [165, 92, 0], [135, 108, -110],
      [95, 88, -220], [215, 76, -190], [235, 96, -50], [210, 112, 95], [160, 70, 200],
    ],
  },
  {
    id: 'r06-pontes-ilhas-prisma', num: 6, name: 'Pontes das Ilhas Prisma',
    zone: 'Ilha Prisma & Píer da Praia', difficulty: 'Médio',
    prize1: 2800, prize2: 1750, prize3: 1000, ringRadius: 12,
    glassIndices: [2, 5, 7],
    waypoints: [
      [355, 24, 115], [415, 18, 47], [515, 36, 48], [555, 52, -85],
      [530, 42, -210], [495, 22, -299], [415, 48, -275], [380, 38, -135], [440, 26, -10],
    ],
  },
  {
    id: 'r07-cupula-8-torres', num: 7, name: 'Cúpula das 8 Torres (Topo 500m)',
    zone: 'Helipontos das 8 Torres 2088', difficulty: 'Difícil',
    prize1: 3500, prize2: 2200, prize3: 1300, ringRadius: 12.5,
    glassIndices: [1, 4, 6, 8],
    waypoints: [
      [-515, 475, -765], [-430, 520, -780], [-345, 560, -770], [-255, 540, -780],
      [-175, 565, -850], [-270, 535, -885], [-365, 588, -875], [-455, 510, -875], [-525, 465, -825],
    ],
  },
  {
    id: 'r08-ponta-norte-orion', num: 8, name: 'Rota Ponta Norte & Setor Órion',
    zone: 'Mirante Ponta Norte & Baía', difficulty: 'Médio',
    prize1: 3000, prize2: 1900, prize3: 1100, ringRadius: 12,
    glassIndices: [2, 4, 7],
    waypoints: [
      [350, 32, -450], [385, 52, -575], [360, 74, -695], [250, 88, -715],
      [165, 68, -625], [195, 48, -505], [285, 36, -430], [435, 58, -520], [420, 42, -640],
    ],
  },
  {
    id: 'r09-viaduto-norte-turbo', num: 9, name: 'Viaduto Norte Turbo',
    zone: 'Ponte Norte & Canal Norte', difficulty: 'Médio',
    prize1: 3200, prize2: 2000, prize3: 1150, ringRadius: 12,
    glassIndices: [1, 3, 6],
    waypoints: [
      [130, 26, -455], [25, 46, -450], [-95, 22, -450], [-220, 52, -452],
      [-335, 38, -445], [-310, 68, -375], [-160, 72, -370], [-20, 54, -385], [105, 36, -405],
    ],
  },
  {
    id: 'r10-marina-lumen-canal', num: 10, name: 'Marina Lúmen & Canal Neon',
    zone: 'Marina Lúmen · Baía Interna', difficulty: 'Fácil',
    prize1: 3400, prize2: 2150, prize3: 1250, ringRadius: 12,
    glassIndices: [2, 5, 7],
    waypoints: [
      [-260, 24, 125], [-290, 38, 20], [-240, 56, -90], [-135, 64, -115],
      [-55, 48, -35], [-70, 32, 75], [-155, 24, 130], [-225, 44, 55], [-170, 36, -45],
    ],
  },
  {
    id: 'r11-arquipelago-ilha-marina', num: 11, name: 'Arquipélago Ilha Marina',
    zone: 'Ilha Marina Neon & Ponte Sul', difficulty: 'Médio',
    prize1: 3600, prize2: 2300, prize3: 1350, ringRadius: 12,
    glassIndices: [1, 4, 7],
    waypoints: [
      [355, 26, 420], [415, 20, 502], [495, 38, 515], [545, 58, 585],
      [455, 62, 620], [375, 42, 575], [355, 30, 495], [465, 48, 435], [535, 36, 485],
    ],
  },
  {
    id: 'r12-horizonte-industrial', num: 12, name: 'Horizonte Industrial Oeste',
    zone: 'Mirante Industrial · Oeste', difficulty: 'Difícil',
    prize1: 4000, prize2: 2550, prize3: 1500, ringRadius: 12,
    glassIndices: [2, 4, 6, 8],
    waypoints: [
      [-460, 42, 60], [-590, 68, 105], [-740, 92, 40], [-895, 76, -80],
      [-945, 46, -180], [-845, 64, -310], [-690, 98, -335], [-545, 74, -220], [-455, 48, -90],
    ],
  },
  {
    id: 'r13-pier-mar-aberto', num: 13, name: 'Píer & Mar Aberto 2126',
    zone: 'Oceano Leste & Píer da Praia', difficulty: 'Médio',
    prize1: 4200, prize2: 2700, prize3: 1600, ringRadius: 12.5,
    glassIndices: [1, 3, 5, 7],
    waypoints: [
      [460, 26, -295], [580, 44, -355], [710, 68, -420], [810, 56, -280],
      [795, 34, -110], [720, 52, 45], [590, 74, 20], [510, 44, -120], [450, 28, -220],
    ],
  },
  {
    id: 'r14-torres-pontes-express', num: 14, name: 'Torres & Pontes Express',
    zone: '8 Torres -> Ponte Norte', difficulty: 'Difícil',
    prize1: 4600, prize2: 2950, prize3: 1750, ringRadius: 12,
    glassIndices: [2, 5, 7, 9],
    waypoints: [
      [-430, 185, -805], [-310, 165, -750], [-210, 140, -650], [-110, 115, -545],
      [10, 75, -450], [-120, 55, -450], [-265, 85, -460], [-360, 125, -570], [-425, 160, -690], [-345, 195, -785],
    ],
  },
  {
    id: 'r15-roda-baia-hotel-prisma', num: 15, name: 'Roda da Baía & Hotel Prisma',
    zone: 'Av. Holofote · Roda-Gigante', difficulty: 'Médio',
    prize1: 4800, prize2: 3100, prize3: 1850, ringRadius: 12,
    glassIndices: [1, 4, 6],
    waypoints: [
      [310, 32, 190], [345, 58, 95], [320, 82, -25], [260, 66, -155],
      [190, 44, -135], [185, 62, 5], [235, 84, 130], [295, 54, 215], [355, 36, 150],
    ],
  },
  {
    id: 'r16-mergulho-quantico-so', num: 16, name: 'Mergulho Quântico Sul-Oeste',
    zone: 'Setor Sudoeste & Baía Sul', difficulty: 'Difícil',
    prize1: 5200, prize2: 3400, prize3: 2050, ringRadius: 12,
    glassIndices: [2, 4, 6, 8],
    waypoints: [
      [-260, 155, 250], [-390, 125, 340], [-540, 75, 455], [-695, 32, 545],
      [-745, 68, 410], [-650, 120, 270], [-510, 165, 225], [-380, 95, 285], [-290, 45, 390],
    ],
  },
  {
    id: 'r17-corredor-supersonico', num: 17, name: 'Corredor Supersônico Central',
    zone: 'Av. Circuito · Eixo Norte-Sul', difficulty: 'Difícil',
    prize1: 5600, prize2: 3650, prize3: 2200, ringRadius: 11.5,
    glassIndices: [1, 3, 5, 7, 9],
    waypoints: [
      [60, 46, 520], [65, 64, 340], [72, 82, 160], [68, 102, -20],
      [62, 88, -220], [65, 66, -420], [185, 92, -520], [260, 110, -260], [245, 80, 90], [185, 52, 420],
    ],
  },
  {
    id: 'r18-oceanico-norte-leste', num: 18, name: 'Circuito Oceânico Norte-Leste',
    zone: 'Ponta Norte · Oceano · Ilha Prisma', difficulty: 'Difícil',
    prize1: 6400, prize2: 4100, prize3: 2500, ringRadius: 12.5,
    glassIndices: [2, 5, 7, 9],
    waypoints: [
      [365, 38, -620], [510, 68, -650], [680, 96, -540], [755, 118, -320],
      [710, 86, -80], [585, 52, 55], [465, 36, 40], [390, 64, -170], [360, 92, -410], [415, 56, -580],
    ],
  },
  {
    id: 'r19-escalada-celestial', num: 19, name: 'Escalada Celestial 8 Torres',
    zone: 'Subida Vertical 35m -> 480m', difficulty: 'Extremo',
    prize1: 8000, prize2: 5200, prize3: 3200, ringRadius: 12.5,
    glassIndices: [1, 3, 5, 7, 9],
    waypoints: [
      [-510, 38, -730], [-360, 85, -720], [-200, 138, -755], [-175, 195, -865],
      [-310, 255, -900], [-470, 315, -875], [-495, 370, -775], [-345, 425, -750], [-210, 468, -815], [-355, 495, -855],
    ],
  },
  {
    id: 'r20-grand-prix-solara-2126', num: 20, name: 'Grand Prix Solara 2126',
    zone: 'Volta Completa nos Cartões-Postais', difficulty: 'Extremo',
    prize1: 12000, prize2: 7500, prize3: 4500, ringRadius: 13,
    glassIndices: [1, 3, 5, 7, 9, 11],
    waypoints: [
      [350, 48, 200], [395, 62, 490], [215, 86, 635], [-120, 72, 455],
      [-285, 95, 110], [-145, 125, -240], [-335, 175, -620], [-385, 195, -815],
      [-185, 165, -785], [160, 120, -640], [375, 84, -490], [425, 58, -140],
    ],
  },
];

const RIVAL_NAMES = ['Vex-2126', 'Kira Neon', 'Orion X', 'Nova Pulse', 'Zed Solar'];

const CSS = [
  '#aero2088Hud{position:fixed;inset:0;z-index:840;pointer-events:none;font-family:system-ui,-apple-system,Segoe UI,Roboto,sans-serif;user-select:none;-webkit-user-select:none;}',
  '#aero2088Top{position:fixed;top:10px;left:50%;transform:translateX(-50%);display:flex;align-items:center;gap:8px;flex-wrap:nowrap;background:rgba(8,14,28,.88);backdrop-filter:blur(10px);-webkit-backdrop-filter:blur(10px);border:1.5px solid rgba(0,240,255,.55);border-radius:14px;padding:6px 12px;color:#eef8ff;font-size:12px;font-weight:800;box-shadow:0 6px 24px rgba(0,0,0,.5);pointer-events:auto;white-space:nowrap;max-width:min(94vw,680px);}',
  '#aero2088Top .aPos{color:#ffd166;font-size:14px;font-weight:900}',
  '#aero2088Top .aSep{opacity:.35}',
  '#aero2088Top .aCoin{color:#ffe066}',
  '#aero2088ExitBtn{appearance:none;border:1.5px solid rgba(255,155,175,.75);background:linear-gradient(135deg,#d92b4b,#8f1833);color:#fff;font:800 11.5px/1 system-ui,sans-serif;padding:6px 10px;border-radius:10px;cursor:pointer;pointer-events:auto;white-space:nowrap;touch-action:manipulation;}',
  '#aero2088ExitBtn:active{transform:scale(.95)}',
  '#aero2088Guide{position:fixed;top:54px;left:50%;transform:translateX(-50%);background:rgba(10,18,34,.82);border:1px solid rgba(255,230,0,.6);color:#ffe94d;border-radius:11px;padding:3px 10px;font-size:11.5px;font-weight:800;pointer-events:none;white-space:nowrap;box-shadow:0 3px 14px rgba(0,0,0,.45);}',
  '#aero2088Count{position:fixed;top:36%;left:50%;transform:translate(-50%,-50%);font:900 58px/1 system-ui,sans-serif;color:#ffe600;text-shadow:0 0 28px rgba(255,200,0,.85),0 4px 12px rgba(0,0,0,.8);pointer-events:none;}',
  '#aeroStickL{position:fixed;left:18px;bottom:22px;width:118px;height:118px;border-radius:50%;background:radial-gradient(circle,rgba(0,229,255,.16),rgba(8,14,28,.72));border:2px solid rgba(0,229,255,.6);box-shadow:0 6px 22px rgba(0,0,0,.5);pointer-events:auto;touch-action:none;}',
  '#aeroStickR{position:fixed;right:18px;bottom:22px;width:118px;height:118px;border-radius:50%;background:radial-gradient(circle,rgba(255,190,46,.16),rgba(8,14,28,.72));border:2px solid rgba(255,190,46,.62);box-shadow:0 6px 22px rgba(0,0,0,.5);pointer-events:auto;touch-action:none;}',
  '.aeroKnob{position:absolute;left:50%;top:50%;width:48px;height:48px;margin:-24px 0 0 -24px;border-radius:50%;background:linear-gradient(135deg,#00f0ff,#3b82f6);border:2px solid #fff;box-shadow:0 0 14px rgba(0,240,255,.65);pointer-events:none;}',
  '#aeroStickR .aeroKnob{background:linear-gradient(135deg,#ffd166,#ff7b00);box-shadow:0 0 14px rgba(255,180,40,.65);}',
  '.aeroStickLbl{position:absolute;left:0;right:0;bottom:-18px;text-align:center;font-size:10px;font-weight:800;color:rgba(232,246,255,.88);text-shadow:0 1px 4px rgba(0,0,0,.9);pointer-events:none;white-space:nowrap;}',
  '#aeroLeftBtns{position:fixed;left:14px;bottom:158px;display:grid;grid-template-columns:repeat(2,auto);gap:6px;pointer-events:auto;}',
  '#aeroLeftBtns button.aAct{appearance:none;border:1.5px solid rgba(150,235,255,.55);background:linear-gradient(150deg,rgba(14,28,54,.92),rgba(10,18,38,.94));color:#f2fbff;font:800 11.5px/1.1 system-ui,sans-serif;padding:9px 10px;border-radius:12px;cursor:pointer;white-space:nowrap;box-shadow:0 4px 14px rgba(0,0,0,.45);touch-action:none;}',
  '#aeroLeftBtns button.aAct:active,#aeroLeftBtns button.aAct.on{transform:scale(.94);border-color:#fff;filter:brightness(1.2);}',
  '#aeroLeftBtns button.aTurbo{background:linear-gradient(135deg,#ff8c00,#ff3b30);border-color:#ffe08a;}',
  '#aeroLeftBtns button.aZap{background:linear-gradient(135deg,#00d4ff,#6366f1);border-color:#aef8ff;}',
  '#aeroLeftBtns button.aZap.cool{opacity:.58;filter:grayscale(.45);}',
  '#aeroHintDesk{position:fixed;bottom:10px;left:50%;transform:translateX(-50%);background:rgba(8,14,28,.76);border:1px solid rgba(255,255,255,.16);color:#d6ecff;border-radius:10px;padding:4px 10px;font-size:11px;font-weight:700;pointer-events:none;white-space:nowrap;}',
  '#aeroFinishModal{position:fixed;inset:0;z-index:880;display:flex;align-items:center;justify-content:center;background:rgba(4,8,18,.72);backdrop-filter:blur(8px);-webkit-backdrop-filter:blur(8px);pointer-events:auto;padding:14px;}',
  '#aeroFinishModal[hidden]{display:none}',
  '#aeroFinishBox{width:min(94vw,390px);background:linear-gradient(160deg,#0f1a33,#0a1022);border:2px solid #ffd166;border-radius:18px;padding:16px;color:#eef8ff;box-shadow:0 16px 46px rgba(0,0,0,.72);text-align:center;font-family:system-ui,-apple-system,sans-serif;}',
  '#aeroFinishBox .fTitle{font-size:20px;font-weight:900;color:#ffd166;margin-bottom:4px}',
  '#aeroFinishBox .fSub{font-size:12.5px;color:#b8d8f8;margin-bottom:10px}',
  '#aeroFinishBox .fStats{display:grid;grid-template-columns:1fr 1fr;gap:6px;margin-bottom:12px;text-align:left;}',
  '#aeroFinishBox .fStat{background:rgba(255,255,255,.06);border:1px solid rgba(255,255,255,.12);border-radius:10px;padding:7px 9px;font-size:11.5px;}',
  '#aeroFinishBox .fBtns{display:flex;gap:8px;justify-content:center;flex-wrap:wrap}',
  '#aeroFinishBox .fBtns button{padding:9px 13px;border-radius:11px;border:1px solid rgba(255,255,255,.25);font-weight:800;font-size:12px;cursor:pointer;color:#fff;background:rgba(255,255,255,.12);}',
  '#aeroFinishBox .fBtns button.prim{background:linear-gradient(135deg,#00c4ff,#5b5ff6);border-color:#9ceeff;}',
  '#aeroFinishBox .fBtns button.exit{background:linear-gradient(135deg,#d92b4b,#8f1833);border-color:#ff9fb0;}',
  '@media (max-width:560px){#aero2088Top{top:6px;padding:5px 8px;gap:5px;font-size:10.5px;border-radius:11px;max-width:96vw}#aero2088Top .aPos{font-size:12px}#aero2088ExitBtn{padding:5px 7px;font-size:10px}#aero2088Guide{top:42px;font-size:10.5px;padding:2px 8px}#aeroStickL{left:12px;bottom:24px;width:102px;height:102px}#aeroStickR{right:12px;bottom:24px;width:102px;height:102px}.aeroKnob{width:42px;height:42px;margin:-21px 0 0 -21px}#aeroLeftBtns{left:10px;bottom:146px;gap:5px}#aeroLeftBtns button.aAct{padding:7px 8px;font-size:10.5px;border-radius:10px}#aeroHintDesk{display:none}}',
  '@media (max-height:460px){#aero2088Top{top:6px;padding:4px 8px;gap:6px;font-size:10.5px;border-radius:10px}#aero2088ExitBtn{padding:4px 8px;font-size:10px}#aero2088Guide{top:38px;font-size:10px;padding:2px 8px}#aeroStickL{left:12px;bottom:20px;width:96px;height:96px}#aeroStickR{right:12px;bottom:20px;width:96px;height:96px}.aeroKnob{width:38px;height:38px;margin:-19px 0 0 -19px}#aeroLeftBtns{left:120px;bottom:20px;gap:5px}#aeroLeftBtns button.aAct{padding:7px 8px;font-size:10.5px;border-radius:10px}#aeroHintDesk{display:none}}',
].join('\n');

function el(tag, cls, txt) {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (txt != null) e.textContent = txt;
  return e;
}

function fmtTime(sec) {
  const s = Math.max(0, sec);
  const m = Math.floor(s / 60);
  const r = s - m * 60;
  return m + ':' + (r < 10 ? '0' : '') + r.toFixed(1);
}

function wrapAngle(a) {
  while (a > Math.PI) a -= Math.PI * 2;
  while (a < -Math.PI) a += Math.PI * 2;
  return a;
}

// ---- Áudio Web Audio sintetizado (Vidro Estourando realista, Raio, Argola, Moeda, Vitória) ----
class AeroAudio {
  constructor(G) {
    this.G = G;
    this._ctx = null;
  }
  _ac() {
    if (this._ctx) {
      if (this._ctx.state === 'suspended') this._ctx.resume().catch(() => {});
      return this._ctx;
    }
    const existing = this.G.audio && (this.G.audio.ctx || this.G.audio.ac);
    if (existing) {
      this._ctx = existing;
      if (this._ctx.state === 'suspended') this._ctx.resume().catch(() => {});
      return this._ctx;
    }
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    try {
      this._ctx = new AC();
      if (this._ctx.state === 'suspended') this._ctx.resume().catch(() => {});
      return this._ctx;
    } catch (_) {
      return null;
    }
  }

  playGlassShatter() {
    const ac = this._ac();
    if (!ac) return;
    const now = ac.currentTime;
    try {
      const len = Math.floor(ac.sampleRate * 0.28);
      const buf = ac.createBuffer(1, len, ac.sampleRate);
      const data = buf.getChannelData(0);
      for (let i = 0; i < len; i++) {
        const env = Math.pow(1 - i / len, 2.2);
        data[i] = (Math.random() * 2 - 1) * env;
      }
      const noise = ac.createBufferSource();
      noise.buffer = buf;
      const hp = ac.createBiquadFilter();
      hp.type = 'highpass';
      hp.frequency.setValueAtTime(1900, now);
      const ng = ac.createGain();
      ng.gain.setValueAtTime(0.42, now);
      ng.gain.exponentialRampToValueAtTime(0.001, now + 0.28);
      noise.connect(hp);
      hp.connect(ng);
      ng.connect(ac.destination);
      noise.start(now);

      const freqs = [2850, 3620, 4480, 5210, 6150, 3190, 4890];
      for (let i = 0; i < freqs.length; i++) {
        const t0 = now + i * 0.022 + Math.random() * 0.015;
        const osc = ac.createOscillator();
        osc.type = i % 2 === 0 ? 'triangle' : 'sine';
        osc.frequency.setValueAtTime(freqs[i] * (0.94 + Math.random() * 0.14), t0);
        const g = ac.createGain();
        g.gain.setValueAtTime(0.11, t0);
        g.gain.exponentialRampToValueAtTime(0.001, t0 + 0.14 + Math.random() * 0.1);
        osc.connect(g);
        g.connect(ac.destination);
        osc.start(t0);
        osc.stop(t0 + 0.26);
      }
    } catch (_) {}
  }

  playLightning() {
    const ac = this._ac();
    if (!ac) return;
    const now = ac.currentTime;
    try {
      const osc = ac.createOscillator();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(980, now);
      osc.frequency.exponentialRampToValueAtTime(110, now + 0.34);
      const g = ac.createGain();
      g.gain.setValueAtTime(0.28, now);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.36);
      osc.connect(g);
      g.connect(ac.destination);
      osc.start(now);
      osc.stop(now + 0.38);

      const len = Math.floor(ac.sampleRate * 0.24);
      const buf = ac.createBuffer(1, len, ac.sampleRate);
      const d = buf.getChannelData(0);
      for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len);
      const src = ac.createBufferSource();
      src.buffer = buf;
      const bp = ac.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.setValueAtTime(1400, now);
      const ng = ac.createGain();
      ng.gain.setValueAtTime(0.32, now);
      ng.gain.exponentialRampToValueAtTime(0.001, now + 0.24);
      src.connect(bp);
      bp.connect(ng);
      ng.connect(ac.destination);
      src.start(now);
    } catch (_) {}
  }

  playRing() {
    const ac = this._ac();
    if (!ac) return;
    const now = ac.currentTime;
    try {
      const osc = ac.createOscillator();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(587.33, now);
      osc.frequency.exponentialRampToValueAtTime(1174.66, now + 0.16);
      const g = ac.createGain();
      g.gain.setValueAtTime(0.18, now);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.2);
      osc.connect(g);
      g.connect(ac.destination);
      osc.start(now);
      osc.stop(now + 0.22);
    } catch (_) {}
  }

  playCoin() {
    const ac = this._ac();
    if (!ac) return;
    const now = ac.currentTime;
    try {
      const osc = ac.createOscillator();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(987.77, now);
      osc.frequency.setValueAtTime(1318.51, now + 0.06);
      const g = ac.createGain();
      g.gain.setValueAtTime(0.15, now);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.18);
      osc.connect(g);
      g.connect(ac.destination);
      osc.start(now);
      osc.stop(now + 0.2);
    } catch (_) {}
  }

  playStunt() {
    const ac = this._ac();
    if (!ac) return;
    const now = ac.currentTime;
    try {
      const osc = ac.createOscillator();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(340, now);
      osc.frequency.exponentialRampToValueAtTime(860, now + 0.25);
      const g = ac.createGain();
      g.gain.setValueAtTime(0.14, now);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.28);
      osc.connect(g);
      g.connect(ac.destination);
      osc.start(now);
      osc.stop(now + 0.3);
    } catch (_) {}
  }

  playWin() {
    const ac = this._ac();
    if (!ac) return;
    const now = ac.currentTime;
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((f, i) => {
      try {
        const t0 = now + i * 0.09;
        const osc = ac.createOscillator();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(f, t0);
        const g = ac.createGain();
        g.gain.setValueAtTime(0.16, t0);
        g.gain.exponentialRampToValueAtTime(0.001, t0 + 0.3);
        osc.connect(g);
        g.connect(ac.destination);
        osc.start(t0);
        osc.stop(t0 + 0.32);
      } catch (_) {}
    });
  }
}

export class AeroRace2088 {
  constructor(G) {
    this.G = G;
    this.races = AERO_RACES_2088;
    this.audio = new AeroAudio(G);
    this.mode = 'idle'; // 'idle' | 'free' | 'race'
    this.selectedVehicleId = AERO_VEHICLES_2088[0].id;
    this.progress = this._loadProgress();

    this.rig = null;
    this.spec = null;
    this.x = 0; this.y = 20; this.z = 0;
    this.h = 0;
    this.vx = 0; this.vy = 0; this.vz = 0;
    this.speed = 0;
    this.pitch = 0; this.roll = 0;
    this.lastFlames = { bottomPower: 0, rearPower: 0 };

    this.stunt = null;
    this.stuntCount = 0;

    this.keys = new Set();
    this.stickL = { x: 0, y: 0, pid: null };
    this.stickR = { x: 0, y: 0, pid: null };
    this.holdTurbo = false;

    this.race = null;
    this.raceGroup = new THREE.Group();
    this.fxGroup = new THREE.Group();
    G.scene.add(this.raceGroup, this.fxGroup);
    this.rings = [];
    this.coins = [];
    this.glassPanels = [];
    this.shards = [];
    this.arrows3D = [];
    this.rivals = [];
    this.lightningBolts = [];
    this.countdown = 0;
    this.raceTime = 0;
    this.nextRingIdx = 0;
    this.coinsCollected = 0;
    this.glassBroken = 0;
    this.zapCooldown = 0;
    this.zapHits = 0;
    this.playerRank = 1;
    this.raceFinished = false;

    this._savedBaseHud = null;
    this._avoidT = 0;

    this._injectStyle();
    this._buildHud();
    this._bindControls();
    this._patchPhone();

    G.aeroRace = this;
    window.__AERO2088__ = {
      fleet: () => G.aeroFleet,
      race: () => this,
      vehicles: AERO_VEHICLES_2088,
      races: AERO_RACES_2088,
    };
  }

  _loadProgress() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      return raw ? JSON.parse(raw) : {};
    } catch (_) {
      return {};
    }
  }

  _saveProgress() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(this.progress));
    } catch (_) {}
  }

  _injectStyle() {
    if (document.getElementById('aero2088Style')) return;
    const s = document.createElement('style');
    s.id = 'aero2088Style';
    s.textContent = CSS;
    document.head.appendChild(s);
  }

  _buildHud() {
    const hud = el('div');
    hud.id = 'aero2088Hud';
    hud.hidden = true;

    const top = el('div');
    top.id = 'aero2088Top';
    this._posEl = el('span', 'aPos', '1º/6');
    this._infoEl = el('span', '', 'Argolas 0/9');
    this._coinEl = el('span', 'aCoin', '🪙 0');
    this._spdEl = el('span', '', '0 km/h · 25m');
    this._exitBtn = el('button', '', '🚪 Sair');
    this._exitBtn.id = 'aero2088ExitBtn';
    this._exitBtn.onclick = () => this.exitMode(false);
    top.append(this._posEl, el('span', 'aSep', '|'), this._infoEl, el('span', 'aSep', '|'), this._coinEl, el('span', 'aSep', '|'), this._spdEl, this._exitBtn);

    this._guideEl = el('div', '', '➤ Siga a faixa amarela');
    this._guideEl.id = 'aero2088Guide';

    this._countEl = el('div', '', '');
    this._countEl.id = 'aero2088Count';
    this._countEl.hidden = true;

    const stL = el('div');
    stL.id = 'aeroStickL';
    this._knobL = el('div', 'aeroKnob');
    stL.append(this._knobL, el('div', 'aeroStickLbl', 'DIREÇÃO'));
    this._bindStick(stL, this._knobL, this.stickL);

    const stR = el('div');
    stR.id = 'aeroStickR';
    this._knobR = el('div', 'aeroKnob');
    stR.append(this._knobR, el('div', 'aeroStickLbl', 'SUBIR / DESCER'));
    this._bindStick(stR, this._knobR, this.stickR);

    const lBtns = el('div');
    lBtns.id = 'aeroLeftBtns';
    const bRoll = el('button', 'aAct', '🔄 360°');
    bRoll.addEventListener('pointerdown', (e) => { e.preventDefault(); this.triggerStunt('roll'); });
    const bLoop = el('button', 'aAct', '➰ Loop');
    bLoop.addEventListener('pointerdown', (e) => { e.preventDefault(); this.triggerStunt('loop'); });
    this._turboBtn = el('button', 'aAct aTurbo', '🔥 Turbo');
    this._turboBtn.addEventListener('pointerdown', (e) => { e.preventDefault(); this.holdTurbo = true; this._turboBtn.classList.add('on'); });
    const endTurbo = () => { this.holdTurbo = false; this._turboBtn.classList.remove('on'); };
    this._turboBtn.addEventListener('pointerup', endTurbo);
    this._turboBtn.addEventListener('pointercancel', endTurbo);
    this._turboBtn.addEventListener('pointerleave', endTurbo);

    this._zapBtn = el('button', 'aAct aZap', '⚡ Raio');
    this._zapBtn.addEventListener('pointerdown', (e) => { e.preventDefault(); this.fireLightning(); });

    lBtns.append(bRoll, bLoop, this._turboBtn, this._zapBtn);

    this._hintDesk = el('div', '', 'WASD voa · Espaço/Shift sobe/desce · Q 360° · R Loop · F Turbo · X Raio · Esc Sair');
    this._hintDesk.id = 'aeroHintDesk';

    hud.append(top, this._guideEl, this._countEl, stL, stR, lBtns, this._hintDesk);
    document.body.appendChild(hud);
    this._hudEl = hud;
    this._topEl = top;

    const fin = el('div');
    fin.id = 'aeroFinishModal';
    fin.hidden = true;
    const box = el('div');
    box.id = 'aeroFinishBox';
    this._finTitle = el('div', 'fTitle', '🏆 1º Lugar!');
    this._finSub = el('div', 'fSub', '');
    this._finStats = el('div', 'fStats');
    this._finBtns = el('div', 'fBtns');
    box.append(this._finTitle, this._finSub, this._finStats, this._finBtns);
    fin.appendChild(box);
    document.body.appendChild(fin);
    this._finModal = fin;
  }

  _bindStick(zone, knob, state) {
    const updateFromEvent = (e) => {
      const r = zone.getBoundingClientRect();
      const cx = r.left + r.width * 0.5;
      const cy = r.top + r.height * 0.5;
      const maxR = r.width * 0.36;
      let dx = e.clientX - cx;
      let dy = e.clientY - cy;
      const d = Math.hypot(dx, dy);
      if (d > maxR && d > 0) {
        dx = (dx / d) * maxR;
        dy = (dy / d) * maxR;
      }
      knob.style.transform = 'translate(' + dx.toFixed(1) + 'px,' + dy.toFixed(1) + 'px)';
      state.x = clamp(dx / maxR, -1, 1);
      state.y = clamp(-dy / maxR, -1, 1);
    };
    const reset = () => {
      state.pid = null;
      state.x = 0;
      state.y = 0;
      knob.style.transform = 'translate(0px,0px)';
    };
    zone.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      state.pid = e.pointerId;
      try { zone.setPointerCapture(e.pointerId); } catch (_) {}
      updateFromEvent(e);
    });
    zone.addEventListener('pointermove', (e) => {
      if (state.pid !== e.pointerId) return;
      e.preventDefault();
      updateFromEvent(e);
    });
    zone.addEventListener('pointerup', (e) => { if (state.pid === e.pointerId) reset(); });
    zone.addEventListener('pointercancel', (e) => { if (state.pid === e.pointerId) reset(); });
  }

  _bindControls() {
    window.addEventListener('keydown', (e) => {
      this.keys.add(e.code);
      if (this.mode === 'idle' || this.G.paused || this.G.phoneOpen) return;
      if (e.code === 'KeyQ' || e.code === 'KeyE') { e.preventDefault(); this.triggerStunt('roll'); }
      else if (e.code === 'KeyR') { e.preventDefault(); this.triggerStunt('loop'); }
      else if (e.code === 'KeyX') { e.preventDefault(); this.fireLightning(); }
      else if (e.code === 'Escape') { e.preventDefault(); this.exitMode(false); }
    });
    window.addEventListener('keyup', (e) => {
      this.keys.delete(e.code);
    });
    window.addEventListener('blur', () => {
      this.keys.clear();
      this.holdTurbo = false;
      this.stickL.x = this.stickL.y = 0;
      this.stickR.x = this.stickR.y = 0;
    });
    window.addEventListener('resize', () => this._avoidTopHud());
  }

  _patchPhone() {
    const ui = this.G.ui;
    if (!ui || !ui.phoneHome || ui._aeroRacePhonePatched) return;
    ui._aeroRacePhonePatched = true;
    const self = this;
    const origHome = ui.phoneHome.bind(ui);
    ui.phoneHome = function () {
      origHome();
      try {
        const apps = document.querySelector('#phBody .apps');
        if (!apps || apps.querySelector('[data-p="aerorace2088"]')) return;
        const btn = el('button', 'app');
        btn.dataset.p = 'aerorace2088';
        const ic = el('span', 'ic', '🏁');
        ic.style.background = 'linear-gradient(135deg,#00e5ff,#7b2ff7)';
        btn.append(ic, document.createTextNode('20 Corridas Aéreas'));
        const fl = apps.querySelector('[data-p="aerofleet2088"]');
        if (fl && fl.nextSibling) apps.insertBefore(btn, fl.nextSibling);
        else apps.insertBefore(btn, apps.firstChild);
      } catch (_) {}
    };

    if (ui.phonePage) {
      const origPage = ui.phonePage.bind(ui);
      ui.phonePage = (p) => {
        if (p === 'aerorace2088') {
          self.openPhoneApp();
          return;
        }
        origPage(p);
      };
    }
  }

  openPhoneApp() {
    const G = this.G;
    const body = document.getElementById('phBody');
    const titleEl = document.getElementById('phTitle');
    if (!body) return;
    if (titleEl) titleEl.textContent = '🏁 20 Corridas Aéreas 2126';
    body.textContent = '';

    const wrap = el('div');
    wrap.style.cssText = 'display:flex;flex-direction:column;gap:8px;padding:4px 2px;color:#eef8ff;font-family:system-ui,-apple-system,sans-serif';

    const wonCount = Object.values(this.progress).filter(p => p && p.bestRank === 1).length;
    const summary = el('div');
    summary.style.cssText = 'background:linear-gradient(135deg,rgba(0,229,255,.18),rgba(123,47,247,.18));border:1px solid rgba(0,229,255,.45);border-radius:12px;padding:8px 10px;font-size:11.5px';
    const s1 = el('div', '', '🏆 Vencidas: ' + wonCount + '/20 · 6 Competidores · ⚡ Raio + Vidros + Moedas');
    s1.style.cssText = 'font-weight:800;color:#7df9ff;margin-bottom:4px';
    summary.appendChild(s1);

    const selRow = el('div');
    selRow.style.cssText = 'display:flex;align-items:center;gap:6px;margin-top:4px';
    const selLbl = el('span', '', 'Veículo:');
    selLbl.style.cssText = 'font-size:11px;font-weight:700;color:#ffd166';
    const sel = document.createElement('select');
    sel.style.cssText = 'flex:1;background:#0c172c;color:#fff;border:1px solid rgba(255,255,255,.25);border-radius:8px;padding:4px 6px;font-size:11px;font-weight:700';
    for (const v of AERO_VEHICLES_2088) {
      const opt = document.createElement('option');
      opt.value = v.id;
      opt.textContent = (v.kind === 'moto' ? '🏍️ ' : '🚗 ') + v.name;
      if (v.id === this.selectedVehicleId) opt.selected = true;
      sel.appendChild(opt);
    }
    sel.onchange = () => {
      this.selectedVehicleId = sel.value;
      if (G.aeroFleet) G.aeroFleet.selectedId = sel.value;
    };
    selRow.append(selLbl, sel);
    summary.appendChild(selRow);
    wrap.appendChild(summary);

    const closePhone = () => {
      if (G.ui && G.ui.closePhone) G.ui.closePhone();
      else {
        const ph = document.getElementById('phone');
        if (ph) ph.hidden = true;
        G.phoneOpen = false;
      }
    };

    for (const rc of this.races) {
      const prog = this.progress[rc.id];
      const medal = prog ? (prog.bestRank === 1 ? '🥇' : prog.bestRank === 2 ? '🥈' : prog.bestRank === 3 ? '🥉' : '🏁') : '🏁';
      const card = el('div');
      card.style.cssText = 'display:flex;align-items:center;justify-content:space-between;gap:8px;padding:8px 9px;border-radius:11px;background:rgba(14,22,40,.92);border:1px solid rgba(255,255,255,.14)';

      const info = el('div');
      info.style.cssText = 'min-width:0';
      const nm = el('div', '', medal + ' #' + rc.num + ' ' + rc.name);
      nm.style.cssText = 'font-weight:800;font-size:11.8px;color:#fff;white-space:nowrap;overflow:hidden;text-overflow:ellipsis';
      const meta = el('div', '', rc.zone + ' · ' + rc.difficulty + ' · 1º $' + rc.prize1.toLocaleString('pt-BR'));
      meta.style.cssText = 'font-size:10px;color:#9cc2e8;white-space:nowrap;overflow:hidden;text-overflow:ellipsis';
      info.append(nm, meta);

      const goBtn = el('button', '', 'Correr');
      goBtn.style.cssText = 'padding:6px 10px;border-radius:9px;border:none;background:linear-gradient(135deg,#00e5ff,#5e60ce);color:#fff;font-weight:900;font-size:11px;cursor:pointer;flex-shrink:0';
      goBtn.onclick = () => {
        closePhone();
        this.startRace(rc.id, this.selectedVehicleId);
      };

      card.append(info, goBtn);
      wrap.appendChild(card);
    }

    body.appendChild(wrap);
  }

  _hideBaseTouchHud() {
    if (this._savedBaseHud) return;
    const sz = document.getElementById('stickZone');
    const btns = document.getElementById('btns');
    const mapw = document.getElementById('mapw');
    this._savedBaseHud = {
      szDisp: sz ? sz.style.display : null,
      btnsDisp: btns ? btns.style.display : null,
      mapwDisp: mapw ? mapw.style.display : null,
    };
    if (sz) sz.style.display = 'none';
    if (btns) btns.style.display = 'none';
    if (mapw) mapw.style.display = 'none';
  }

  _restoreBaseTouchHud() {
    if (!this._savedBaseHud) return;
    const sz = document.getElementById('stickZone');
    const btns = document.getElementById('btns');
    const mapw = document.getElementById('mapw');
    if (sz) sz.style.display = this._savedBaseHud.szDisp || '';
    if (btns) btns.style.display = this._savedBaseHud.btnsDisp || '';
    if (mapw) mapw.style.display = this._savedBaseHud.mapwDisp || '';
    this._savedBaseHud = null;
  }

  _mountPlayerVehicle(vehicleId, x, y, z, heading) {
    const G = this.G;
    if (G.nov && G.nov.get && G.nov.get('ovni2088') && G.nov.get('ovni2088').mode !== 'outside') {
      G.nov.get('ovni2088').exitShip(true);
    }
    if (G.player.vehicle) {
      G.player.vehicle = null;
    }
    if (this.rig) {
      G.scene.remove(this.rig.root);
      this.rig = null;
    }

    const spec = getAeroSpec(vehicleId || this.selectedVehicleId);
    this.selectedVehicleId = spec.id;
    this.spec = spec;
    this.rig = buildAeroVehicleMesh(spec);
    G.scene.add(this.rig.root);

    this.x = x; this.y = y; this.z = z;
    this.h = heading || 0;
    this.vx = this.vy = this.vz = 0;
    this.speed = 0;
    this.pitch = 0; this.roll = 0;
    this.stunt = null;
    this.stuntCount = 0;
    this.holdTurbo = false;

    if (G.hero && G.hero.g) {
      this.rig.body.add(G.hero.g);
      G.hero.g.visible = true;
      G.hero.g.position.set(this.rig.seatOffset.x, this.rig.seatOffset.y, this.rig.seatOffset.z);
      G.hero.g.rotation.set(0, 0, 0);
      G.hero.g.scale.setScalar(spec.kind === 'moto' ? 0.92 : 0.72);
    }

    this.rig.root.position.set(this.x, this.y, this.z);
    this.rig.root.rotation.y = this.h;
    G.camYaw = this.h;
    G.camPitch = 0.16;

    this._hideBaseTouchHud();
    this._hudEl.hidden = false;
    this._finModal.hidden = true;
    this._avoidTopHud();
  }

  startFreeFlight(vehicleId) {
    this._clearRaceObjects();
    this.mode = 'free';
    this.race = null;
    const p = this.G.player;
    const sx = p.x;
    const sz = p.z;
    const sy = Math.max(surfaceY(sx, sz), WATER_Y + 0.5) + 3.5;
    this._mountPlayerVehicle(vehicleId, sx, sy, sz, p.h || 0);

    this._posEl.textContent = (this.spec.kind === 'moto' ? '🏍️ ' : '🚗 ') + this.spec.name;
    this._infoEl.textContent = 'Voo Livre 2126';
    this._coinEl.hidden = true;
    this._guideEl.hidden = true;
    this._countEl.hidden = true;
    this._zapBtn.hidden = true;
    this._exitBtn.textContent = '🚪 Sair';
    this._avoidTopHud();

    this.G.ui && this.G.ui.toast('🚀 ' + this.spec.name + ' pronto! Suba para acionar as chamas inferiores e acelere para chamas traseiras!', 3200);
  }

  startRace(raceIdOrIndex, vehicleId) {
    const rc = typeof raceIdOrIndex === 'number'
      ? this.races[clamp(raceIdOrIndex, 0, this.races.length - 1)]
      : (this.races.find(r => r.id === raceIdOrIndex) || this.races[0]);

    this._clearRaceObjects();
    this.mode = 'race';
    this.race = rc;
    this.raceFinished = false;
    this.nextRingIdx = 0;
    this.coinsCollected = 0;
    this.glassBroken = 0;
    this.zapCooldown = 0;
    this.zapHits = 0;
    this.raceTime = 0;
    this.countdown = 2.6;
    this.playerRank = 1;

    const w0 = rc.waypoints[0];
    const w1 = rc.waypoints[1];
    const dirX = w1[0] - w0[0];
    const dirZ = w1[2] - w0[2];
    const len = Math.hypot(dirX, dirZ) || 1;
    const ux = dirX / len, uz = dirZ / len;
    const startH = Math.atan2(ux, uz);
    const startX = w0[0] - ux * 28;
    const startY = w0[1];
    const startZ = w0[2] - uz * 28;

    this._mountPlayerVehicle(vehicleId || this.selectedVehicleId, startX, startY, startZ, startH);
    this._buildRaceCourse(rc, startX, startY, startZ, startH);

    this._coinEl.hidden = false;
    this._guideEl.hidden = false;
    this._zapBtn.hidden = false;
    this._exitBtn.textContent = '🚪 Sair da Corrida';
    this._countEl.hidden = false;
    this._countEl.textContent = '3';
    this._avoidTopHud();

    this.G.ui && this.G.ui.toast('🏁 #' + rc.num + ' ' + rc.name + ' · 6 competidores · Siga a faixa amarela!', 3000);
  }

  _buildRaceCourse(rc, startX, startY, startZ, startH) {
    const pts = [new THREE.Vector3(startX, startY, startZ)];
    for (const w of rc.waypoints) pts.push(new THREE.Vector3(w[0], w[1], w[2]));

    // 1. FAIXA AMARELA LUMINOSA CONTÍNUA 3D
    const curve = new THREE.CatmullRomCurve3(pts, false, 'catmullrom', 0.45);
    const ribbonGeo = new THREE.TubeGeometry(curve, pts.length * 18, 0.72, 6, false);
    const ribbonMat = new THREE.MeshBasicMaterial({
      color: 0xffe600,
      transparent: true,
      opacity: 0.78,
      toneMapped: false,
    });
    const ribbon = new THREE.Mesh(ribbonGeo, ribbonMat);
    this.raceGroup.add(ribbon);

    // 2. FLECHAS 3D LUMINOSAS AO LONGO DA FAIXA AMARELA
    const arrowGeo = new THREE.ConeGeometry(1.45, 3.6, 5);
    arrowGeo.rotateX(Math.PI / 2);
    const arrowMat = new THREE.MeshBasicMaterial({ color: 0xfff04d, toneMapped: false });
    const arrowCount = pts.length * 4;
    for (let i = 1; i < arrowCount; i++) {
      const u = i / arrowCount;
      const pos = curve.getPoint(u);
      const tan = curve.getTangent(u).normalize();
      const arrow = new THREE.Mesh(arrowGeo, arrowMat);
      arrow.position.copy(pos);
      arrow.position.y += 2.2;
      arrow.lookAt(pos.clone().add(tan).add(new THREE.Vector3(0, 2.2, 0)));
      this.raceGroup.add(arrow);
      this.arrows3D.push({ mesh: arrow, baseY: pos.y + 2.2, phase: i * 0.6 });
    }

    // 3. ARGOLAS LUMINOSAS + PAINÉIS DE VIDRO QUEBRÁVEL
    const glassSet = new Set(rc.glassIndices || []);
    for (let i = 0; i < rc.waypoints.length; i++) {
      const w = rc.waypoints[i];
      const nextW = rc.waypoints[Math.min(i + 1, rc.waypoints.length - 1)];
      const prevW = i === 0 ? [startX, startY, startZ] : rc.waypoints[i - 1];
      const dir = new THREE.Vector3(nextW[0] - prevW[0], nextW[1] - prevW[1], nextW[2] - prevW[2]);
      if (dir.lengthSq() < 0.01) dir.set(0, 0, 1);
      dir.normalize();

      const ringG = new THREE.Group();
      ringG.position.set(w[0], w[1], w[2]);
      ringG.lookAt(w[0] + dir.x, w[1] + dir.y, w[2] + dir.z);

      const isFinal = i === rc.waypoints.length - 1;
      const torusMat = new THREE.MeshBasicMaterial({
        color: isFinal ? 0x00ff88 : (i === 0 ? 0xffe600 : 0x00e5ff),
        transparent: true,
        opacity: 0.92,
        toneMapped: false,
      });
      const torus = new THREE.Mesh(new THREE.TorusGeometry(rc.ringRadius, 0.72, 12, 32), torusMat);
      ringG.add(torus);

      const innerMat = new THREE.MeshBasicMaterial({
        color: 0xffffff,
        transparent: true,
        opacity: 0.38,
        toneMapped: false,
      });
      const inner = new THREE.Mesh(new THREE.TorusGeometry(rc.ringRadius * 0.88, 0.16, 8, 28), innerMat);
      ringG.add(inner);

      let glassObj = null;
      if (glassSet.has(i)) {
        const glassMat = new THREE.MeshPhysicalMaterial({
          color: 0x99e8ff,
          metalness: 0.15,
          roughness: 0.05,
          transparent: true,
          opacity: 0.44,
          side: THREE.DoubleSide,
          clearcoat: 1.0,
        });
        const pane = new THREE.Mesh(new THREE.CircleGeometry(rc.ringRadius * 0.86, 20), glassMat);
        const crackLine = new THREE.Mesh(
          new THREE.RingGeometry(rc.ringRadius * 0.82, rc.ringRadius * 0.88, 20),
          new THREE.MeshBasicMaterial({ color: 0xe6fbff, side: THREE.DoubleSide, transparent: true, opacity: 0.75, toneMapped: false })
        );
        const gWrap = new THREE.Group();
        gWrap.add(pane, crackLine);
        ringG.add(gWrap);
        glassObj = { mesh: gWrap, broken: false, pos: new THREE.Vector3(w[0], w[1], w[2]), radius: rc.ringRadius };
        this.glassPanels.push(glassObj);
      }

      this.raceGroup.add(ringG);
      this.rings.push({
        index: i,
        pos: new THREE.Vector3(w[0], w[1], w[2]),
        group: ringG,
        torusMat,
        radius: rc.ringRadius,
        passed: false,
        glass: glassObj,
      });
    }

    // 4. MOEDAS DOURADAS FLUTUANTES
    const coinGeo = new THREE.CylinderGeometry(1.4, 1.4, 0.34, 16);
    coinGeo.rotateX(Math.PI / 2);
    const coinMat = new THREE.MeshStandardMaterial({
      color: 0xffd700,
      emissive: 0xaa6600,
      emissiveIntensity: 0.65,
      metalness: 0.9,
      roughness: 0.18,
    });
    const coinCount = rc.waypoints.length * 2;
    for (let i = 1; i <= coinCount; i++) {
      const u = clamp(i / (coinCount + 1), 0.04, 0.97);
      const pos = curve.getPoint(u);
      const mesh = new THREE.Mesh(coinGeo, coinMat);
      mesh.position.copy(pos);
      this.raceGroup.add(mesh);
      this.coins.push({ mesh, pos: pos.clone(), collected: false });
    }

    // 5. 5 COMPETIDORES IA (TOTAL = 6 COMPETIDORES!)
    const pool = AERO_VEHICLES_2088.filter(v => v.id !== this.selectedVehicleId);
    const rightX = Math.cos(startH), rightZ = -Math.sin(startH);
    const fwdX = Math.sin(startH), fwdZ = Math.cos(startH);
    const gridOffsets = [
      [-6.5, 4.5], [6.5, 4.5],
      [-11.5, -5.5], [11.5, -5.5],
      [0, -10.5],
    ];
    for (let i = 0; i < 5; i++) {
      const spec = pool[i % pool.length];
      const rig = buildAeroVehicleMesh(spec, { withAiRider: true });
      const [lat, lon] = gridOffsets[i];
      const rx = startX + rightX * lat + fwdX * lon;
      const ry = startY + (i % 2 === 0 ? 1.4 : -0.8);
      const rz = startZ + rightZ * lat + fwdZ * lon;
      rig.root.position.set(rx, ry, rz);
      rig.root.rotation.y = startH;
      this.raceGroup.add(rig.root);

      const tag = new THREE.Mesh(
        new THREE.OctahedronGeometry(0.65, 0),
        new THREE.MeshBasicMaterial({ color: spec.neonColor, toneMapped: false })
      );
      tag.position.set(0, 3.4, 0);
      rig.root.add(tag);

      const stunRing = new THREE.Mesh(
        new THREE.TorusGeometry(2.6, 0.16, 8, 20),
        new THREE.MeshBasicMaterial({ color: 0x00f5ff, transparent: true, opacity: 0.9, toneMapped: false })
      );
      stunRing.position.set(0, 0.9, 0);
      stunRing.visible = false;
      rig.root.add(stunRing);

      this.rivals.push({
        name: RIVAL_NAMES[i],
        spec,
        rig,
        stunRing,
        x: rx, y: ry, z: rz,
        h: startH,
        speed: 0,
        baseSpeed: 64 + i * 3.8,
        wpIdx: 0,
        stunTimer: 0,
        finished: false,
        phase: i * 1.7,
        latBias: (i - 2) * 2.2,
      });
    }
  }

  _shatterGlass(glassObj) {
    if (!glassObj || glassObj.broken) return;
    glassObj.broken = true;
    glassObj.mesh.visible = false;
    this.glassBroken++;
    this.audio.playGlassShatter();

    const shardMat = new THREE.MeshBasicMaterial({
      color: 0xbef5ff,
      transparent: true,
      opacity: 0.92,
      side: THREE.DoubleSide,
      toneMapped: false,
    });
    for (let i = 0; i < 20; i++) {
      const sGeo = new THREE.ConeGeometry(0.45 + Math.random() * 0.55, 1.1 + Math.random() * 0.9, 3);
      const m = new THREE.Mesh(sGeo, shardMat);
      m.position.copy(glassObj.pos).add(new THREE.Vector3(
        (Math.random() - 0.5) * 8,
        (Math.random() - 0.5) * 8,
        (Math.random() - 0.5) * 3
      ));
      const vel = new THREE.Vector3(
        (Math.random() - 0.5) * 36 + this.vx * 0.35,
        (Math.random() - 0.3) * 24,
        (Math.random() - 0.5) * 36 + this.vz * 0.35
      );
      this.fxGroup.add(m);
      this.shards.push({
        mesh: m,
        vel,
        spin: new THREE.Vector3(Math.random() * 9, Math.random() * 9, Math.random() * 9),
        life: 1.15,
      });
    }
    this.G.ui && this.G.ui.toast('💥 VIDRO ESTOURADO! +$35', 1100);
    if (typeof this.G.addMoney === 'function') this.G.addMoney(35);
  }

  fireLightning() {
    if (this.mode !== 'race' || this.raceFinished) return false;
    if (this.zapCooldown > 0) {
      this.G.ui && this.G.ui.toast('⚡ Raio recarregando (' + Math.ceil(this.zapCooldown) + 's)...', 900);
      return false;
    }

    const fwdX = Math.sin(this.h), fwdZ = Math.cos(this.h);
    let target = null;
    let bestScore = Infinity;

    for (const rv of this.rivals) {
      if (rv.finished) continue;
      const dx = rv.x - this.x;
      const dy = rv.y - this.y;
      const dz = rv.z - this.z;
      const dist = Math.hypot(dx, dy, dz);
      if (dist > 340) continue;
      const dot = (dx * fwdX + dz * fwdZ) / (Math.hypot(dx, dz) || 1);
      const aheadBonus = dot > 0.05 ? 0 : 180;
      const score = dist + aheadBonus;
      if (score < bestScore) {
        bestScore = score;
        target = rv;
      }
    }

    if (!target) {
      this.G.ui && this.G.ui.toast('⚡ Nenhum rival ao alcance do Raio!', 1200);
      return false;
    }

    this.zapCooldown = 5.5;
    this.zapHits++;
    target.stunTimer = 3.2;
    target.stunRing.visible = true;
    this.audio.playLightning();

    const p0 = new THREE.Vector3(this.x, this.y + 1.0, this.z);
    const p1 = new THREE.Vector3(target.x, target.y + 1.0, target.z);
    const pts = [];
    const segs = 12;
    for (let i = 0; i <= segs; i++) {
      const f = i / segs;
      const p = p0.clone().lerp(p1, f);
      if (i > 0 && i < segs) {
        p.x += (Math.random() - 0.5) * 3.8;
        p.y += (Math.random() - 0.5) * 3.2;
        p.z += (Math.random() - 0.5) * 3.8;
      }
      pts.push(p);
    }
    const boltGeo = new THREE.BufferGeometry().setFromPoints(pts);
    const boltMat = new THREE.LineBasicMaterial({ color: 0x00f7ff, toneMapped: false });
    const bolt = new THREE.Line(boltGeo, boltMat);

    const boltCurve = new THREE.CatmullRomCurve3(pts);
    const coreMesh = new THREE.Mesh(
      new THREE.TubeGeometry(boltCurve, 18, 0.24, 5, false),
      new THREE.MeshBasicMaterial({ color: 0xfff86b, transparent: true, opacity: 0.95, toneMapped: false })
    );
    const g = new THREE.Group();
    g.add(bolt, coreMesh);
    this.fxGroup.add(g);
    this.lightningBolts.push({ group: g, life: 0.42 });

    this.G.ui && this.G.ui.toast('⚡ ' + target.name + ' PARALISADO! Ultrapasse agora!', 1800);
    return true;
  }

  triggerStunt(type) {
    if (this.mode === 'idle' || this.stunt) return false;
    this.stunt = {
      type: type === 'loop' ? 'loop' : 'roll',
      dir: Math.random() < 0.5 ? 1 : -1,
      t: 0,
      dur: type === 'loop' ? 0.85 : 0.65,
    };
    this.stuntCount++;
    this.audio.playStunt();
    const bonus = type === 'loop' ? 75 : 50;
    if (typeof this.G.addMoney === 'function') this.G.addMoney(bonus);
    this.G.ui && this.G.ui.toast(type === 'loop' ? '➰ LOOPING RADICAL! +$75' : '🔄 GIRO 360° RADICAL! +$50', 1200);
    return true;
  }

  _finishRace() {
    if (this.raceFinished) return;
    this.raceFinished = true;
    const rc = this.race;
    const rank = this.playerRank;
    const placePrize = rank === 1 ? rc.prize1 : rank === 2 ? rc.prize2 : rank === 3 ? rc.prize3 : Math.round(rc.prize3 * 0.5);
    const coinCash = this.coinsCollected * 25;
    const totalPrize = placePrize + coinCash;

    if (typeof this.G.addMoney === 'function') this.G.addMoney(totalPrize);
    this.audio.playWin();

    const prev = this.progress[rc.id];
    const bestRank = prev ? Math.min(prev.bestRank, rank) : rank;
    const bestTime = prev ? Math.min(prev.bestTime, this.raceTime) : this.raceTime;
    this.progress[rc.id] = { bestRank, bestTime, plays: (prev ? prev.plays : 0) + 1 };
    this._saveProgress();

    const medal = rank === 1 ? '🥇' : rank === 2 ? '🥈' : rank === 3 ? '🥉' : '🏁';
    this._finTitle.textContent = medal + ' ' + rank + 'º Lugar / 6!';
    this._finSub.textContent = '#' + rc.num + ' ' + rc.name + ' · Tempo: ' + fmtTime(this.raceTime);

    this._finStats.textContent = '';
    const stats = [
      ['💰 Prêmio Colocação', '$' + placePrize.toLocaleString('pt-BR')],
      ['🪙 Moedas (' + this.coinsCollected + ')', '+$' + coinCash.toLocaleString('pt-BR')],
      ['💥 Vidros Estourados', String(this.glassBroken)],
      ['⚡ Raios / Manobras', this.zapHits + ' / ' + this.stuntCount],
    ];
    for (const [k, v] of stats) {
      const s = el('div', 'fStat');
      const b = el('div', '', k);
      b.style.cssText = 'font-size:10px;color:#9cc2e8';
      const val = el('div', '', v);
      val.style.cssText = 'font-size:13px;font-weight:900;color:#ffd166';
      s.append(b, val);
      this._finStats.appendChild(s);
    }

    this._finBtns.textContent = '';
    const nextIdx = rc.num < this.races.length ? rc.num : 0;
    const bNext = el('button', 'prim', '▶ Corrida #' + (nextIdx + 1));
    bNext.onclick = () => this.startRace(nextIdx, this.selectedVehicleId);
    const bAgain = el('button', '', '🔄 Correr de Novo');
    bAgain.onclick = () => this.startRace(rc.id, this.selectedVehicleId);
    const bExit = el('button', 'exit', '🚪 Sair da Corrida');
    bExit.onclick = () => this.exitMode(false);
    this._finBtns.append(bNext, bAgain, bExit);

    this._finModal.hidden = false;
  }

  _clearRaceObjects() {
    while (this.raceGroup.children.length) this.raceGroup.remove(this.raceGroup.children[0]);
    while (this.fxGroup.children.length) this.fxGroup.remove(this.fxGroup.children[0]);
    this.rings = [];
    this.coins = [];
    this.glassPanels = [];
    this.shards = [];
    this.arrows3D = [];
    this.rivals = [];
    this.lightningBolts = [];
  }

  exitMode(silent) {
    if (this.mode === 'idle') return;
    const wasRace = this.mode === 'race';
    this.mode = 'idle';
    this.race = null;
    this.raceFinished = false;
    this.stunt = null;
    this.holdTurbo = false;
    this.stickL.x = this.stickL.y = 0;
    this.stickR.x = this.stickR.y = 0;

    this._clearRaceObjects();

    const G = this.G;
    if (G.hero && G.hero.g) {
      G.scene.add(G.hero.g);
      G.hero.g.visible = true;
      G.hero.g.scale.setScalar(1);
    }
    if (this.rig) {
      G.scene.remove(this.rig.root);
      this.rig = null;
    }

    let sx = this.x, sz = this.z;
    if (!walkable(sx, sz) || surfaceY(sx, sz) <= WATER_Y + 0.15) {
      sx = HANGAR_2126.x - 14;
      sz = HANGAR_2126.z + 12;
    }
    const p = G.player;
    p.x = sx;
    p.z = sz;
    p.y = Math.max(surfaceY(sx, sz), WATER_Y + 0.25);
    p.h = this.h;
    p.vx = p.vy = p.vz = 0;
    if (G.hero && G.hero.g) {
      G.hero.g.position.set(p.x, p.y, p.z);
      G.hero.g.rotation.set(0, p.h, 0);
    }
    G.camYaw = p.h;
    G.camPitch = 0.16;
    if (G.snapCam) G.snapCam();

    this._hudEl.hidden = true;
    this._finModal.hidden = true;
    this._restoreBaseTouchHud();

    if (!silent) {
      G.ui && G.ui.toast(wasRace ? '🏁 Você saiu da corrida aérea.' : '🚗 Você desembarcou do veículo voador.', 2000);
    }
  }

  _avoidTopHud() {
    if (!this._topEl || this._hudEl.hidden) return;
    const W = window.innerWidth;
    const topEl = this._topEl;
    topEl.style.left = '50%';
    topEl.style.transform = 'translateX(-50%)';
    topEl.style.top = W <= 560 ? '6px' : '10px';

    const ids = ['topR', 'mapw', 'sair543Btn', 'tela544Btn', 'topBar'];
    const obs = [];
    for (const id of ids) {
      const e = document.getElementById(id);
      if (!e || e.hidden) continue;
      const cs = getComputedStyle(e);
      if (cs.display === 'none' || cs.visibility === 'hidden' || parseFloat(cs.opacity) < 0.05) continue;
      const r = e.getBoundingClientRect();
      if (r.width > 6 && r.height > 6) obs.push(r);
    }
    const r = topEl.getBoundingClientRect();
    const hits = (t, l, w, h) => obs.some(o => l < o.right + 4 && l + w > o.left - 4 && t < o.bottom + 4 && t + h > o.top - 4);
    if (!hits(r.top, r.left, r.width, r.height)) {
      if (this._guideEl) this._guideEl.style.top = Math.round(r.bottom + 6) + 'px';
      return;
    }

    const cands = [
      { l: (W - r.width) * 0.5, t: 54 },
      { l: (W - r.width) * 0.5, t: 88 },
      { l: (W - r.width) * 0.5, t: 122 },
      { l: 10, t: 54 },
    ];
    for (const c of cands) {
      const l = clamp(c.l, 6, Math.max(6, W - r.width - 6));
      if (!hits(c.t, l, r.width, r.height)) {
        topEl.style.transform = 'none';
        topEl.style.left = Math.round(l) + 'px';
        topEl.style.top = Math.round(c.t) + 'px';
        if (this._guideEl) this._guideEl.style.top = Math.round(c.t + r.height + 5) + 'px';
        return;
      }
    }
  }

  drive(dt, mx, my) {
    if (this.mode === 'idle' || !this.rig) return false;
    const G = this.G;
    const k = this.keys;

    let fwd = this.stickL.y;
    let turn = -this.stickL.x;
    let climb = this.stickR.y;
    let fineTurn = -this.stickR.x * 0.55;

    if (k.has('KeyW') || k.has('ArrowUp')) fwd = Math.max(fwd, 1);
    if (k.has('KeyS') || k.has('ArrowDown')) fwd = Math.min(fwd, -1);
    if (k.has('KeyA') || k.has('ArrowLeft')) turn = Math.max(turn, 1);
    if (k.has('KeyD') || k.has('ArrowRight')) turn = Math.min(turn, -1);
    if (k.has('Space')) climb = Math.max(climb, 1);
    if (k.has('ShiftLeft') || k.has('ShiftRight') || k.has('KeyC')) climb = Math.min(climb, -1);

    const turbo = this.holdTurbo || k.has('KeyF') || k.has('KeyT');
    const locked = (this.mode === 'race' && (this.countdown > 0 || this.raceFinished));

    const spec = this.spec;
    const maxSpd = spec.maxSpeed * (turbo ? 1.38 : 1.0);
    const totalTurn = clamp(turn + fineTurn, -1.25, 1.25);

    if (!locked) {
      this.h += totalTurn * spec.agility * dt;

      const targetSpd = fwd * maxSpd;
      const rate = Math.abs(fwd) > 0.05 ? (turbo ? 4.4 : 2.9) : 1.8;
      this.speed = lerp(this.speed, targetSpd, Math.min(1, dt * rate));

      const targetVy = climb * spec.climbSpeed;
      this.vy = lerp(this.vy, targetVy, Math.min(1, dt * 5.2));

      if (this.mode === 'race' && this.rings[this.nextRingIdx] && this.speed > 12) {
        const tg = this.rings[this.nextRingIdx].pos;
        const d = Math.hypot(tg.x - this.x, tg.y - this.y, tg.z - this.z);
        if (d < 55 && Math.abs(totalTurn) < 0.25 && Math.abs(climb) < 0.25) {
          const wantH = Math.atan2(tg.x - this.x, tg.z - this.z);
          this.h += wrapAngle(wantH - this.h) * Math.min(1, dt * 1.4);
          this.vy = lerp(this.vy, clamp((tg.y - this.y) * 1.5, -18, 18), Math.min(1, dt * 2.4));
        }
      }

      this.vx = Math.sin(this.h) * this.speed;
      this.vz = Math.cos(this.h) * this.speed;
      this.x = clamp(this.x + this.vx * dt, BOUNDS.x0 + 30, BOUNDS.x1 - 30);
      this.z = clamp(this.z + this.vz * dt, BOUNDS.z0 + 30, BOUNDS.z1 - 30);
      const minY = Math.max(surfaceY(this.x, this.z), WATER_Y) + 1.8;
      this.y = clamp(this.y + this.vy * dt, minY, 680);
    } else {
      this.speed = lerp(this.speed, 0, Math.min(1, dt * 4));
      this.vy = lerp(this.vy, 0, Math.min(1, dt * 4));
    }

    let stuntRoll = 0, stuntPitch = 0;
    if (this.stunt) {
      this.stunt.t += dt;
      const p = clamp(this.stunt.t / this.stunt.dur, 0, 1);
      if (this.stunt.type === 'roll') stuntRoll = p * Math.PI * 2 * this.stunt.dir;
      else stuntPitch = -p * Math.PI * 2;
      if (p >= 1) this.stunt = null;
    }

    const baseRoll = clamp(-totalTurn * 0.42, -0.5, 0.5);
    const basePitch = clamp(-this.vy * 0.012 + (fwd > 0.2 ? 0.05 : 0), -0.35, 0.35);
    this.roll = lerp(this.roll, baseRoll, Math.min(1, dt * 7));
    this.pitch = lerp(this.pitch, basePitch, Math.min(1, dt * 7));

    this.rig.root.position.set(this.x, this.y, this.z);
    this.rig.root.rotation.y = this.h;
    this.rig.body.rotation.x = this.pitch + stuntPitch;
    this.rig.body.rotation.z = this.roll + stuntRoll;

    const t = performance.now() * 0.001;
    this.lastFlames = updateAeroFlames(this.rig, {
      active: true,
      ascend: Math.max(0, climb),
      vy: this.vy,
      forward: Math.max(0, fwd),
      speed: Math.max(0, this.speed),
      turbo,
      phase: 0,
    }, dt, t);

    const p = G.player;
    p.x = this.x; p.y = this.y; p.z = this.z; p.h = this.h;
    p.vx = this.vx; p.vy = this.vy; p.vz = this.vz;
    G.camYaw = lerp(G.camYaw, this.h, Math.min(1, dt * 5.5));
    return true;
  }

  cam(camera, dt) {
    if (this.mode === 'idle' || !this.rig) return false;
    const portrait = window.innerHeight > window.innerWidth;
    const dist = (this.spec.kind === 'moto' ? 10.5 : 13.5) + (portrait ? 3.5 : 0) + Math.min(4.5, Math.abs(this.speed) * 0.04);
    const height = this.spec.kind === 'moto' ? 3.6 : 4.4;
    const cx = this.x - Math.sin(this.h) * dist;
    const cz = this.z - Math.cos(this.h) * dist;
    const floor = Math.max(surfaceY(cx, cz), WATER_Y) + 1.4;
    const cy = Math.max(floor, this.y + height - this.vy * 0.04);

    camera.position.lerp(new THREE.Vector3(cx, cy, cz), Math.min(1, dt * 10));
    camera.lookAt(
      this.x + Math.sin(this.h) * 14,
      this.y + 1.5,
      this.z + Math.cos(this.h) * 14
    );
    const wantFov = (portrait ? 74 : 64) + Math.min(16, Math.abs(this.speed) * 0.12);
    if (Math.abs(camera.fov - wantFov) > 0.15) {
      camera.fov = lerp(camera.fov, wantFov, Math.min(1, dt * 5));
      camera.updateProjectionMatrix();
    }
    return true;
  }

  update(dt, t) {
    if (this.mode === 'idle') return;
    const G = this.G;
    const uiBlocked = !G.started || G.paused || G.phoneOpen;
    this._hudEl.hidden = uiBlocked;
    if (uiBlocked) return;

    this._avoidT -= dt;
    if (this._avoidT <= 0) {
      this._avoidT = 0.7;
      this._avoidTopHud();
    }

    const alt = Math.max(0, Math.round(this.y - Math.max(surfaceY(this.x, this.z), WATER_Y)));
    const kmh = Math.round(Math.abs(this.speed) * 3.6);
    this._spdEl.textContent = kmh + ' km/h · ' + alt + 'm';

    if (this.mode !== 'race') return;

    if (this.countdown > 0) {
      this.countdown -= dt;
      if (this.countdown > 1.7) this._countEl.textContent = '3';
      else if (this.countdown > 0.9) this._countEl.textContent = '2';
      else if (this.countdown > 0.1) this._countEl.textContent = '1';
      else {
        this._countEl.textContent = 'VAI!';
        setTimeout(() => { if (this._countEl) this._countEl.hidden = true; }, 550);
      }
    } else if (!this.raceFinished) {
      this.raceTime += dt;
    }

    if (this.zapCooldown > 0) {
      this.zapCooldown = Math.max(0, this.zapCooldown - dt);
      this._zapBtn.textContent = '⚡ ' + Math.ceil(this.zapCooldown) + 's';
      this._zapBtn.classList.add('cool');
    } else {
      this._zapBtn.textContent = '⚡ Raio';
      this._zapBtn.classList.remove('cool');
    }

    for (const a of this.arrows3D) {
      a.mesh.position.y = a.baseY + Math.sin(t * 4.5 + a.phase) * 0.45;
    }
    for (const c of this.coins) {
      if (c.collected) continue;
      c.mesh.rotation.y += dt * 3.2;
      if (Math.hypot(this.x - c.pos.x, this.y - c.pos.y, this.z - c.pos.z) < 9.5) {
        c.collected = true;
        c.mesh.visible = false;
        this.coinsCollected++;
        this.audio.playCoin();
      }
    }

    const curRing = this.rings[this.nextRingIdx];
    if (curRing && !this.raceFinished) {
      const pulse = 1 + 0.08 * Math.sin(t * 7);
      curRing.group.scale.setScalar(pulse);
      curRing.torusMat.color.setHex(0xffe600);

      const dRing = Math.hypot(this.x - curRing.pos.x, this.y - curRing.pos.y, this.z - curRing.pos.z);
      if (dRing < curRing.radius + 4.5) {
        curRing.passed = true;
        curRing.group.scale.setScalar(1);
        curRing.torusMat.color.setHex(0x00ff88);
        curRing.torusMat.opacity = 0.28;
        if (curRing.glass && !curRing.glass.broken) {
          this._shatterGlass(curRing.glass);
        } else {
          this.audio.playRing();
        }
        this.nextRingIdx++;
        if (this.nextRingIdx >= this.rings.length) {
          this._finishRace();
        }
      } else {
        const angTo = wrapAngle(Math.atan2(curRing.pos.x - this.x, curRing.pos.z - this.z) - this.h);
        const turnTxt = angTo > 0.22 ? '⬅️ Esquerda' : angTo < -0.22 ? '➡️ Direita' : '⬆️ Reto';
        const dy = curRing.pos.y - this.y;
        const altTxt = dy > 8 ? ' · ▲ Subir' : dy < -8 ? ' · ▼ Descer' : '';
        this._guideEl.textContent = turnTxt + altTxt + ' · ' + Math.round(dRing) + 'm';
      }
    }

    if (this.countdown <= 0) {
      for (const rv of this.rivals) {
        if (rv.finished) continue;
        const tg = this.rings[rv.wpIdx];
        if (!tg) { rv.finished = true; continue; }

        if (rv.stunTimer > 0) {
          rv.stunTimer = Math.max(0, rv.stunTimer - dt);
          rv.stunRing.visible = true;
          rv.stunRing.rotation.y += dt * 12;
          rv.stunRing.rotation.x += dt * 7;
          if (rv.stunTimer <= 0) rv.stunRing.visible = false;
        }

        const tx = tg.pos.x + Math.cos(rv.h) * rv.latBias;
        const ty = tg.pos.y + Math.sin(t * 1.8 + rv.phase) * 1.6;
        const tz = tg.pos.z - Math.sin(rv.h) * rv.latBias;
        const dx = tx - rv.x, dy = ty - rv.y, dz = tz - rv.z;
        const dist = Math.hypot(dx, dy, dz) || 1;

        const wantH = Math.atan2(dx, dz);
        rv.h += wrapAngle(wantH - rv.h) * Math.min(1, dt * 3.6);

        let wantSpd = rv.baseSpeed;
        if (rv.wpIdx > this.nextRingIdx + 1) wantSpd *= 0.84;
        else if (rv.wpIdx < this.nextRingIdx - 1) wantSpd *= 1.15;
        if (rv.stunTimer > 0) wantSpd *= 0.14;

        rv.speed = lerp(rv.speed, wantSpd, Math.min(1, dt * 3.2));
        rv.x += Math.sin(rv.h) * rv.speed * dt;
        rv.z += Math.cos(rv.h) * rv.speed * dt;
        const vy = clamp((ty - rv.y) * 2.2, -26, 26);
        rv.y += vy * dt;

        rv.rig.root.position.set(rv.x + (rv.stunTimer > 0 ? Math.sin(t * 48) * 0.45 : 0), rv.y, rv.z);
        rv.rig.root.rotation.y = rv.h;
        updateAeroFlames(rv.rig, {
          active: true,
          ascend: Math.max(0, vy / 24),
          vy,
          forward: rv.stunTimer > 0 ? 0.05 : 0.85,
          speed: rv.speed,
          turbo: rv.stunTimer <= 0 && rv.speed > 76,
          phase: rv.phase,
        }, dt, t);

        if (dist < tg.radius + 4) {
          rv.wpIdx++;
          if (rv.wpIdx >= this.rings.length) rv.finished = true;
        }
      }
    }

    const pDist = curRing ? Math.hypot(this.x - curRing.pos.x, this.y - curRing.pos.y, this.z - curRing.pos.z) : 0;
    const pProg = this.nextRingIdx * 10000 - pDist;
    let rank = 1;
    for (const rv of this.rivals) {
      const rRing = this.rings[rv.wpIdx];
      const rDist = rRing ? Math.hypot(rv.x - rRing.pos.x, rv.y - rRing.pos.y, rv.z - rRing.pos.z) : 0;
      const rProg = (rv.finished ? this.rings.length + 1 : rv.wpIdx) * 10000 - rDist;
      if (rProg > pProg) rank++;
    }
    this.playerRank = rank;
    this._posEl.textContent = rank + 'º/6';
    this._infoEl.textContent = 'Argolas ' + this.nextRingIdx + '/' + this.rings.length;
    this._coinEl.textContent = '🪙 ' + this.coinsCollected;

    for (let i = this.shards.length - 1; i >= 0; i--) {
      const s = this.shards[i];
      s.life -= dt;
      s.vel.y -= 28 * dt;
      s.mesh.position.addScaledVector(s.vel, dt);
      s.mesh.rotation.x += s.spin.x * dt;
      s.mesh.rotation.y += s.spin.y * dt;
      s.mesh.rotation.z += s.spin.z * dt;
      if (s.life <= 0) {
        this.fxGroup.remove(s.mesh);
        this.shards.splice(i, 1);
      }
    }

    for (let i = this.lightningBolts.length - 1; i >= 0; i--) {
      const b = this.lightningBolts[i];
      b.life -= dt;
      if (b.life <= 0) {
        this.fxGroup.remove(b.group);
        this.lightningBolts.splice(i, 1);
      }
    }
  }
}
