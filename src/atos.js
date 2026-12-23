// Três atos, uma só cena. O visitante carrega a luz; o Robin responde a ela.
import * as THREE from 'three';
import { criarCena } from './cena.js';
import { som } from './som.js';
import { vozes } from './vozes.js';
const $ = s => document.querySelector(s), B = document.body, V = THREE.Vector3, lim = (x, a, b) => Math.min(b, Math.max(a, x));
const fala = $('#fala'), dica = $('#dica'), roda = $('#roda'), painel = $('#painel'), ave = $('#ave'), carga = $('#carga');
const M = await criarCena($('#tela'), k => carga.style.setProperty('--k', k)).catch(e => { console.error(e); carga.querySelector('span').textContent = 'Não consegui abrir a cena. Ela precisa de WebGL e de um servidor local (abrir.sh).'; throw e; });
const { robin } = M;

const E = { ato: 0, t: 0, achado: 0, dormindo: true, poleiro: M.poleiros[1] ?? M.poleiros[0], passo: 0, passoT: 0, aberto: null, acesos: new Set(), colhido: new Set(), fazer: [] };
const P = { x: innerWidth * .74, y: innerHeight * .4, usado: false, baixo: false, t: -9, sobre: 0, reversos: 0, dir: 0, afago: 0, desde: 0, moveu: 0 };
const depois = (s, f) => E.fazer.push({ em: M.U.t.value + s, f, ato: E.ato });
const claridade = () => .3 + E.passo * .03 + E.acesos.size * .09, vez = { n: 0 };
const somar = l => { const e = document.createElement('span'); e.className = 'linha-nova'; e.textContent = '\n' + l; fala.querySelector('h1').append(e); };
const final = () => { E.fazer = E.fazer.filter(f => f.ato !== 3); M.mudo = 0; M.auroraAlvo = 1; tomada('lux', .7); dizer('Avis', 'Um instrumento para a inteligência.', true); };
const silencio = s => { M.mudo = 1; M.auroraAlvo = Math.min(M.auroraAlvo, .3); dizer('Quando o mundo se desconecta, Robin continua aqui.', 'No AVIS, a conversa e a memória rodam no seu computador.'); depois(s, () => M.mudo = navigator.onLine === false ? 1 : 0); };
const dizer = (h, p = '', fim = false) => { const n = ++vez.n; fala.classList.add('some'); setTimeout(() => { if (n !== vez.n) return; fala.classList.toggle('final', fim); B.classList.toggle('fim', fim); if (fim) { $('.estado').open = largo() && innerHeight > 620; fala.scrollTop = 0; } fala.querySelector('h1').textContent = h; fala.querySelector('p').textContent = p; $('#fecho').hidden = !fim; if (h) fala.classList.remove('some'); }, 650); };
const TOMADAS = { sono: [[.9, 1.5, 6.2], [.1, .5, 0], 29], olho: [[.5, .56, 2.15], [.02, .47, 0], 25], gesto: [[.4, 1.2, 6.9], [.2, .58, 0], 30], lado: [[-.75, .95, 5.3], [.05, .5, 0], 30], voo: [[.4, 1.7, 8.6], [.1, .8, 0], 33], lux: [[2.1, .75, 7], [.1, .95, 0], 34] };
const tomada = (n, w, corta) => { M.O.segue = n === 'sono' ? 0 : 1; M.reconciliar(); const [p, a, f] = TOMADAS[n], d = n === 'sono' ? M.lar : { x: 0, y: 0, z: 0 }, s = q => [q[0] + d.x, q[1] + d.y, q[2] + d.z]; M.tomada(s(p), s(a), f, w, corta); }, largo = () => innerWidth > 760 || innerWidth > innerHeight * 1.2;
const enquadrar = () => { if (E.aberto) return largo() ? M.desviar(-.17, 0) : M.desviar(0, -.2); E.ato === 1 || E.ato === 3 ? M.desviar(largo() ? .15 : 0, largo() ? 0 : E.ato === 3 ? -.2 : -.08) : M.desviar(0, 0); };

