// ── الواجهة: المعدة بحجمها الكامل تنكمش مع نفس توقيت الكلمات، ويبقى أثر حجمها القديم
const t0 = performance.now(), ease = (x) => { x = Math.min(1, Math.max(0, x)); return x * x * (3 - 2 * x); };
Organ.mount($("#organ"), (t) => {
  const p = calm.matches ? 1 : ease((t - t0 - 900) / 2600), m = 1 - p;
  return [{ id: "slimmer", m: 1 - .62 * p, part: .9, a: 1, pulse: p < 1 || calm.matches ? -9 : ((t / 4200) % 1.3) - .1 }, { id: "body", m: 1, part: .9, a: p, glass: 1, hue: Organ.PALE }];
}, { k: .94, get x() { return innerWidth > 1000 ? -34 : 84; }, y: 0 });
$("#city").innerHTML = SITE.clinics.map((c) => `<option>${c.city}</option>`).join("");
$("#dock").onsubmit = (e) => { e.preventDefault(); const f = new FormData(e.target); open(wa(`السلام عليكم، أبي أحجز موعد مع د. ظافر الشهري\nالمدينة: ${f.get("city")}\nالموضوع: ${f.get("topic")}`), "_blank", "noopener"); };

// ── العمليات على المجسم
const OPS = {
  sleeve: ["المعدة قبل العملية بحجمها الكامل.", "الجراح يفصل الجزء الجانبي من المعدة على طولها.", "الجزء المفصول يخرج، وتبقى معدة أصغر على شكل أنبوب."],
  bypass: ["الجراح يفصل جيبًا صغيرًا في أعلى المعدة.", "يوصل الجيب بالأمعاء مباشرة.", "الأكل يمر في المسار الجديد، وباقي المعدة يبقى في مكانه."],
};
let opT = [], op, now = 0; const v = [0, 0], cvOp = Organ.mount($("#opcv"), (t) => {
  for (const i of [0, 1]) { const to = now > i ? 1 : 0; v[i] = calm.matches ? to : v[i] + (to - v[i]) * .045; }
  const [a, b] = v, puls = b > .9 && !calm.matches ? ((t / 3800) % 1.25) - .1 : -9;
  if (op === "sleeve") return [{ id: "body", a: 1 - a }, { id: "rest", a: a * (1 - b), shift: [14 * a + 120 * b, 20 * b, 0], hue: Organ.PALE }, { id: "sleeve", m: 0, a, pulse: puls }];
  return [{ id: "remnant", a: 1 - .45 * b, hue: Organ.PALE }, { id: "route", m: 0, a: 1, part: .3 + .7 * a, pulse: puls }];
});
function stage(n) { now = n; $$("#opsteps button").forEach((b, i) => b.setAttribute("aria-current", i === n ? "step" : "false")); cvOp.redraw(); }
function play() { opT.forEach(clearTimeout); if (calm.matches) return stage(2); stage(0); opT = [setTimeout(() => stage(1), 1700), setTimeout(() => stage(2), 4000)]; }
function setOp(k, go = true) {
  op = k; v[0] = v[1] = 0;
  $("#opsteps").innerHTML = OPS[k].map((s, i) => `<li><button data-i="${i}">${s}</button></li>`).join("");
  $$(".tabs button").forEach((b) => { const s = b.dataset.op === k; b.setAttribute("aria-selected", s); b.tabIndex = s ? 0 : -1; if (s) $("#oppanel").setAttribute("aria-labelledby", b.id); });
  $("#opmore").href = "article.html#sukkari"; $("#opmore").innerHTML = `أي العمليتين أنسب لمريض السكري؟ ${ic("arrow-left")}`;
  go ? play() : stage(0);
}
$$(".tabs button").forEach((b) => { b.onclick = () => setOp(b.dataset.op); b.onkeydown = (e) => { if (/ArrowLeft|ArrowRight/.test(e.key)) { const o = op === "sleeve" ? "bypass" : "sleeve"; setOp(o); $(`#t-${o}`).focus(); } }; });
$("#opsteps").onclick = (e) => { const b = e.target.closest("button"); if (b) { opT.forEach(clearTimeout); stage(+b.dataset.i); } };
setOp("sleeve", false);
new IntersectionObserver(([e], ob) => { if (e.isIntersecting) { ob.disconnect(); play(); } }, { threshold: .45 }).observe($("#oppanel"));

