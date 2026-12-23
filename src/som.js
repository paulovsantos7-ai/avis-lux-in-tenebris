// Som do mundo, todo sintetizado na hora (nenhum arquivo). Nada existe até o visitante ligar; nada roda com a página oculta.
const R = Math.random, entre = (a, b) => a + R() * (b - a), lim = (v, a, b) => Math.min(b, Math.max(a, v));
const ler = () => { try { return JSON.parse(localStorage.getItem('avis-som')) || {}; } catch { return {}; } }, gravar = o => { try { localStorage.setItem('avis-som', JSON.stringify(o)); } catch {} };
let c, mestre, seco, cena, eco, ruido, mundo = null, laço = 0, proxAve = 0, proxGrilo = 0, proxFolha = 0, amb = {}, zum, ligado = false, vol = lim(+(ler().v ?? .6), 0, 1);

const ganho = (v, para) => { const g = c.createGain(); g.gain.value = v; g.connect(para); return g; }, filtro = (tipo, f, q, para) => { const n = c.createBiquadFilter(); n.type = tipo; n.frequency.value = f; n.Q.value = q; n.connect(para); return n; };
const lugar = (pan = 0, molhado = .25) => { const p = c.createStereoPanner(); p.pan.value = lim(pan, -.9, .9); p.connect(cena); p.connect(ganho(molhado * 2.6, eco)); return p; };
const env = (t, pico, sobe, cai, para) => { const g = ganho(0, para); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(pico, t + sobe); g.gain.exponentialRampToValueAtTime(.0001, t + sobe + cai); return g; };
const nota = (t, f, f2, dura, pico, para, { sobe = .006, vib = 0, fundo = 0, onda = 'sine' } = {}) => { const o = c.createOscillator(); o.type = onda; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(f2, t + dura); if (vib) { const l = c.createOscillator(); l.frequency.value = vib; l.connect(ganho(fundo, o.frequency)); l.start(t); l.stop(t + dura + .05); } o.connect(env(t, pico, sobe, dura, para)); o.start(t); o.stop(t + sobe + dura + .05); };
const sopro = (t, f, q, dura, pico, para, sobe = .008, tipo = 'bandpass', f2 = f) => { const s = c.createBufferSource(), k = filtro(tipo, f, q, env(t, pico, sobe, dura, para)); s.buffer = ruido; s.playbackRate.value = entre(.85, 1.2); k.frequency.setValueAtTime(f, t); k.frequency.exponentialRampToValueAtTime(f2, t + sobe + dura); s.connect(k); s.start(t, R() * 4); s.stop(t + sobe + dura + .05); };
const madeira = (t, f, pico, para) => { for (const [k, a, d] of [[1, 1, .5], [2.76, .28, .16], [5.4, .1, .07]]) nota(t, f * k, f * k * .997, d, pico * a, para, { sobe: .003 }); }; // lâmina de madeira, macia

// canto do pisco: notas finas e agudas, gorjeios líquidos, frases que nunca se repetem
const frase = (t, n, pico, para) => { for (let i = 0; i < n; i++) { const s = R(), a = pico * entre(.45, 1); let d; if (s < .35) { const f = entre(5200, 7400); d = entre(.05, .11); nota(t, f, f * entre(.86, 1.12), d, a * .55, para); } else if (s < .75) { const f = entre(2900, 4700); d = entre(.12, .26); nota(t, f, f * entre(.8, 1.15), d, a, para, { sobe: .015, vib: entre(17, 34), fundo: entre(180, 620) }); } else { const f = entre(3600, 5600); d = entre(.09, .18); nota(t, f, f * entre(.55, .72), d, a * .9, para, { sobe: .01 }); } t += d * entre(.75, 1.05) + (R() < .18 ? entre(.12, .3) : .02); } return t; };
const tique = (t, para, pico = .05) => { nota(t, 4300 * entre(.94, 1.06), 2300, .022, pico, para, { sobe: .001 }); sopro(t, 4200, 3, .012, pico * .8, para, .001); };
const palco = () => { const q = mundo?.naTela(mundo.robin.centro); return q ? lim(q.x / innerWidth * 2 - 1, -1, 1) * .7 : 0; };

