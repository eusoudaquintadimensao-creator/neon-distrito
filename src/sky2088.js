// sky2088.js — Adaptações Fase 1 do SOLARA SKY 2088 (carregado sob demanda somente com ?origem=sky2088).
// Preserva 100% do Neon Distrito quando aberto diretamente. 100% DOM API (zero innerHTML), geometria leve para >= 55 FPS.
import * as THREE from 'three';
import { PONTE } from './seabridge.js';
import { HELIPAD } from './heli.js';
import { SEAPLANE_BASE } from './plane.js';
import { AVATARS } from './heroes.js';

const RINGS_KEY = 'sky2088-rings-v1';

// 8 anéis dourados sobre a orla, a Ponte do Mar e a Baía de Solara (livres de prédios, altitude 32–55 m)
export const SKY_RINGS = [
  { x: 430, y: 32, z: -110, label: 'Saída da Praia' },
  { x: 475, y: 42, z: -10,  label: 'Orla Dourada' },
  { x: 520, y: 48, z: 110,  label: 'Entrada da Ponte do Mar' },
  { x: 545, y: 52, z: 240,  label: 'Curva da Ponte do Mar' },
  { x: 515, y: 55, z: 380,  label: 'Arco Sul da Ponte do Mar' },
  { x: 475, y: 48, z: 520,  label: 'Mirante do Oceano' },
  { x: 330, y: 44, z: 440,  label: 'Baía de Solara' },
  { x: 140, y: 36, z: 330,  label: 'Chegada no Hidroporto' },
];

const RING_RADIUS = 13;
const PASS_RADIUS = 20;
const REWARD_COINS = 1500;

function el(tag, cls, txt) {
  const n = document.createElement(tag);
  if (cls) n.className = cls;
  if (txt != null) n.textContent = txt;
  return n;
}

export class Sky2088 {
  constructor(G) {
    this.G = G;
    this.started = false;
    this.welcomeDismissed = false;
    this.completed = false;
    this.ringIdx = 0;
    this.doneCount = 0;
    this._t = 0;
    this._hudT = 0;

    // 1. Nomeia a ponte como Ponte do Mar no modo Sky 2088
    try {
      PONTE.name = 'Ponte do Mar';
      PONTE.title = 'PONTE DO MAR';
      const qp = document.getElementById('qPonte');
      if (qp) qp.title = 'Ponte do Mar: drift sobre o mar com 5 pilotos (O)';
    } catch (_) {}

    // 2. Carrega progresso da missão dos anéis
    try {
      const saved = JSON.parse(localStorage.getItem(RINGS_KEY) || '{}');
      if (saved && saved.completed) this.completed = true;
    } catch (_) {}

    this._injectCss();
    this._buildRings3D();
    this._buildHud();
    this._buildWelcomeCard();
    this._syncRingVisuals();
  }

