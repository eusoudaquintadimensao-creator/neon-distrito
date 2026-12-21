// story2088.js — Modo História fiel ao site SOLARA SKY 2088, narrado com a voz da Solara.
// 100% DOM API (sem innerHTML, sem eval), lazy-load via src/t483.js.
import * as THREE from 'three';
import { HELIPAD } from './heli.js';
import { SEAPLANE_BASE } from './plane.js';
import { surfaceY } from './world.js';

const SAVE_KEY = 'solara2088-story-v1';

export const STORY_CHAPTERS = [
  {
    id: 'cap1', num: 1, title: 'Chamado do Esquadrão Solara',
    heroes: ['sky_dara', 'sky_rafael'],
    heroNames: 'Dara Égide · Rafael Costa',
    vehicle: 'Helicóptero Brisa H1',
    audio: 'cap1',
    narration: 'Olá, eu sou a Solara! Bem-vindo a Miami Beach no ano de 2088. A comandante Dara Égide convocou o Esquadrão Solara. Vá até o Heliponto da Praia, encontre o piloto Rafael Costa e embarque no helicóptero Brisa H1 para iniciar nossa missão.',
    objective: 'Chegue ao Heliponto da Praia e embarque no Helicóptero Brisa H1.',
    warpLabel: '🚁 Ir ao Brisa H1',
    target: { x: HELIPAD.x, z: HELIPAD.z, y: 12, radius: 26 },
    needVehicle: 'heli',
    reward: 350,
    timeHour: 10.5,
  },
  {
    id: 'cap2', num: 2, title: 'Patrulha nas 8 Torres 2088',
    heroes: ['sky_rafael', 'sky_kaua'],
    heroNames: 'Rafael Costa · Kauã Salto',
    vehicle: 'Helicóptero Brisa H1',
    audio: 'cap2',
    narration: 'Excelente decolagem! Rafael Costa liberou o corredor aéreo dos aerotáxis. Lá na frente brilham as 8 Torres de 2088, onde Kauã Salto aguarda o sinal no topo. Suba com o Brisa H1 e passe pelo anel luminoso sobre as torres!',
    objective: 'Sobrevoe as 8 Torres 2088 com o Brisa H1 e passe pelo anel luminoso.',
    warpLabel: '🏙️ Voar perto das 8 Torres',
    target: { x: -398, z: -782, y: 85, radius: 95 },
    needVehicle: null,
    reward: 500,
    timeHour: 14.0,
  },
  {
    id: 'cap3', num: 3, title: 'Resgate no Hidroporto da Baía',
    heroes: ['sky_bia', 'sky_colosso'],
    heroNames: 'Bia Moreira · Colosso Maré',
    vehicle: 'Hidroavião Baía Anfíbia A1',
    audio: 'cap3',
    narration: 'Atenção no rádio! Bia Moreira e seus drones de resgate encontraram um barco à deriva na baía, e Colosso Maré já está na orla pronto para ajudar. Siga até o Hidroporto da Baía, assuma o hidroavião Baía Anfíbia A1 e decole sobre o mar turquesa!',
    objective: 'Vá ao Hidroporto da Baía e embarque no hidroavião Baía Anfíbia A1.',
    warpLabel: '✈️ Ir ao Baía Anfíbia A1',
    target: { x: SEAPLANE_BASE.x, z: SEAPLANE_BASE.z, y: 12, radius: 34 },
    needVehicle: 'plane',
    reward: 600,
    timeHour: 15.5,
  },
  {
    id: 'cap4', num: 4, title: 'Rastro Holográfico na Orla',
    heroes: ['sky_iris', 'sky_jaci'],
    heroNames: 'Íris Sombra · Jaci Flecha',
    vehicle: 'A pé, carro ou aéreo',
    audio: 'cap4',
    narration: 'Ótimo trabalho na baía! Agora Íris Sombra detectou uma queda de sinal na Ocean Drive usando seu computador holográfico, enquanto Jaci Flecha lançou drones sinalizadores com o arco de carbono. Vá até o ponto da orla para restaurar os sensores da cidade!',
    objective: 'Alcance o ponto holográfico na Ocean Drive para sincronizar os sensores.',
    warpLabel: '🧭 Ir à Ocean Drive',
    target: { x: 185, z: -10, y: 12, radius: 30 },
    needVehicle: null,
    reward: 550,
    timeHour: 17.5,
  },
  {
    id: 'cap5', num: 5, title: 'Pulso Solar na Ponte do Mar',
    heroes: ['sky_lumi', 'sky_nuno'],
    heroNames: 'Lumi Arcana · Nuno Céu',
    vehicle: 'Helicóptero, Avião ou Voo',
    audio: 'cap5',
    narration: 'O pôr do sol chegou e a energia da Ponte do Mar está oscilando! Lumi Arcana está erguendo pontes de luz e Nuno Céu escolta os aerotáxis sobre o oceano. Cruze ou sobrevoe a Ponte do Mar até o anel solar para estabilizar o corredor!',
    objective: 'Cruze ou sobrevoe a Ponte do Mar até o anel solar de estabilização.',
    warpLabel: '🌉 Ir à Ponte do Mar',
    target: { x: 460, z: 320, y: 36, radius: 68 },
    needVehicle: null,
    reward: 750,
    timeHour: 18.4,
  },
  {
    id: 'cap6', num: 6, title: 'Horizonte Rota Alta',
    heroes: ['sky_dara', 'sky_nuno'],
    heroNames: 'Esquadrão Solara Completo',
    vehicle: 'Rota Alta · Mapa Mundial 5D',
    audio: 'cap6',
    narration: 'Solara Bay inteira voltou a brilhar! Dara Égide e todo o Esquadrão Solara liberaram o corredor Rota Alta, que liga Miami 2088 às 70 cidades do Mapa Mundial. Alcance o portal celeste acima da baía para concluir a história!',
    objective: 'Alcance o Portal Celeste Rota Alta sobre a baía para finalizar a história.',
    warpLabel: '🌍 Ir ao Portal Rota Alta',
    target: { x: 140, z: -340, y: 65, radius: 85 },
    needVehicle: null,
    reward: 1200,
    timeHour: 20.0,
  },
];