const EV = {
  SING: t => frase(t + .1, Math.round(entre(7, 14)), .05, lugar(palco(), .5)),
  AFFECTION: t => frase(t + .05, Math.round(entre(3, 5)), .032, lugar(palco(), .35)),
  CURIOUS: t => { if (R() < .55) { const l = lugar(palco(), .3); for (let i = 0, n = 1 + Math.floor(R() * 2.4); i < n; i++) tique(t + i * entre(.12, .19), l, .035); } },
  CELEBRATE: t => frase(t, 6, .045, lugar(palco(), .5)),
  FLIGHT: t => { const l = lugar(palco(), .15); for (let i = 0; i < 7; i++) sopro(t + i * entre(.066, .078), entre(480, 760), 1.1, .05, .16 * (1 - i * .11), l, .012); },
  LAND: t => { const l = lugar(palco(), .12); sopro(t, 260, .8, .09, .2, l, .006, 'lowpass'); for (let i = 0; i < 2; i++) sopro(t + .03 + i * .045, entre(1900, 2700), 4, .02, .06, l, .001); },
  PECK: t => { const l = lugar(palco(), .15); for (let i = 0; i < 3; i++) { const u = t + .3 + i * entre(.2, .27); sopro(u, entre(1300, 1700), 7, .035, .22, l, .001); nota(u, entre(620, 760), 420, .03, .04, l, { sobe: .001 }); } },
  PREEN: t => { const l = lugar(palco(), .1); for (let i = 0; i < 4; i++) sopro(t + .2 + i * entre(.22, .4), entre(3200, 5200), .9, .09, .022, l, .03); },
  HOP: t => sopro(t + .4, entre(1500, 2300), 3, .025, .05, lugar(palco(), .1), .001)
};

const montar = () => {
  c = new (window.AudioContext || window.webkitAudioContext)({ latencyHint: 'playback' }); const comp = c.createDynamicsCompressor(); comp.threshold.value = -14; comp.ratio.value = 3; comp.connect(c.destination); mestre = ganho(0, comp); seco = ganho(1, mestre); cena = ganho(2.6, mestre);
  ruido = c.createBuffer(1, c.sampleRate * 6, c.sampleRate); { const d = ruido.getChannelData(0); let a = 0, b = 0, e = 0; for (let i = 0; i < d.length; i++) { const w = R() * 2 - 1; a = .997 * a + w * .03; b = .96 * b + w * .06; e = .6 * e + w * .1; d[i] = (a + b + e) * 1.5; } const n = 4000; for (let i = 0; i < n; i++) { const k = i / n; d[i] = d[i] * k + d[d.length - n + i] * (1 - k); } }
  const im = c.createBuffer(2, c.sampleRate * 1.7, c.sampleRate); for (let l = 0; l < 2; l++) { const d = im.getChannelData(l); let s = 0; for (let i = 0; i < d.length; i++) { const k = i / d.length; s += ((R() * 2 - 1) - s) * (.75 - .6 * k); d[i] = s * Math.pow(1 - k, 3.4) * (i < 900 ? i / 900 : 1) * .5; } } // vale aberto: eco longo e escuro
  const conv = c.createConvolver(); conv.buffer = im; conv.connect(ganho(.8, mestre)); eco = conv;
  // vento em duas camadas de períodos que não coincidem, folhas e insetos ao longe
  const camada = (tipo, f, q, taxa, pan) => { const s = c.createBufferSource(), p = c.createStereoPanner(), g = ganho(0, p), k = filtro(tipo, f, q, g); p.pan.value = pan; p.connect(seco); s.buffer = ruido; s.loop = true; s.loopEnd = 6 - 4000 / c.sampleRate; s.playbackRate.value = taxa; s.connect(k); s.start(0, R() * 5); return { g: g.gain, f: k.frequency }; };
  amb = { ventoE: camada('lowpass', 420, .4, .61, -.55), ventoD: camada('lowpass', 520, .4, .83, .55), folhas: camada('bandpass', 3400, .6, 1.07, .2) };
  { const p = c.createStereoPanner(), g = ganho(0, p), k = filtro('lowpass', 900, .8, g); p.connect(seco); for (const [f, a] of [[196, .5], [203, .35], [398, .16]]) { const o = c.createOscillator(); o.type = 'sawtooth'; o.frequency.value = f; const l = c.createOscillator(); l.frequency.value = entre(3, 6); l.connect(ganho(7, o.frequency)); l.start(); o.connect(ganho(a, k)); o.start(); } zum = { g: g.gain, p: p.pan, k: k.frequency }; }
};