function ir(a) {
  if (a === E.ato) return E.cine ? recolhe() : a === 3 && $('#fecho').hidden ? final() : undefined; M.mudo = 0; E.fazer = []; const vinha = E.ato; E.ato = a; if (E.cine) { E.ato = 0; recolhe(); E.ato = a; } fechar(true); abreRoda(false); E.ato = a; E.t = 0; B.dataset.ato = a; document.querySelectorAll('#atos button').forEach(b => { const n = +b.dataset.a; b.toggleAttribute('aria-current', n === a); b.style.setProperty('--k', n < a ? 1 : 0); }); dica.classList.remove('vista'); $('#bilhete').hidden = true; robin.perto = false;
  if (a === 1) { M.auroraAlvo = 0; M.forcaAlvo = 1; E.achado = 0; E.dormindo = true; E.passo = 0; E.acesos.clear(); E.colhido.clear(); E.vira = null; FRAG.forEach(f => f.achado = false); M.brasas.forEach(b => b.userData.aceso = false); [...roda.children].forEach(b => b.classList.remove('feito')); E.poleiro = M.berco; M.longe = true; M.voando = null; robin.pos.copy(M.berco); robin.rota = robin.vidro = null; robin.muda('IDLE'); robin.guinada = .5; $('#saltar').hidden = false; depois(.1, dorme); const vai = () => tomada('sono', 1, true); vinha ? clarear(vai) : vai(); dizer('Há alguém no escuro.'); }
  if (a > 1) { $('#saltar').hidden = true; const v = M.voando; if (M.longe && !v) clarear(() => pousar(new V(.6, 1.5, 1.6), new V(-.4, -.6, -1.4), true)); M.voando = null; if (v) pousar(robin.pos, v.dir.multiplyScalar(2)); E.dormindo = false; }
  if (a === 2) { M.forcaAlvo = 1; M.auroraAlvo = claridade(); E.passoT = 0; if (E.dormindo) { acorda(); dizer(''); tomada('olho', 2.1); depois(3.4, () => { tomada('gesto', 1.15); robin.muda('STRETCH'); robin.tocar('land_fly_start_A', .35, { uma: true, vel: .45 }); }); depois(4.4, () => dizer('Robin.')); if (!M.calmo) depois(5.2, () => { if (!E.roda && !E.aberto && !P.baixo && !P.reversos && robin.livre) { E.visita = true; api.bicar(''); } }); depois(9.4, () => dizer('Imagine uma inteligência que não começa do zero.')); depois(14.5, () => dizer('')); E.passoT = -8.5; } else { tomada('gesto', 1.1); dizer('Robin.'); depois(4, () => dizer('Imagine uma inteligência que não começa do zero.')); depois(9, () => dizer('')); E.passoT = -7.5; } }
  if (a === 3) { if (E.dormindo) acorda(); M.forcaAlvo = 1; tomada('lado', 1); silencio(5.2); // antes do amanhecer, o mundo se cala
    depois(5.4, () => { M.auroraAlvo = 1; dizer(''); tomada('voo', .7); robin.passear(); }); depois(11.2, () => tomada('lux', .6)); depois(11.6, () => dizer('Um companheiro.')); depois(14, () => somar('Uma memória.')); depois(16.2, () => somar('Um instrumento para a inteligência.')); depois(16.8, () => robin.livre && robin.muda('SING')); depois(20, () => dizer('Não são três produtos.')); depois(22.2, () => somar('É Robin.')); depois(23, () => robin.celebrar()); depois(M.calmo ? 26 : 25.4, M.calmo ? final : projetar); depois(4, prepara); }
  enquadrar();
}
// a prova: gravação real do AVIS, da floresta da página para a floresta da área de trabalho
const cine = $('#cinema'), filme = $('#filme'), legenda = cine.querySelector('p'); let cT = 0;
const prepara = () => { if (!filme.src) { filme.poster = 'assets/avis-desktop.webp'; filme.src = 'assets/avis-desktop.mp4'; filme.preload = 'auto'; filme.muted = true; } };
const legendar = (t, fim) => { legenda.classList.remove('vista'); clearTimeout(cT); cT = setTimeout(() => { legenda.textContent = t; legenda.classList.toggle('fim', !!fim); legenda.classList.add('vista'); }, 450); };
const projetar = () => { prepara(); fala.classList.add('some'); vez.n++; E.fazer = E.fazer.filter(f => f.ato !== 3); cine.hidden = false; void cine.offsetWidth; cine.classList.add('vista'); B.classList.add('cinema'); filme.currentTime = 0; legendar('Ele não vive apenas nesta página.'); E.cine = performance.now(); setTimeout(() => E.cine && filme.play().catch(() => recolhe()), 900); };
const recolhe = () => { if (!E.cine) return; E.cine = 0; clearTimeout(cT); filme.pause(); cine.classList.remove('vista'); legenda.classList.remove('vista'); B.classList.remove('cinema'); setTimeout(() => { if (!E.cine) cine.hidden = true; }, 1300); if (E.ato === 3) final(); };
filme.onended = () => { legendar('Imagine Robin no seu computador.', true); const c = E.cine; setTimeout(() => c === E.cine && recolhe(), 4200); }; filme.onerror = () => recolhe();
$('#pular').onclick = recolhe; $('#rever').onclick = projetar;
const dorme = () => { if (!robin.livre) return depois(.4, dorme); robin.muda('REST'); robin.tocar('land_idle_A0', .5, { vel: .5 }); robin.fecha = .82; };
const acorda = () => { E.dormindo = false; robin.acorda(); robin.muda('LOOK_AT'); robin.tocar('land_idle_A0', .4); robin.proxPisca = .7; };