const EPILOGUE = {
  audio: 'epilogo',
  narration: 'Missão cumprida! Você voou com o Brisa H1, decolou com a Baía Anfíbia A1 e honrou todo o Esquadrão Solara. Agora os céus de Miami 2088 e o Mapa Mundial são seus. Continue explorando quando quiser!',
};

const CSS = `
#st2088StartBtn{background:linear-gradient(135deg,#00d9f5,#7b5cff 55%,#ff4fd8);color:#fff;border:1.5px solid rgba(255,255,255,.55);font-weight:900;box-shadow:0 4px 20px rgba(94,240,255,.35)}
#st2088Hud{position:fixed;left:calc(env(safe-area-inset-left,0px) + 12px);top:calc(env(safe-area-inset-top,0px) + 56px);z-index:34;width:min(330px,calc(100vw - 24px));background:linear-gradient(145deg,rgba(10,16,38,.9),rgba(24,12,44,.88));backdrop-filter:blur(10px);-webkit-backdrop-filter:blur(10px);border:1.5px solid rgba(94,240,255,.55);border-radius:16px;padding:10px 12px;color:#f3f8ff;font-family:system-ui,-apple-system,Segoe UI,Roboto,sans-serif;box-shadow:0 8px 26px rgba(0,0,0,.5);pointer-events:auto}
#st2088Hud[hidden]{display:none!important}
body.clean #st2088Hud,body.tv545on #st2088Hud{display:none!important}
.stTop{display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:6px}
.stTag{font-size:10px;font-weight:900;letter-spacing:.08em;color:#5ef0ff;text-transform:uppercase}
.stTitle{font-size:14px;font-weight:900;line-height:1.2;color:#fff}
.stHeroes{display:flex;align-items:center;gap:6px;margin:6px 0}
.stHeroes img{width:30px;height:38px;object-fit:cover;object-position:top;border-radius:8px;border:1.5px solid #5ef0ff}
.stHeroes span{font-size:11.5px;color:#cbe4ff;font-weight:700}
.stObj{font-size:12.5px;line-height:1.35;color:#eef6ff;margin:4px 0 6px}
.stMeta{display:flex;align-items:center;justify-content:space-between;font-size:11.5px;color:#ffd66b;font-weight:800;margin-bottom:7px}
.stBtns{display:flex;flex-wrap:wrap;gap:6px}
.stBtns button{flex:1 1 auto;min-height:32px;padding:5px 9px;border-radius:10px;border:1px solid rgba(255,255,255,.28);background:rgba(255,255,255,.12);color:#fff;font:800 11.5px system-ui,sans-serif;cursor:pointer;touch-action:manipulation}
.stBtns button.go{background:linear-gradient(135deg,#00c8f0,#7b5cff);border-color:rgba(255,255,255,.55)}
.stBtns button.x{flex:0 0 auto;white-space:nowrap;background:rgba(255,70,100,.28);border-color:rgba(255,120,150,.5)}

#st2088Voice{position:fixed;left:50%;transform:translateX(-50%);bottom:calc(env(safe-area-inset-bottom,0px) + 16px);z-index:38;width:min(620px,calc(100vw - 24px));display:flex;align-items:center;gap:10px;background:linear-gradient(135deg,rgba(12,18,42,.94),rgba(32,14,52,.92));backdrop-filter:blur(12px);-webkit-backdrop-filter:blur(12px);border:1.5px solid rgba(255,214,107,.65);border-radius:18px;padding:10px 12px;color:#fff;font-family:system-ui,-apple-system,Segoe UI,Roboto,sans-serif;box-shadow:0 10px 30px rgba(0,0,0,.55);pointer-events:auto}
#st2088Voice[hidden]{display:none!important}
body.touch #st2088Voice{bottom:calc(env(safe-area-inset-bottom,0px) + 178px)}
body.touch.land #st2088Voice{bottom:calc(env(safe-area-inset-bottom,0px) + 12px)}
body.mob2088.land #st2088Voice{bottom:calc(env(safe-area-inset-bottom,0px) + 12px)}
body.clean #st2088Voice,body.tv545on #st2088Voice{display:none!important}
.svAv{position:relative;width:48px;height:48px;border-radius:50%;overflow:hidden;border:2px solid #ffd66b;flex:none;background:#1a2240}
.svAv img{width:100%;height:100%;object-fit:cover}
#st2088Voice.speaking .svAv{box-shadow:0 0 0 3px rgba(94,240,255,.55);animation:svPulse 1.1s ease-in-out infinite}
@keyframes svPulse{50%{box-shadow:0 0 0 7px rgba(94,240,255,.15)}}
.svBody{flex:1 1 auto;min-width:0}
.svHead{display:flex;align-items:center;justify-content:space-between;gap:6px;margin-bottom:3px}
.svHead b{font-size:11.5px;letter-spacing:.05em;color:#ffd66b}
.svSub{font-size:12.5px;line-height:1.35;color:#f3f7ff}
.svCtl{display:flex;gap:5px;flex:none}
.svCtl button{min-width:34px;height:34px;border-radius:10px;border:1px solid rgba(255,255,255,.28);background:rgba(255,255,255,.12);color:#fff;font-size:14px;cursor:pointer}

#st2088Modal{position:fixed;inset:0;z-index:65;display:flex;align-items:center;justify-content:center;padding:14px;background:rgba(6,10,24,.78);backdrop-filter:blur(8px);-webkit-backdrop-filter:blur(8px);font-family:system-ui,-apple-system,Segoe UI,Roboto,sans-serif;color:#fff}
#st2088Modal[hidden]{display:none!important}
.smBox{width:min(680px,100%);max-height:90vh;overflow-y:auto;background:linear-gradient(155deg,#0f1736,#1d1238);border:1.5px solid rgba(94,240,255,.55);border-radius:20px;padding:16px;box-shadow:0 16px 48px rgba(0,0,0,.65)}
.smHead{display:flex;align-items:center;justify-content:space-between;gap:10px;margin-bottom:10px}
.smHead h2{margin:0;font-size:18px;color:#5ef0ff}
.smHead button{width:36px;height:36px;border-radius:50%;border:1px solid rgba(255,255,255,.3);background:rgba(255,255,255,.12);color:#fff;font-size:16px;cursor:pointer}
.smIntro{display:flex;align-items:center;gap:10px;background:rgba(255,255,255,.06);border:1px solid rgba(255,214,107,.35);border-radius:14px;padding:10px;margin-bottom:12px;font-size:12.5px;line-height:1.35;color:#e6f0ff}
.smIntro img{width:46px;height:46px;border-radius:50%;object-fit:cover;border:2px solid #ffd66b;flex:none}
.smList{display:grid;gap:9px}
.smCard{display:flex;align-items:center;gap:10px;padding:10px;border-radius:14px;background:rgba(255,255,255,.06);border:1px solid rgba(255,255,255,.18);text-align:left;color:#fff;cursor:pointer;width:100%}
.smCard.done{border-color:rgba(70,220,150,.55);background:rgba(30,90,70,.2)}
.smCard.active{border-color:#5ef0ff;box-shadow:0 0 0 2px rgba(94,240,255,.25)}
.smCard img{width:46px;height:58px;object-fit:cover;object-position:top;border-radius:10px;border:1.5px solid rgba(94,240,255,.5);flex:none}
.smCardInfo{flex:1 1 auto;min-width:0}
.smCardInfo b{display:block;font-size:14px;color:#fff}
.smCardInfo small{display:block;font-size:11.5px;color:#a9d4ff;margin:2px 0}
.smCardInfo p{margin:3px 0 0;font-size:11.5px;color:#d6e4ff;line-height:1.3}
.smPill{flex:none;font-size:11px;font-weight:900;padding:5px 10px;border-radius:999px;background:rgba(94,240,255,.2);color:#5ef0ff}
.smCard.done .smPill{background:rgba(70,220,150,.22);color:#7ff5bd}
/* Modo História 2088 no celular: cartão do capítulo e narração da Solara compactos; a posição é calculada
   por _layout() para nunca cobrir #topBar, #topR, #mapw, #eyes, #bClean, analógico #stick, #btns nem avisos da Solara. */
body.mob2088 #st2088Hud{padding:7px 10px;border-radius:13px;width:min(320px,calc(100vw - 20px))}
body.mob2088 #st2088Hud .stTop{margin-bottom:3px}
body.mob2088 #st2088Hud .stHeroes{margin:3px 0}
body.mob2088 #st2088Hud .stHeroes img{width:24px;height:30px}
body.mob2088 #st2088Hud .stObj{margin:2px 0 4px;font-size:12px}
body.mob2088 #st2088Hud .stMeta{margin-bottom:5px}
body.mob2088 #st2088Hud .stBtns button{min-height:30px}
body.mob2088 #st2088Voice{bottom:auto;padding:7px 9px;border-radius:14px;gap:8px}
body.mob2088 #st2088Voice .svAv{width:38px;height:38px}
body.mob2088 #st2088Voice .svSub{font-size:12px;line-height:1.3}
body.mob2088 #st2088Voice .svCtl button{min-width:32px;height:32px}
body.mob2088.land #st2088Hud{width:min(300px,calc(100vw - 20px));padding:6px 9px}
body.mob2088.land #st2088Hud .stHeroes{display:none}
body.mob2088.land #st2088Voice{padding:6px 9px}
body.mob2088.land #st2088Voice .svAv{width:34px;height:34px}
body.mob2088 #st2088Voice .svSub{display:-webkit-box;-webkit-line-clamp:4;-webkit-box-orient:vertical;overflow:hidden}
body.mob2088.land #st2088Voice .svSub{-webkit-line-clamp:3}
`;