  _injectCss() {
    if (document.getElementById('sky2088-css')) return;
    const st = document.createElement('style');
    st.id = 'sky2088-css';
    st.textContent = [
      '#sky2088Welcome{position:fixed;left:50%;top:50%;transform:translate(-50%,-50%);z-index:28;width:min(360px,calc(100vw - 24px));background:linear-gradient(155deg,rgba(11,17,40,.93),rgba(28,16,48,.92));border:1.5px solid rgba(255,214,90,.55);border-radius:16px;padding:14px 15px;color:#f5f7ff;box-shadow:0 14px 40px rgba(0,0,0,.55),0 0 24px rgba(255,190,46,.18);backdrop-filter:blur(12px);-webkit-backdrop-filter:blur(12px);font-family:system-ui,-apple-system,Segoe UI,Roboto,sans-serif}',
      '#sky2088Welcome[hidden]{display:none}',
      '.s28Head{display:flex;align-items:flex-start;justify-content:space-between;gap:10px;margin-bottom:8px}',
      '.s28Title{font-size:15px;font-weight:800;letter-spacing:.02em;color:#ffd66b;line-height:1.2}',
      '.s28Sub{font-size:12px;color:#d6e4ff;opacity:.9;margin-top:2px;line-height:1.35}',
      '.s28X{appearance:none;border:1px solid rgba(255,255,255,.22);background:rgba(255,255,255,.08);color:#fff;width:28px;height:28px;border-radius:999px;font-size:14px;font-weight:700;cursor:pointer;flex:none;display:grid;place-items:center}',
      '.s28X:hover{background:rgba(255,255,255,.18)}',
      '.s28Btns{display:flex;flex-direction:column;gap:7px;margin-top:10px}',
      '.s28Btn{appearance:none;width:100%;display:flex;align-items:center;justify-content:space-between;gap:10px;padding:9px 11px;border-radius:11px;border:1px solid rgba(92,225,255,.38);background:rgba(20,30,66,.78);color:#f5f7ff;cursor:pointer;text-align:left;transition:transform .12s ease,border-color .12s ease,background .12s ease}',
      '.s28Btn:hover{border-color:#ffd66b;background:rgba(36,44,86,.9);transform:translateY(-1px)}',
      '.s28Btn.gold{border-color:rgba(255,214,90,.55);background:linear-gradient(135deg,rgba(66,46,16,.78),rgba(42,26,56,.82))}',
      '.s28Btn b{display:block;font-size:13px;font-weight:700;color:#fff}',
      '.s28Btn small{display:block;font-size:11px;color:#bcd2ff;opacity:.9}',
      '.s28Go{font-size:11px;font-weight:800;padding:4px 8px;border-radius:999px;background:rgba(92,225,255,.18);color:#7dfcff;white-space:nowrap}',
      '.s28Btn.gold .s28Go{background:rgba(255,214,90,.22);color:#ffd66b}',
      '#sky2088Rings{position:fixed;left:50%;top:calc(var(--sat,0px) + 52px);transform:translateX(-50%);z-index:16;display:flex;align-items:center;gap:7px;padding:5px 10px;border-radius:999px;background:rgba(12,18,40,.76);border:1px solid rgba(255,214,90,.5);color:#fff;font:700 12px/1.1 system-ui,-apple-system,Segoe UI,Roboto,sans-serif;box-shadow:0 4px 14px rgba(0,0,0,.38);backdrop-filter:blur(8px);-webkit-backdrop-filter:blur(8px);pointer-events:auto;max-width:calc(100vw - 24px)}',
      '#sky2088Rings[hidden]{display:none}',
      '#sky2088Rings .s28Cnt{color:#ffd66b;font-variant-numeric:tabular-nums}',
      '#sky2088Rings .s28Dst{color:#9fd8ff;font-weight:600;font-size:11px;font-variant-numeric:tabular-nums}',
      '#sky2088Rings .s28Mini{appearance:none;border:1px solid rgba(255,214,90,.42);background:rgba(255,214,90,.15);color:#ffd66b;border-radius:999px;padding:3px 7px;font-size:11px;font-weight:700;cursor:pointer}',
      '#sky2088Rings .s28Mini:hover{background:rgba(255,214,90,.28)}',
      'body.touch #sky2088Rings{top:auto;bottom:calc(var(--sab,0px) + 12px);font-size:11px;padding:4px 8px;gap:5px}',
      'body.touch #sky2088Welcome{padding:12px 13px}',
      'body.touch .s28Btn{padding:8px 10px}',
    ].join('\n');
    document.head.appendChild(st);
  }