// iter: o voo do ninho à clareira. A rota é dada; a mão do visitante inclina, sobe e desce, e ele segue a luz
const clarear = f => { $('#clarao').classList.add('vista'); setTimeout(() => { f(); setTimeout(() => $('#clarao').classList.remove('vista'), 260); }, 460); };
const pousar = (p, vel, corte) => { M.longe = false; E.poleiro = M.poleiros[1]; robin.pos.copy(p); robin.espera = 0; robin.vel.copy(vel); robin.muda('FLIGHT'); robin.tocar('air_fly_A0', .2, { vel: 1.3 }); if (corte) { M.tomada(...TOMADAS.gesto, 1.1, true); robin.guinada = Math.PI; } };
const ROTA = new THREE.CatmullRomCurve3([[-13.5, .75, 13.5], [-15.6, 1.9, 9], [-18.6, 1.5, 2], [-19.4, .4, -6.5], [-14.6, .9, -14], [-6, 2.3, -18.6], [3.6, 1.1, -18.4], [12, .5, -14.6], [17.2, 1.5, -7], [16.6, 2.2, 1.4], [11.4, 1.6, 6.4], [5.4, 1.35, 5.6], [1.4, 1.2, 2.6]].map(p => new V(...p)), false, 'centripetal');
const LINHAS = [[.07, 'Durante décadas, ensinamos computadores a obedecer.'], [.32, 'Depois, ensinamos máquinas a conversar.'], [.57, 'Mas quem está no controle?'], [.8, '']];
const decolar = () => { E.dormindo = false; robin.acorda(); som.toque(); dizer(''); M.O.segue = 0; M.O.y = M.O.p = 0; M.O.z = 1; M.O.volta = false; M.desviar(0, 0); if (M.calmo) return ir(2); robin.muda('STRETCH'); robin.tocar('land_fly_start_A', .3, { uma: true, vel: .55 });
  depois(1.9, () => { robin.muda('FLIGHT'); robin.tocar('air_fly_A0', .2, { vel: 1.6 }); M.voando = { s: 0, v: .9, L: ROTA.getLength(), x: 0, y: 0, vx: 0, vy: 0, l: 0, dir: new V(0, 0, 1), rola: 0, g: robin.guinada }; dica.classList.remove('vista'); }); };
const voar = dt => { const w = M.voando, t = M.U.t.value, k = w.s / w.L, solto = P.usado && t - P.t < 6; // mira com inércia de pássaro, nunca instantânea
  const mx = solto ? lim(P.x / innerWidth * 2 - 1, -1, 1) : Math.sin(t * .5) * .3, my = solto ? lim(1 - P.y / innerHeight * 2, -1, 1) : Math.sin(t * .37) * .2, fim = lim((1 - k) * 7, 0, 1) * lim(k * 14, 0, 1);
  w.vx += ((mx * 2 * fim - w.x) * 5 - w.vx * 3.4) * dt; w.vy += ((my * 1.15 * fim - w.y) * 5 - w.vy * 3.4) * dt; w.x += w.vx * dt; w.y += w.vy * dt; const u = lim(k, 0, 1), tg = ROTA.getTangentAt(u), lado = new V(-tg.z, 0, tg.x).normalize(), sobe = tg.y * w.v + w.vy;
  w.v += ((k > .9 ? 2.6 : 4.5) - sobe * .35 - w.v) * Math.min(1, dt * .9); w.s += w.v * dt; const bate = Math.sin(t * 2.1) > -.35 || sobe > .35 || k < .06, antes = robin.pos.clone(); robin.pos.copy(ROTA.getPointAt(u)).addScaledVector(lado, w.x).add(new V(0, w.y + Math.sin(t * 2.1 + .6) * .13, 0));
  const vel = robin.pos.clone().sub(antes).divideScalar(Math.max(dt, .001)); w.dir.lerp(vel.lengthSq() > .04 ? vel.normalize() : tg, 1 - Math.exp(-dt * 5)).normalize(); robin.tocar(bate ? 'air_fly_A0' : 'air_fly_A1', .25, { vel: bate ? 1.5 + Math.max(0, sobe) * .25 : 1 });
  const g = Math.atan2(w.dir.x, w.dir.z), curva = Math.atan2(Math.sin(g - w.g), Math.cos(g - w.g)) / Math.max(dt, .001); w.g = g; w.rola += (lim(-curva * .55 - w.vx * .1, -.75, .75) - w.rola) * Math.min(1, dt * 4); robin.guinada = g; robin.raiz.rotation.y = g; robin.corpo.rotation.x = lim(-w.dir.y * .7, -.5, .4); robin.corpo.rotation.z = w.rola;
  const h = 2 / 2.4 * w.v * lim(k * 9, 0, 1), c = robin.centro, at = c.clone().addScaledVector(tg, h), chega = lim((k - .84) / .16, 0, 1), atras = 4.1 + chega * 1.6; M.tomada(at.clone().addScaledVector(tg, -atras).add(new V(0, .85, 0)).addScaledVector(lado, -w.x * .35).toArray(), at.addScaledVector(tg, 1.1).add(new V(0, .1, 0)).toArray(), 40, 2.4);
  M.luzAlvo.copy(c).addScaledVector(tg, 1.9 + h * .3).addScaledVector(lado, mx * .75).add(new V(0, my * .5 + .15, 0)); M.auroraAlvo = Math.min(.3, k * .33); if (LINHAS[w.l] && k > LINHAS[w.l][0]) dizer(LINHAS[w.l++][1]); if (w.s >= w.L - .05) ir(2); };