function el(tag, cls, txt) {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (txt != null) e.textContent = txt;
  return e;
}

export class Story2088 {
  constructor(G) {
    this.G = G;
    this.activeIdx = -1;
    this.muted = false;
    this.audioEl = null;
    this.beacon = null;
    this.state = this._load();
    this._injectCss();
    this._buildDom();
    this._buildBeacon();
    this._hookStartMenu();
    this._hookPhone();
    G.story2088 = this;
    if (window.MBD) window.MBD.story2088 = () => this;
  }

  _load() {
    try {
      const raw = localStorage.getItem(SAVE_KEY);
      if (raw) {
        const d = JSON.parse(raw);
        if (d && Array.isArray(d.done)) return d;
      }
    } catch (_) {}
    return { done: [], last: 0 };
  }

  _save() {
    try { localStorage.setItem(SAVE_KEY, JSON.stringify(this.state)); } catch (_) {}
  }

  _injectCss() {
    if (document.getElementById('st2088Css')) return;
    const s = document.createElement('style');
    s.id = 'st2088Css';
    s.textContent = CSS;
    document.head.appendChild(s);
  }

  _buildBeacon() {
    const g = new THREE.Group();
    g.visible = false;
    const ringMat = new THREE.MeshBasicMaterial({ color: 0x5ef0ff, transparent: true, opacity: 0.78, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false });
    const ring = new THREE.Mesh(new THREE.TorusGeometry(9, 0.55, 10, 32), ringMat);
    ring.rotation.x = Math.PI / 2;
    const beamMat = new THREE.MeshBasicMaterial({ color: 0xffd66b, transparent: true, opacity: 0.22, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false });
    const beam = new THREE.Mesh(new THREE.CylinderGeometry(3.2, 5.5, 220, 16, 1, true), beamMat);
    beam.position.y = 110;
    g.add(ring, beam);
    this._ring = ring;
    this.beacon = g;
    if (this.G.scene) this.G.scene.add(g);
  }

