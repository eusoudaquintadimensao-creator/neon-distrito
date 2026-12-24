// t580 (ACDM-80): carros voadores no Neon Distrito — fluxo pelo celular do jogo, decolagem/voo real, teclas sem conflito
// Uso: servidor local em 8972 (título Neon Distrito). PORT=8972 node test/t580.js
const puppeteer = require('puppeteer-core');
const PORT = process.env.PORT || 8972;
const VPS = [[1280, 720, false, 'desktop'], [390, 844, true, 'portrait'], [844, 390, true, 'landscape']];
const sleep = ms => new Promise(r => setTimeout(r, ms));
const fails = [];
const ok = (c, m) => { console.log((c ? 'OK   ' : 'FAIL ') + m); if (!c) fails.push(m); };
const f1 = n => (Math.round(n * 10) / 10);

async function startGame(page, touch) {
  await page.evaluateOnNewDocument(() => { try { localStorage.setItem('nd-casa-v1', JSON.stringify({ intro: true, visits: 1 })); } catch (e) {} });
  await page.goto('http://127.0.0.1:' + PORT + '/?q=low', { waitUntil: 'load', timeout: 120000 });
  const title = await page.title();
  ok(/neon distrito/i.test(title), 'título confirma Neon Distrito (' + title + ')');
  await page.waitForFunction('window.MBD_READY === true', { timeout: 120000 });
  await sleep(400);
  if (touch) await page.tap('#play'); else await page.click('#play');
  await page.waitForFunction(() => { const n = window.MBD && window.MBD.nov && window.MBD.nov(); return !!(n && n.get('voadores559') && n.get('dualstick534')); }, { timeout: 120000, polling: 250 });
  await page.evaluate(() => {
    for (const b of document.querySelectorAll('#solara553Card button')) {
      if (/[×x✕]/i.test(b.textContent) || /fechar/i.test(b.getAttribute('aria-label') || b.title || '')) { b.click(); break; }
    }
  });
  await sleep(600);
}

const st = (page) => page.evaluate(() => {
  const n = window.MBD.nov(), V = n.get('voadores559'), G = V.G, c = G.camera;
  const ph = document.getElementById('phone'), photo = document.getElementById('photo');
  return {
    paused: !!G.paused, phoneOpen: !!G.phoneOpen, phoneHidden: !ph || ph.hidden, active: !!V.active, selOpen: !!V.selOpen,
    race: !!V.race, t: G.t, x: V.craft.x, y: V.craft.y, z: V.craft.z, h: V.craft.h, hover: !!V.craft.hover,
    px: G.player.x, pz: G.player.z, cx: c.position.x, cy: c.position.y, cz: c.position.z,
    photo: !!photo && !photo.hidden, rec: !!(document.getElementById('recPanel') && !document.getElementById('recPanel').hidden),
    errs: (n.errs || []).slice(), jump: !!(window.MBD.input && window.MBD.input.jump),
    ds: !!(G.dualStick534 && G.dualStick534.active && G.dualStick534.mode === 'voador559'),
  };
});
const horiz = (a, b) => Math.hypot(b.x - a.x, b.z - a.z);
const camMoved = (a, b) => Math.hypot(b.cx - a.cx, b.cy - a.cy, b.cz - a.cz);

async function clickVisible(page, sel, touch) {
  await page.waitForSelector(sel, { visible: true, timeout: 15000 });
  if (touch) await page.tap(sel); else await page.click(sel);
}

