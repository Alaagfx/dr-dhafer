const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const ic = (n, c = "") => `<svg class="ic ${c}" aria-hidden="true"><use href="assets/icons.svg#${n}"/></svg>`;
const calm = matchMedia("(prefers-reduced-motion: reduce)");
const day = (t) => new Intl.DateTimeFormat("ar-SA-u-ca-gregory-nu-latn", { day: "numeric", month: "long", year: "numeric" }).format(t);
const stars = (n) => `<span class="stars" role="img" aria-label="${n} من 5">${[1, 2, 3, 4, 5].map((i) => ic(i <= n ? "star-f" : "star")).join("")}</span>`;
const mins = (a) => { const w = [a.short, ...a.body.flat()].join(" ").split(/\s+/).length; return w < 180 ? "قراءة دقيقة" : `قراءة ${Math.ceil(w / 180)} دقائق`; };
const links = [["العمليات", "index.html#ops"], ["التعافي", "index.html#steps"], ["الدكتور", "index.html#doctor"], ["المقالات", "articles.html"], ["التقييمات", "reviews.html"], ["العيادات", "index.html#clinics"]];
const social = () => `<div class="social">${SITE.social.map(([k, t, u]) => `<a href="${u}" target="_blank" rel="noopener" aria-label="${t}">${ic(k + "-logo")}</a>`).join("")}<a href="${wa("السلام عليكم، عندي استفسار")}" target="_blank" rel="noopener" aria-label="واتساب">${ic("whatsapp-logo")}</a></div>`;
const cover = (a) => a.cover ? `<span class="cover"><img src="${esc(a.cover)}" alt=""></span>` : `<span class="cover">${ic(a.icon + "-t", "thin")}${ic(a.icon + "-b", "bold")}</span>`;

if ($("#top")) $("#top").outerHTML = `<header class="top"><button class="burger" id="open" aria-label="افتح القائمة">${ic("list")}</button><a class="logo" href="index.html"><img src="assets/logo-white.png" width="700" height="556" alt="د. ظافر الشهري، الصفحة الرئيسية"></a><nav aria-label="الأقسام">${links.map(([t, h]) => `<a href="${h}">${t}</a>`).join("")}</nav><a class="btn mint" href="${wa("السلام عليكم، أبي أحجز موعد مع د. ظافر الشهري")}" target="_blank" rel="noopener">${ic("whatsapp-logo")}<span>احجز</span></a><a class="tcall" href="tel:${SITE.phone}" aria-label="اتصل بالعيادة على ${SITE.phone}">${ic("phone")}</a></header>
<dialog class="drawer" id="drawer" aria-label="القائمة"><button class="close" id="close" aria-label="أغلق القائمة">${ic("x")}</button><a href="index.html">الرئيسية</a>${links.map(([t, h]) => `<a href="${h}">${t}</a>${h === "articles.html" ? `<div class="sub">${Object.entries(SITE.cats).map(([k, n]) => `<a href="articles.html#${k}">${n}</a>`).join("")}</div>` : ""}`).join("")}<div class="dcall"><a class="btn mint" href="${wa("السلام عليكم، أبي أحجز موعد مع د. ظافر الشهري")}" target="_blank" rel="noopener">${ic("whatsapp-logo")}احجز على واتساب</a><a class="fnum" href="tel:${SITE.phone}">${ic("phone")}<span dir="ltr">${SITE.phone}</span></a></div>${social()}</dialog>
<div class="mbar" id="mbar"><a class="btn mint" href="${wa("السلام عليكم، أبي أحجز موعد مع د. ظافر الشهري")}" target="_blank" rel="noopener">${ic("whatsapp-logo")}احجز على واتساب</a><a class="mcall" href="tel:${SITE.phone}" aria-label="اتصل بالعيادة على ${SITE.phone}">${ic("phone")}</a></div>`;
if ($("#foot")) $("#foot").outerHTML = `<footer class="foot">
<div class="fcall"><div><h2>عندك سؤال عن حالتك؟</h2><p>كلم العيادة، واحجز في أقرب مدينة لك.</p></div><a class="fnum" href="tel:${SITE.phone}" aria-label="اتصل على ${SITE.phone}">${ic("phone")}<span dir="ltr">${SITE.phone}</span></a><a class="btn mint" href="${wa("السلام عليكم، عندي استفسار")}" target="_blank" rel="noopener">${ic("whatsapp-logo")}راسلنا على واتساب</a></div>
<div class="fcols"><div class="fme"><img src="assets/logo-white.png" width="700" height="556" alt="د. ظافر الشهري"><p>استشاري جراحات السمنة والمناظير.</p>${social()}</div>
<nav aria-label="روابط الموقع"><h3>الموقع</h3>${links.map(([t, h]) => `<a href="${h}">${t}</a>`).join("")}</nav>
<nav aria-label="تصنيفات المقالات"><h3>المقالات</h3>${Object.entries(SITE.cats).map(([k, n]) => `<a href="articles.html#${k}">${n}</a>`).join("")}<a href="reviews.html#write">قيّم تجربتك</a></nav>
<nav aria-label="العيادات"><h3>العيادات</h3>${SITE.clinics.map((c) => `<a href="${wa(`السلام عليكم، أبي موعد في عيادة ${c.city}`)}" target="_blank" rel="noopener">${ic("map-pin")}${c.city}</a>`).join("")}</nav></div>
<div class="fend"><p>المعلومات في هذا الموقع للتوعية، ولا تغني عن زيارة الطبيب وتقييم حالتك.</p><p>© ${new Date().getFullYear()} د. ظافر الشهري</p><a href="admin.html">دخول الموظفين</a></div></footer>`;
if ($("#drawer")) {
  const d = $("#drawer");
  $("#open").onclick = () => d.showModal(); $("#close").onclick = () => d.close();
  d.onclick = (e) => { if (e.target === d || e.target.closest("a")) d.close(); };
}

