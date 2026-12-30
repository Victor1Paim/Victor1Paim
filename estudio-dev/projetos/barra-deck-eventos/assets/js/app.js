(() => {
  'use strict';
  const WHATS = '5521981716022', M = window.CARDAPIOS, MIN = window.MINIMO;
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const reais = (v) => v.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL', maximumFractionDigits: 0 });
  const BEB = { sem: 'Sem bebida alcoólica', com: 'Com bebida alcoólica', open: 'Open bar' };
  const f = $('[data-form]'), dlg = $('[data-dlg]');
  let voando = false;
  const atual = () => M.find((m) => m.id === f.cardapio.value);

  // Cartões
  $('[data-cards]').innerHTML = M.map((m) => `<article class="card" data-grupo="${m.grupo}">
    <img src="assets/img/cardapios/${m.id}.webp" alt="" width="960" height="640" loading="lazy">
    <div class="card__b"><h3>${m.nome}</h3><p>${m.frase}</p>
    <p class="card__p"><small>a partir de</small> <b>${reais(m.preco.sem)}</b> <small>por pessoa</small></p>
    <div class="card__a"><button class="btn btn--ghost" type="button" data-ver="${m.id}" aria-label="Ver cardápio: ${m.nome}">Ver cardápio</button><button class="btn btn--cobre" type="button" data-escolher="${m.id}" aria-label="Escolher ${m.nome}">Escolher</button></div></div></article>`).join('');
  $$('[data-filtro]').forEach((b) => b.addEventListener('click', () => {
    $$('[data-filtro]').forEach((x) => x.setAttribute('aria-pressed', x === b));
    $('[data-cards]').classList.toggle('cards--todos', b.dataset.filtro === 'todos');
    $$('.card').forEach((c) => { c.hidden = b.dataset.filtro !== 'todos' && c.dataset.grupo !== b.dataset.filtro; });
  }));

  // Detalhe do cardápio
  const lista = (t, l) => `<section><h3>${t}</h3><ul>${l.map((x) => `<li>${x}</li>`).join('')}</ul></section>`;
  const cartao = (id) => $(`[data-ver="${id}"]`).closest('.card');
  let aberto = null;
  function ver(id) { aberto = id; FX.esticar(cartao(id), dlg, () => abrir(id)); }
  function fechar() {
    if (!dlg.open) return Promise.resolve();
    const c = aberto && cartao(aberto);
    return FX.esticar(dlg, c && !c.hidden ? c : null, () => dlg.close());
  }
  dlg.addEventListener('cancel', (e) => { e.preventDefault(); fechar(); });
  function abrir(id) {
    const m = M.find((x) => x.id === id);
    $('[data-dlg-f]').src = `assets/img/cardapios/${id}.webp`;
    $('[data-dlg-t]').textContent = m.nome;
    $('[data-dlg-c]').innerHTML = `<table class="precos"><caption>Valor por pessoa, em eventos no clube</caption>${Object.entries(m.preco).map(([k, v]) => `<tr><th scope="row">${m.alcool ? BEB[k] : 'Completo'}</th><td>${reais(v)}</td></tr>`).join('')}</table>
      <div class="partes">${m.partes.map(([t, l]) => lista(t, l)).join('')}${(m.escolhas || []).map((e) => lista(`${e.nome} (escolha ${e.max})`, e.itens)).join('')}
      ${lista('Bebidas', [...m.bebidas, ...(m.alcool ? [`Na opção com álcool: ${m.alcool}`] : [])])}${lista('Equipe e material', [m.equipe.join(', '), 'Talheres, pratos, copos e taças'])}</div>`;
    $('[data-dlg-e]').dataset.escolher = id;
    dlg.showModal(); $('[data-dlg-c]').scrollTop = 0;
  }
  const sacola = $('[data-sacola]');
  let montando = false;
  function mostrarSacola() { sacola.classList.toggle('on', !!atual() && !montando && !dlg.open); }
  async function escolher(id) {
    await fechar();
    voando = true;
    f.cardapio.value = id; mudarCardapio(); atualizar();
    const m = atual(), foto = $('img', cartao(id)), alvo = $('[data-sacola-f]');
    const novo = `assets/img/cardapios/${id}.webp`;
    $('[data-sacola-t]').textContent = m.nome;
    $$('.card').forEach((c) => c.classList.toggle('escolhido', c === cartao(id)));
    mostrarSacola();
    // espera a barra subir para a foto cair no lugar certo
    if (!sacola.dataset.pronta) { sacola.dataset.pronta = 1; await new Promise((r) => setTimeout(r, 260)); }
    await FX.voar(foto, alvo);
    voando = false; alvo.src = novo; FX.quicar(alvo);
  }
  new IntersectionObserver(([x]) => { montando = x.isIntersecting; mostrarSacola(); }, { rootMargin: '0px 0px -25% 0px' }).observe($('#montar'));
  document.addEventListener('click', (e) => {
    const v = e.target.closest('[data-ver]'), s = e.target.closest('[data-escolher]');
    if (v) ver(v.dataset.ver); else if (s) escolher(s.dataset.escolher);
    else if (e.target.closest('[data-fechar]') || e.target === dlg) fechar();
  });

  // Simulador
  f.cardapio.insertAdjacentHTML('beforeend', M.map((m) => `<option value="${m.id}">${m.nome}</option>`).join(''));
  const h = new Date(); f.data.min = new Date(h - h.getTimezoneOffset() * 6e4).toISOString().slice(0, 10);
  function mudarCardapio() {
    const m = atual();
    $('[data-bebidas]').hidden = !m || !m.alcool;
    if (m && !m.preco[f.bebida.value]) f.bebida.value = 'sem';
    $('[data-bebidas-dica]').textContent = m && m.alcool ? `Com bebida alcoólica: ${m.alcool}. Open bar: a equipe envia a lista de bebidas.` : '';
    $('[data-escolhas]').innerHTML = ((m && m.escolhas) || []).map((e) => `<fieldset class="campo" data-grupo-escolha="${e.id}" data-max="${e.max}"><legend>${e.nome}: escolha ${e.max}</legend><div class="checks">${e.itens.map((i) => `<label><input type="checkbox" name="${e.id}" value="${i}"><span>${i}</span></label>`).join('')}</div></fieldset>`).join('');
  }
  const pessoas = () => parseInt(f.pessoas.value, 10) || 0;
  const noClube = () => f.local.value === 'clube';
  function atualizar() {
    const m = atual(), n = pessoas();
    $('[data-bairro]').hidden = noClube();
    $$('[data-grupo-escolha]').forEach((g) => { const c = $$('input:checked', g).length, mx = +g.dataset.max; $$('input', g).forEach((i) => { i.disabled = !i.checked && c >= mx; }); });
    const t = $('[data-total]'), d = $('[data-total-d]');
    if (!m) { t.textContent = 'Escolha um cardápio'; d.textContent = 'A estimativa aparece aqui na hora.'; }
    else if (n < MIN) { t.textContent = `Mínimo de ${MIN} pessoas`; d.textContent = `Informe ${MIN} pessoas ou mais para ver a estimativa.`; }
    else if (!noClube()) { t.textContent = 'Valor sob consulta'; d.textContent = 'Eventos fora do clube têm orçamento próprio. Envie o pedido e a equipe responde pelo WhatsApp.'; }
    else { const p = m.preco[f.bebida.value]; t.textContent = reais(p * n); d.textContent = `${m.nome}${m.alcool ? ', ' + BEB[f.bebida.value].toLowerCase() : ''}: ${n} pessoas × ${reais(p)}`; }
    if (m) { $('[data-sacola-t]').textContent = m.nome; if (!voando) $('[data-sacola-f]').src = `assets/img/cardapios/${m.id}.webp`; $('[data-sacola-d]').textContent = noClube() && n >= MIN ? `${n} pessoas, ${reais(m.preco[f.bebida.value] * n)}` : 'Monte seu evento'; }
  }
  f.addEventListener('input', (e) => { if (e.target === f.cardapio) mudarCardapio(); atualizar(); });
  $$('[data-passo]').forEach((b) => b.addEventListener('click', () => { f.pessoas.value = Math.max(MIN, pessoas() + +b.dataset.passo); atualizar(); }));

  function erro(nome, msg) { const e = $(`[data-erro="${nome}"]`), c = f.elements[nome]; e.textContent = msg; if (c && c.setAttribute) c.setAttribute('aria-invalid', !!msg); return !msg; }
  f.addEventListener('submit', (ev) => {
    ev.preventDefault();
    const m = atual(), n = pessoas();
    const faltam = $$('[data-grupo-escolha]').filter((g) => $$('input:checked', g).length !== +g.dataset.max);
    const ok = [
      ['cardapio', m ? '' : 'Escolha um cardápio.'],
      ['escolhas', faltam.length ? `Complete: ${faltam.map((g) => $('legend', g).textContent).join('; ')}.` : ''],
      ['pessoas', n >= MIN ? '' : `O mínimo é de ${MIN} pessoas.`],
      ['data', !f.data.value ? 'Informe a data, mesmo que ainda possa mudar.' : f.data.value < f.data.min ? 'Escolha uma data a partir de hoje.' : ''],
      ['nome', f.nome.value.trim() ? '' : 'Informe seu nome.'],
      ['telefone', f.telefone.value.replace(/\D/g, '').length >= 10 ? '' : 'Informe um telefone com DDD.'],
    ].map(([a, b]) => [a, erro(a, b)]).filter((x) => !x[1]);
    if (ok.length) { const c = f.elements[ok[0][0]] || $('[data-escolhas] input'); c.focus(); c.scrollIntoView({ block: 'center' }); return; }
    const dd = f.data.value.split('-').reverse().join('/');
    const L = ['Olá, Barra Deck! Quero um orçamento para o meu evento.', '', `*Evento:* ${f.tipo.value}`, `*Cardápio:* ${m.nome}`];
    if (m.alcool) L.push(`*Bebidas:* ${BEB[f.bebida.value]}`);
    (m.escolhas || []).forEach((e) => L.push(`*${e.nome}:* ${$$(`input[name="${e.id}"]:checked`, f).map((i) => i.value).join('; ')}`));
    L.push(`*Pessoas:* ${n}`, `*Data:* ${dd}${f.horario.value ? ' às ' + f.horario.value : ''}`,
      `*Local:* ${noClube() ? 'No clube (Barra da Tijuca)' : 'Fora do clube' + (f.bairro.value.trim() ? ' – ' + f.bairro.value.trim() : '')}`,
      noClube() ? `*Estimativa do site:* ${reais(m.preco[f.bebida.value] * n)}` : '*Valor:* a consultar (evento fora do clube)', '', `*Nome:* ${f.nome.value.trim()}`, `*Telefone:* ${f.telefone.value.trim()}`);
    if (f.obs.value.trim()) L.push(`*Observações:* ${f.obs.value.trim()}`);
    const url = `https://wa.me/${WHATS}?text=${encodeURIComponent(L.join('\n'))}`;
    const jan = window.open(url, '_blank');
    if (jan) jan.opener = null;
    $('[data-manual]').hidden = !!jan; $('[data-manual] a').href = url;
  });
  mudarCardapio(); atualizar();
})();