const vigiar = () => { // oito vezes por segundo, fora do laço de desenho
  if (!mundo || c.state !== 'running') return; const t = c.currentTime, p = mundo.p, peso = i => Math.max(0, 1 - Math.abs(p - i)), v = .4 * (.5 + .3 * Math.sin(t * .13) + .2 * Math.sin(t * .31 + 1.7)) + .6 * mundo.rajada(-4), v2 = .4 * (.5 + .3 * Math.sin(t * .097 + 2) + .2 * Math.sin(t * .27)) + .6 * mundo.rajada(4); // a rajada que dobra o capim cruza o estéreo
  const alvo = (a, x, k = 1.2) => a.setTargetAtTime(x, t, k); const vento = .036 * peso(0) + .025 * peso(1) + .045 * peso(2);
  alvo(amb.ventoE.g, vento * (.45 + v)); alvo(amb.ventoD.g, vento * (.45 + v2)); alvo(amb.ventoE.f, 260 + 380 * v); alvo(amb.ventoD.f, 300 + 420 * v2); alvo(amb.folhas.g, (.02 * peso(0) + .035 * peso(1) + .014 * peso(2)) * v * v2 * 2);
  const a = mundo.fauna.abelha; if (a?.visible) { const q = mundo.naTela(a.position), d = mundo.robin.pos.distanceTo(a.position); alvo(zum.g, .02 * a.scale.x * (q.x < -80 || q.x > innerWidth + 80 ? .25 : 1) / (1 + d * .15), .15); alvo(zum.p, lim(q.x / innerWidth * 2 - 1, -.9, .9), .1); alvo(zum.k, 700 + 500 * v, .3); } else alvo(zum.g, 0, .2);
  if (t > proxAve) { if (proxAve) { const l = lugar(entre(-.9, .9), .9), k = filtro('lowpass', 5200, .3, l); if (R() < .5) frase(t, Math.round(entre(3, 7)), .011, k); else { const f = entre(2300, 3400); for (let i = 0, n = 2 + Math.floor(R() * 3); i < n; i++) nota(t + i * entre(.28, .36), f, f * entre(.86, .95), .2, .012, k, { sobe: .03 }); } } proxAve = t + entre(6, 17) * (1 + peso(2) * .8); } // aves do vale
  if (t > proxGrilo) { const g = peso(2) * .0075 + peso(1) * .002; if (g > .002) { const l = lugar(entre(-.8, .8), .4), f = entre(4100, 4500); for (let i = 0; i < 4; i++) nota(t + i * .042, f, f * .99, .026, g, l, { sobe: .008 }); } proxGrilo = t + entre(.9, 3.4); }
  const b = mundo.fauna.besouro; if (t > proxFolha) { if (b?.visible) { const l = lugar(lim(mundo.naTela(b.position).x / innerWidth * 2 - 1, -.8, .8), .05); for (let i = 0; i < 4; i++) sopro(t + i * entre(.05, .11), entre(3600, 5600), 6, .012, .012, l, .001); } proxFolha = t + entre(5, 12); }
};
const tocar = f => { if (ligado && c?.state === 'running') f(c.currentTime + .01); };
const nivel = (s = .4) => mestre?.gain.setTargetAtTime(ligado ? vol * vol * 1.6 : 0, c.currentTime, s), acordar = () => { if (!ligado || document.hidden) return; c.resume(); clearInterval(laço); laço = setInterval(vigiar, 125); };

export const som = {
  alerta(n) { tocar(t => { const l = lugar(palco(), .3); for (let i = 0; i < n; i++) tique(t + i * .17, l, .075); }); }, // o tique seco com que o pisco avisa
  get ligado() { return ligado; }, get volume() { return vol; }, get lembrado() { return !!ler().l; },
  unir(m) { mundo = m; const antes = m.robin.aoMudar; m.robin.aoMudar = (n, v) => { antes?.(n, v); if (n !== v && EV[n]) tocar(EV[n]); }; },
  ligar() { if (!c) montar(); ligado = true; acordar(); nivel(.7); gravar({ v: vol, l: 1 }); },
  desligar() { ligado = false; gravar({ v: vol, l: 0 }); if (!c) return; nivel(.08); clearInterval(laço); setTimeout(() => { if (!ligado) c.suspend(); }, 450); },
  ajustar(v) { vol = lim(v, 0, 1); gravar({ v: vol, l: ligado ? 1 : 0 }); if (c) nivel(.05); },
  toque() { tocar(t => { const l = lugar(0, .12); nota(t, 540 * entre(.96, 1.04), 390, .05, .035, l, { sobe: .002 }); }); },
  roçar() { tocar(t => { const l = lugar(0, .15); sopro(t, 2600, .7, .28, .05, l, .05, 'bandpass', 4200); sopro(t + .16, 3600, .8, .3, .028, l, .07); }); },
  soprar() { tocar(t => sopro(t, 700, .7, 1, .12, lugar(-.1, .4), .3, 'bandpass', 2400)); },
  plantar() { tocar(t => { const l = lugar(-.1, .3); sopro(t, 210, .8, .16, .3, l, .008, 'lowpass'); sopro(t + .1, 1500, .8, .2, .035, l, .02); madeira(t + .22, 392 * entre(.99, 1.01), .035, l); }); },
  broto(i) { tocar(t => madeira(t, [440, 523.25, 659.26][i % 3] * entre(.995, 1.005), .05, lugar(entre(-.4, .1), .5))); },
  florir() { tocar(t => { const l = lugar(-.15, .75); [329.63, 440, 493.88, 659.26].forEach((f, i) => madeira(t + .35 + i * entre(.15, .21), f, .036 - i * .004, l)); }); }
};
document.addEventListener('visibilitychange', () => { if (!c) return; if (document.hidden) { clearInterval(laço); c.suspend(); } else acordar(); });
