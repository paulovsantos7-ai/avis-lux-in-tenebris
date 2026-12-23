// As janelas do AVIS em volta do Robin: painel com ponta voltada para ele, Mercurius à parte, flor de quatro pétalas, pergunta com tempo, falas e corações.
import * as D from './hud.js';
const $ = s => document.querySelector(s), lim = (x, a, b) => Math.min(b, Math.max(a, x)), el = (tag, props = {}, ...f) => { const o = Object.assign(document.createElement(tag), props); o.append(...f); return o; };
const ABA = { agenda: 'conversa', imago: 'ratio', disciplina: 'robin' };
export const NOMES = { conversa: 'Conversa', prompts: 'Prompts', operacao: 'Operação', agenda: 'Agenda', imago: 'Ateliê', ratio: 'Ajustes', disciplina: 'Sobre você', robin: 'Robin', itens: 'Itens', mercurius: 'Mercurius' };
// respostas do original (insight.py): a escolha é anotada, o silêncio nunca conta como resposta
const HUMOR = { texto: 'Como está o dia por aí?', opcoes: ['Leve', 'Normal', 'Cansaço', 'Dia difícil'], resposta: { Leve: 'Anotado. Aproveite o vento a favor.', Normal: 'Anotado. Obrigado por contar.', Cansaço: 'Anotado. Hoje, menos coisas e melhor feitas.', 'Dia difícil': 'Anotado. Fico por perto, sem cobrança. Se pesar, fale com alguém de confiança.' } };
const AFAGO = ['Aí. Bem aí.', 'Isso é suborno. Aceito.', 'Mais um pouco e eu ronrono.'];

