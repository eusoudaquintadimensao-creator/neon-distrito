// t594 (ACDM-86): 9 torres luxuosas da Baía de Plasma — arquitetura 3D, interiores iluminados (interior mapping/parallax/LOD), neon calibrado.
// Uso: PORT=8972 NODE_PATH=/workspace/miami-test/node_modules nice -n 19 node test/t594.js
const puppeteer = require('puppeteer-core');
const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');
const PORT = process.env.PORT || 8972;
const OUT = process.env.OUT || '/workspace/acdm86';
const sleep = ms => new Promise(r => setTimeout(r, ms));
const fails = []; let oks = 0;
const ok = (c, m) => { console.log((c ? 'OK   ' : 'FAIL ') + m); if (c) oks++; else fails.push(m); };
const J = (o) => JSON.stringify(o);
const root = path.join(__dirname, '..');

// ---------------- auditoria estática
const lx = fs.readFileSync(path.join(root, 'src', 'torresluxo594.js'), 'utf8');
const lxCode = lx.replace(/\/\/.*$/gm, '').replace(/\/\*[\s\S]*?\*\//g, '');
const t483 = fs.readFileSync(path.join(root, 'src', 't483.js'), 'utf8');
const idx = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const main = fs.readFileSync(path.join(root, 'src', 'main.js'), 'utf8');
ok(/torresluxo594/.test(t483), 'lazy-load: torresluxo594 registrado na central t483');
ok(!/torresluxo594|t594/.test(idx) && !/torresluxo594/.test(main), 'orçamento: index.html sem novos scripts (0 KB inicial extra)');
ok(!/innerHTML|outerHTML|insertAdjacentHTML|document\.write/.test(lxCode), 'segurança: sem innerHTML/outerHTML/insertAdjacentHTML');
ok(!/\beval\s*\(|new\s+Function\s*\(/.test(lxCode), 'segurança: sem eval/new Function');
ok(!/https?:\/\/|\bfetch\s*\(|XMLHttpRequest|WebSocket|sendBeacon|importScripts/.test(lxCode), 'segurança: sem URLs/rede externa');
ok(!/ferrari|lamborghini|porsche|gucci|rolex|burj|khalifa|dubai|trump|nike|adidas|apple|tesla|marvel|disney/i.test(lxCode), 'segurança: sem marcas protegidas');
ok(/lxRoom/.test(lx) && /lxLod/.test(lx) && /lxNearFade/.test(lx), 'interiores: interior mapping com parallax e LOD por distância');
ok(/makeFrameShell/.test(lx) && /addBalconies/.test(lx) && /InstancedMesh/.test(lx), 'arquitetura: molduras metálicas 3D e varandas em InstancedMesh');
ok(/tuneNeon/.test(lx), 'neon: calibração presente');
ok(/lxSfw|lxSharp/.test(lx), 'anti-moiré: filtragem por fwidth nas molduras');

const TOWERS = [[-360, -668], [-476, -776], [-398, -782], [-320, -776], [-242, -782], [-446, -862], [-366, -868], [-286, -862], [-206, -866]];
const VIEWS = {
  longe: [[-340, 900, -380], [-340, 0, -830]],
  heli: [[-405, 190, -640], [-380, 130, -800]],
  carro: [[-300, 14, -690], [-330, 80, -800]],
  pe: [[-330, 2.4, -712], [-300, 45, -790]],
};
const VPS = [[1280, 720, false, 'desktop'], [390, 844, true, 'mobile-retrato'], [844, 390, true, 'mobile-paisagem']];

function pixStats(file) {
  const py = 'import sys,json\nfrom PIL import Image\nim=Image.open(sys.argv[1]).convert("RGB")\nw,h=im.size\nim=im.crop((int(w*0.15),int(h*0.1),int(w*0.85),int(h*0.9)))\npx=list(im.getdata())\nn=len(px)\nwarm=sum(1 for r,g,b in px if r>150 and r>b+25 and g>110)\nbright=sum(1 for r,g,b in px if r+g+b>560)\nlum=[(r*3+g*6+b)/10 for r,g,b in px]\nm=sum(lum)/n\nsd=(sum((x-m)**2 for x in lum)/n)**0.5\nprint(json.dumps({"warm":round(warm/n,4),"bright":round(bright/n,4),"sd":round(sd,1),"mean":round(m,1)}))';
  return JSON.parse(execFileSync('python3', ['-c', py, file]).toString());
}

(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const b = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', headless: 'new', protocolTimeout: 1800000, args: ['--no-sandbox', '--disable-dev-shm-usage', '--use-angle=swiftshader', '--use-gl=angle', '--enable-unsafe-swiftshader', '--enable-precise-memory-info'] });
  const page = await b.newPage(); page.setDefaultNavigationTimeout(900000); page.setDefaultTimeout(900000);
  const errs = []; const http = []; const reqs = []; let played = false;
  page.on('request', r => { if (/torresluxo594\.js/.test(r.url())) reqs.push(played ? 'depois' : 'antes'); });
  page.on('response', r => { if (r.status() >= 400) http.push(r.status() + ' ' + r.url().replace(/^http:\/\/[^/]+/, '')); });
  page.on('pageerror', e => { errs.push(e.message); console.log('PAGEERR', e.message); });
  page.on('console', m => { if (m.type() === 'error' && !/favicon/.test(m.text())) { errs.push(m.text()); console.log('CONSOLE', m.text()); } });
  await page.evaluateOnNewDocument(() => { try { localStorage.setItem('nd-casa-v1', JSON.stringify({ intro: true, visits: 1 })); } catch (e) {} });
  const ev = (f, ...a) => page.evaluate(f, ...a);

  const setView = async (v, hide) => {
    await ev((v, hide) => {
      const N = MBD.nov();
      if (!window._camHook) { window._camHook = true; for (const k in N.parts) { const p = N.parts[k]; if (p && typeof p.cam === 'function') { const o = p.cam.bind(p); p.cam = (c) => { const rr = o(c); const v = window._view; if (v) { c.position.set(v[0][0], v[0][1], v[0][2]); c.lookAt(v[1][0], v[1][1], v[1][2]); c.updateMatrixWorld(); } return v ? true : rr; }; } } }
      window._view = v;
      let st = document.getElementById('hidecss');
      if (hide && !st) { st = document.createElement('style'); st.id = 'hidecss'; st.textContent = 'body > *:not(canvas), body > *:not(canvas) *{visibility:hidden!important}'; document.head.appendChild(st); }
      if (!hide && st) st.remove();
      MBD.setHour(21.5);
      MBD.sim(3, 1 / 30);
    }, v, hide);
    await sleep(1200);
    await ev(() => MBD.sim(2, 1 / 30));
    await sleep(500);
  };

  for (const [w, h, mob, name] of VPS) {
    const L = name + ' ' + w + 'x' + h; const e0 = errs.length, h0 = http.length;
    played = false;
    await page.setViewport({ width: w, height: h, isMobile: mob, hasTouch: mob, deviceScaleFactor: 1 });
    await page.goto('http://127.0.0.1:' + PORT + '/?q=' + (mob ? 'low' : 'medium'), { waitUntil: 'load' });
    await page.waitForFunction('window.MBD_READY === true', { timeout: 1500000 });
    await sleep(1500);
    ok(reqs.filter(x => x === 'antes').length === 0, L + ' 0 pedidos de torresluxo594.js antes de Jogar (0 KB inicial)');
    await ev(() => { MBD.home().data.intro = true; document.getElementById('play').click(); });
    played = true;
    await page.waitForFunction('MBD.nov() && MBD.nov().loaded', { timeout: 1500000 });
    try { await page.waitForFunction(() => { const L = MBD.nov().get('torresluxo594'); return L && L.built; }, { timeout: 300000 }); } catch (e) { console.log('  … torresluxo594 não construiu em 300 s'); }
    await sleep(3000);

    const st = await ev(() => {
      const N = MBD.nov(); const Lx = N.get('torresluxo594'); const T8 = N.get('torres2088'); const T5 = N.get('torre524');
      const insp = Lx ? Lx.inspect() : null;
      const patched = Lx ? Lx.facades.filter(f => f.material.customProgramCacheKey && /torresluxo594/.test(f.material.customProgramCacheKey())).length : 0;
      const rooms = Lx ? Lx.facades.filter(f => { const s = f.material.userData && f.material.userData.shader; return !s || s.fragmentShader.includes('lxRoom'); }).length : 0;
      const shellOk = Lx ? Lx.shells.filter(s => s.isMesh && s.parent).length : 0;
      const balcOk = Lx ? Lx.balconies.filter(s => s.isInstancedMesh && s.count > 0).length : 0;
      const neon = Lx ? Lx.neon.map(e => { const c = e.m.color; return { halo: e.halo, op: +e.m.opacity.toFixed(3), mx: +Math.max(c.r, c.g, c.b).toFixed(3), orig: e.m.userData.lxNeon ? +Math.max(e.m.userData.lxNeon.color.r, e.m.userData.lxNeon.color.g, e.m.userData.lxNeon.color.b).toFixed(3) : null }; }) : [];
      return { insp, patched, rooms, shellOk, balcOk, t8: T8 && T8.towers ? T8.towers.length : 0, t5: !!T5, neonN: neon.length, neon, novErrs: N.errs.slice(), title: document.title };
    });
    ok(/Neon Distrito/.test(st.title), L + ' título: ' + st.title);
    ok(st.t8 === 8 && st.t5, L + ' 8 Torres 2088 + Torre Nexus presentes ' + J([st.t8, st.t5]));
    ok(st.insp && st.insp.built && !st.insp.err && st.insp.torres === 9 && st.insp.fachadas === 9, L + ' torresluxo594 aplicado nas 9 torres ' + J(st.insp));
    ok(st.patched === 9 && st.rooms === 9, L + ' 9 fachadas com shader de interiores iluminados ' + J([st.patched, st.rooms]));
    ok(st.shellOk === 9, L + ' 9 cascas de molduras metálicas champagne/douradas ' + J(st.shellOk));
    ok(st.balcOk >= 9 && st.insp && st.insp.varandas > 0, L + ' varandas 3D nas torres ' + J([st.balcOk, st.insp && st.insp.varandas]));
    const neonOk = st.neonN > 0 && st.neon.every(n => n.halo ? n.op <= 1 : (n.orig === null || n.mx <= n.orig * 0.81 + 0.001));
    ok(neonOk, L + ' neon calibrado (contido, sem estourar) em ' + st.neonN + ' materiais ' + J(st.neon.slice(0, 3)));
    ok(st.novErrs.length === 0, L + ' central lazy sem erros ' + J(st.novErrs.slice(0, 3)));

    // longe: 9 torres no enquadramento
    await setView(VIEWS.longe, true);
    const far = await ev((TW) => {
      const G = MBD.nov().get('re513').G; const c = G.camera; const Lx = MBD.nov().get('torresluxo594');
      c.updateMatrixWorld();
      const V = c.matrixWorldInverse, P = c.projectionMatrix;
      c.updateMatrixWorld(true); c.matrixWorldInverse.copy(c.matrixWorld).invert();
      const proj = (x, y, z) => { const v = new c.position.constructor(x, y, z); const d = v.distanceTo(c.position); v.applyMatrix4(c.matrixWorldInverse).applyMatrix4(c.projectionMatrix); return [+v.x.toFixed(3), +v.y.toFixed(3), +v.z.toFixed(4), Math.round(d)]; };
      const pts = TW.map(([x, z]) => proj(x, 160, z));
      const inView = pts.filter(p => Math.abs(p[0]) <= 1.05 && Math.abs(p[1]) <= 1.05 && p[2] > -1 && p[2] <= 1.0001 && p[3] < c.far).length;
      const cp = c.position;
      const d = Lx.facades.map(f => f.getWorldPosition(new c.position.constructor()).distanceTo(cp));
      return { fov: [c.fov, c.near, c.far, c.type, c.aspect], inView, pts, shellsVis: Lx.shells.filter(s => s.visible).length, minD: Math.round(Math.min(...d)), cam: cp.toArray().map(Math.round) };
    }, TOWERS);
    ok(far.inView === 9, L + ' vista de longe (aérea): as 9 torres dentro do enquadramento ' + J([far.inView, far.cam, far.pts.slice(0,3), far.fov]));
    const fFar = path.join(OUT, 't594-' + name + '-longe.png');
    await page.screenshot({ path: fFar });
    if (name === 'desktop') fs.copyFileSync(fFar, path.join(OUT, 'prova-1-geral-9-torres.png'));

    // perto: helicóptero/aéreo
    await ev(() => { const G = MBD.nov().get('re513').G; if (G.heli) { G.heli.place(-405, -640, 0); if (G.enterCar) G.enterCar(G.heli); } });
    await setView(VIEWS.heli, true);
    const heli = await ev(() => { const G = MBD.nov().get('re513').G; const Lx = MBD.nov().get('torresluxo594'); return { veh: G.player.vehicle ? G.player.vehicle.type : null, shellsVis: Lx.shells.filter(s => s.visible).length, balcVis: Lx.balconies.filter(s => s.visible).length }; });
    const fHeli = path.join(OUT, 't594-' + name + '-heli.png');
    await page.screenshot({ path: fHeli });
    const pH = pixStats(fHeli);
    ok(heli.shellsVis >= 1 && heli.balcVis >= 3, L + ' aproximação de helicóptero: molduras e varandas 3D visíveis (LOD perto) ' + J(heli));
    ok(pH.warm > 0.03 && pH.sd > 25, L + ' helicóptero: interiores luxuosos iluminados visíveis na fachada ' + J(pH));
    if (name === 'desktop') fs.copyFileSync(fHeli, path.join(OUT, 'prova-2-helicoptero-interiores.png'));

    // carro/rua
    await ev(() => { const G = MBD.nov().get('re513').G; if (G.player.vehicle && G.leaveCar) G.leaveCar(true); G.teleport(-360, -690, 0); const v = (G.vehicles || []).find(v => v !== G.heli && v.type !== 'boat' && v.type !== 'plane'); if (v) { v.place(-360, -690, Math.PI); G.enterCar(v); } });
    await setView(VIEWS.carro, true);
    const car = await ev(() => { const G = MBD.nov().get('re513').G; return { veh: G.player.vehicle ? G.player.vehicle.type : null, x: Math.round(G.player.x), z: Math.round(G.player.z) }; });
    const fCar = path.join(OUT, 't594-' + name + '-carro.png');
    await page.screenshot({ path: fCar });
    const pC = pixStats(fCar);
    ok(!!car.veh && car.veh !== 'heli', L + ' carro na rua da Baía de Plasma ' + J(car));
    ok(pC.warm > 0.02 && pC.sd > 20, L + ' carro/rua: fachadas luxuosas iluminadas visíveis ' + J(pC));

    // a pé
    await ev(() => { const G = MBD.nov().get('re513').G; if (G.player.vehicle && G.leaveCar) G.leaveCar(true); G.teleport(-330, -712, 0); });
    await setView(VIEWS.pe, true);
    const foot = await ev(() => { const G = MBD.nov().get('re513').G; return { veh: G.player.vehicle ? G.player.vehicle.type : null, x: Math.round(G.player.x), z: Math.round(G.player.z) }; });
    const fPe = path.join(OUT, 't594-' + name + '-pe.png');
    await page.screenshot({ path: fPe });
    const pP = pixStats(fPe);
    ok(!foot.veh, L + ' a pé na plataforma da Baía de Plasma ' + J(foot));
    ok(pP.warm > 0.02 && pP.sd > 20, L + ' a pé: fachadas luxuosas iluminadas visíveis ' + J(pP));
    if (name === 'desktop') fs.copyFileSync(fPe, path.join(OUT, 'prova-3-rua-a-pe.png'));

    const mem = await ev(() => { if (window.gc) window.gc(); const G = MBD.nov().get('re513').G; return { heap: performance.memory ? Math.round(performance.memory.usedJSHeapSize / 1048576) : null, tex: G.renderer.info.memory.textures, geo: G.renderer.info.memory.geometries }; });
    ok(mem.tex !== null && mem.tex < 400, L + ' texturas < 400 (' + mem.tex + ')');
    ok(mem.heap !== null && mem.heap < 400, L + ' heap < 400 MB (' + mem.heap + ' MB), geometrias ' + mem.geo);
    ok(errs.length === e0, L + ' 0 erros de console ' + J(errs.slice(e0, e0 + 3)));
    ok(http.length === h0, L + ' 0 HTTP 4xx/5xx ' + J(http.slice(h0, h0 + 3)));
  }
  await b.close();
  console.log('RESULTADO t594: ' + oks + ' OK, ' + fails.length + ' falhas'); if (fails.length) { console.log(fails.join('\n')); process.exit(1); }
})().catch(e => { console.error(e); process.exit(1); });
