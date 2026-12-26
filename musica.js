/* ================= Trilha sonora: escolhe a música pelo momento do jogo e troca com fusão suave ================= */
window.MUSICA = ({ S, F3, snd, $ }) => {
  // duração exata de cada ciclo (s); os arquivos têm 0,25 s de sobra em cada ponta para o ciclo não estalar
  const C = { menu: 48, floresta: 57.6, vale: 55.65217687, nuvens: 53.33333333, montanhas: 68.57142857, anciao: 63.15789116, vitoria: 0, derrota: 0 };
  const URL_ = n => `musica/${n}.mp3`, VOL = .62, KEY = 'kaen-musica'; let on = true; try { on = localStorage.getItem(KEY) !== '0'; } catch (_) { }
  const bytes = {}, bufs = new Map(); let bus = null, cur = null, want = '', since = 0, plain = false;
  const load = n => bytes[n] ||= fetch(URL_(n)).then(r => { if (!r.ok) throw Error(r.status); return r.arrayBuffer(); }).catch(e => { delete bytes[n]; throw e; });
  // guarda só as duas últimas músicas abertas, para não pesar na memória do celular
  const decode = async n => { if (bufs.has(n)) { const b = bufs.get(n); bufs.delete(n); bufs.set(n, b); return b; } const raw = (await load(n)).slice(0), b = await new Promise((ok, no) => { const p = snd.ctx.decodeAudioData(raw, ok, no); p?.catch?.(no); }); bufs.set(n, b); while (bufs.size > 2) bufs.delete(bufs.keys().next().value); return b; };
  const stop = (t, s) => { if (!t) return; if (t.el) { t.el.pause(); return; } const A = snd.ctx, g = t.g.gain, n = A.currentTime; g.cancelScheduledValues(n); g.setValueAtTime(g.value, n); g.linearRampToValueAtTime(0, n + s); try { t.s.stop(n + s + .05); } catch (_) { } };
  async function play(n) {
    const quick = n === 'anciao' || !C[n]; if (!n) { stop(cur, 2.4); cur = null; return; }
    if (plain) return el(n); let b; try { b = await decode(n); } catch (_) { if (location.protocol === 'file:') { plain = true; el(n); } else if (want === n) setTimeout(() => { if (want === n && !cur) play(n); }, 6000); return; }
    if (want !== n) return; const A = snd.ctx, t = A.currentTime + .03, s = A.createBufferSource(), g = A.createGain(); s.buffer = b; if (C[n]) { s.loop = true; s.loopStart = .125; s.loopEnd = .125 + C[n]; }
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(1, t + (C[n] ? quick ? .35 : 1.8 : .02)); s.connect(g).connect(bus); s.start(t, C[n] ? .25 : 0); stop(cur, quick ? .7 : 1.8); cur = { n, s, g }; }
  const el = n => { stop(cur, 0); const a = new Audio(URL_(n)); a.loop = !!C[n]; a.volume = .4; a.play().catch(() => { }); cur = { n, el: a }; };
  const pick = () => { if (S.over) return S.won ? 'vitoria' : 'derrota'; if (S.mode === 'menu') return 'menu'; if (S.area === 2) return 'nuvens'; if (S.area === 3) { const z = F3?.Z.st || 0; return z > 0 && z < 4 ? 'anciao' : z === 4 ? '' : 'montanhas'; } return ['fly', 'land', 'take'].includes(S.mode) || S.cine > 0 ? 'vale' : 'floresta'; };
  const NEXT = { menu: ['floresta'], floresta: ['vale'], vale: ['nuvens'], nuvens: ['montanhas'], montanhas: ['anciao', 'vitoria', 'derrota'] };
  function tick() {
    const A = snd.ctx; if (!A) return; if (!bus) { bus = A.createGain(); bus.gain.value = 0; bus.connect(A.destination); }
    if (document.hidden) return; const quiet = snd.muted || !on, duck = S.paused || !$('map').hidden || document.body.classList.contains('askturn'); bus.gain.setTargetAtTime(quiet ? 0 : duck ? VOL * .35 : VOL, A.currentTime, .22); if (cur?.el) cur.el.volume = quiet ? 0 : duck ? .15 : .4;
    if (S.trans) return; const n = pick(), now = performance.now(); if (n !== since.n) since = { n, t: now };
    // espera um pouco antes de trocar, para um pouso rápido não picotar a música
    const wait = n === 'floresta' && want === 'vale' ? 2600 : n === 'vale' && want === 'floresta' ? 500 : 0; if (n !== want && now - since.t >= wait) { want = n; if (!quiet) play(n); (NEXT[n] || []).forEach(q => load(q).catch(() => { })); } else if (!quiet && want && cur?.n !== want && !tick.w) { tick.w = 1; play(want).finally?.(() => tick.w = 0); }
    // o coração exposto: a mesma batalha, meio tom acima e mais rápida
    if (cur?.s && cur.n === 'anciao') cur.s.playbackRate.setTargetAtTime(F3?.Z.st === 3 ? 1.0595 : 1, A.currentTime, .5); }
  setInterval(tick, 200);
  document.addEventListener('visibilitychange', () => { const A = snd.ctx; if (!A) return; if (document.hidden) { A.suspend?.(); cur?.el?.pause(); } else { A.resume?.(); cur?.el?.play().catch(() => { }); } });
  // a música do menu começa no primeiro toque na tela (os navegadores não deixam tocar antes)
  const first = () => { snd.on(); tick(); }; addEventListener('pointerdown', first, { once: true }); addEventListener('keydown', first, { once: true });
  const bt = $('mus'), lab = () => { bt.textContent = on ? 'Música ligada' : 'Música desligada'; bt.setAttribute('aria-pressed', !on); }; bt.onclick = () => { on = !on; try { localStorage.setItem(KEY, on ? '1' : '0'); } catch (_) { } lab(); tick(); }; lab();
  load('floresta').catch(() => { });
  return { get now() { return cur?.n || ''; }, get want() { return want; }, get rate() { return cur?.s?.playbackRate.value; }, get vol() { return bus?.gain.value; }, tick };
};