// ── مراحل التعافي: السكرول ينقل المرحلة ويخفف وزن الخط
$("#stepl").innerHTML = SITE.steps.map(([w, h, p]) => `<li><strong>${w}</strong><div><h3>${h}</h3><p>${p}</p></div></li>`).join("");
$("#ticks").innerHTML = SITE.steps.map(() => "<i></i>").join("");
const sec = $("#steps"), lis = $$("#stepl li"), tk = $$("#ticks i"), L = lis.length; let prog = 0;
if (!calm.matches) {
  sec.classList.add("live"); sec.style.setProperty("--n", L);
  const sync = () => {
    const r = sec.getBoundingClientRect(); prog = Math.min(1, Math.max(0, -r.top / (r.height - innerHeight)));
    const i = Math.min(L - 1, Math.floor(prog * L));
    sec.style.setProperty("--w", Math.round(900 - 700 * prog));
    lis.forEach((l, j) => { l.classList.toggle("on", j === i); l.classList.toggle("past", j < i); }); tk.forEach((l, j) => l.classList.toggle("on", j <= i));
  };
  addEventListener("scroll", sync, { passive: true }); addEventListener("resize", sync); sync();
}
scan($("#lines2"), () => 1.25 * (1 - prog) + .1, { color: "127,165,69", x: innerWidth > 900 ? .27 : .5, n: 22 });

// ── المقالات
const ECG = "M0 210H120L146 184L172 210H214L232 232L268 60L304 330L330 210H388L420 168L452 210H640";
const [first, ...rest] = Store.articles();
if (first) $("#readlist").innerHTML = `<a class="lead-art" href="article.html#${first.id}">${first.icon === "heartbeat" && !first.cover ? `<span class="cover ecg"><svg viewBox="0 0 640 400" aria-hidden="true"><path class="g" d="${ECG}"/><path class="b" pathLength="1" d="${ECG}"/></svg></span>` : cover(first)}<span><b>${esc(first.title)}</b><span>${esc(first.short)}</span></span></a><ul>${rest.slice(0, 5).map((a) => `<li><a href="article.html#${a.id}">${cover(a)}<b>${esc(a.title)}</b></a></li>`).join("")}</ul>`;

// ── التقييمات
$("#score").innerHTML = scoreHtml(); voiceWall($("#wall"));

// ── العيادات
$("#cities").innerHTML = SITE.clinics.map((c) => `<a href="${wa(`السلام عليكم، أبي موعد في عيادة ${c.city}`)}" target="_blank" rel="noopener"><b>${c.city}</b><span>${c.info ? esc(c.info) : "العنوان والمواعيد على واتساب"}</span>${ic("whatsapp-logo")}</a>`).join("");

// ── دخول الأقسام: قناع ينكشف من جهة القراءة، مرة واحدة
if (!calm.matches) {
  const els = $$(".ops h2,.doctor h2,.doctor>img,.reads .head h2,.voices h2,.clinics h2,.doctor dl>div,#readlist li,#cities a");
  const io = new IntersectionObserver((es) => es.filter((e) => e.isIntersecting).forEach((e, i) => { e.target.style.transitionDelay = `${Math.min(i, 6) * 60}ms`; e.target.classList.add("in"); io.unobserve(e.target); setTimeout(() => { e.target.classList.remove("io", "in"); e.target.style.transitionDelay = ""; }, 1500); }), { rootMargin: "0px 0px -8% 0px" });
  els.forEach((x) => { if (x.getBoundingClientRect().top > innerHeight) { x.classList.add("io"); io.observe(x); } });
}
