// t559: 10 carros voadores futuristas + 15 corridas aéreas (EXCLUSIVO Neon Distrito 2088)
// Uso: PORT=8972 node test/t559.js   |   SHOTS=1 PORT=8972 node test/t559.js
const puppeteer = require('puppeteer-core');
const fs = require('fs');
const path = require('path');

const PORT = process.env.PORT || 8972;
const SHOTS = process.env.SHOTS || '';
const VPS = [[1280, 720, false, 'desktop'], [844, 390, true, 'landscape'], [390, 844, true, 'portrait']];
const sleep = ms => new Promise(r => setTimeout(r, ms));
const fails = [];
const ok = (c, m) => { console.log((c ? 'OK   ' : 'FAIL ') + m); if (!c) fails.push(m); };

const root = path.join(__dirname, '..');
const rd = f => fs.readFileSync(path.join(root, 'src', f), 'utf8');

// ---------- 1. Checagens estáticas de segurança, desempenho e integração
const s = rd('voadores559.js'), s483 = rd('t483.js'), s534 = rd('dualstick534.js');
const s544 = rd('tela544.js'), s543 = rd('sair543.js'), s557 = rd('solara557.js');
const idxHtml = fs.readFileSync(path.join(root, 'index.html'), 'utf8');

ok(!/\.\s*(?:innerHTML|outerHTML)\s*=|insertAdjacentHTML\s*\(|document\.write\s*\(/.test(s), 'segurança: zero innerHTML/outerHTML/insertAdjacentHTML em src/voadores559.js');
ok(!/\beval\s*\(|new\s+Function\s*\(/.test(s), 'segurança: zero eval/new Function');
ok(!/requestAnimationFrame/.test(s), 'fluidez: sem rAF próprio');
ok(!/PointLight|SpotLight/.test(s), 'fluidez: sem luzes dinâmicas');
ok(/InstancedMesh/.test(s), 'desempenho: usa InstancedMesh');
ok(s483.includes("['voadores559', './voadores559.js', 'Voadores559']"), 'lazy-load: voadores559 registrado em src/t483.js');
ok(!/voadores559/.test(idxHtml), 'lazy-load: 0 KB no index.html inicial');
ok(s534.includes("'voador559'"), 'controles: dualstick534.js integrado ao modo voador559');
ok(s544.includes('#v559Hud') && s543.includes('#v559Hud') && s557.includes('#v559Hud'), 'obstáculos: painéis v559 registrados em tela544, sair543 e solara557');
ok(s557.includes('15 corridas exclusivas de carros voadores futuristas') && s557.includes('10 novos carros voadores futuristas'), 'Solara IA: respostas Neon atualizadas para carros voadores e 15 corridas');
ok(!/carros voadores futuristas/.test((s557.match(/id:\s*'corridas'[\s\S]*?solara:\s*'([^']+)'/) || ['', ''])[1]), 'Solara IA: resposta Solara Bay de corridas preservada');
ok(fs.existsSync(path.join(root, 'assets/solara/qa/corridas-neon.mp3')) && fs.statSync(path.join(root, 'assets/solara/qa/corridas-neon.mp3')).size > 10000, 'áudio Solara: corridas-neon.mp3 gerado');
ok(fs.existsSync(path.join(root, 'assets/solara/qa/veiculos-neon.mp3')) && fs.statSync(path.join(root, 'assets/solara/qa/veiculos-neon.mp3')).size > 10000, 'áudio Solara: veiculos-neon.mp3 gerado');

async function startGame(page, touch) {
  await page.evaluateOnNewDocument(() => { try { localStorage.setItem('nd-casa-v1', JSON.stringify({ intro: true, visits: 1 })); } catch (e) {} });
  await page.goto('http://127.0.0.1:' + PORT + '/?q=low', { waitUntil: 'load', timeout: 120000 });
  const title = await page.title();
  ok(/neon/i.test(title), 'título confirma Neon Distrito (' + title + ')');
  await page.waitForFunction('window.MBD_READY === true', { timeout: 120000 });
  await sleep(400);
  if (touch) await page.tap('#play'); else await page.click('#play');
  await page.waitForFunction(() => { const n = window.MBD && window.MBD.nov && window.MBD.nov(); return !!(n && n.get('voadores559')); }, { timeout: 120000, polling: 250 });
  await page.evaluate(() => {
    for (const b of document.querySelectorAll('#solara553Card button')) {
      if (/[×x✕]/i.test(b.textContent) || /fechar/i.test(b.getAttribute('aria-label') || b.title || '')) { b.click(); break; }
    }
  });
  await sleep(400);
}

async function checkOverlaps(page, label) {
  const res = await page.evaluate(() => {
    const vis = (e) => {
      if (!e || !e.isConnected || e.hidden) return false;
      const cs = getComputedStyle(e);
      if (cs.display === 'none' || cs.visibility === 'hidden' || parseFloat(cs.opacity) < 0.05) return false;
      const r = e.getBoundingClientRect();
      return r.width > 4 && r.height > 4;
    };
    const vEls = ['#v559Invite', '#v559Hud', '#v559Result'].map(s => document.querySelector(s)).filter(vis);
    const dsEls = Array.from(document.querySelectorAll('#ds534Root button, #ds534Root .ds534Pad')).filter(vis);
    const others = Array.from(document.querySelectorAll('#hud button, #sair543, #fs544, #topR, #mapw, #solara553Card, #adCard, #fm529Toast')).filter(vis);
    const hits = [];
    const hit = (a, b) => Math.min(a.right, b.right) - Math.max(a.left, b.left) > 3 && Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top) > 3;
    for (const ve of vEls) {
      const vr = ve.getBoundingClientRect();
      for (const oe of others.concat(dsEls)) {
        if (oe === ve || ve.contains(oe) || oe.contains(ve)) continue;
        const or = oe.getBoundingClientRect();
        if (hit(vr, or)) hits.push((ve.id || ve.className) + ' x ' + (oe.id || oe.className));
      }
    }
    return hits;
  });
  ok(res.length === 0, 'sem sobreposição HUD (' + label + ')' + (res.length ? ': ' + res.join(', ') : ''));
}

(async () => {
  const browser = await puppeteer.launch({
    executablePath: '/usr/bin/google-chrome',
    headless: 'new',
    args: ['--no-sandbox', '--disable-dev-shm-usage', '--use-angle=swiftshader', '--use-gl=angle', '--enable-unsafe-swiftshader'],
  });
  const errs = [];
  try {
    const page = await browser.newPage();
    page.on('pageerror', e => errs.push('pageerror: ' + e.message));
    page.on('console', m => { if (m.type() === 'error' && !/favicon|suno\.com|aguia-solar-som|ERR_/.test(m.text())) errs.push('console: ' + m.text()); });

    await page.setViewport({ width: 1280, height: 720, isMobile: false, hasTouch: false });
    await startGame(page, false);

    // ---------- 2. Testar todos os 10 carros voadores + chamas + manobras + saída chão/ar
    const carReport = await page.evaluate(() => {
      const V = window.MBD.nov().get('voadores559'), G = V.G;
      const out = { count: V.cars.length, carsOk: 0, failures: [] };
      for (let i = 0; i < V.cars.length; i++) {
        V.enterCar(i, false);
        if (!V.active || V.carIdx !== i) { out.failures.push('enter ' + i); continue; }
        const y0 = V.craft.y;
        V.keys.up = true;
        for (let k = 0; k < 20; k++) V.drive(0.04, 0, 0, { jump: true });
        const fClimb = V.getFlameState();
        const y1 = V.craft.y;
        V.keys.up = false;

        for (let k = 0; k < 15; k++) V.drive(0.04, 0, 1, {});
        const fFwd = V.getFlameState();
        const spdFwd = Math.hypot(V.craft.vx, V.craft.vz);

        V.triggerManeuver('turbo');
        for (let k = 0; k < 8; k++) V.drive(0.04, 0, 1, {});
        const fTurbo = V.getFlameState();
        V.craft.turboT = 0; V.keys.turbo = false;

        V.craft.hover = true;
        for (let k = 0; k < 25; k++) V.drive(0.04, 0, 0, {});
        const fHover = V.getFlameState();
        V.craft.hover = false;

        let manOk = true;
        for (const m of ['loop', 'roll', 'spin360']) {
          V.triggerManeuver(m);
          if (!V.craft.maneuver || V.craft.maneuver.type !== m) manOk = false;
          for (let k = 0; k < 30; k++) V.drive(0.04, 0, 0.2, {});
        }

        V.keys.down = true;
        for (let k = 0; k < 60 && V.craft.y > V.cars[i].padY + 2; k++) V.drive(0.04, 0, 0, {});
        V.keys.down = false;
        V.exitCar();
        const groundOut = !V.active && (!G.bail || !G.bail.mode);

        V.enterCar(i, false);
        V.keys.up = true;
        for (let k = 0; k < 45; k++) V.drive(0.04, 0, 0, { jump: true });
        V.keys.up = false;
        V.exitCar();
        const airOut = !V.active && G.bail && G.bail.mode === 'fall';
        if (G.bail) G.bail.cancel();

        const good = y1 > y0 + 2 && fClimb.underActive && !fClimb.rearActive
          && spdFwd > 8 && fFwd.rearActive && !fFwd.turboBoost
          && fTurbo.rearActive && fTurbo.turboBoost && fTurbo.rearScale > fFwd.rearScale
          && !fHover.underActive && !fHover.rearActive
          && manOk && groundOut && airOut;
        if (good) out.carsOk++;
        else out.failures.push({ i, name: V.cars[i].name });
      }
      return out;
    });
    ok(carReport.count === 10 && carReport.carsOk === 10, '10/10 carros voadores: entrar, subir, frente, turbo, chamas, hover, loop/roll/360, saída chão & paraquedas (' + carReport.carsOk + '/10)');

    // ---------- 3. Folga matemática (argolas, segmentos retos entre argolas e tráfego IA por 120s)
    const clearance = await page.evaluate(() => {
      const V = window.MBD.nov().get('voadores559');
      const staticChk = V.checkClearance();
      let trafficHits120s = 0;
      const prev = V.trafficAgents.map(a => [a.x, a.z]);
      const dist = new Array(V.trafficAgents.length).fill(0);
      for (let step = 0; step < 2400; step++) {
        V._updateTraffic(0.05, V.G.camera);
        for (let i = 0; i < V.trafficAgents.length; i++) {
          const a = V.trafficAgents[i];
          dist[i] += Math.hypot(a.x - prev[i][0], a.z - prev[i][1]);
          prev[i][0] = a.x; prev[i][1] = a.z;
        }
        if (step % 10 === 0) trafficHits120s += V.checkClearance().trafficHits;
      }
      const moved = dist.filter(d => d > 500).length;
      return { ringHits: staticChk.ringHits, segHits: staticChk.segHits, trafficHits120s, count: V.trafficAgents.length, moved };
    });
    ok(clearance.ringHits === 0 && clearance.segHits === 0, 'folga das 15 corridas: 0 argolas e 0 segmentos retos cruzando prédios/torres/ponte (rings=' + clearance.ringHits + ', segs=' + clearance.segHits + ')');
    ok(clearance.count === 24 && clearance.moved === 24 && clearance.trafficHits120s === 0, 'tráfego aéreo IA (120s simulados): ' + clearance.moved + '/24 percorreram >500m e ' + clearance.trafficHits120s + ' colisões com prédios/torres/ponte');

    // ---------- 4. VOO REAL COM AUTOPILOTO DE INPUTS (ZERO escrita em V.craft.x/y/z) em TODAS as 15 corridas
    const flightReport = await page.evaluate(() => {
      const V = window.MBD.nov().get('voadores559');
      const getMoney = () => parseInt((document.getElementById('money')?.textContent || '0').replace(/\D/g, ''), 10) || 0;
      const normAng = a => { while (a > Math.PI) a -= Math.PI * 2; while (a < -Math.PI) a += Math.PI * 2; return a; };
      const flyAutopilot = (raceIdx, opts = {}) => {
        const money0 = getMoney();
        const paid0 = V.stats.prizesPaid;
        V.startRace(raceIdx);
        const R = V.race;
        if (opts.doManeuver) V.triggerManeuver('loop');
        let stuckSec = 0, prevX = V.craft.x, prevZ = V.craft.z;
        const dt = 0.04;
        const maxSteps = opts.maxSteps || 6500;
        for (let step = 0; step < maxSteps && !R.done; step++) {
          if (opts.waitRivals && R.rivals.filter(rv => rv.done).length < opts.waitRivals) {
            V.craft.hover = true;
            V.drive(dt, 0, 0, {});
            V._updateRace(dt);
            continue;
          }
          V.craft.hover = false;
          const tgt = R.wps[R.nextWp];
          const dx = tgt[0] - V.craft.x, dy = tgt[1] - V.craft.y, dz = tgt[2] - V.craft.z;
          const desiredH = Math.atan2(dx, dz);
          const diff = normAng(desiredH - V.craft.h);
          const mx = Math.max(-1, Math.min(1, -diff * 2.2));
          const baseThr = opts.throttle != null ? opts.throttle : 1.0;
          const my = Math.abs(diff) < 0.7 ? baseThr : Math.min(baseThr, 0.45);
          V.keys.up = dy > 2.0;
          V.keys.down = dy < -2.0;
          if (opts.turboEvery ? (step % opts.turboEvery === 0 && Math.abs(diff) < 0.35) : (opts.turbo !== false && Math.abs(diff) < 0.35 && V.craft.turboT <= 0.1)) V.triggerManeuver('turbo');
          V.drive(dt, mx, my, { jump: V.keys.up });
          V._updateRace(dt);
          if (step > 0 && step % 25 === 0) {
            if (Math.hypot(V.craft.x - prevX, V.craft.z - prevZ) < 1.0 && !opts.waitRivals) stuckSec += 1.0;
            prevX = V.craft.x; prevZ = V.craft.z;
          }
        }
        V.keys.up = false; V.keys.down = false; V.craft.turboT = 0; V.craft.hover = false;
        const money1 = getMoney();
        const paid1 = V.stats.prizesPaid;
        V._finishRace();
        const money2 = getMoney();
        const paid2 = V.stats.prizesPaid;
        const expectedBase = R.place <= 3 ? R.def.prizes[R.place - 1] : 180;
        const out = {
          id: R.def.id, name: R.def.name, done: R.done, place: R.place,
          rings: (R.lap * R.wps.length + R.nextWp) + '/' + (R.totalLaps * R.wps.length),
          time: +(R.elapsed).toFixed(1),
          stuckSec,
          rivalsDone: R.rivals.filter(rv => rv.done).length,
          maneuverBonus: R.maneuverBonus,
          expectedBase,
          expectedPrize: expectedBase + R.maneuverBonus,
          resultBase: R.result ? R.result.basePrize : -1,
          resultTotal: R.result ? R.result.totalPrize : -1,
          actualPaid: money1 - money0,
          paidOnce: paid1 === paid0 + 1 && paid2 === paid1 && money2 === money1,
          rec: V.progress.races[R.def.id] || null,
        };
        V._cleanupRace();
        V.resEl.hidden = true;
        out.clean = !V.race && !V.raceGroup && V.hudEl.hidden;
        return out;
      };

      const runs = [];
      for (let i = 0; i < V.races.length; i++) {
        runs.push(flyAutopilot(i, { doManeuver: i === 0, turbo: true }));
      }
      const p1 = flyAutopilot(0, { turbo: true });
      const p2 = flyAutopilot(0, { turbo: false, throttle: 1.0, turboEvery: 150 }); // ~58 m/s -> perde do rival 2 (64), vence rivais 0 (42) e 1 (53) => 2º!
      const p3 = flyAutopilot(0, { turbo: false, throttle: 0.80 }); // ~45 m/s -> perde dos rivais 1 e 2, vence rival 0 => 3º!
      const p4 = flyAutopilot(0, { waitRivals: 3, turbo: true });   // parado até os 3 rivais terminarem => 4º!

      const moneyBeforeQuit = getMoney();
      V.startRace(0);
      V.quitRace();
      const quitOk = !V.race && !V.raceGroup && V.hudEl.hidden && getMoney() === moneyBeforeQuit;

      const savedBefore = localStorage.getItem('voadores559_v1');
      const obj = JSON.parse(savedBefore);
      obj.wins = 99999;
      localStorage.setItem('voadores559_v1', JSON.stringify(obj));
      const reloaded = V.reloadProgress();
      const tamperRejected = reloaded.tamperRejected === true && reloaded.wins === 0;
      localStorage.setItem('voadores559_v1', savedBefore);
      V.reloadProgress();

      return { runs, places: { p1, p2, p3, p4 }, quitOk, tamperRejected };
    });

    let allFlownOk = true;
    for (const r of flightReport.runs) {
      const good = r.done && r.time >= 40 && r.time <= 110 && r.resultTotal === r.expectedPrize && r.actualPaid >= r.expectedPrize && r.paidOnce && r.rec && r.clean && r.stuckSec === 0;
      if (!good) allFlownOk = false;
      console.log('INFO voo-real ' + r.id + ' (' + r.name + '): done=' + r.done + ' place=' + r.place + 'º rings=' + r.rings + ' time=' + r.time + 's stuck=' + r.stuckSec + 's premio=$' + r.resultTotal + ' ganhoTotal=$' + r.actualPaid);
    }
    ok(allFlownOk && flightReport.runs.length === 15, '15/15 corridas voadas do início ao fim com inputs reais (40-110s, 0 escrita de posição, 0 travamentos, prêmio exato 1x, recorde salvo e limpeza)');

    const pl = flightReport.places;
    ok(pl.p1.done && pl.p1.place === 1 && pl.p1.resultBase === pl.p1.expectedBase && pl.p1.actualPaid >= pl.p1.expectedPrize, 'competição real 1º lugar: venceu rivais · prêmio=$' + pl.p1.resultTotal + ' (ganho c/ fama=$' + pl.p1.actualPaid + ')');
    ok(pl.p2.done && pl.p2.place === 2 && pl.p2.resultBase === pl.p2.expectedBase && pl.p2.actualPaid >= pl.p2.expectedPrize, 'competição real 2º lugar: 1 rival terminou antes · prêmio=$' + pl.p2.resultTotal + ' (ganho c/ fama=$' + pl.p2.actualPaid + ')');
    ok(pl.p3.done && pl.p3.place === 3 && pl.p3.resultBase === pl.p3.expectedBase && pl.p3.actualPaid >= pl.p3.expectedPrize, 'competição real 3º lugar: 2 rivais terminaram antes · prêmio=$' + pl.p3.resultTotal + ' (ganho c/ fama=$' + pl.p3.actualPaid + ')');
    ok(pl.p4.done && pl.p4.place === 4 && pl.p4.rivalsDone === 3 && pl.p4.resultBase === 180 && pl.p4.actualPaid >= pl.p4.expectedPrize, 'competição real 4º lugar: jogador parado perdeu p/ 3 rivais · prêmio=$' + pl.p4.resultTotal + ' (ganho c/ fama=$' + pl.p4.actualPaid + ')');
    ok(flightReport.quitOk, 'corrida: desistir remove cenário/HUD sem pagar prêmio');
    ok(flightReport.tamperRejected, 'segurança: save adulterado rejeitado pela assinatura FNV-1a');

    // ---------- 5. Screenshots honestos durante jogo real com câmera normal do jogo (ZERO camOverride, ZERO ocultar DOM)
    if (SHOTS) {
      fs.mkdirSync('/workspace/t495/email', { recursive: true });
      await page.evaluate(() => {
        const V = window.MBD.nov().get('voadores559'), G = V.G;
        if (G.env) { G.env.hour = 17.6; G.env.rain = 0; }
        V.enterCar(1, false);
        V.keys.up = true; V.triggerManeuver('turbo');
        for (let k = 0; k < 28; k++) V.drive(0.035, 0, 1, { jump: true });
        if (G.camera) { V._snapCam = true; V.cam(G.camera, 0.016); }
      });
      await sleep(220);
      await page.screenshot({ path: '/workspace/t495/email/192-carro-voador-2088.png' });

      const d558Vis = await page.evaluate(() => { const e = document.getElementById('d558Hud'); return !!e && getComputedStyle(e).display !== 'none'; });
      ok(!d558Vis, 'HUD: #d558Hud oculto quando não há corrida de drift');
      await page.evaluate(() => {
        const V = window.MBD.nov().get('voadores559'), G = V.G;
        V.keys.up = false; V.craft.turboT = 0;
        V.startRace(0);
        for (let k = 0; k < 24; k++) { V.drive(0.035, 0, 0.65, {}); V._updateRace(0.035); }
        if (G.camera) { V._snapCam = true; V.cam(G.camera, 0.016); V._updateRace(0.001); }
      });
      await sleep(220);
      await page.screenshot({ path: '/workspace/t495/email/192-corrida-voadora-2088.png' });
      await page.evaluate(() => { const V = window.MBD.nov().get('voadores559'); V.quitRace(); V.exitCar(); });
    }

    // ---------- 6. Checagem de sobreposição nos 3 viewports (desktop, landscape, portrait)
    await checkOverlaps(page, 'desktop a pé');
    await page.evaluate(() => { const V = window.MBD.nov().get('voadores559'); V.enterCar(1, false); V.startRace(2); });
    await sleep(300);
    await checkOverlaps(page, 'desktop voando + corrida');
    await page.evaluate(() => { const V = window.MBD.nov().get('voadores559'); V.quitRace(); V.exitCar(); });
    await page.close();

    for (const [w, h, touch, name] of VPS.slice(1)) {
      const vpPage = await browser.newPage();
      vpPage.on('pageerror', e => errs.push(name + ' pageerror: ' + e.message));
      vpPage.on('console', m => { if (m.type() === 'error' && !/favicon|suno\.com|aguia-solar-som|ERR_/.test(m.text())) errs.push(name + ' console: ' + m.text()); });
      await vpPage.setViewport({ width: w, height: h, isMobile: touch, hasTouch: touch, deviceScaleFactor: 1 });
      await startGame(vpPage, touch);
      await checkOverlaps(vpPage, name + ' a pé');
      await vpPage.evaluate(() => { const V = window.MBD.nov().get('voadores559'); V.enterCar(1, false); V.startRace(2); });
      await sleep(350);
      await checkOverlaps(vpPage, name + ' voando + corrida');
      await vpPage.evaluate(() => { const V = window.MBD.nov().get('voadores559'); V.quitRace(); V.exitCar(); });
      await vpPage.close();
    }

    ok(errs.length === 0, 'zero erros de console/página (errs: ' + JSON.stringify(errs) + ')');
  } finally {
    await browser.close();
  }
  console.log('\nRESUMO t559: ' + (fails.length === 0 ? 'ALL PASS' : fails.length + ' FAIL(s): ' + fails.join(' | ')));
  process.exit(fails.length === 0 ? 0 : 1);
})();