async function openPhoneApp(page, touch, L) {
  const phoneVis = await page.evaluate(() => { const b = document.getElementById('bPhone'); return !!b && b.getBoundingClientRect().width > 4; });
  if (!phoneVis && touch) {
    const moreVis = await page.evaluate(() => { const b = document.getElementById('qMore'); return !!b && b.getBoundingClientRect().width > 4; });
    if (moreVis) { await page.tap('#qMore'); await sleep(500); }
  }
  const phoneVis2 = await page.evaluate(() => { const b = document.getElementById('bPhone'); return !!b && b.getBoundingClientRect().width > 4; });
  if (phoneVis2) await clickVisible(page, '#bPhone', touch);
  else { await page.keyboard.press('KeyP'); }
  await sleep(600);
  let s = await st(page);
  for (let i = 0; i < 3 && !s.phoneOpen; i++) { // toque pode se perder sob carga: tenta de novo
    const pv = await page.evaluate(() => { const b = document.getElementById('bPhone'); if (!b || b.getBoundingClientRect().width < 4) return false; const r = b.getBoundingClientRect(); const t = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); return !!t && (t === b || b.contains(t)); });
    if (pv && touch) await page.tap('#bPhone'); else if (!touch) await page.click('#bPhone').catch(() => {});
    else await page.keyboard.press('KeyP');
    await sleep(800);
    s = await st(page);
  }
  ok(s.phoneOpen && s.paused, L + ' celular aberto (phoneOpen=' + s.phoneOpen + ', paused=' + s.paused + ')');
  await page.waitForSelector('#phBody .apps [data-p="voadores559"]', { visible: true, timeout: 15000 });
  await clickVisible(page, '#phBody .apps [data-p="voadores559"]', touch);
  await sleep(500);
  s = await st(page);
  ok(s.selOpen && !s.phoneOpen && s.phoneHidden, L + ' app 🚀 Voadores 2088 abre o seletor e fecha o celular');
  ok(!s.paused, L + ' após abrir o app pelo celular o jogo NÃO fica pausado (paused=' + s.paused + ')');
  return s;
}

async function pilotFromSelector(page, touch, L) {
  const sel = '#v559Sel .vCard button';
  await page.waitForSelector(sel, { visible: true, timeout: 15000 });
  const txt = await page.$eval(sel, b => b.textContent.trim());
  ok(txt === 'Pilotar', L + ' primeiro botão do seletor é "' + txt + '"');
  await clickVisible(page, sel, touch);
  await sleep(700);
}

// headless com SwiftShader roda em câmera lenta (G.t anda ~10x mais devagar): espera TEMPO DE JOGO, não tempo real
const gt = (page) => page.evaluate(() => window.MBD.nov().get('voadores559').G.t);
async function waitGame(page, secs, maxWall = 90000) {
  const t0 = await gt(page), w0 = Date.now();
  while (Date.now() - w0 < maxWall) { await sleep(200); if ((await gt(page)) - t0 >= secs) return true; }
  return false;
}
async function keyHold(page, code, secs) { await page.keyboard.down(code); await waitGame(page, secs); await page.keyboard.up(code); await waitGame(page, 0.3); }

async function stickDrag(page, stickId, dx, dy, secs) {
  const r = await page.$eval(stickId, el => { const b = el.getBoundingClientRect(); return { x: b.left + b.width / 2, y: b.top + b.height / 2, w: b.width }; });
  const ts = page.touchscreen;
  await ts.touchStart(r.x, r.y);
  const steps = 6;
  for (let i = 1; i <= steps; i++) { await ts.touchMove(r.x + dx * r.w * 0.36 * i / steps, r.y + dy * r.w * 0.36 * i / steps); await sleep(30); }
  await waitGame(page, secs);
  await ts.touchEnd();
  await waitGame(page, 0.3);
  await sleep(150);
}