// as quatro direções fixas do AVIS
const DIR = ['conversa', 'prompts', 'operacao', 'agenda'], nomes = { conversa: 'Conversa', prompts: 'Prompts', operacao: 'Operação', agenda: 'Agenda' };
const recua = () => { if (E.visita && robin.vidro) { robin.vidro = null; robin.noVidro = false; robin.corpo.position.z = 0; if (robin.estado === 'PECK') robin.muda('IDLE'); } E.visita = false; }; // a visita cede a vez a quem interage
function abreRoda(v, foco) { if (v) recua(); roda.hidden = !v; E.roda = v; E.mira = -1; if (v) { dica.classList.remove('vista'); robin.acorda(); E.passo = Math.max(E.passo, 4); som.toque(); if (foco) roda.children[0].focus(); } }
function acender(v) { if (E.acesos.has(v)) return; E.acesos.add(v); const i = DIR.indexOf(v), b = M.brasas[i]; b.userData.aceso = true; b.position.copy(E.aberto && largo() ? M.noVidro(.72, .5, 2.6) : M.luzPos); roda.children[i].classList.add('feito'); if (E.ato === 2) M.auroraAlvo = claridade(); document.querySelector('[data-a="2"]').style.setProperty('--k', E.acesos.size / 4); som.broto(i); }
function abrir(v) { recua(); abreRoda(false); E.aberto = v; B.classList.add('painel'); $('#ptitulo').textContent = nomes[v]; painel.hidden = true; void painel.offsetWidth; painel.hidden = false; const { sobre } = vozes[v]($('#corpo'), api); painel.querySelector('.sobre').textContent = sobre; painel.scrollTop = 0; tomada('lado', 1.5); enquadrar(); $('#ptitulo').focus({ preventScroll: true }); som.roçar(); }
const COLHE = { conversa: 'Que lembra do que você confiou a ela.', prompts: 'Que preserva as suas descobertas.', agenda: 'Que trabalha em silêncio, até a hora certa.', operacao: 'Que sabe discordar de você, e deixa a decisão com você.' };
function fechar(mudo) { if (!E.aberto) return; const v = E.aberto; E.aberto = null; painel.hidden = true; B.classList.remove('painel'); enquadrar(); if (mudo) return; tomada(E.ato === 3 ? 'lux' : 'gesto', 1.3); E.passoT = 0; if (E.ato === 2 && E.acesos.has(v) && !E.colhido.has(v)) { E.colhido.add(v); dizer(COLHE[v]); depois(6, () => dizer('')); E.passoT = -5.5; } ave.focus({ preventScroll: true }); }
const quando = (cond, f) => { const g = () => { if (!cond()) return depois(.1, g); f(); }; g(); };
const api = { acender, abrir, celebrar: () => robin.celebrar(), guardar: () => { robin.acorda(); if (robin.livre) { robin.muda('PECK'); robin.tocar('land_idle_A0'); } }, negar: () => { robin.acorda(); if (robin.livre) robin.muda('LOOK_AT'); E.nega = 1.3; },
  // a execução é o próprio voo: o andamento é a posição dele na rota
  voar(aoAndar, aoFim) { let vivo = true, saiu = false; quando(() => !vivo || robin.livre && !robin.vidro, () => { if (!vivo) return; robin.perto = false; tomada('voo', 1.1); saiu = robin.passear(); if (!saiu) return aoFim(); const g = () => { if (!vivo) return; if (robin.rota) aoAndar(robin.rota.s / robin.rota.total); else if (robin.livre) { vivo = false; if (E.aberto) tomada('lado', 1.2); return aoFim(); } E.vigia = g; }; g(); }); return () => { vivo = false; robin.rota = null; E.vigia = null; if (E.aberto) tomada('lado', 1.2); }; },
  bicar(texto) { const vai = () => { if (!robin.livre) return setTimeout(vai, 120); robin.perto = false; const x = E.aberto && largo() ? .33 : .5; robin.bicarTela(() => M.noVidro(x, .8, 2.5)); E.bico = () => { const b = $('#bilhete'); if (texto) { b.textContent = texto; b.hidden = false; clearTimeout(E.bT); E.bT = setTimeout(() => b.hidden = true, 5200); } }; }; vai(); } };
robin.aoBicar = n => { const q = M.naTela(robin.bico.getWorldPosition(new V())), o = document.createElement('i'); o.className = 'onda'; o.style.left = q.x + 'px'; o.style.top = q.y + 'px'; B.append(o); setTimeout(() => o.remove(), 1200); if (n === 1) { E.bico?.(); E.bico = null; } };
robin.circuito = () => ({ pontos: (E.aberto ? [[-.35, .8, .5], [-.5, 1.05, -.9], [.5, 1.3, -1.7], [1.3, 1.1, -.7], [.9, .85, .5]] : [[-1.7, 1.25, .5], [-2.2, 1.5, -2.6], [.6, 1.9, -4.2], [2.7, 1.35, -1.9], [1.7, 1.05, .8]]).map(p => new V(...p)) }); robin.ocupado = () => E.ato !== 3 || !!E.aberto || E.roda || M.U.t.value - P.t < 6;

// ponteiro
const nada = e => e.preventDefault(), sobreAve = () => { const c = M.naTela(robin.centro), k = Math.max(B.classList.contains('toque') ? 66 : 48, .43 * M.porUnidade(M.cam.position.distanceTo(robin.centro))); return Math.hypot((P.x - c.x), (P.y - c.y)) / k; };
const move = e => { const dx = e.clientX - P.x; P.x = e.clientX; P.y = e.clientY - (e.pointerType === 'touch' && !E.roda && !P.segurou ? 34 : 0); P.usado = true; P.t = M.U.t.value; P.moveu += Math.abs(dx); if (P.baixo) P.andou += Math.hypot(e.movementX || dx, e.movementY || 0);
  if (!P.orbita && Math.abs(dx) > 1.5 && sobreAve() < 1.05) { const d = Math.sign(dx); if (P.dir && d !== P.dir) { P.reversos++; P.desde = M.U.t.value; } P.dir = d; } robin.ocio = E.dormindo ? robin.ocio : 0; };