  _buildRings3D() {
    const scene = this.G.scene;
    const grp = new THREE.Group();
    grp.name = 'Sky2088GoldenRings';
    this.ringGroup = grp;

    // 1 geometria compartilhada e 2 materiais básicos (zero luzes dinâmicas -> 0 impacto de FPS)
    const geo = new THREE.TorusGeometry(RING_RADIUS, 0.85, 10, 32);
    this.matActive = new THREE.MeshBasicMaterial({
      color: 0xffd65a,
      transparent: true,
      opacity: 0.92,
      side: THREE.DoubleSide,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      toneMapped: false,
    });
    this.matNext = new THREE.MeshBasicMaterial({
      color: 0xffb830,
      transparent: true,
      opacity: 0.36,
      side: THREE.DoubleSide,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      toneMapped: false,
    });

    this.ringMeshes = SKY_RINGS.map((r, idx) => {
      const m = new THREE.Mesh(geo, idx === 0 ? this.matActive : this.matNext);
      m.position.set(r.x, r.y, r.z);
      // Orienta cada anel perpendicular à direção do próximo ponto
      const nxt = SKY_RINGS[Math.min(SKY_RINGS.length - 1, idx + 1)];
      const prv = SKY_RINGS[Math.max(0, idx - 1)];
      const dx = nxt.x - prv.x;
      const dz = nxt.z - prv.z;
      m.rotation.y = Math.atan2(dx, dz);
      grp.add(m);
      return m;
    });

    // Feixe guia dourado discreto apenas no anel ativo
    const beamGeo = new THREE.CylinderGeometry(1.1, 2.2, 90, 10, 1, true);
    const beamMat = new THREE.MeshBasicMaterial({
      color: 0xffd65a,
      transparent: true,
      opacity: 0.14,
      side: THREE.DoubleSide,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      toneMapped: false,
    });
    this.beam = new THREE.Mesh(beamGeo, beamMat);
    grp.add(this.beam);

    scene.add(grp);
  }

  _buildHud() {
    const hud = document.getElementById('hud') || document.body;
    const pill = el('div', '');
    pill.id = 'sky2088Rings';
    pill.hidden = true;

    const lbl = el('span', '', '✨ Ponte do Mar');
    const cnt = el('span', 's28Cnt', '0/' + SKY_RINGS.length);
    const dst = el('span', 's28Dst', '');
    const guideBtn = el('button', 's28Mini', '✈️ Frota');
    guideBtn.type = 'button';
    guideBtn.title = 'Abrir guia Brisa H1 e Baía Anfíbia A1';
    guideBtn.onclick = (e) => { e.stopPropagation(); this.showWelcome(); };

    const replayBtn = el('button', 's28Mini', '🔁 De novo');
    replayBtn.type = 'button';
    replayBtn.hidden = true;
    replayBtn.onclick = (e) => { e.stopPropagation(); this.resetRings(); };

    pill.append(lbl, cnt, dst, guideBtn, replayBtn);
    pill.addEventListener('pointerdown', (e) => e.stopPropagation());
    hud.appendChild(pill);

    this.hudEl = pill;
    this.cntEl = cnt;
    this.dstEl = dst;
    this.replayBtn = replayBtn;
  }