  _buildDom() {
    // HUD card
    const hud = el('div'); hud.id = 'st2088Hud'; hud.hidden = true;
    const top = el('div', 'stTop');
    const left = el('div');
    this._tag = el('div', 'stTag');
    this._title = el('div', 'stTitle');
    left.append(this._tag, this._title);
    top.append(left);
    this._heroes = el('div', 'stHeroes');
    this._obj = el('div', 'stObj');
    const meta = el('div', 'stMeta');
    this._dist = el('span');
    this._rew = el('span');
    meta.append(this._dist, this._rew);
    const btns = el('div', 'stBtns');
    this._warpBtn = el('button', 'go', '🧭 Ir ao local');
    this._warpBtn.type = 'button';
    this._warpBtn.onclick = () => this.warpToObjective();
    const listBtn = el('button', '', '📖 Capítulos');
    listBtn.type = 'button';
    listBtn.onclick = () => this.openMenu();
    const exitBtn = el('button', 'x', '✕ Livre');
    exitBtn.type = 'button';
    exitBtn.onclick = () => this.stopStory();
    btns.append(this._warpBtn, listBtn, exitBtn);
    hud.append(top, this._heroes, this._obj, meta, btns);
    document.body.appendChild(hud);
    this._hud = hud;
    if (!this._layTimer) this._layTimer = setInterval(() => { try { this._layout(); } catch (_) {} }, 300);

    // Solara voice narration subtitle bar
    const vb = el('div'); vb.id = 'st2088Voice'; vb.hidden = true;
    const av = el('div', 'svAv');
    const avImg = document.createElement('img');
    avImg.src = 'assets/solara/solara.webp';
    avImg.alt = 'Solara';
    av.appendChild(avImg);
    const body = el('div', 'svBody');
    const vh = el('div', 'svHead');
    this._vHead = el('b', '', '☀️ SOLARA · NARRAÇÃO');
    vh.appendChild(this._vHead);
    this._vSub = el('div', 'svSub');
    body.append(vh, this._vSub);
    const ctl = el('div', 'svCtl');
    const rep = el('button', '', '🔊'); rep.type = 'button'; rep.title = 'Repetir narração da Solara';
    rep.onclick = () => this.replayVoice();
    this._muteBtn = el('button', '', '🔇'); this._muteBtn.type = 'button'; this._muteBtn.title = 'Silenciar/Ativar voz';
    this._muteBtn.onclick = () => {
      this.muted = !this.muted;
      this._muteBtn.textContent = this.muted ? '🔈' : '🔇';
      if (this.muted) this._stopAudio(); else this.replayVoice();
    };
    const hideV = el('button', '', '✕'); hideV.type = 'button'; hideV.title = 'Ocultar legenda';
    hideV.onclick = () => { vb.hidden = true; };
    ctl.append(rep, this._muteBtn, hideV);
    vb.append(av, body, ctl);
    document.body.appendChild(vb);
    this._vbar = vb;

    // Chapter selector modal
    const mod = el('div'); mod.id = 'st2088Modal'; mod.hidden = true;
    const box = el('div', 'smBox');
    const head = el('div', 'smHead');
    const h2 = el('h2', '', '📖 Modo História · SOLARA SKY 2088');
    const closeB = el('button', '', '✕'); closeB.type = 'button'; closeB.setAttribute('aria-label', 'Fechar');
    closeB.onclick = () => { mod.hidden = true; };
    head.append(h2, closeB);
    const intro = el('div', 'smIntro');
    const sImg = document.createElement('img'); sImg.src = 'assets/solara/solara.webp'; sImg.alt = 'Solara';
    const sTxt = el('div', '', 'Narrado pela voz oficial da Solara. Viva os 6 capítulos baseados no site Solara Sky 2088 com o Esquadrão Solara, o helicóptero Brisa H1, o hidroavião Baía Anfíbia A1 e as 8 Torres 2088. Você pode alternar para o Modo Livre a qualquer momento.');
    intro.append(sImg, sTxt);
    this._list = el('div', 'smList');
    box.append(head, intro, this._list);
    mod.appendChild(box);
    mod.onclick = (e) => { if (e.target === mod) mod.hidden = true; };
    document.body.appendChild(mod);
    this._modal = mod;
  }

