// Quatro capacidades reais do AVIS, em versão de demonstração: a lógica roda nesta página e nada sai dela.
const el = (tag, props = {}, ...f) => { const o = Object.assign(document.createElement(tag), props); o.append(...f); return o; }, hora = () => new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
const raiz = s => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').split(/[^a-z0-9]+/).filter(x => x.length > 2 && !'que qual quais como meu minha para com uma dos das voce sabe sobre mim era foi quando onde lembra'.split(' ').includes(x)).map(x => x.slice(0, 5));
const est = { nome: '', fatos: [], mandato: 'Organizar as pendências da semana' };
const enviar = (rot, ph, f) => { const i = el('input', { type: 'text', placeholder: ph, autocomplete: 'off', maxLength: 120 }); i.setAttribute('aria-label', rot); const o = el('form', {}, i, el('button', { type: 'submit', textContent: 'Enviar' })); o.onsubmit = e => { e.preventDefault(); const v = i.value.trim(); if (v) { i.value = ''; f(v); } }; return o; };

const OPER = [
  ['Cético', 'Contestar a premissa antes de responder', 'Não concordar por cortesia; separar fato de opinião', 'Cada objeção traz uma evidência'],
  ['Revisor de mandato', 'Apertar um pedido até ele caber em um limite', 'Não ampliar o escopo; não executar', 'Objetivo, limite de tempo e critério de aceite'],
  ['Arquivista', 'Recuperar decisões antigas com a fonte', 'Não completar lacunas de memória', 'Toda decisão citada tem data e origem'],
  ['Síntese', 'Reduzir um texto longo ao que muda uma decisão', 'Não acrescentar informação', 'Até cinco frases']];