  _buildWelcomeCard() {
    const hud = document.getElementById('hud') || document.body;
    const card = el('div', '');
    card.id = 'sky2088Welcome';
    card.hidden = true;
    card.setAttribute('role', 'dialog');
    card.setAttribute('aria-label', 'Guia rápido Solara Sky 2088');

    const head = el('div', 's28Head');
    const hTxt = el('div', '');
    const title = el('div', 's28Title', '✈️ Solara Sky 2088 · Miami Beach');
    const sub = el('div', 's28Sub', 'Pôr do sol liberado! Escolha sua aeronave ou voe pelos anéis dourados da Ponte do Mar.');
    this.welcomeSubEl = sub;
    hTxt.append(title, sub);

    const xBtn = el('button', 's28X', '✕');
    xBtn.type = 'button';
    xBtn.setAttribute('aria-label', 'Fechar guia');
    xBtn.onclick = (e) => { e.stopPropagation(); this.hideWelcome(); };
    head.append(hTxt, xBtn);

    const btns = el('div', 's28Btns');

    // Botão 1: Brisa H1
    const bHeli = el('button', 's28Btn');
    bHeli.type = 'button';
    const bHeliL = el('div', '');
    bHeliL.append(el('b', '', '🚁 Brisa H1 · Helicóptero'), el('small', '', 'Heliponto da Praia · pairar assistido e pouso em telhados'));
    bHeli.append(bHeliL, el('span', 's28Go', 'Ir / Chamar'));
    bHeli.onclick = (e) => {
      e.stopPropagation();
      this.hideWelcome();
      this.goToBrisaH1();
    };

    // Botão 2: Baía Anfíbia A1
    const bPlane = el('button', 's28Btn');
    bPlane.type = 'button';
    const bPlaneL = el('div', '');
    bPlaneL.append(el('b', '', '✈️ Baía Anfíbia A1 · Hidroavião'), el('small', '', 'Hidroporto da Baía · decola e pousa na água'));
    bPlane.append(bPlaneL, el('span', 's28Go', 'Ir ao Píer'));
    bPlane.onclick = (e) => {
      e.stopPropagation();
      this.hideWelcome();
      if (this.G.callPlane) this.G.callPlane();
    };

    // Botão 3: Missão Anéis da Ponte do Mar
    const bRings = el('button', 's28Btn gold');
    bRings.type = 'button';
    const bRingsL = el('div', '');
    bRingsL.append(el('b', '', '✨ Missão: Anéis da Ponte do Mar (0/' + SKY_RINGS.length + ')'), el('small', '', 'Passe pelos ' + SKY_RINGS.length + ' anéis dourados sobre a baía · +$' + REWARD_COINS.toLocaleString('pt-BR')));
    bRings.append(bRingsL, el('span', 's28Go', 'Marcar rota'));
    bRings.onclick = (e) => {
      e.stopPropagation();
      this.hideWelcome();
      this.focusRingMission();
    };

    btns.append(bHeli, bPlane, bRings);
    card.append(head, btns);
    card.addEventListener('pointerdown', (e) => e.stopPropagation());
    hud.appendChild(card);

    this.welcomeEl = card;
  }

  goToBrisaH1() {
    const G = this.G;
    if (G.audio && G.audio.init) G.audio.init();
    if (G.callHeli && G.callHeli()) return;
    // Fallback seguro: leva ao Heliponto da Praia ao lado do Brisa H1
    if (G.placeOnFoot) {
      if (G.player && G.player.vehicle && G.leaveCar) G.leaveCar(true);
      G.placeOnFoot(HELIPAD.x - 8, HELIPAD.z, Math.PI / 2);
      if (G.snapCam) G.snapCam();
      if (G.ui) G.ui.toast('🚁 Heliponto da Praia · entre no Brisa H1!', 3000);
    }
  }

  focusRingMission() {
    if (this.doneCount >= SKY_RINGS.length) this.resetRings();
    const r = SKY_RINGS[this.ringIdx];
    if (r && this.G.setRoute) this.G.setRoute([r.x, r.z]);
    if (this.G.ui) {
      this.G.ui.toast('✨ Missão Ponte do Mar ativa! Decole com o Brisa H1 ou Baía Anfíbia A1 rumo ao 1º anel dourado.', 4000);
    }
  }

  onStart() {
    if (this.started) return;
    this.started = true;
    if (this.hudEl) this.hudEl.hidden = false;
    if (!this.welcomeDismissed) {
      this._refreshWelcomeCopy();
      this.showWelcome();
    }
  }

  _refreshWelcomeCopy() {
    if (!this.welcomeSubEl) return;
    const avId = this.G.save && this.G.save.avatar;
    const A = avId && AVATARS[avId];
    const who = A ? A.label : 'Piloto';
    this.welcomeSubEl.textContent = 'Piloto: ' + who + ' · Pôr do sol em Miami Beach. Escolha sua aeronave ou voe pelos anéis dourados da Ponte do Mar.';
  }

  showWelcome() {
    this._refreshWelcomeCopy();
    if (this.welcomeEl) this.welcomeEl.hidden = false;
  }

  hideWelcome() {
    this.welcomeDismissed = true;
    if (this.welcomeEl) this.welcomeEl.hidden = true;
  }

  resetRings() {
    this.ringIdx = 0;
    this.doneCount = 0;
    this._syncRingVisuals();
    const r = SKY_RINGS[0];
    if (r && this.G.setRoute) this.G.setRoute([r.x, r.z]);
    if (this.G.ui) this.G.ui.toast('✨ Anéis dourados da Ponte do Mar reiniciados (0/' + SKY_RINGS.length + ')!', 2800);
  }