  _hookStartMenu() {
    const playBtn = document.getElementById('play');
    if (!playBtn || document.getElementById('st2088StartBtn')) return;
    const btn = el('button', 'install', '📖 Modo História · Solara Sky 2088 (Voz da Solara)');
    btn.id = 'st2088StartBtn';
    btn.type = 'button';
    btn.onclick = () => {
      if (!this.G.started && playBtn && !playBtn.disabled) playBtn.click();
      setTimeout(() => {
        const nextIdx = Math.min(STORY_CHAPTERS.length - 1, this.state.done.length);
        this.startChapter(nextIdx);
      }, 280);
    };
    playBtn.parentNode.insertBefore(btn, playBtn.nextSibling);
  }

  _hookPhone() {
    const ui = this.G.ui;
    if (!ui) return;
    const self = this;
    const origHome = ui.phoneHome && ui.phoneHome.bind(ui);
    if (origHome) {
      ui.phoneHome = () => {
        origHome();
        try {
          const apps = document.querySelector('#phBody .apps');
          if (!apps || apps.querySelector('[data-p="story2088"]')) return;
          const b = document.createElement('button');
          b.dataset.p = 'story2088';
          b.style.setProperty('--c', '#00d9f5');
          const i = document.createElement('i'); i.textContent = '📖';
          const sp = document.createElement('span'); sp.textContent = 'História 2088';
          b.append(i, sp);
          b.onclick = () => { ui.closePhone && ui.closePhone(); self.openMenu(); };
          apps.insertBefore(b, apps.firstChild);
        } catch (_) {}
      };
    }
    if (ui.phonePage) {
      const origPage = ui.phonePage.bind(ui);
      ui.phonePage = (p) => {
        if (p === 'story2088') { ui.closePhone && ui.closePhone(); self.openMenu(); return; }
        origPage(p);
      };
    }
  }

