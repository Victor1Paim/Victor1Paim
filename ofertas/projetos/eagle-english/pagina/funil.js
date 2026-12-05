/* Funil Cakto: Palavra Viva + upsell/downsell. Lê window.EAGLE (config.js). */
(function () {
  const C = window.EAGLE || {}, q = new URLSearchParams(location.search);
  const num = v => parseFloat(String(v).replace(",", "."));
  const brl = v => v.toFixed(2).replace(".", ",");
  // repassa UTMs para o checkout
  const utm = [...q].filter(([k]) => /^(utm_|src|sck|fbclid)/.test(k));
  document.querySelectorAll("[data-checkout]").forEach(a => {
    const u = C[a.dataset.checkout]; if (!u) { a.setAttribute("aria-disabled", "true"); return; }
    const url = new URL(u); utm.forEach(([k, v]) => url.searchParams.set(k, v)); a.href = url.toString();
  });
  document.querySelectorAll("[data-c]").forEach(el => { if (C[el.dataset.c] != null) el.textContent = C[el.dataset.c]; });
  document.querySelectorAll("[data-href=instagram]").forEach(a => a.href = C.instagram || "#");
  document.querySelectorAll("[data-href=mailto]").forEach(a => a.href = "mailto:" + (C.email || ""));
  // Pix (só nas páginas de venda direta; upsell 1 clique não tem desconto no Pix)
  document.querySelectorAll("[data-pix]").forEach(el => {
    if (!C.pixDesconto) { el.hidden = true; return; }
    el.innerHTML = `💠 <b>${C.pixDesconto}% OFF no Pix</b>: R$ ${brl(num(el.dataset.pix) * (1 - C.pixDesconto / 100))}`;
  });
  // Pixel da Meta
  if (C.pixelMeta) {
    !function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version="2.0";n.queue=[];t=b.createElement(e);t.async=!0;t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,document,"script","https://connect.facebook.net/en_US/fbevents.js");
    fbq("init", C.pixelMeta); fbq("track", "PageView");
    if (document.body.dataset.ev) fbq("track", document.body.dataset.ev);
    document.querySelectorAll("[data-checkout]").forEach(a => a.addEventListener("click", () =>
      fbq("track", "InitiateCheckout", { value: num(a.dataset.valor || 0), currency: "BRL" })));
  }
  // Se o snippet do "Gerador de Upsell" da Cakto estiver colado em .up-cakto, ele substitui o botão de checkout
  const ck = document.querySelector(".up-cakto");
  if (ck && ck.children.length) { const f = document.querySelector(".up-fallback"); if (f) f.hidden = true; }
})();