// شريط الحجز على الموبايل: يظهر بعد أول شاشة، ويختفي عند لوحة التواصل السفلية وأثناء الكتابة
if ($("#mbar")) addEventListener("DOMContentLoaded", () => {
  const bar = $("#mbar"), head = $(".hero") || $(".bar"), end = $(".fcall"), form = $("#revform") || $(".talk form"), seen = new Set(); let typing = false;
  const sync = () => { const show = !seen.size && !typing; bar.classList.toggle("show", show); bar.inert = !show; };
  const io = new IntersectionObserver((es) => { es.forEach((e) => seen[e.isIntersecting ? "add" : "delete"](e.target)); sync(); });
  [head, end, form].forEach((x) => x && io.observe(x));
  const field = (e) => e.target.matches("input:not([type=radio]),textarea");
  addEventListener("focusin", (e) => { typing = field(e); sync(); }); addEventListener("focusout", () => { typing = false; sync(); });
});

// خطوط الأشعة: حزمة خطوط من منحنى اللوجو، تضيق كلما خف الوزن
function scan(cv, spread, opt = {}) {
  const c = cv.getContext("2d"); let W, H, raf = 0, on = false, mx = 0, tx = 0;
  const N = innerWidth < 700 ? 15 : opt.n || 26, col = opt.color || "201,227,154";
  const size = () => { const r = Math.min(devicePixelRatio || 1, 2); W = cv.clientWidth; H = cv.clientHeight; cv.width = W * r; cv.height = H * r; c.setTransform(r, 0, 0, r, 0, 0); };
  const paint = (t) => {
    c.clearRect(0, 0, W, H); const k = spread(), cx = W * (opt.x ?? .5), g = Math.min(W * .62, 640) / N; mx += (tx - mx) * .05;
    for (let i = -N; i <= N; i++) {
      const u = i / N; c.beginPath();
      for (let y = -10; y <= H + 14; y += 14) {
        const v = y / H, body = .55 + .5 * Math.exp(-(((v - .3) / .2) ** 2)) + k * .85 * Math.exp(-(((v - .72) / .24) ** 2));
        const x = cx + i * g * body * (.62 + k * .5) + Math.sin(v * 5 + t / 2600 + u * 1.4) * (7 + 16 * Math.abs(u)) + mx * 26 * u;
        y < 0 ? c.moveTo(x, y) : c.lineTo(x, y);
      }
      c.strokeStyle = `rgba(${col},${(.62 * (1 - Math.abs(u)) ** .9 + .07).toFixed(3)})`; c.lineWidth = i % 5 ? .8 : 1.9; c.stroke();
    }
  };
  const loop = (t) => { paint(t); raf = on && !calm.matches ? requestAnimationFrame(loop) : 0; };
  size(); addEventListener("resize", () => { size(); paint(0); });
  if (matchMedia("(hover:hover)").matches) addEventListener("pointermove", (e) => { tx = e.clientX / innerWidth - .5; }, { passive: true });
  new IntersectionObserver(([e]) => { on = e.isIntersecting; if (on && !raf) loop(performance.now()); }).observe(cv);
  return { paint: () => paint(performance.now()) };
}