  openMenu() {
    this._renderMenu();
    this._modal.hidden = false;
  }

  _renderMenu() {
    this._list.textContent = '';
    STORY_CHAPTERS.forEach((ch, idx) => {
      const isDone = this.state.done.includes(ch.id);
      const isAct = this.activeIdx === idx;
      const card = el('button', 'smCard' + (isDone ? ' done' : '') + (isAct ? ' active' : ''));
      card.type = 'button';
      const img = document.createElement('img');
      img.src = 'assets/avatars/' + ch.heroes[0] + '.webp';
      img.alt = ch.heroNames;
      const info = el('div', 'smCardInfo');
      const b = el('b', '', 'Capítulo ' + ch.num + ' · ' + ch.title);
      const sm = el('small', '', ch.heroNames + ' · ' + ch.vehicle);
      const p = el('p', '', ch.objective);
      info.append(b, sm, p);
      const pill = el('span', 'smPill', isAct ? '▶ Ativo' : isDone ? '✓ Rejogar' : '▶ Jogar');
      card.append(img, info, pill);
      card.onclick = () => { this._modal.hidden = true; this.startChapter(idx); };
      this._list.appendChild(card);
    });
  }

  startChapter(idx) {
    const ch = STORY_CHAPTERS[idx];
    if (!ch) return;
    this.activeIdx = idx;
    this.state.last = idx;
    this._save();
    // Adjust sky time to match the chapter mood
    if (this.G.env && ch.timeHour != null) {
      try { this.G.env.setTime(ch.timeHour); this.G.env.update && this.G.env.update(0.01, this.G.t || 0, this.G.camera && this.G.camera.position); this.G.env.updateEnv && this.G.env.updateEnv(); } catch (_) {}
    }
    this._updateHud(ch, 0);
    this._hud.hidden = false;
    if (this.beacon) {
      const gy = surfaceY(ch.target.x, ch.target.z);
      this.beacon.position.set(ch.target.x, Math.max(gy, 0) + (ch.target.y || 10), ch.target.z);
      this.beacon.visible = true;
    }
    this._speak(ch.audio, ch.narration, '☀️ SOLARA · CAPÍTULO ' + ch.num);
  }

  stopStory() {
    this.activeIdx = -1;
    this._hud.hidden = true;
    this._vbar.hidden = true;
    if (this.beacon) this.beacon.visible = false;
    this._stopAudio();
    this.G.ui && this.G.ui.toast('🌆 Modo Livre ativado — você pode voltar à História 2088 pelo celular!', 2600);
  }

  warpToObjective() {
    const ch = STORY_CHAPTERS[this.activeIdx];
    if (!ch) return;
    const G = this.G;
    if (ch.needVehicle === 'heli' && G.heli) {
      if (G.player.vehicle && G.leaveCar) G.leaveCar(true);
      G.heli.place(HELIPAD.x, HELIPAD.z, -Math.PI / 2);
      if (G.teleport) G.teleport(HELIPAD.x - 6, HELIPAD.z + 6, 0);
      G.ui && G.ui.toast('🚁 Você chegou ao Heliponto da Praia! Entre no Brisa H1 (E / 🚗).', 2800);
      return;
    }
    if (ch.needVehicle === 'plane' && G.plane) {
      if (G.player.vehicle && G.leaveCar) G.leaveCar(true);
      G.plane.place(SEAPLANE_BASE.x, SEAPLANE_BASE.z, SEAPLANE_BASE.h);
      if (G.teleport) G.teleport(SEAPLANE_BASE.x + 8, SEAPLANE_BASE.z, 0);
      G.ui && G.ui.toast('✈️ Você chegou ao Hidroporto! Entre no Baía Anfíbia A1 (E / 🚗).', 2800);
      return;
    }
    if (G.teleport) {
      G.teleport(ch.target.x, ch.target.z, 0);
      if (G.player.vehicle && G.player.vehicle.spec && G.player.vehicle.spec.air && ch.target.y > 20) {
        G.player.vehicle.y = Math.max(G.player.vehicle.y, ch.target.y);
      }
    }
  }

