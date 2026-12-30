// Efeitos: onda no clique, foto voando para o "carrinho", cartão que estica e vira página, foto que estica na rolagem.
window.FX = (() => {
  'use strict';
  const calmo = matchMedia('(prefers-reduced-motion: reduce)');
  const mola = 'linear(0,.32 9%,.78 20%,1.06 31%,1.1 38%,1.03 52%,.99 66%,1)';

  // Clique: onda sai do ponto do toque
  document.addEventListener('pointerdown', (e) => {
    const b = e.target.closest('.btn, .filtros button, .passo button, .seg label, .checks label');
    if (!b || calmo.matches || (b.querySelector('input') || b).disabled) return;
    const alvo = b.matches('label') ? b.querySelector('span') : b;
    const r = alvo.getBoundingClientRect(), d = Math.hypot(r.width, r.height) * 2, o = document.createElement('i');
    o.className = 'onda'; o.setAttribute('aria-hidden', 'true');
    o.style.cssText = `width:${d}px;height:${d}px;left:${e.clientX - r.left - d / 2}px;top:${e.clientY - r.top - d / 2}px`;
    alvo.append(o);
    o.animate([{ transform: 'scale(0)', opacity: .38 }, { transform: 'scale(1)', opacity: 0 }], { duration: 620, easing: 'cubic-bezier(.2,.7,.2,1)' }).finished.finally(() => o.remove());
  });

  // Carrinho: cópia da foto voa em curva até o destino
  function voar(img, destino) {
    if (calmo.matches || !img || !destino) return Promise.resolve();
    const a = img.getBoundingClientRect(), z = destino.getBoundingClientRect(), v = document.createElement('img');
    if (!a.width) return Promise.resolve();
    v.src = img.currentSrc || img.src; v.alt = ''; v.className = 'voa';
    v.style.cssText = `left:${a.left}px;top:${a.top}px;width:${a.width}px;height:${a.height}px`;
    document.body.append(v);
    const dx = z.left + z.width / 2 - (a.left + a.width / 2), dy = z.top + z.height / 2 - (a.top + a.height / 2), e = 44 / a.width;
    const alto = Math.min(0, dy) - 70;
    return v.animate([
      { transform: 'none', borderRadius: '16px', opacity: 1, easing: 'cubic-bezier(.3,0,.4,1)' },
      { transform: `translate(${dx * .35}px,${alto * .6}px) scale(.55) rotate(-4deg)`, borderRadius: '30px', opacity: 1, offset: .45, easing: 'cubic-bezier(.5,0,.8,.6)' },
      { transform: `translate(${dx}px,${dy}px) scale(${e}) rotate(6deg)`, borderRadius: '50%', opacity: .2 },
    ], { duration: 760 }).finished.finally(() => v.remove());
  }
  const quicar = (el) => { if (el && !calmo.matches) el.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.14,.88)', offset: .25 }, { transform: 'scale(1)' }], { duration: 620, easing: mola }); };

  // Cartão estica e vira a página do cardápio (e volta)
  function esticar(de, para, trocar) {
    if (calmo.matches || !document.startViewTransition || !de) { trocar(); return Promise.resolve(); }
    const nomear = (o, on) => { if (!o) return; o.style.viewTransitionName = on ? 'folha' : ''; const i = o.querySelector('img'); if (i) i.style.viewTransitionName = on ? 'foto' : ''; };
    nomear(de, true);
    const t = document.startViewTransition(() => { nomear(de, false); trocar(); nomear(para, true); });
    return t.finished.catch(() => {}).then(() => { nomear(de, false); nomear(para, false); });
  }

  // Foto estica até ocupar a tela conforme a rolagem
  const cena = document.querySelector('[data-estica]');
  if (cena && !calmo.matches) {
    const q = cena.querySelector('.estica__q'), t = cena.querySelector('.estica__t');
    let pedido = 0;
    const pintar = () => {
      pedido = 0;
      const r = cena.getBoundingClientRect(), h = innerHeight;
      if (r.bottom < -h || r.top > h * 1.5) return;
      const p = Math.min(1, Math.max(0, (h * .55 - r.top) / (r.height - h * .75))), k = p * p * (3 - 2 * p), f = 1 - k;
      q.style.clipPath = `inset(${f * 16}% ${f * 22}% round ${f * 36}px)`;
      q.firstElementChild.style.transform = `scale(${1.18 - k * .18})`;
      const o = Math.min(1, Math.max(0, (p - .62) / .3));
      t.style.opacity = o; t.style.transform = `translateY(${(1 - o) * 34}px)`;
    };
    const marcar = () => { if (!pedido) pedido = requestAnimationFrame(pintar); };
    addEventListener('scroll', marcar, { passive: true }); addEventListener('resize', marcar); pintar();
  }
  return { voar, quicar, esticar };
})();