// حركة الخلفية في كل أقسام الموقع: ألياف تتموج ببطء ونبضات ضوء تمشي عليها
function ambient(el, i) {
  const dark = el.matches(".hero,.reads,.foot,.bar,.gate"), mint = el.matches(".clinics"), cv = document.createElement("canvas"), c = cv.getContext("2d");
  cv.className = "amb"; cv.setAttribute("aria-hidden", "true"); el.classList.add("has-amb"); el.prepend(cv);
  const ink = dark ? "201,227,154" : mint ? "79,111,34" : "38,43,110", glow = dark ? "226,244,196" : mint ? "38,43,110" : "127,165,69", K = innerWidth < 700 ? .55 : 1, A = (dark ? .17 : mint ? .2 : .1) * (K < 1 ? .8 : 1);
  let W, H, on = false, raf = 0, last = 0; const phone = innerWidth < 700, N = phone ? 9 : 13, gap = phone ? 48 : 30, seed = i * 1.7;
  const size = () => { W = cv.clientWidth; H = cv.clientHeight; cv.width = W; cv.height = H; };
  const at = (k, x, t) => { const u = k / (N - 1) - .5, q = x / Math.max(W, 700); return H * (.5 + (i % 2 ? .24 : -.24) * Math.cos(q * 3.1 + seed)) + u * Math.min(H * .75, 420) * (.35 + .65 * Math.sin(q * 2.6 + t / 7000 + seed) ** 2) + Math.sin(q * 6 + t / 2300 + k * .33) * 16; };
  const paint = (t) => {
    c.clearRect(0, 0, W, H);
    for (let k = 0; k < N; k++) {
      c.beginPath(); for (let x = -20; x <= W + 24; x += 24) x < 0 ? c.moveTo(x, at(k, x, t)) : c.lineTo(x, at(k, x, t));
      c.lineWidth = k % 4 ? 1 : 1.8; c.strokeStyle = `rgba(${ink},${A * (1 - Math.abs(k / (N - 1) - .5))})`; c.stroke();
      if (k % 3 === 1) {
        const x = W - (((t / 9 + k * 331 + i * 190) % (W + 400)) - 200);
        c.beginPath(); for (let d = 0; d <= 150; d += 15) d ? c.lineTo(x + d, at(k, x + d, t)) : c.moveTo(x, at(k, x, t));
        const g = c.createLinearGradient(x, 0, x + 150, 0); g.addColorStop(0, `rgba(${glow},${(dark ? .5 : .42) * K})`); g.addColorStop(1, `rgba(${glow},0)`); c.strokeStyle = g; c.lineWidth = 2.2; c.stroke();
        c.beginPath(); c.arc(x, at(k, x, t), K < 1 ? 2.6 : 3.6, 0, 7); c.fillStyle = `rgba(${glow},${(dark ? .7 : .5) * K})`; c.fill();
      }
    }
  };
  const loop = (t) => { if (t - last > gap) { paint(t); last = t; } raf = on && !calm.matches ? requestAnimationFrame(loop) : 0; };
  new ResizeObserver(() => { size(); paint(performance.now()); }).observe(el);
  new IntersectionObserver(([e]) => { on = e.isIntersecting; if (on && !raf) raf = requestAnimationFrame(loop); }).observe(el);
}
addEventListener("DOMContentLoaded", () => $$(".hero,.ops,.doctor,.reads,.voices,.clinics,.foot,main>.bar,.art>.bar,.list,.rvc,.talk,.next,.gate").forEach(ambient));