  _updateHud(ch, distM) {
    this._tag.textContent = 'CAPÍTULO ' + ch.num + ' DE ' + STORY_CHAPTERS.length + ' · SOLARA SKY 2088';
    this._title.textContent = ch.title;
    this._heroes.textContent = '';
    for (const hid of ch.heroes) {
      const im = document.createElement('img');
      im.src = 'assets/avatars/' + hid + '.webp';
      im.alt = hid;
      this._heroes.appendChild(im);
    }
    this._heroes.appendChild(el('span', '', ch.heroNames));
    this._obj.textContent = ch.objective;
    this._dist.textContent = '📍 ' + Math.round(distM) + ' m';
    const mult = this.G.heroStats ? this.G.heroStats().reward : 1;
    this._rew.textContent = '💰 $' + Math.round(ch.reward * mult);
    this._warpBtn.textContent = ch.warpLabel || '🧭 Ir ao local';
  }

  _stopAudio() {
    if (this.audioEl) {
      try { this.audioEl.pause(); this.audioEl.currentTime = 0; } catch (_) {}
    }
    try { if (window.speechSynthesis) window.speechSynthesis.cancel(); } catch (_) {}
    this._vbar.classList.remove('speaking');
  }

  _speak(audioKey, text, label) {
    this._lastVoice = { audioKey, text, label };
    this._vHead.textContent = label || '☀️ SOLARA · NARRAÇÃO';
    this._vSub.textContent = text;
    this._vbar.hidden = false;
    if (this.muted) return;
    this._stopAudio();
    const url = 'assets/solara/story/' + audioKey + '.mp3';
    this._lastAudioUrl = url;
    try {
      const a = new Audio(url);
      this.audioEl = a;
      a.volume = 0.95;
      a.onplay = () => this._vbar.classList.add('speaking');
      a.onended = () => this._vbar.classList.remove('speaking');
      a.onerror = () => this._fallbackSpeech(text);
      const pr = a.play();
      if (pr && pr.catch) pr.catch(() => this._fallbackSpeech(text));
    } catch (_) {
      this._fallbackSpeech(text);
    }
  }

  _fallbackSpeech(text) {
    this._vbar.classList.remove('speaking');
    if (this.muted || !window.speechSynthesis) return;
    try {
      const u = new SpeechSynthesisUtterance(text);
      u.lang = 'pt-BR';
      u.rate = 1.02;
      const voices = window.speechSynthesis.getVoices() || [];
      const fem = voices.find(v => /pt[-_]BR/i.test(v.lang) && /female|maria|francisca|luciana|vitoria|camila/i.test(v.name)) || voices.find(v => /pt[-_]BR/i.test(v.lang));
      if (fem) u.voice = fem;
      u.onstart = () => this._vbar.classList.add('speaking');
      u.onend = () => this._vbar.classList.remove('speaking');
      window.speechSynthesis.speak(u);
    } catch (_) {}
  }

  replayVoice() {
    if (!this._lastVoice) return;
    this._speak(this._lastVoice.audioKey, this._lastVoice.text, this._lastVoice.label);
  }

  completeCurrent() {
    const ch = STORY_CHAPTERS[this.activeIdx];
    if (!ch) return;
    if (!this.state.done.includes(ch.id)) this.state.done.push(ch.id);
    this._save();
    const mult = this.G.heroStats ? this.G.heroStats().reward : 1;
    const prize = Math.round(ch.reward * mult);
    if (this.G.save) {
      this.G.save.money = (this.G.save.money || 0) + prize;
      this.G.persist && this.G.persist();
    }
    this.G.audio && this.G.audio.chime && this.G.audio.chime('coin');
    this.G.ui && this.G.ui.toast('✨ Capítulo ' + ch.num + ' concluído! +$' + prize, 3200);
    const next = this.activeIdx + 1;
    if (next < STORY_CHAPTERS.length) {
      setTimeout(() => { if (this.activeIdx === next - 1) this.startChapter(next); }, 1800);
    } else {
      this.activeIdx = -1;
      this._hud.hidden = true;
      if (this.beacon) this.beacon.visible = false;
      this._speak(EPILOGUE.audio, EPILOGUE.narration, '🏆 SOLARA · HISTÓRIA CONCLUÍDA');
    }
  }


