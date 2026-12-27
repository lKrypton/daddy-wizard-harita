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

  // geniş ekranda kısa yer listeleri açık durur
  if (innerWidth > 1080) $$(".mekan").forEach(m => m.open = $$("li", m).length <= 14);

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

  // galeri: süzgeç ve parça parça gösterme
  const duvar = $$(".duvar .kare"), cip = $$(".cipler button"), daha = $(".daha"), PARCA = 24; let suz = "hepsi", acik = PARCA;
  const uyan = () => duvar.filter(a => suz === "hepsi" || a.dataset.b === suz || a.dataset.t.split(" ").includes(suz));
  const diz = () => { const u = uyan(), g = new Set(u.slice(0, acik)); duvar.forEach(a => a.hidden = !g.has(a)); daha.hidden = u.length <= acik; daha.textContent = `Daha fazla göster (${u.length - acik} kare daha)`; };
  const sec_ = (k, bas = PARCA) => { suz = k; acik = bas; cip.forEach(b => { const s = b.dataset.suz === k; b.setAttribute("aria-pressed", s); if (s) b.parentElement.scrollTo({ left: b.offsetLeft - 40 }); }); diz(); };
  cip.forEach(b => b.onclick = () => sec_(b.dataset.suz)); daha.onclick = () => { const n = acik; acik += PARCA * 2; diz(); uyan()[n]?.focus({ preventScroll: true }); };
  $$("a[data-suz]").forEach(a => a.addEventListener("click", () => sec_(a.dataset.suz))); diz();

  // büyük görüntü: bölgeden açılınca o bölgenin bütün kareleri gezilir
  const d = $(".buyuk"), im = $("img", d), yz = $("p", d), AD = Object.fromEntries(cip.map(b => [b.dataset.suz, b.firstChild.data.trim()])); let dizi = [], no = 0;
  const goster = n => { no = (n + dizi.length) % dizi.length; const a = dizi[no]; im.src = a.getAttribute("href"); im.alt = $("img", a).alt;
    yz.textContent = [AD[a.dataset.b], a.dataset.yazi, "taslak görüntü", "figur" in a.dataset && "kırmızı figür ölçüdür, oyunda olmayacak", dizi.length > 1 && `${no + 1}\u00a0/\u00a0${dizi.length}`].filter(Boolean).join(" · ");
    d.classList.toggle("tek", dizi.length < 2); if (dizi.length > 1) new Image().src = dizi[(no + 1) % dizi.length].getAttribute("href"); };
  document.addEventListener("click", e => { const a = e.target.closest("a.kare"); if (!a) return; e.preventDefault();
    const h = a.getAttribute("href"); dizi = a.closest(".duvar") ? uyan() : a.dataset.b ? duvar.filter(x => x.dataset.b === a.dataset.b) : $$("a.kare", a.parentElement);
    goster(Math.max(0, dizi.findIndex(x => x.getAttribute("href") === h))); d.showModal(); });
  $(".geri", d).onclick = () => goster(no - 1); $(".ileri", d).onclick = () => goster(no + 1); $(".kapat", d).onclick = () => d.close();
  d.addEventListener("click", e => { if (e.target === d) d.close(); });
  d.addEventListener("keydown", e => { const s = { ArrowLeft: no - 1, ArrowRight: no + 1, Home: 0, End: dizi.length - 1 }[e.key]; if (s !== undefined && dizi.length > 1) { e.preventDefault(); goster(s); } });
  let x0 = null; d.addEventListener("touchstart", e => x0 = e.touches[0].clientX, { passive: true });
  d.addEventListener("touchend", e => { const f = e.changedTouches[0].clientX - x0; if (dizi.length > 1 && Math.abs(f) > 50) goster(no + (f < 0 ? 1 : -1)); });
})();