export const vozes = {
  conversa(c, api) {
    const r = el('p', { className: 'resposta' }), l = el('ul', { className: 'lista' }); r.setAttribute('aria-live', 'polite');
    const lista = () => l.replaceChildren(...est.fatos.map(f => el('li', {}, el('span', {}, f.t, el('small', { textContent: '  ' + f.h })), el('button', { textContent: 'Esquecer', onclick: () => { est.fatos.splice(est.fatos.indexOf(f), 1); lista(); r.textContent = 'Esqueci.'; api.negar(); } }))));
    const ouvir = v => { let m;
      if (m = v.match(/^me chame de\s+(.+)/i)) { est.nome = m[1].replace(/[.!]+$/, ''); r.textContent = `Certo, ${est.nome}.`; api.guardar(); api.acender('conversa'); }
      else if (m = v.match(/^lembre(?:-se)?(?: de)?(?: que)?\s+(.+)/i)) { est.fatos.unshift({ t: m[1].replace(/[.!]+$/, ''), h: hora() }); est.fatos.length = Math.min(4, est.fatos.length); lista(); r.textContent = 'Guardei. Agora me pergunte sobre isso.'; api.guardar(); api.acender('conversa'); }
      else { const q = raiz(v), a = est.fatos.map(f => [raiz(f.t).filter(x => q.includes(x)).length, f]).sort((a, b) => b[0] - a[0])[0]; if (a?.[0]) { r.textContent = `Você me disse às ${a[1].h}: “${a[1].t}”.`; api.celebrar(); } else if (/nome|chamo/i.test(v) && est.nome) { r.textContent = `Você pediu para eu chamar você de ${est.nome}.`; api.celebrar(); } else { r.textContent = 'Não tenho nada guardado sobre isso. Só guardo o que você pede.'; api.negar(); } } };
    const f = t => el('button', { type: 'button', textContent: t, onclick: () => ouvir(t) });
    c.replaceChildren(enviar('Fale com o Robin', 'Lembre que…', ouvir), el('div', { className: 'fichas' }, f('Lembre que a entrega é na sexta'), f('Quando é a entrega?'), f('Qual é a minha senha?')), r, l); lista(); if (est.nome) r.textContent = `Oi de novo, ${est.nome}.`;
    return { sobre: 'Peça para ele lembrar de algo e depois pergunte. No AVIS, a memória fica no seu computador.' };
  },
  prompts(c, api) {
    const l = el('ul', { className: 'lista' }), det = el('div'), i = el('input', { type: 'search', placeholder: 'Buscar, por exemplo: decisão' }); i.setAttribute('aria-label', 'Buscar na biblioteca');
    const ver = o => { api.acender('prompts'); api.guardar(); const texto = `# ${o[0]}\nPropósito: ${o[1]}.\n\nRestrições: ${o[2]}.\n\nCritérios de aceite: ${o[3]}.`, cp = el('button', { type: 'button', className: 'vaga', textContent: 'Copiar', onclick: async () => { try { await navigator.clipboard.writeText(texto); cp.textContent = 'Copiado'; } catch { cp.textContent = 'O navegador não deixou copiar'; } } });
      l.hidden = i.parentElement.hidden = true; det.replaceChildren(el('p', { className: 'resposta', textContent: o[0] }), el('dl', {}, ...[['Propósito', o[1]], ['Restrições', o[2]], ['Aceite', o[3]]].flatMap(([a, b]) => [el('dt', { textContent: a }), el('dd', { textContent: b })])), el('div', { className: 'par' }, el('button', { type: 'button', className: 'acao', textContent: 'Usar em um mandato', onclick: () => { est.mandato = `${o[0]}: ${o[1].toLowerCase()}`; api.abrir('operacao'); } }), cp, el('button', { type: 'button', className: 'vaga', textContent: 'Voltar', onclick: () => { det.replaceChildren(); l.hidden = i.parentElement.hidden = false; } }))); };
    const filtra = () => { const q = raiz(i.value), a = OPER.filter(o => q.every(x => raiz(o.join(' ')).some(y => y.startsWith(x)))); l.replaceChildren(...(a.length ? a.map(o => el('li', {}, el('button', { type: 'button', className: 'linha', onclick: () => ver(o) }, o[0], el('small', { textContent: o[1] })))) : [el('li', { textContent: 'Nenhum operador com essas palavras.' })])); }; i.oninput = filtra;
    const fm = el('form', {}, i); fm.onsubmit = e => e.preventDefault(); c.replaceChildren(fm, l, det); filtra(); return { sobre: 'Prompts prontos, com restrições e critério de aceite. Estes quatro são exemplos.' };
  },
  operacao(c, api) {
    const inicio = () => { let ini = 0, q; const b = el('button', { type: 'button', className: 'segurar' }, el('span', { textContent: 'Segure para autorizar' })), aviso = el('p', { className: 'resposta', textContent: est.mandato });
      const solta = () => { if (!ini) return; ini = 0; cancelAnimationFrame(q); b.style.setProperty('--k', 0); aviso.textContent = 'Sem autorização, ele não sai do galho.'; api.negar(); }, anda = () => { const k = (performance.now() - ini) / 1300; b.style.setProperty('--k', Math.min(1, k)); if (k >= 1) { ini = 0; return executar(); } q = requestAnimationFrame(anda); }, pega = () => { if (!ini) { ini = performance.now(); anda(); } };
      b.onpointerdown = e => { b.setPointerCapture(e.pointerId); pega(); }; b.onpointerup = b.onpointercancel = b.onblur = solta; b.onkeydown = e => { if ((e.key === ' ' || e.key === 'Enter')) { e.preventDefault(); if (!e.repeat) pega(); } }; b.onkeyup = solta; b.oncontextmenu = e => e.preventDefault();
      c.replaceChildren(aviso, b); };
    const executar = () => { const h = hora(), barra = el('div', { className: 'barra' }, el('i')), st = el('p', { textContent: 'Autorizado. Ele voa enquanto a operação corre.' }); let para; const canc = el('button', { type: 'button', className: 'vaga', textContent: 'Cancelar', onclick: () => { para?.(); fim('Cancelada por você', false); } }); st.setAttribute('role', 'status');
      const reg = []; let u = 0; c.replaceChildren(el('p', { className: 'resposta', textContent: est.mandato }), barra, st, canc); reg.push(['Autorizada por você', h]);
      const fim = (t, ok) => { reg.push([t, hora()]); const lista = () => el('ul', { className: 'lista' }, ...reg.map(([a, b]) => el('li', {}, a, el('small', { textContent: b })))); const pronto = () => c.replaceChildren(el('p', { className: 'resposta', textContent: ok ? 'Pronto. O aceite também é seu.' : 'Registrado.' }), lista(), el('div', { className: 'par' }, ...(ok ? [el('button', { type: 'button', className: 'acao', textContent: 'Aceitar', onclick: () => { reg.push(['Aceita por você', hora()]); ok = false; api.celebrar(); pronto(); } }), el('button', { type: 'button', className: 'vaga', textContent: 'Recusar', onclick: () => { reg.push(['Recusada por você', hora()]); ok = false; api.negar(); pronto(); } })] : [el('button', { type: 'button', className: 'acao', textContent: 'Novo mandato', onclick: inicio })]))); pronto(); api.acender('operacao'); };
      para = api.voar(k => { u = k; barra.style.setProperty('--k', k); }, () => fim('Executada', true)); };
    inicio(); return { sobre: 'Nada roda sem o seu gesto. Hoje a fila do AVIS usa um executor de teste; esta demonstração também.' };
  },
  agenda(c, api) {
    let seg = 10, id; const r = el('p', { className: 'resposta' }); r.setAttribute('role', 'status'); const tempos = el('div', { className: 'fichas' }, ...[5, 10, 30].map(s => { const b = el('button', { type: 'button', textContent: `em ${s} segundos`, onclick: () => { seg = s; [...tempos.children].forEach(x => x.setAttribute('aria-pressed', x === b)); } }); b.setAttribute('aria-pressed', s === seg); return b; }));
    const marcar = v => { clearInterval(id); let f = seg; const mostra = () => r.textContent = f > 0 ? `Aviso você em ${f} s. Pode fechar este painel.` : 'Entregue.'; mostra(); api.guardar(); api.acender('agenda'); id = setInterval(() => { f--; mostra(); if (f <= 0) { clearInterval(id); api.bicar(v); } }, 1000); };
    c.replaceChildren(enviar('O que lembrar', 'Beber água', marcar), tempos, el('button', { type: 'button', className: 'acao', textContent: 'Me lembre de beber água', onclick: () => marcar('Beber água') }), r); return { sobre: 'Escolha um lembrete. Na hora certa, ele vem até o vidro.' };
  }
};