  _syncRingVisuals() {
    const total = SKY_RINGS.length;
    const finished = this.doneCount >= total;
    for (let i = 0; i < this.ringMeshes.length; i++) {
      const m = this.ringMeshes[i];
      if (finished || i < this.ringIdx) {
        m.visible = false;
      } else {
        m.visible = true;
        m.material = i === this.ringIdx ? this.matActive : this.matNext;
        const s = i === this.ringIdx ? 1.08 : 0.92;
        m.scale.setScalar(s);
      }
    }
    if (this.beam) {
      if (finished) {
        this.beam.visible = false;
      } else {
        const cur = SKY_RINGS[this.ringIdx];
        this.beam.visible = true;
        this.beam.position.set(cur.x, cur.y, cur.z);
      }
    }
    if (this.cntEl) this.cntEl.textContent = this.doneCount + '/' + total;
    if (this.replayBtn) this.replayBtn.hidden = !finished;
    if (finished && this.dstEl) this.dstEl.textContent = '✓ Concluído';
  }

  update(dt) {
    if (!this.G.started) return;
    this._t += dt;

    // Oculta a pílula durante pausa ou celular aberto
    if (this.hudEl) {
      const hide = !!(this.G.paused || this.G.phoneOpen);
      if (this.hudEl.hidden !== hide) this.hudEl.hidden = hide;
    }

    const total = SKY_RINGS.length;
    if (this.doneCount >= total) return;

    const cur = SKY_RINGS[this.ringIdx];
    const m = this.ringMeshes[this.ringIdx];
    if (m && m.visible) {
      m.rotation.z = this._t * 0.9;
      const pulse = 1.05 + Math.sin(this._t * 3.2) * 0.05;
      m.scale.setScalar(pulse);
    }

    const p = this.G.player;
    const v = p && p.vehicle;
    const px = v ? v.x : p.x;
    const py = v ? v.y : p.y;
    const pz = v ? v.z : p.z;

    const d = Math.hypot(px - cur.x, py - cur.y, pz - cur.z);

    // Atualiza distância no HUD ~4x por segundo
    this._hudT -= dt;
    if (this._hudT <= 0 && this.dstEl) {
      this._hudT = 0.25;
      this.dstEl.textContent = Math.round(d) + ' m';
    }

    // Passagem pelo anel dourado
    if (d <= PASS_RADIUS) {
      this.doneCount++;
      this.ringIdx++;
      if (this.doneCount >= total) {
        this.completed = true;
        try { localStorage.setItem(RINGS_KEY, JSON.stringify({ completed: true, at: Date.now() })); } catch (_) {}
        if (this.G.addMoney) this.G.addMoney(REWARD_COINS);
        if (this.G.audio && this.G.audio.chime) this.G.audio.chime('win');
        if (this.G.setRoute) this.G.setRoute(null);
        if (this.G.ui) {
          this.G.ui.toast('🏆 Ponte do Mar iluminada! ' + total + '/' + total + ' anéis dourados · +$' + REWARD_COINS.toLocaleString('pt-BR') + '!', 5200);
        }
      } else {
        if (this.G.audio && this.G.audio.chime) this.G.audio.chime('coin');
        const next = SKY_RINGS[this.ringIdx];
        if (next && this.G.setRoute) this.G.setRoute([next.x, next.z]);
        if (this.G.ui) {
          this.G.ui.toast('✨ Anel ' + this.doneCount + '/' + total + ' · Próximo: ' + next.label, 2400);
        }
      }
      this._syncRingVisuals();
    }
  }

  status() {
    return {
      active: true,
      ponteName: PONTE.name,
      ringsTotal: SKY_RINGS.length,
      ringsDone: this.doneCount,
      completed: this.completed,
      welcomeVisible: !!(this.welcomeEl && !this.welcomeEl.hidden),
      hudVisible: !!(this.hudEl && !this.hudEl.hidden),
    };
  }
}