const tela = $('#tela'), dedos = new Map(), orbita = v => { P.orbita = M.O.mao = v; };
addEventListener('pointermove', e => { const a = dedos.get(e.pointerId); if (a) { const dx = e.clientX - a.x, dy = e.clientY - a.y; if (dedos.size > 1) { const b = [...dedos].find(([i]) => i !== e.pointerId)[1], d0 = Math.hypot(a.x - b.x, a.y - b.y); a.x = e.clientX; a.y = e.clientY; M.aproximar(lim(d0 / Math.max(20, Math.hypot(a.x - b.x, a.y - b.y)), .8, 1.25)); M.girar(dx / 2, dy / 2); return; } a.x = e.clientX; a.y = e.clientY;
  if (P.orbita) { M.girar(dx, dy); P.andou += Math.hypot(dx, dy); P.rodou = (P.rodou ?? 0) + Math.abs(dx) / Math.min(innerWidth, 1100); if (P.rodou > .14) avanca(2); if (e.pointerType === 'touch') return; } } move(e); }, { passive: true });
tela.addEventListener('wheel', e => { e.preventDefault(); if (!M.voando) M.aproximar(Math.exp(lim(e.deltaY, -90, 90) * .0016)); }, { passive: false }); for (const n of ['gesturestart', 'gesturechange']) addEventListener(n, nada);
tela.addEventListener('pointerdown', e => { B.classList.toggle('toque', e.pointerType === 'touch'); dedos.set(e.pointerId, { x: e.clientX, y: e.clientY }); tela.setPointerCapture(e.pointerId); if (dedos.size > 1) { P.baixo = false; if (!M.voando) orbita(true); return; } const luzX = P.x, luzY = P.y; move(e); if (!M.voando && !E.roda && sobreAve() > 1.25 && !(E.ato === 1 && e.pointerType === 'touch')) { orbita(true); if (e.pointerType === 'touch') { P.toqueX = P.x; P.toqueY = P.y; P.x = luzX; P.y = luzY; } } P.baixo = true; P.andou = 0; P.desceu = M.U.t.value; P.segurou = false; P.tinhaRoda = E.roda; tela.setPointerCapture(e.pointerId); });
const solta = e => { dedos.delete(e.pointerId); if (!dedos.size) orbita(false); };
addEventListener('pointerup', e => { const girava = P.orbita; solta(e); if (!P.baixo) return; P.baixo = false; if (girava && P.andou < 10 && e.pointerType === 'touch') { P.x = P.toqueX; P.y = P.toqueY; P.t = M.U.t.value; } if (girava && P.andou >= 10) return; if (E.roda) { if (E.mira >= 0) return abrir(DIR[E.mira]); if (P.tinhaRoda) abreRoda(false); return; } if (E.ato > 1 && !E.aberto && P.andou < 12 && sobreAve() < 1.1) abreRoda(true); else if (E.aberto && P.andou < 8 && e.target === tela) fechar(); });
addEventListener('pointercancel', e => { solta(e); P.baixo = false; }); tela.addEventListener('contextmenu', e => { e.preventDefault(); if (E.ato > 1 && !E.aberto) abreRoda(true); });
tela.addEventListener('dblclick', () => { if (E.ato > 1 && !E.roda && !E.aberto && sobreAve() > 1.2) { const x = P.x / innerWidth, y = lim(P.y / innerHeight + .2, .3, .9); robin.bicarTela(() => M.noVidro(x, y, 2.5)); } });
$('#saltar').onclick = () => ir(2);
ave.onclick = () => E.ato === 1 ? E.dormindo && decolar() : E.aberto ? fechar() : abreRoda(!E.roda, true);
roda.onclick = e => { const b = e.target.closest('button'); if (b) abrir(b.dataset.v); }; $('#fechar').onclick = () => fechar(); $('#denovo').onclick = () => ir(1); $('#atos').onclick = e => { const a = +e.target.dataset.a; if (a) ir(a); };
addEventListener('keydown', e => { if (e.key === 'Escape' && E.cine) return recolhe(); if (e.key === 'Escape') { if (E.roda) { abreRoda(false); ave.focus(); } else fechar(); } const i = ['ArrowUp', 'ArrowRight', 'ArrowDown', 'ArrowLeft'].indexOf(e.key); if (i >= 0 && E.roda) { e.preventDefault(); roda.children[i].focus(); } else if (e.target.tagName !== 'INPUT') { if (i >= 0 && M.voando) { e.preventDefault(); P.usado = true; P.t = M.U.t.value; P.x = lim(P.x + [0, 1, 0, -1][i] * innerWidth * .14, 0, innerWidth); P.y = lim(P.y + [-1, 0, 1, 0][i] * innerHeight * .14, 0, innerHeight); } else if (i >= 0) { e.preventDefault(); M.girar([0, -46, 0, 46][i], [34, 0, -34, 0][i]); } if (e.key === '+' || e.key === '=') M.aproximar(.9); if (e.key === '-') M.aproximar(1.11); } });
$('#som').onclick = () => { som.ligado ? som.desligar() : som.ligar(); $('#som').setAttribute('aria-pressed', som.ligado); $('#som').textContent = som.ligado ? 'Desligar o som' : 'Ligar o som'; }; $('#creditos').onclick = () => $('#folha').showModal(); $('#folha').onclick = e => { if (e.target === e.currentTarget) e.currentTarget.close(); };
// teclado virtual: o painel sobe com ele e a cena continua visível acima
if (window.visualViewport) { const vv = visualViewport, tec = () => { const kb = Math.max(0, innerHeight - vv.height - vv.offsetTop), digita = document.activeElement?.tagName === 'INPUT' && !largo(), aberto = digita && (kb > 90 || vv.height < 420); B.classList.toggle('teclado', aberto); B.style.setProperty('--kb', (aberto ? kb : 0) + 'px'); B.style.setProperty('--vh', vv.height + 'px'); }; vv.addEventListener('resize', tec); vv.addEventListener('scroll', tec); addEventListener('focusin', () => setTimeout(tec, 60)); addEventListener('focusout', () => setTimeout(tec, 60)); }
som.unir(M); addEventListener('resize', enquadrar);
// se a rede cair de verdade, a cena se cala e ele fica
addEventListener('offline', () => { M.mudo = 1; const b = $('#bilhete'); b.textContent = 'Quando o mundo se desconecta, Robin continua aqui.'; b.hidden = false; clearTimeout(E.bT); E.bT = setTimeout(() => b.hidden = true, 7000); robin.acorda(); if (E.ato > 1 && robin.livre) robin.muda('SING'); }); addEventListener('online', () => M.mudo = 0);

