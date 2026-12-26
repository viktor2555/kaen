/* ================= Partida: salva sozinha, continua de onde parou ou recomeça do zero ================= */
window.PARTIDA = D => {
  const { S, K, B, C, prog, save, $, foes, beacons, setBeacon, openGate, ground, F3, travel, reset, toMenu, setMode, goWide, snd, cv, hud, goalText, toast, agN, TOTAL } = D;
  const ZERO = { un: 1, d1: 0, d2: 0, d3: 0, cr: 0, pw: 0, ag: 0, sv: null }, NOME = ['', 'Vale do Vento Alto', 'Mar de Nuvens', 'As Montanhas Ocas'], r1 = v => Math.round(v * 10) / 10;
  const has = () => !!(prog.sv || prog.un > 1 || prog.d1 || prog.cr || prog.ag), at = () => prog.sv || { a: F3 ? prog.un : Math.min(2, prog.un), f: 1 };
  // fotografia da partida: fase, posição, vida, dragões vencidos, cristais acesos e etapa do chefe
  function snap(fresh) {
    if (S.mode === 'menu' || S.trans || S.cine > 0 || S.over && !fresh) return; const w = S.mode === 'walk', z = S.area === 3 ? F3.Z.st || F3.Z.keep : 0, q = w ? B.p : K.p, a1 = w && S.first;
    prog.sv = { a: S.area, f: a1 ? 0 : 1, d: S.area < 3 ? foes().map((e, i) => e.dead ? i : -1).filter(i => i >= 0) : [], l: S.area === 2 ? beacons.map((b, i) => b.lit ? i : -1).filter(i => i >= 0) : [], z: z === 4 ? 3 : z, t: Math.round(S.T - S.start), hp: fresh ? 100 : Math.max(40, Math.round(S.hp)), p: fresh ? null : [r1(q.x), r1(q.y), r1(q.z), r1(w ? B.yaw : K.yaw)] }; save(); }
  function apply(v) {
    foes().forEach((e, i) => { if (!e.part && v.d?.includes(i)) { e.dead = true; e.hp = 0; e.fall = 9; e.d.root.visible = false; } }); S.kills = v.d?.length || 0; if (v.a === 2) beacons.forEach((b, i) => setBeacon(b, !!v.l?.includes(i))); if (v.a === 1 && S.kills >= TOTAL) openGate(false);
    S.hp = v.hp || 100; S.start = S.T - (v.t || 0);
    if (v.p) { const [x, y, z, a] = v.p; if (v.f) { K.p.set(x, Math.min(430, Math.max(y, ground(x, z) + 32)), z); K.yaw = a; K.fwd.set(Math.sin(a), 0, Math.cos(a)); C.d.copy(K.fwd); } else { B.p.set(x, ground(x, z), z); B.yaw = C.yaw = a; } C.cut = true; }
    if (v.a === 3 && v.z === 5) { const Z = F3.Z, b = F3.boss; Z.st = 5; Z.keep = 0; F3.PARTS.forEach(p => { p.dead = true; p.hp = 0; p.t = 99; }); b.mats.forEach(m => m.userData.u.value = 1); b.crown.forEach(c => c.m.visible = false); b.cage.visible = false; b.up.position.y = 22; b.up.rotation.x = .34; $('boss').hidden = true; }
    hud(); $('goal').textContent = goalText(); }
  function go() { const v = at(); goWide(); snd.on(); if (v.a === 3 && !F3) v.a = 2; if (F3) F3.Z.keep = v.a === 3 && v.z < 5 ? v.z || 0 : 0; $('end').hidden = true; travel(v.a, !!v.f, () => { apply(v); setTimeout(() => toast(v.p ? 'De volta de onde você parou' : 'Vamos de novo!'), 900); }); }
  function fresh() { $('novoq').hidden = true; $('end').hidden = true; Object.assign(prog, ZERO); if (F3) F3.Z.keep = 0; save(); goWide(); snd.on(); travel(1, false); }
  // pergunta antes de apagar uma partida que já tem progresso
  let back = null; function ask() { if (!has()) return fresh(); back = document.activeElement; $('novoq').hidden = false; $('nnao').focus(); } $('nsim').onclick = fresh; $('nnao').onclick = () => { $('novoq').hidden = true; back?.focus?.(); };
  addEventListener('keydown', e => { if ($('novoq').hidden) return; if (e.code === 'Escape') { $('nnao').click(); e.preventDefault(); } e.stopImmediatePropagation(); }, true);
  const intro = $('intro').textContent;
  function menu() { const h = has(), v = at(); $('start').textContent = h ? 'Continuar jogo' : 'Entrar no vale'; $('novo').hidden = !h; $('intro').textContent = h ? `Partida salva: fase ${v.a}, ${NOME[v.a]}${v.a === 1 && v.d?.length ? ` · ${v.d.length} de ${TOTAL} dragões vencidos` : v.a === 2 && v.l?.length ? ` · ${v.l.length < 5 ? `${v.l.length} de 4 cristais acesos` : 'farol aceso'}` : v.a === 3 ? v.z === 5 ? ' · Ancião derrotado' : v.z ? ' · luta com o Ancião' : ` · ${agN()} de 6 cristais do vento` : ''}` : intro; }
  $('start').onclick = () => has() ? go() : fresh(); $('novo').onclick = $('nov').onclick = ask;
  $('again').onclick = () => { if (S.won) { $('end').hidden = true; S.over = false; setMode(S.mode === 'perch' ? 'perch' : 'fly'); cv.focus(); } else go(); }; $('go').onclick = toMenu;
  setInterval(() => { if (!S.paused && !document.hidden) snap(); }, 4000); document.addEventListener('visibilitychange', () => { if (document.hidden) snap(); }); addEventListener('pagehide', () => snap());
  return { snap, menu, go, fresh, has, end(win) { snap(!win || 'fim'); if (win && prog.sv) { prog.sv.z = S.area === 3 ? 5 : 0; save(); } } };
};
