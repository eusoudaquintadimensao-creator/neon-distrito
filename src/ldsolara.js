// t436: Solara apresenta o jogo na tela de carregamento. O áudio (Kokoro, local e gratuito) só é baixado quando o jogador toca.
(function () {
  var isSky = /[?&]origem=sky2088(?:&|$)/.test(location.search);
  if (isSky) {
    document.title = 'SOLARA SKY 2088 — Miami Beach do Futuro';
    var lt = document.querySelector('#loader .ldTitle'); if (lt) lt.textContent = 'SOLARA SKY 2088';
    var t1 = document.querySelector('#start .logo .t1'); if (t1) t1.textContent = 'SOLARA SKY';
    var t2 = document.querySelector('#start .logo .t2'); if (t2) t2.textContent = '2088';
    var t3 = document.querySelector('#start .logo .t3'); if (t3) t3.textContent = 'Miami Beach · pôr do sol · céu e mar · sem violência';
  }
  var el = document.getElementById('ldSol'); if (!el) return;
  var TX = isSky ? {
    pt: ['Oi! Eu sou a Solara', 'Bem-vindo(a) ao Solara Sky 2088! Pilote o helicóptero Brisa H1 e o hidroavião Baía Anfíbia A1 sobre Miami Beach e a Ponte do Mar, ou desça para dirigir pelas avenidas. Sem violência.', '🔊 Toque para ouvir como jogar'],
    en: ["Hi! I'm Solara", 'Welcome to Solara Sky 2088! Fly the Brisa H1 helicopter and Baía Anfíbia A1 seaplane over Miami Beach and Ponte do Mar, or drive through the city avenues. No violence.', '🔊 Tap to hear how to play'],
    es: ['¡Hola! Soy Solara', '¡Bienvenido(a) a Solara Sky 2088! Pilota el helicóptero Brisa H1 y el hidroavión Baía Anfíbia A1 sobre Miami Beach y Ponte do Mar, o conduce por las avenidas. Sin violencia.', '🔊 Toca para escuchar cómo jugar']
  } : {
    pt: ['Oi! Eu sou a Solara', 'Bem-vindo(a) ao Neon Distrito! Ande pela cidade de neon, entre nos carros, barcos e jet skis, e siga o mapa para entregas, fotos e corridas. Sem violência.', '🔊 Toque para ouvir como jogar'],
    en: ["Hi! I'm Solara", 'Welcome to Neon District! Walk around the neon city, hop into cars, boats and jet skis, and follow the map for deliveries, photos and races. No violence.', '🔊 Tap to hear how to play'],
    es: ['¡Hola! Soy Solara', '¡Bienvenido(a) a Neon Distrito! Recorre la ciudad de neón, sube a autos, lanchas y motos de agua, y sigue el mapa para entregas, fotos y carreras. Sin violencia.', '🔊 Toca para escuchar cómo jugar']
  };
  var nav = (navigator.language || 'pt').slice(0, 2).toLowerCase(), lg = 'pt', au = null;
  try { lg = localStorage.getItem('nd-intro-lang') || (TX[nav] ? nav : 'pt'); } catch (e) { lg = TX[nav] ? nav : 'pt'; }
  if (!TX[lg]) lg = 'pt';
  var hi = document.getElementById('lsHi'), msg = document.getElementById('lsMsg'), tap = document.getElementById('lsTap'), btns = el.querySelectorAll('.lsLang button');
  function paint() { hi.textContent = TX[lg][0]; msg.textContent = TX[lg][1]; tap.textContent = TX[lg][2]; for (var i = 0; i < btns.length; i++) btns[i].className = btns[i].getAttribute('data-l') === lg ? 'on' : ''; }
  function stop() { if (au) { au.pause(); au = null; } el.classList.remove('play'); }
  function play() {
    stop(); au = new Audio('assets/solara/intro-' + lg + '.mp3'); au.preload = 'auto'; try { var vv = parseFloat(localStorage.getItem('vol-v1')); if (vv >= 0 && vv <= 1) au.volume = vv; } catch (e) { } el.classList.add('play'); window.__solaraIntro = { lang: lg, playing: true };
    au.onended = au.onerror = function () { el.classList.remove('play'); if (window.__solaraIntro) window.__solaraIntro.playing = false; };
    var p = au.play(); if (p && p.catch) p.catch(function () { el.classList.remove('play'); });
  }
  for (var i = 0; i < btns.length; i++) btns[i].addEventListener('click', function (e) { e.stopPropagation(); lg = this.getAttribute('data-l'); try { localStorage.setItem('nd-intro-lang', lg); } catch (x) { } paint(); play(); });
  el.addEventListener('click', function () { if (au && el.classList.contains('play')) stop(); else play(); });
  el.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); el.click(); } });
  document.getElementById('play') && document.getElementById('play').addEventListener('click', function () { el.classList.add('gone'); setTimeout(function () { el.hidden = true; }, 700); if (au) { var a = au, v = 1, t = setInterval(function () { v -= 0.1; if (v <= 0) { clearInterval(t); a.pause(); } else a.volume = v; }, 60); } });
  var st = document.getElementById('start'); // retomada automática (t433) chama o JOGAR sem clique: some também quando a tela inicial esconde
  if (st && window.MutationObserver) new MutationObserver(function () { if (st.hidden && !el.hidden) { el.classList.add('gone'); setTimeout(function () { el.hidden = true; }, 700); } }).observe(st, { attributes: true, attributeFilter: ['hidden'] });
  window.__solaraIntroLang = function () { return lg; };
  paint();
})();