// tutorial implícito: uma segunda luz faz o gesto ao lado do Robin até o visitante repeti-lo
const LICOES = [
  { d: 'Leve a luz para outro ponto do galho', g: (t, c) => { const k = t % 3.4 / 2.4, s = lim(k, 0, 1), a = s * s * (3 - 2 * s); return [c.x + .35 + a * 1.05, c.y + .28 + Math.sin(a * 3.1) * .22, .6, lim(k < 1 ? k * 5 : 6 - k * 5, 0, 1)]; } },
  { d: 'Faça carinho: passe a luz no peito dele', g: (t, c) => [c.x + Math.sin(t * 3.6) * .27, c.y - .02 + Math.cos(t * 7.2) * .02, .62, .9] },
  { d: 'Arraste o vazio para dar a volta', g: (t, c) => { const a = lim(t % 3.6 / 2.6, 0, 1), s = a * a * (3 - 2 * a); return [c.x + 1.15 - s * 2.3, c.y + .62 + Math.sin(s * 3.14) * .2, .3, lim(a < 1 ? a * 6 : 6 - (t % 3.6) * 1.66, 0, 1)]; } },
  { d: 'Segure sobre ele', g: (t, c) => { const k = t % 2.6; return [c.x + .02, c.y, .62, k < 1.7 ? .35 + k * .6 : lim(1.35 - (k - 1.7) * 3, 0, 1), 1 + (k < 1.7 ? k * .75 : 1.3 + (k - 1.7) * 2)]; } },
  { d: 'Leve a luz para o alto', g: (t, c) => { const k = t % 3 / 2.3; return [c.x + .95, c.y - .1 + Math.min(k, 1) ** 1.5 * 1.15, .5, lim(k < 1 ? k * 5 : 5.4 - k * 4.4, 0, 1)]; } } ];
const licao = () => E.ato !== 2 || E.aberto || E.roda ? -1 : E.passo < 4 ? E.passo : E.acesos.size >= 2 ? 4 : E.acesos.size ? -1 : 3;
const avanca = n => { if (E.passo === n) { E.passo++; E.passoT = -.6; dica.classList.remove('vista'); } };