export function criarJanelas({ calmo, largo }) {
  const painel = $('#painel'), merc = $('#mercurius'), roda = $('#roda'), perg = $('#pergunta'), dito = $('#dito'), dica = $('#abrir-menu'), ponta = painel.querySelector('.ponta'), alta = () => largo() && innerHeight >= 600, dupla = () => innerWidth >= 1120 && alta();
  D.vestir('original'); const J = { alta, dupla, z: 1, ave: { x: 0, y: 0, r: 60 } }; let abre = 0, quente = -2, caixa = null, pede = null, tDito = 0, brota = 0, mudou = '';
  const desenha = j => { if (j.hidden) return; const w = j.offsetWidth, h = j.offsetHeight, cab = j.querySelector('.cab'); D.moldura(j.querySelector('.moldura:not(.velha)'), w, h, cab.offsetHeight + 2); const r = j.querySelector('.regra'); if (r?.offsetParent) D.divisoria(r, w - 44); D.pintar(j); if (j === painel) { caixa = j.getBoundingClientRect(); D.ponta(ponta, !alta()); ponta.style.top = alta() ? h - 8 + 'px' : '-24px'; ponta.hidden = B.classList.contains('dupla') || largo() && !alta(); } }, B = document.body;
  J.ajustar = () => { J.z = !largo() ? 1 : innerHeight < 480 ? .84 : innerHeight < 760 ? 1.12 : 1.3; roda.style.setProperty('--z', J.z); desenha(painel); desenha(merc); quente = -2; };
  new ResizeObserver(() => { desenha(painel); desenha(merc); }).observe(painel); new ResizeObserver(() => desenha(merc)).observe(merc); document.fonts?.ready.then(J.ajustar); addEventListener('resize', () => J.ajustar());
  for (const j of [painel, merc]) for (const e of ['pointerover', 'pointerout']) j.addEventListener(e, ev => { const b = ev.target.closest('button'); if (b?.querySelector('canvas[data-i]')) D.pintar(b); });
  J.pintar = () => { D.pintar(painel); D.pintar(merc); }; J.desenhar = () => { desenha(painel); desenha(merc); };
  J.titulo = v => { $('#ptitulo').textContent = NOMES[v]; painel.querySelectorAll('.abas button').forEach(b => b.setAttribute('aria-current', b.dataset.v === (ABA[v] ?? v))); painel.dataset.v = v; };
  let tE = 0; J.estado = s => { $('#estado').textContent = 'Modelo local: ' + s; }; J.carregar = () => { clearTimeout(tE); J.estado('disponível, não carregado'); tE = setTimeout(() => J.estado('pronto'), 1700); };

  // a troca de tema é um acontecimento: a matéria do estilo sai do Robin, atravessa a mata e, ao tocar a janela, a transforma
  J.vestir = (s, direto) => { const nome = D.ESTILOS[s] ?? s; if (nome === D.tema()) return; const troca = () => { D.vestir(nome); J.desenhar(); quente = -2; }; if (direto || calmo) return troca();
    for (const j of [painel, merc]) { if (j.hidden) continue; j.querySelectorAll('.velha').forEach(x => x.remove()); const m = j.querySelector('.moldura'), v = m.cloneNode(); v.classList.add('velha'); v.getContext('2d').drawImage(m, 0, 0); m.before(v); const r = j.getBoundingClientRect(), x = J.ave.x - r.left + 12, y = J.ave.y - r.top + 12, L = Math.hypot(r.width, r.height) + Math.hypot(x - r.width / 2, y - r.height / 2); m.style.clipPath = `circle(0 at ${x}px ${y}px)`; m.animate([{ clipPath: `circle(0 at ${x}px ${y}px)` }, { clipPath: `circle(${L}px at ${x}px ${y}px)` }], { duration: 1150, easing: 'cubic-bezier(.3,.1,.3,1)' }).finished.finally(() => { m.style.clipPath = ''; v.remove(); }); }
    J.mare(nome); troca(); };
  J.mare = nome => { if (calmo) return; const o = el('i', { className: 'mare ' + nome }); o.style.left = J.ave.x + 'px'; o.style.top = J.ave.y + 'px'; o.setAttribute('aria-hidden', 'true'); B.append(o); setTimeout(() => o.remove(), 2300); };

  // falas curtas e corações, sempre junto dele
  J.dizer = t => { dito.textContent = t; dito.hidden = false; dito.classList.remove('vai'); clearTimeout(tDito); tDito = setTimeout(() => { dito.classList.add('vai'); tDito = setTimeout(() => dito.hidden = true, 900); }, 2500 + t.length * 55); };
  J.calar = () => { clearTimeout(tDito); dito.hidden = true; };
  J.afeto = () => { for (let i = 0; i < 4 && !calmo; i++) { const c = el('i', { className: 'coracao', textContent: '♥' }); c.style.cssText = `left:${J.ave.x - 20 + (Math.random() - .5) * 60}px;top:${J.ave.y - J.ave.r}px;font-size:${15 + Math.random() * 8}px;animation-delay:${i * .35}s`; B.append(c); setTimeout(() => c.remove(), 3200 + i * 350); } J.dizer(AFAGO[Math.floor(Math.random() * AFAGO.length)]); };

  // pergunta com tempo: 1 a 4 escolhem, Esc adia, silêncio não responde nada
  J.fecharPergunta = r => { if (!pede) return; const f = pede.f; pede = null; perg.hidden = true; B.classList.remove('pergunta'); f(r); };
  J.perguntando = () => !!pede;
  J.perguntar = (q = HUMOR, s = 45) => new Promise(f => { if (pede) return f({ fim: 'recusada' }); const op = perg.querySelector('ol'); perg.querySelector('p').textContent = q.texto; op.replaceChildren(...q.opcoes.map((o, i) => el('li', {}, el('button', { type: 'button', onclick: () => J.fecharPergunta({ fim: 'escolha', texto: o, diz: q.resposta?.[o] }) }, el('span', { textContent: i + 1 }), o)))); pede = { f, s, resta: s, t: 0, n: -1 }; perg.hidden = false; B.classList.add('pergunta'); });
  perg.querySelector('.adiar').onclick = () => J.fecharPergunta({ fim: 'adiada' });
  addEventListener('keydown', e => { if (!pede || pede.t < .4 || e.target.tagName === 'INPUT') return; if (e.key === 'Escape') { e.stopImmediatePropagation(); J.fecharPergunta({ fim: 'adiada' }); } const n = +e.key - 1, b = perg.querySelectorAll('ol button')[n]; if (n >= 0 && b) b.click(); if (/^Arrow(Up|Down)$/.test(e.key)) { e.stopImmediatePropagation(); e.preventDefault(); const l = [...perg.querySelectorAll('ol button')], i = l.indexOf(document.activeElement); l[(i + (e.key === 'ArrowDown' ? 1 : i < 0 ? 0 : -1) + l.length) % l.length].focus(); } }, true);

  J.mira = (dx, dy) => { const z = J.z, l = Math.hypot(dx, dy); return Math.hypot(dx - 73.5 * z, dy + 73.5 * z) < 19 * z ? 4 : l < 42 * z || l > 170 * z ? -1 : Math.abs(dy) > Math.abs(dx) ? (dy < 0 ? 0 : 2) : dx > 0 ? 1 : 3; };
  J.quadro = (dt, t, q, r, est) => { J.ave.x = q.x; J.ave.y = q.y; J.ave.r = r;
    if (est.roda) { const a = abre; abre = calmo ? 1 : Math.min(1, abre + dt * 4); if (abre !== a || quente !== est.mira) { quente = est.mira; D.flor(roda.querySelector('.flor'), abre, quente, J.z); } } else if (abre) { abre = 0; quente = -2; }
    if (!painel.hidden && caixa && !ponta.hidden) ponta.style.transform = `translateX(${lim(q.x - caixa.left - 26, 26, caixa.width - 78).toFixed(1)}px)`;
    if (!dito.hidden) { const w = dito.offsetWidth, h = dito.offsetHeight, cima = q.y - r - h - 14; dito.style.transform = `translate(${lim(q.x - w / 2, 12, innerWidth - w - 12)}px,${cima < 56 || est.aberto ? Math.min(q.y + r + 6, innerHeight - h - 60) : cima}px)`; }
    const quer = est.perto && !est.roda && !est.aberto && !pede && dito.hidden; brota = quer ? brota + dt : 0; if (dica.hidden === brota > .2) dica.hidden = brota <= .2; if (!dica.hidden) { D.broto(dica.firstElementChild, t); dica.style.transform = `translate(${lim(q.x - 40, 12, innerWidth - 170)}px,${Math.max(60, q.y - r - 34)}px)`; }
    if (pede) { pede.t += dt; pede.resta -= dt; const n = Math.ceil(Math.max(0, pede.resta)); D.anel(perg.querySelector('.anel canvas'), pede.resta / pede.s, pede.resta < pede.s * .25); if (n !== pede.n) perg.querySelector('.anel b').textContent = pede.n = n; if (pede.resta <= 0) J.fecharPergunta({ fim: 'tempo' }); } };
  J.ajustar(); return J;
}