(async () => {
  const browser = await puppeteer.launch({
    executablePath: '/usr/bin/google-chrome', headless: 'new',
    args: ['--no-sandbox', '--disable-dev-shm-usage', '--use-angle=swiftshader', '--use-gl=angle', '--enable-unsafe-swiftshader'],
  });
  const allErrs = [];
  try {
    for (const [w, h, touch, name] of VPS) {
      const L = '[' + name + ']';
      console.log('===== ' + name + ' ' + w + 'x' + h);
      const page = await browser.newPage();
      const perrs = [];
      page.on('pageerror', e => perrs.push(e.message));
      await page.setViewport({ width: w, height: h, isMobile: touch, hasTouch: touch, deviceScaleFactor: 1 });
      await startGame(page, touch);

      // ---------- 1. Fluxo do usuário: celular → 🚀 Voadores 2088 → Pilotar
      await openPhoneApp(page, touch, L);
      await pilotFromSelector(page, touch, L);
      let a = await st(page);
      ok(a.active, L + ' Pilotar coloca o jogador no carro voador (active=' + a.active + ')');
      ok(!a.paused, L + ' depois de Pilotar: G.paused === false (paused=' + a.paused + ')');
      await waitGame(page, 1.0);
      let b = await st(page);
      ok(b.t - a.t > 0.5, L + ' tela NÃO travada: quadros avançam (G.t +' + f1(b.t - a.t) + ' s)');
      if (touch) ok(b.ds, L + ' controles de toque do carro voador (dois analógicos) aparecem');

      // ---------- 2. Decolagem
      a = await st(page);
      if (touch) await stickDrag(page, '#ds534StickR', 0, -1, 2.6); else await keyHold(page, 'Space', 2.6);
      await sleep(300);
      b = await st(page);
      const climb = b.y - a.y;
      ok(climb > 15, L + ' decolagem com ' + (touch ? 'analógico direito para cima (toque real)' : 'Espaço') + ': altura ' + f1(a.y) + ' → ' + f1(b.y) + ' (+' + f1(climb) + ' m)');
      ok(camMoved(a, b) > 8, L + ' câmera acompanha a subida (' + f1(camMoved(a, b)) + ' m)');

      if (touch) {
        const reach = await page.evaluate(() => { const e = document.getElementById('ds534StickL'); const b = e.getBoundingClientRect(); const t = document.elementFromPoint(b.left + b.width / 2, b.top + b.height / 2); return { ok: !!t && (t === e || e.contains(t)), top: t ? (t.id || t.className) : null }; });
        ok(reach.ok, L + ' analógico esquerdo livre para o toque (elemento no centro: ' + reach.top + ')');
      }

      // ---------- 3. Voar para frente
      a = await st(page);
      if (touch) await stickDrag(page, '#ds534StickL', 0, -1, 2.4); else await keyHold(page, 'KeyW', 2.4);
      await sleep(300);
      b = await st(page);
      ok(horiz(a, b) > 15, L + ' avançar com ' + (touch ? 'analógico esquerdo' : 'W') + ': andou ' + f1(horiz(a, b)) + ' m na horizontal');
      ok(b.y > a.y - 6, L + ' continua no ar enquanto avança (altura ' + f1(b.y) + ')');

      // ---------- 4. Girar
      a = await st(page);
      if (touch) await stickDrag(page, '#ds534StickR', 1, 0, 0.9); else await keyHold(page, 'KeyD', 0.9);
      b = await st(page);
      let dh = Math.abs(b.h - a.h) % (Math.PI * 2); if (dh > Math.PI) dh = Math.PI * 2 - dh;
      ok(dh > 0.3, L + ' girar com ' + (touch ? 'analógico direito para o lado' : 'D') + ': mudou ' + f1(dh * 180 / Math.PI) + '°');

      // ---------- 5. Captura em voo
      if (name === 'desktop') await page.screenshot({ path: '/workspace/acdm80/neon-voo-desktop.png' });
      if (name === 'portrait') await page.screenshot({ path: '/workspace/acdm80/neon-voo-mobile.png' });
      if (name === 'landscape') await page.screenshot({ path: '/workspace/acdm80/neon-voo-mobile-landscape.png' });

      if (!touch) {
        // ---------- 6. R sobe, V desce sem gravar, H paira
        a = await st(page); await keyHold(page, 'KeyR', 1.5); b = await st(page);
        ok(b.y - a.y > 8, L + ' R sobe (+' + f1(b.y - a.y) + ' m)');
        a = await st(page); await keyHold(page, 'KeyV', 1.2); await sleep(300); b = await st(page);
        ok(a.y - b.y > 5, L + ' V desce (-' + f1(a.y - b.y) + ' m)');
        ok(!b.rec, L + ' V não começa a gravar vídeo');
        await page.keyboard.press('KeyH'); await sleep(200); b = await st(page);
        ok(b.hover, L + ' H liga o modo pairar');
        await page.keyboard.press('KeyH'); await sleep(200); b = await st(page);
        ok(!b.hover, L + ' H desliga o modo pairar');

        // ---------- 7. K não teleporta ao Circuito Plasma
        a = await st(page); await page.keyboard.press('KeyK'); await sleep(500); b = await st(page);
        ok(b.selOpen, L + ' K abre o seletor do carro voador');
        ok(horiz(a, b) < 3 && b.active, L + ' K NÃO teleporta para o Circuito Plasma (moveu ' + f1(horiz(a, b)) + ' m, active=' + b.active + ')');
        await page.keyboard.press('KeyK'); await sleep(500); b = await st(page);
        ok(!b.selOpen && b.active && !b.paused, L + ' K fecha o seletor e o jogo segue rodando');

        // ---------- 8. input.jump consumido
        await page.evaluate(() => { window.MBD.input.jump = true; });
        await sleep(400); b = await st(page);
        ok(!b.jump, L + ' input.jump é consumido pelo carro voador');

        // ---------- 9. F sai sem abrir foto/pausa
        await page.keyboard.press('KeyF'); await waitGame(page, 3); b = await st(page);
        ok(!b.active, L + ' F sai do carro voador');
        ok(!b.photo, L + ' F NÃO abre o modo foto');
        ok(!b.paused, L + ' depois de sair com F o jogo não fica pausado');
        a = b; await waitGame(page, 0.8); b = await st(page);
        ok(b.t - a.t > 0.4, L + ' depois de sair com F os quadros continuam avançando');
      } else {
        // sair pelo botão ↩ Sair do dual stick
        const exitSel = await page.evaluate(() => { const bs = [...document.querySelectorAll('#ds534Root button')].filter(x => /Sair/.test(x.textContent) && !x.hidden); if (!bs.length) return null; bs[0].id = bs[0].id || 'ds534ExitT580'; return '#' + bs[0].id; });
        if (exitSel) await page.tap(exitSel);
        await waitGame(page, 3); b = await st(page);
        ok(!!exitSel && !b.active && !b.paused, L + ' botão ↩ Sair sai do carro voador (active=' + b.active + ', paused=' + b.paused + ')');
      }

      // ---------- 10. Celular → app → fechar seletor com ✕ mantém o jogo rodando
      await sleep(1500);
      await openPhoneApp(page, touch, L + ' fechar');
      await clickVisible(page, '#v559Sel .vClose', touch);
      await sleep(600);
      a = await st(page); await waitGame(page, 0.8); b = await st(page);
      ok(!a.selOpen && !a.paused && b.t - a.t > 0.4, L + ' fechar o seletor com ✕: jogo continua rodando (paused=' + a.paused + ', G.t +' + f1(b.t - a.t) + ' s)');

      // ---------- 11. Celular → app → aba corridas → Correr
      await openPhoneApp(page, touch, L + ' correr');
      const raceTab = await page.evaluate(() => { const t = [...document.querySelectorAll('#v559Sel .vTab')].find(x => /Corrida/i.test(x.textContent)); if (t) { t.id = t.id || 'v559TabRacesT580'; return '#' + t.id; } return null; });
      if (raceTab) { await clickVisible(page, raceTab, touch); await sleep(400); }
      const correr = await page.evaluate(() => { const t = [...document.querySelectorAll('#v559Sel .vCard button')].find(x => x.textContent.trim() === 'Correr'); if (t) { t.id = 'v559CorrerT580'; return '#v559CorrerT580'; } return null; });
      ok(!!correr, L + ' aba de corridas tem botão Correr');
      if (correr) {
        await clickVisible(page, correr, touch); await sleep(800);
        a = await st(page); await waitGame(page, 0.8); b = await st(page);
        ok(a.active && a.race && !a.paused && b.t - a.t > 0.4, L + ' Correr inicia a corrida aérea sem pausar (active=' + a.active + ', race=' + a.race + ', paused=' + a.paused + ')');
        a = b;
        if (touch) await stickDrag(page, '#ds534StickR', 0, -1, 1.8); else await keyHold(page, 'Space', 1.8);
        if (touch) await stickDrag(page, '#ds534StickL', 0, -1, 1.5); else await keyHold(page, 'KeyW', 1.5);
        b = await st(page);
        ok(b.y - a.y > 5 || horiz(a, b) > 10, L + ' na corrida o carro voa (altura ' + f1(a.y) + ' → ' + f1(b.y) + ', andou ' + f1(horiz(a, b)) + ' m)');
        await page.evaluate(() => window.MBD.nov().get('voadores559').quitRace());
        await sleep(300);
        b = await st(page);
        if (b.active) await page.evaluate(() => window.MBD.nov().get('voadores559').exitCar());
        await waitGame(page, 3);
      }

      // ---------- 12. Convite perto do carro estacionado → 🚀 Pilotar
      await page.evaluate(() => {
        const V = window.MBD.nov().get('voadores559'), G = V.G, c = V.cars[0];
        G.player.x = c.padX + 4; G.player.z = c.padZ + 4; G.player.vx = 0; G.player.vz = 0;
        if (G.snapCam) G.snapCam();
      });
      let inv = false;
      for (let i = 0; i < 30 && !inv; i++) { await sleep(300); inv = await page.evaluate(() => { const e = document.getElementById('v559Invite'); return !!e && !e.hidden; }); }
      ok(inv, L + ' convite do carro voador estacionado aparece perto do pad');
      if (inv) {
        await clickVisible(page, '#v559Enter', touch); await sleep(800);
        a = await st(page);
        ok(a.active && !a.paused, L + ' convite 🚀 Pilotar entra no carro voador (active=' + a.active + ', paused=' + a.paused + ')');
        if (touch) await stickDrag(page, '#ds534StickR', 0, -1, 2.4); else await keyHold(page, 'Space', 2.4);
        await sleep(300); b = await st(page);
        ok(b.y - a.y > 12, L + ' pelo convite o carro decola (+' + f1(b.y - a.y) + ' m)');
        if (!touch) {
          await page.keyboard.press('KeyE'); await waitGame(page, 3); b = await st(page);
          ok(!b.active && !b.paused, L + ' E sai do carro voador');
        } else {
          await page.evaluate(() => window.MBD.nov().get('voadores559').exitCar()); await waitGame(page, 3);
        }
      }

      // ---------- 13. prancha não rouba o carro voador
      const pr = await page.evaluate(() => {
        const n = window.MBD.nov(), V = n.get('voadores559'), P = n.get('prancha517');
        if (!P) return 'sem prancha';
        V.enterCar(0, true); P.on = true;
        const d = P.drive(0.016, 0, 0, {}), c = P.cam(V.G.camera, 0.016);
        V.exitCar(); P.on = false;
        return { d, c };
      });
      ok(pr === 'sem prancha' || (pr.d === false && pr.c === false), L + ' prancha517 não assume controle/câmera com o carro voador ativo (' + JSON.stringify(pr) + ')');
      await sleep(1500);

      b = await st(page);
      ok(b.errs.length === 0, L + ' MBD.nov().errs vazio ' + JSON.stringify(b.errs));
      ok(perrs.length === 0, L + ' zero pageerror ' + JSON.stringify(perrs));
      allErrs.push(...perrs);
      await page.close();
    }
  } catch (e) {
    ok(false, 'exceção no teste: ' + (e && e.stack || e));
  } finally {
    await browser.close();
  }
  console.log('\nRESULTADO: ' + (fails.length ? fails.length + ' falha(s)' : 'tudo OK'));
  for (const f of fails) console.log('  - ' + f);
  process.exit(fails.length ? 1 : 0);
})();