  /* Posiciona o cartão do capítulo e a barra de narração em lugares livres (celular em pé/deitado). */
  _layout() {
    const hud = this._hud, vb = this._vbar;
    if (!hud || hud.hidden) return;
    const touch = document.body.classList.contains('touch') || matchMedia('(pointer:coarse)').matches || innerWidth < 900 || innerHeight < 520;
    document.body.classList.toggle('mob2088', touch);
    document.body.classList.toggle('land', innerWidth > innerHeight);
    if (!touch) {
      if (hud._lay) { hud.style.left = hud.style.top = hud.style.right = ''; vb.style.left = vb.style.top = vb.style.bottom = vb.style.width = vb.style.maxWidth = vb.style.transform = ''; hud._lay = 0; }
      return;
    }
    hud._lay = 1;
    const W = innerWidth, H = innerHeight, land = W > H;
    const sk = W + 'x' + H; if (this._laySize !== sk) { this._laySize = sk; hud._stPos = null; vb._stPos = null; }
    const vis = (e) => { if (!e || e.hidden) return false; const cs = getComputedStyle(e); if (cs.display === 'none' || cs.visibility === 'hidden' || +cs.opacity < 0.08) return false; const r = e.getBoundingClientRect(); return r.width > 3 && r.height > 3 && r.bottom > 0 && r.top < H && r.right > 0 && r.left < W; };
    const obs = [];
    for (const sel of ['#topBar', '#topR', '#mapw', '#bClean', '#bEye2', '#bEye3', '#stick', '#btns', '#bPause', '#solaraHi', '.solNote', '#area', '#vida489Hud', '#edgeCol', '#fs544', '#sair543']) {
      for (const e of document.querySelectorAll(sel)) if (vis(e) && e !== hud && e !== vb && !hud.contains(e) && !vb.contains(e)) obs.push(e.getBoundingClientRect());
    }
    const hit = (a, b, m = 4) => a.left < b.right + m && a.right > b.left - m && a.top < b.bottom + m && a.bottom > b.top - m;
    const R = (l, t, w, h) => ({ left: l, top: t, right: l + w, bottom: t + h });
    const area = (a, b) => Math.max(0, Math.min(a.right, b.right) - Math.max(a.left, b.left)) * Math.max(0, Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top));
    const fits = (r, extra = []) => r.left >= 2 && r.top >= 2 && r.right <= W - 2 && r.bottom <= H - 2 && !obs.some(o => hit(r, o)) && !extra.some(o => hit(r, o));
    const prevOk = (elm, extra) => { const q = elm._stPos; if (!q) return null; const r = R(q[0], q[1], elm.offsetWidth, elm.offsetHeight); return fits(r, extra) ? r : null; };
    const search = (w, h, extra, fromBottom) => {
      let best = null, bestCost = Infinity;
      const ls = []; for (let l = 6; l + w <= W - 6; l += 8) ls.push(l); ls.push(W - w - 6);
      for (let t = 4; t + h <= H - 4; t += 4) for (const l of ls) {
        const r = R(l, t, w, h); if (r.right > W - 2 || r.left < 2) continue;
        if (fits(r, extra)) return r;
        let c = 0; for (const o of obs) c += area(r, o); for (const o of extra) c += 3 * area(r, o);
        c += (fromBottom ? (H - r.bottom) : r.top) * 0.5;
        if (c < bestCost) { bestCost = c; best = r; }
      }
      return best;
    };
    // cartão do capítulo: procura de cima para baixo
    const hw = hud.offsetWidth, hh = hud.offsetHeight;
    const hr = prevOk(hud, []) || search(hw, hh, [], false);
    if (hr) { hud._stPos = [Math.round(hr.left), Math.round(hr.top)]; hud.style.left = Math.round(hr.left) + 'px'; hud.style.top = Math.round(hr.top) + 'px'; hud.style.right = 'auto'; }
    if (vb && !vb.hidden) {
      if (!land) { vb.style.width = (W - 16) + 'px'; vb.style.maxWidth = 'none'; }
      else { vb.style.width = ''; vb.style.maxWidth = Math.max(260, W - 250 - 16) + 'px'; }
      const vw = vb.offsetWidth, vh = vb.offsetHeight;
      const vr = prevOk(vb, hr ? [hr] : []) || search(vw, vh, hr ? [hr] : [], true);
      if (vr) { vb._stPos = [Math.round(vr.left), Math.round(vr.top)]; vb.style.transform = 'none'; vb.style.bottom = 'auto'; vb.style.left = Math.round(vr.left) + 'px'; vb.style.top = Math.round(vr.top) + 'px'; }
    }
  }
  update(dt) {
    if (this.activeIdx < 0) return;
    const ch = STORY_CHAPTERS[this.activeIdx];
    if (!ch) return;
    if (this._ring && this.beacon && this.beacon.visible) {
      this._ring.rotation.z += dt * 1.4;
    }
    const p = this.G.player;
    if (!p) return;
    const dx = p.x - ch.target.x, dz = p.z - ch.target.z;
    const dist = Math.hypot(dx, dz);
    this._dist.textContent = '📍 ' + Math.round(dist) + ' m';
    let reached = dist <= ch.target.radius;
    if (ch.needVehicle === 'heli') reached = p.vehicle && p.vehicle.type === 'heli';
    else if (ch.needVehicle === 'plane') reached = p.vehicle && p.vehicle.type === 'plane';
    if (reached) this.completeCurrent();
  }
}
