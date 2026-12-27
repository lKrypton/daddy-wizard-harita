(() => {
  const $ = (s, k = document) => k.querySelector(s), $$ = (s, k = document) => [...k.querySelectorAll(s)];

  // öneri düğmeleri: adres ayar.js içinde
  $$("[data-oneri]").forEach(a => {
    a.href = window.ONERI_ADRESI.replaceAll("{bolge}", encodeURIComponent(a.dataset.oneri)).replace(/ /g, "%20").replace(/[[\]]/g, encodeURIComponent);
    a.target = "_blank"; a.rel = "noopener";
  });

  // üst çubuk
  const ust = $(".ust"), ac = $(".menu-ac");
  const menu = v => { ust.classList.toggle("menulu", v); ac.setAttribute("aria-expanded", v); };
  ac.onclick = () => menu(!ust.classList.contains("menulu"));
  $$("#menu a").forEach(a => a.addEventListener("click", () => menu(false)));
  addEventListener("keydown", e => { if (e.key === "Escape") menu(false); });
  new IntersectionObserver(([g]) => ust.classList.toggle("dolu", !g.isIntersecting), { rootMargin: "-72px 0px 0px" }).observe($(".acilis-yazi h1"));

  // açılış görüntüsü
  const sahne = $$(".sahne img"), sec = $$(".secici button");
  sec.forEach((b, i) => b.onclick = () => {
    const g = sahne[i]; if (g.dataset.src) { g.src = g.dataset.src; delete g.dataset.src; }
    sahne.forEach(x => x.classList.toggle("acik", x === g)); sec.forEach(x => x.setAttribute("aria-pressed", x === b));
  });

  // kroki
  const bolge = $(".kroki"), secilen = ad => {
    $$("[data-b]", bolge).forEach(x => { x.classList.toggle("secili", x.dataset.b === ad); if (x.tagName === "BUTTON") x.setAttribute("aria-expanded", x.dataset.b === ad); });
    $$(".kart", bolge).forEach(k => k.hidden = k.id !== "kart-" + ad);
  };
  bolge.addEventListener("click", e => { const x = e.target.closest("[data-b]"); if (x) secilen(x.dataset.b); });
  bolge.addEventListener("pointerover", e => { const x = e.target.closest("[data-b]"); $$("[data-b]", bolge).forEach(y => y.classList.toggle("ustunde", !!x && y.dataset.b === x.dataset.b)); });
  secilen("sato");

  // uzun mekân listeleri
  $$(".hepsi").forEach(d => { const k = d.parentElement, yazi = d.textContent; k.classList.add("kapali");
    d.onclick = () => { const kapali = k.classList.toggle("kapali"); d.textContent = kapali ? yazi : "Kısalt"; d.setAttribute("aria-expanded", !kapali); }; });

  // önce / şimdi
  $$(".karsi input").forEach(i => i.oninput = () => i.parentElement.style.setProperty("--p", i.value + "%"));

  // gündüz / gece
  const mini = $("#minimap"); $$(".vakit button").forEach(b => b.onclick = () => { mini.dataset.vakit = b.dataset.v; $$(".vakit button").forEach(x => x.setAttribute("aria-pressed", x === b)); });

  // bölge sekmeleri: görünen bölge işaretlenir
  const sekme = $(".sekme"), bag = Object.fromEntries($$("a", sekme).map(a => [a.hash.slice(1), a]));
  const goz = new IntersectionObserver(l => l.forEach(g => { if (!g.isIntersecting) return;
    $$("a", sekme).forEach(a => a === bag[g.target.id] ? a.setAttribute("aria-current", "true") : a.removeAttribute("aria-current")); const a = bag[g.target.id];
    sekme.scrollTo({ left: a.offsetLeft - (sekme.clientWidth - a.offsetWidth) / 2 }); }), { rootMargin: "-30% 0px -65%" });
  $$(".bolge").forEach(b => goz.observe(b));

  // büyük görüntü
  const d = $(".buyuk"), im = $("img", d), yz = $("p", d); let dizi = [], no = 0;
  const goster = n => { no = (n + dizi.length) % dizi.length; const a = dizi[no]; im.src = a.getAttribute("href"); im.alt = $("img", a).alt;
    yz.textContent = a.dataset.yazi + " · taslak görüntü" + (dizi.length > 1 ? ` · ${no + 1}\u00a0/\u00a0${dizi.length}` : ""); d.classList.toggle("tek", dizi.length < 2); };
  document.addEventListener("click", e => { const a = e.target.closest("a.kare"); if (!a) return; e.preventDefault();
    const k = a.closest(".bolge, .kart, .uclu"); dizi = k ? $$("a.kare", k) : [a]; goster(dizi.indexOf(a)); d.showModal(); });
  $(".geri", d).onclick = () => goster(no - 1); $(".ileri", d).onclick = () => goster(no + 1); $(".kapat", d).onclick = () => d.close();
  d.addEventListener("click", e => { if (e.target === d) d.close(); });
  d.addEventListener("keydown", e => { if (dizi.length > 1 && e.key === "ArrowLeft") goster(no - 1); if (dizi.length > 1 && e.key === "ArrowRight") goster(no + 1); });
  let x0 = null; d.addEventListener("touchstart", e => x0 = e.touches[0].clientX, { passive: true });
  d.addEventListener("touchend", e => { const f = e.changedTouches[0].clientX - x0; if (dizi.length > 1 && Math.abs(f) > 50) goster(no + (f < 0 ? 1 : -1)); });
})();