const FRAG = [[1.75, 'A evidência vem\nantes do nome.'], [3.2, 'O guardião não é aquele\nque obedece a tudo.'], [-1.7, 'Uma presença que informa\nsem sequestrar a atenção.']].map(([a, t]) => { const el = document.createElement('p'); el.className = 'fragmento'; el.textContent = t; $('main').prepend(el); return { el, o: 0, p: new V(Math.sin(a) * 9, 2.15, -Math.cos(a) * 9) }; });
let ant = performance.now(), espera = 0, alto = 0;
function quadro(ag) {
  requestAnimationFrame(quadro); if (document.hidden || E.cine && ag - E.cine > 1500) { ant = ag; return; } /* coberta pelo filme, a cena descansa */ const bruto = (ag - ant) / 1000; ant = ag; const dt = Math.min(.05, bruto), t = M.U.t.value; E.t += dt; E.passoT += dt;
  for (const f of E.fazer.filter(f => f.em <= t)) { E.fazer.splice(E.fazer.indexOf(f), 1); if (f.ato === E.ato) f.f(); } { const g = E.vigia; E.vigia = null; g?.(); }
  const c = robin.centro, qc = M.naTela(c), dist = sobreAve();
  // sem visitante, a luz vagueia; com ele, obedece
  if (robin.vidro) { const q = M.naTela(c); M.luzAlvo.copy(M.noVidro(q.x / innerWidth + (largo() ? .13 : .3), q.y / innerHeight - .2, 1.7)); }
  else if (robin.rota && E.aberto) M.luzAlvo.copy(M.ao(c, .34, .12, .6));
  else if (E.aberto) { const q = M.noMundo(P.x, P.y); if (P.usado && t - P.t < 4 && P.x < innerWidth * .6) M.luzAlvo.copy(q); else M.luzAlvo.copy(M.ao(c, -.42, .34 + Math.sin(t) * .04, .85)); }
  else if (P.usado) M.luzAlvo.copy(M.noMundo(P.x, P.y)); else M.luzAlvo.copy(M.ao(E.poleiro, 1 + Math.sin(t * .5) * .35, .75 + Math.sin(t * .8) * .16, .7));
  if (M.voando && E.ato === 1) M.luzAlvo.copy(M.luzPos);
  M.cursor(P.x / innerWidth * 2 - 1, P.y / innerHeight * 2 - 1);

  if (E.ato === 1 && !E.dormindo) { if (M.voando) voar(dt); } else if (E.ato === 1) { if (E.dormindo) { robin.ocio = 99; if (robin.estado === 'IDLE') dorme(); } M.revela += ((E.t > 7 ? 1 : 0) + E.achado * .8 - M.revela) * dt * .6;
    if (E.t > 1.2) E.achado = lim(E.achado + (P.usado && dist < 1.15 ? dt / 1.5 : -dt * .5), 0, 1); robin.modelo.position.z = 0; M.tomada([M.lar.x + .9 - .3 * E.achado, M.lar.y + 1.5 - .35 * E.achado, M.lar.z + 6.2 - E.achado * 2.8], [M.lar.x + .1, M.lar.y + .5, M.lar.z], 29, 1.2); if (E.achado >= 1) decolar(); }
  if (E.ato > 1) { M.revela += (.55 - M.revela) * dt; }
  if (E.ato > 1) {
    // carinho: vaivém sobre o corpo
    if (t - P.desde > 1.1) P.reversos = 0; if (P.reversos >= 3 && !E.roda && !E.aberto) { P.reversos = 0; P.dir = 0; if (robin.carinho()) avanca(1); }
    // segurar abre a roda; arrastar escolhe
    if (P.baixo && !P.orbita && !E.roda && !E.aberto && !P.segurou && dist < 1.15 && P.andou < 16 && t - P.desceu > .42) { P.segurou = true; P.tinhaRoda = false; abreRoda(true); }
    if (E.roda) { const dx = P.x - qc.x, dy = P.y - qc.y, l = Math.hypot(dx, dy); E.mira = l < 62 ? -1 : Math.abs(dy) > Math.abs(dx) ? (dy < 0 ? 0 : 2) : dx > 0 ? 1 : 3; if (!P.usado) E.mira = -1; [...roda.children].forEach((b, i) => b.classList.toggle('alvo', i === E.mira)); }
    // a luz parada noutro ponto do galho o chama
    const longe = p => { const q = M.naTela(p); return Math.hypot(q.x - P.x, (q.y - P.y) * .4); }, m = M.poleiros.reduce((a, b) => longe(b) < longe(a) ? b : a), perto = longe(m) < longe(E.poleiro) - 40 ? m : E.poleiro;
    if (P.usado && !P.orbita && !E.aberto && !E.roda && robin.livre && perto !== E.poleiro && dist > 1.5 && P.y > innerHeight * .2 && M.luzVel < 1.6 && Math.abs(M.luzPos.y - perto.y) < 1.1) { if ((espera += dt) > .55) { espera = 0; robin.acorda(); robin.perto = false; E.poleiro = perto; avanca(0); } } else espera = Math.max(0, espera - dt * 2);
    robin.perto = P.usado && !E.aberto && robin.livre && dist < 1.5 && t - P.t < 3 && robin.estado !== 'AFFECTION'; if (robin.perto && robin.estado === 'REST') robin.acorda();
    if (E.ato === 2 && E.acesos.size >= 2 && !E.aberto && !E.roda && P.usado && P.y < innerHeight * .2) { if ((alto += dt) > .9) { alto = 0; ir(3); } } else alto = 0;
    if (E.acesos.size >= 2) M.auroraAlvo = E.ato === 2 ? claridade() + alto * .1 : M.mudo ? .3 : 1;
  }
  if (E.ato === 1) { const f = fala.getBoundingClientRect(), l = M.naTela(M.luzPos); fala.style.setProperty('--lx', l.x - f.left + 'px'); fala.style.setProperty('--ly', l.y - f.top + 'px'); }
  { const base = E.poleiro.x > .5 ? -.35 : E.aberto ? .35 : .22, atual = E.vira ?? base, dif = Math.atan2(Math.sin(M.yaw - atual), Math.cos(M.yaw - atual)); E.costas = Math.abs(dif) > 1.45 && !P.orbita && robin.estado === 'IDLE' && !E.dormindo ? (E.costas ?? 0) + dt : 0;
    if (E.costas > 1.8) { E.costas = 0; E.vira = M.yaw - Math.sign(dif) * (.3 + Math.random() * .4); robin.muda('HOP'); robin.de = robin.pos.clone(); robin.tocar('land_hop_1', .1, { uma: true }); } }
  // fragmentos do manifesto, espalhados pela mata: só quem dá a volta os encontra
  for (const f of FRAG) { const q = f.p.clone().project(M.cam), fr = q.z < 1 && Math.abs(q.x) < 1.2, x = (q.x * .5 + .5) * innerWidth, y = (.5 - q.y * .5) * innerHeight, perto = lim(1.35 - Math.hypot(x - P.x, y - P.y) / (innerHeight * .42), 0, 1), centro = lim(1.25 - Math.abs(q.x) * 1.7, 0, 1), quer = fr && E.ato > 1 && !E.aberto && !E.roda && $('#bilhete').hidden ? Math.max(centro * (f.achado ? .8 : .5), perto) : 0; f.o += (quer - f.o) * (1 - Math.exp(-dt * 2.2));
    if (quer > .6 && f.o > .5 && !f.achado) { f.achado = true; M.sopro = 1.2; som.soprar(); if (robin.livre) robin.muda('LOOK_AT'); } f.el.style.opacity = f.o < .01 ? 0 : f.o; f.el.style.visibility = f.o < .01 ? 'hidden' : 'visible'; if (f.o > .01) f.el.style.transform = `translate(${x}px,${y}px) translate(-50%,-50%)`; f.el.style.filter = `blur(${((1 - f.o) * 5).toFixed(1)}px)`; }
  B.classList.toggle('manha', E.ato > 1 && M.aurora > .16);
  // gesto-fantasma
  const n = E.ato === 1 ? (E.dormindo && E.t > 4 && dist > 1.4 ? 9 : -1) : licao(), ok = n >= 0 && E.passoT > 1.4 || n === 9; let op = 0; const calado = robin.vidro || !robin.livre;
  if (n === 9) { const k = E.t % 3.2 / 2.4, a = lim(k, 0, 1); M.guia.position.copy(M.ao(c, (1 - a) * 1.25, (1 - a) * .35, .6)); op = lim(k < 1 ? k * 4 : 5.2 - k * 4.2, 0, 1) * .75; M.guia.scale.setScalar(.36); dica.textContent = B.classList.contains('toque') || matchMedia('(pointer:coarse)').matches ? 'Arraste a luz até ele' : 'Leve a luz até ele'; }
  else if (ok) { const [x, y, z, o, e = 1] = LICOES[n].g(E.passoT, c); M.guia.position.copy(M.ao(c, x - c.x, y - c.y, z)); op = o * .85; M.guia.scale.setScalar(.36 * e); dica.textContent = n === 0 && B.classList.contains('toque') ? 'Toque em outro ponto do galho' : LICOES[n].d; }
  { const s = ok && n === 2 && !M.calmo ? Math.sin(E.passoT * 1.75) * .13 : E.ato > 1 && !E.aberto && !E.roda && !M.calmo && M.O.livre > 9 && t - P.t > 7 ? Math.sin(t * .11) * .3 : 0; M.O.sugere += (s - M.O.sugere) * Math.min(1, dt * (Math.abs(s) > .13 || E.passo > 2 ? .5 : 2)); } // o próprio mundo oscila, convidando a girar
  if (calado) op = 0; M.guia.material.opacity += (op - M.guia.material.opacity) * Math.min(1, dt * 8); dica.classList.toggle('vista', ok && !robin.vidro && robin.livre && $('#bilhete').hidden && !(E.ato === 2 && E.t < 9 && E.passo === 0 && E.passoT < 1.4));
  const lw = dica.offsetWidth; dica.style.transform = `translate(${lim(qc.x - lw / 2, 16, innerWidth - lw - 16)}px,${lim(qc.y + innerHeight * (largo() ? .19 : .13), 60, Math.min(innerHeight - (largo() ? 130 : 60), fala.classList.contains('some') ? 1e4 : fala.offsetTop + (largo() ? 1e4 : 0)) - (largo() ? 0 : dica.offsetHeight + 8))}px)`;
  ave.style.transform = `translate(${qc.x}px,${qc.y}px)`; ave.setAttribute('aria-label', E.ato === 1 ? 'Acordar o Robin' : 'Robin: abrir os quatro caminhos'); if (E.roda) roda.style.transform = `translate(${lim(qc.x, largo() ? 260 : 138, innerWidth - (largo() ? 260 : 138))}px,${innerHeight < 480 ? lim(qc.y, 130, innerHeight - 132) : largo() ? lim(qc.y, 230, innerHeight - 250) : lim(qc.y, 156, innerHeight - 170)}px)`;
  document.querySelector(`[data-a="1"]`)?.style.setProperty('--k', E.ato > 1 ? 1 : E.achado); if (E.ato === 3) document.querySelector('[data-a="3"]').style.setProperty('--k', M.aurora);
  M.p = M.mudo ? 9 : 2 * (1 - M.aurora); E.nega = Math.max(0, (E.nega ?? 0) - dt); const foco = E.nega ? M.ao(c, Math.sin(E.nega * 13) * 1.1, .1, 2) : E.aberto && t % 9 > 5.5 ? M.noVidro(.8, .5, 2.2) : P.usado || E.ato === 1 ? M.luzPos : null;
  M.passo(dt, { pos: E.poleiro, yaw: E.ato === 1 ? .5 : E.vira ?? (E.poleiro.x > .5 ? -.35 : E.aberto ? .35 : .22), pouso: true, apoio: dx => E.ato === 3 && !P.usado ? M.casca(lim(E.poleiro.x + dx, -.6, 1.7)) : null }, foco);
}
E.passo = 0; tomada('sono', 1, true); ir(1); requestAnimationFrame(quadro); carga.classList.add('fora'); setTimeout(() => carga.remove(), 1800);
if (location.hash === '#inspecao') window.AVIS = { M, E, P, ir, abrir, abreRoda, fechar, robin };