// BP-29: boas-vindas da Solara (voz da Solara, a mesma dos capítulos do Modo História) assim que o rosto dela aparece na abertura.
// Tenta tocar sozinho; se o navegador bloquear (celular antes do 1º toque), toca no primeiro toque/clique/tecla da abertura.
// Botão discreto "🔊 Solara" para ouvir de novo / silenciar. Ao entrar no jogo (JOGAR), faz fade-out para não encavalar com a cidade/Modo História.
(function () {
  var el = document.getElementById('ldSol'); if (!el) return;
  var SRC = 'assets/solara/intro-solara.mp3';
  var au = null, started = false, done = false, muted = false, ended = false, fadeT = 0;
  try { muted = localStorage.getItem('nd-solara-welcome-mute') === '1'; } catch (e) { }
  var st = document.createElement('style');
  st.textContent = '#solWelcomeBtn{position:fixed;z-index:61;display:flex;align-items:center;gap:5px;height:32px;padding:0 11px;border-radius:16px;border:1.5px solid rgba(226,193,120,.8);background:rgba(14,18,22,.62);color:#f1ead9;font:700 12px system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;letter-spacing:.03em;cursor:pointer;pointer-events:auto;-webkit-tap-highlight-color:transparent;backdrop-filter:blur(6px);-webkit-backdrop-filter:blur(6px);transition:opacity .5s ease,box-shadow .3s ease}'
    + '#solWelcomeBtn[hidden]{display:none}'
    + '#solWelcomeBtn.talk{border-color:#29f0ff;box-shadow:0 0 0 0 rgba(41,240,255,.55);animation:swTalk 1.3s ease-in-out infinite}'
    + '@keyframes swTalk{50%{box-shadow:0 0 0 7px rgba(41,240,255,0)}}'
    + '#solWelcomeBtn.gone{opacity:0;pointer-events:none}';
  document.head.appendChild(st);
  var btn = document.createElement('button'); btn.type = 'button'; btn.id = 'solWelcomeBtn'; btn.setAttribute('aria-label', 'Ouvir a Solara');
  document.body.appendChild(btn);
  function vol() { try { var v = parseFloat(localStorage.getItem('vol-v1')); if (v >= 0 && v <= 1) return v; } catch (e) { } return 1; }
  function paint() {
    var talking = !!(au && !au.paused && !au.ended);
    btn.classList.toggle('talk', talking);
    btn.textContent = muted ? '🔇 Solara' : talking ? '🔊 Solara ♪' : '🔊 Solara';
    btn.setAttribute('aria-pressed', muted ? 'true' : 'false');
    btn.title = muted ? 'Solara silenciada — toque para ouvir' : talking ? 'Solara está falando — toque para silenciar' : 'Ouvir a Solara de novo';
  }
  // posição: sempre num lugar livre, sem cobrir botões da abertura
  var OBST = ['#ldSol', '#ldSkip', '#play', '#raceBtn', '#verBtn', '#installBtn', '#ctlBtn', '#qsel', '#start .logo', '#avPick', '#storyBtn', '#start .menu button', '#start .menu label', '#verPanel', '#ctlHelp'];
  function place() {
    if (done) return;
    var W = innerWidth, H = innerHeight, menu = document.body.classList.contains('menuIn');
    var bw = btn.offsetWidth || 92, bh = btn.offsetHeight || 32;
    var obs = [];
    OBST.forEach(function (s) { document.querySelectorAll(s).forEach(function (e) { if (e === btn || e.hidden) return; var cs = getComputedStyle(e); if (cs.display === 'none' || cs.visibility === 'hidden' || +cs.opacity < 0.05) return; var r = e.getBoundingClientRect(); if (r.width > 2 && r.height > 2) obs.push(r); }); });
    var hit = function (x, y) { for (var i = 0; i < obs.length; i++) { var o = obs[i]; if (x < o.right + 6 && x + bw > o.left - 6 && y < o.bottom + 6 && y + bh > o.top - 6) return true; } return false; };
    var sr = el.getBoundingClientRect(), c = [];
    if (menu) { if (W > H) c.push([sr.left - bw - 8, sr.top + (sr.height - bh) / 2]); c.push([sr.right - bw, sr.bottom + 8]); c.push([sr.left - bw - 8, sr.bottom + 8]); c.push([sr.left - bw - 8, sr.top + (sr.height - bh) / 2]); }
    else { c.push([sr.left, sr.top - bh - 8]); c.push([sr.right + 8, sr.top + (sr.height - bh) / 2]); c.push([sr.left, sr.bottom + 8]); }
    c.push([W - bw - 12, H - bh - 12]); c.push([12, 12]); c.push([W / 2 - bw / 2, H - bh - 12]);
    var pick = null;
    for (var i = 0; i < c.length; i++) { var x = Math.max(6, Math.min(W - bw - 6, c[i][0])), y = Math.max(6, Math.min(H - bh - 6, c[i][1])); if (!hit(x, y)) { pick = [x, y]; break; } }
    if (!pick) {
      // BP-29: nenhum lugar preferido livre (celular em pé: o botão caía sobre o logo) — varre a tela de baixo para cima,
      // da direita para a esquerda, incluindo os cartões de personagem como obstáculo, e usa o primeiro lugar livre.
      document.querySelectorAll('#avPick .avCard, #start .avCard').forEach(function (e) { if (e.hidden) return; var cs = getComputedStyle(e); if (cs.display === 'none' || cs.visibility === 'hidden' || +cs.opacity < 0.05) return; var r = e.getBoundingClientRect(); if (r.width > 2 && r.height > 2) obs.push(r); });
      for (var yy = H - bh - 8; yy >= 6 && !pick; yy -= 4) for (var xx = W - bw - 8; xx >= 6; xx -= 4) { if (!hit(xx, yy)) { pick = [xx, yy]; break; } }
    }
    if (!pick) pick = [Math.max(6, Math.min(W - bw - 6, c[0][0])), Math.max(6, Math.min(H - bh - 6, c[0][1]))];
    btn.style.left = Math.round(pick[0]) + 'px'; btn.style.top = Math.round(pick[1]) + 'px'; btn.style.right = 'auto'; btn.style.bottom = 'auto';
  }
  function play(restart) {
    if (done || muted) return;
    clearInterval(fadeT);
    if (!au) { au = new Audio(SRC); au.preload = 'auto'; au.addEventListener('ended', function () { ended = true; paint(); }); au.addEventListener('pause', paint); au.addEventListener('play', paint); }
    if (restart) { try { au.currentTime = 0; } catch (e) { } ended = false; }
    au.volume = vol();
    var p = au.play();
    if (p && p.then) p.then(function () { started = true; paint(); }, function () { paint(); }); else { started = true; }
    window.__solaraWelcome = api;
    paint();
  }
  function stopSoft(hide) {
    if (au && !au.paused) { var a = au, v = a.volume; clearInterval(fadeT); fadeT = setInterval(function () { v -= 0.12; if (v <= 0.01) { clearInterval(fadeT); a.pause(); try { a.currentTime = 0; } catch (e) { } } else a.volume = v; }, 50); }
    if (hide) { done = true; btn.classList.add('gone'); setTimeout(function () { btn.hidden = true; }, 600); removeGesture(); }
    paint();
  }
  function gesture(e) {
    if (done || muted || started) { if (started) removeGesture(); return; }
    if (e && e.target && btn.contains(e.target)) return; // o próprio botão trata o clique
    play(false);
  }
  function removeGesture() { ['pointerdown', 'touchend', 'keydown', 'click'].forEach(function (t) { removeEventListener(t, gesture, true); }); }
  ['pointerdown', 'touchend', 'keydown', 'click'].forEach(function (t) { addEventListener(t, gesture, true); });
  btn.addEventListener('click', function (e) {
    e.stopPropagation();
    if (au && !au.paused) { muted = true; au.pause(); }
    else { muted = false; play(true); }
    try { localStorage.setItem('nd-solara-welcome-mute', muted ? '1' : '0'); } catch (x) { }
    paint();
  });
  // se o jogador tocar no rosto da Solara para ouvir a apresentação antiga, não encavala: silencia a saudação
  el.addEventListener('click', function () { if (au && !au.paused) { clearInterval(fadeT); au.pause(); started = true; paint(); } }, true);
  var pl = document.getElementById('play'); if (pl) pl.addEventListener('click', function () { stopSoft(true); }, true);
  var race = document.getElementById('raceBtn'); if (race) race.addEventListener('click', function () { stopSoft(true); }, true);
  var startEl = document.getElementById('start');
  if (startEl && window.MutationObserver) new MutationObserver(function () { if (startEl.hidden && !done) stopSoft(true); }).observe(startEl, { attributes: true, attributeFilter: ['hidden'] });
  if (window.MutationObserver) new MutationObserver(place).observe(document.body, { attributes: true, attributeFilter: ['class'] });
  addEventListener('resize', place); addEventListener('orientationchange', function () { setTimeout(place, 250); });
  var api = window.__solaraWelcome = { get playing() { return !!(au && !au.paused); }, get started() { return started; }, get muted() { return muted; }, get ended() { return ended; }, get done() { return done; }, src: SRC, audio: function () { return au; } };
  paint(); place(); setInterval(place, 700);
  setTimeout(function () { if (!muted) play(false); else started = true; }, 350);
})();
