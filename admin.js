const note = `<p class="note">نسخة تجريبية: كل اللي تضيفه هنا محفوظ في متصفحك أنت فقط، والرقم السري هنا للعرض. النسخة النهائية فيها حساب لكل موظف.</p>`;
let tab = "revs", cur = null;
const toast = (t) => { $(".toast")?.remove(); const d = document.createElement("div"); d.className = "toast"; d.setAttribute("role", "status"); d.textContent = t; document.body.append(d); setTimeout(() => d.remove(), 2800); };
const saved = (ok, t) => toast(ok ? t : "ما انحفظ. مساحة المتصفح ممتلئة، صغّر الصورة وجرّب مرة ثانية.");
function head() {
  const d = Store.read();
  const m = { revs: ["التقييمات", d.reviews], words: ["التعليقات", d.comments] };
  $$(".stabs button").forEach((b) => { const x = m[b.dataset.t], n = x && x[1].filter((i) => i.status === "pending").length; b.setAttribute("aria-selected", b.dataset.t === tab); if (x) b.innerHTML = `${x[0]}${n ? `<i>${n}</i>` : ""}`; if (b.dataset.t === "edit") b.textContent = cur ? "تعديل مقال" : "أضف مقالًا"; });
}
const item = (k, x) => {
  const art = k === "comments" && Store.all().find((a) => a.id === x.article);
  return `<div class="it" data-k="${k}" data-id="${x.id}"><div>${x.stars ? stars(x.stars) : ""}<p>${esc(x.text)}</p><p class="meta">${esc([x.name, x.city].filter(Boolean).join("، "))}${x.at ? `، ${day(x.at)}` : ""}${art ? `، على مقال «${esc(art.title)}»` : ""}</p></div>
  <div class="do">${x.status === "pending" ? `<button class="btn navy" data-do="ok">${ic("check")}اقبل</button><button class="btn no" data-do="no">${ic("x")}ارفض</button>` : `${k === "reviews" && x.status === "ok" ? `<span class="ord"><button class="btn ghost up" data-do="up" aria-label="قدّمه خطوة">${ic("arrow-left")}</button><button class="btn ghost down" data-do="down" aria-label="أخّره خطوة">${ic("arrow-left")}</button></span><button class="btn ghost" data-do="top">خله الأول</button>` : ""}<button class="btn ghost" data-do="${x.status === "ok" ? "no" : "ok"}">${x.status === "ok" ? "أخفه من الموقع" : "أظهره في الموقع"}</button><button class="btn no" data-do="del">${ic("trash")}احذف</button>`}</div>
  ${x.status !== "no" ? `<form class="ans"><input name="r" maxlength="500" value="${esc(x.reply || "")}" placeholder="رد العيادة" aria-label="رد العيادة"><button class="btn ghost">احفظ الرد</button></form>` : ""}</div>`;
};
const views = {
  revs() {
    const r = Store.read().reviews, g = (s) => r.filter((x) => x.status === s).map((x) => item("reviews", x)).join(""), p = g("pending"), ok = g("ok"), no = g("no");
    return `${note}<div class="rvadm"><div><h2>تنتظر موافقتك</h2>${p || `<div class="it"><p>ما فيه تقييم جديد. أول ما يكتب مريض تقييمًا يوصل هنا.</p></div>`}<h2>ظاهرة في الموقع بهذا الترتيب</h2>${ok || `<div class="it"><p>ما فيه تقييم ظاهر الآن.</p></div>`}${no ? `<h2>مرفوضة أو مخفية</h2>${no}` : ""}</div>
    <aside><form class="panel" id="rf" novalidate><h3>أضف تقييمًا</h3><p class="hint">لتقييم حقيقي وصل للعيادة برسالة أو ورقة، بعد موافقة صاحبه.</p>${rateField("a", "عدد النجوم، إذا ذكرها المريض")}<label>الاسم<input name="name" maxlength="40"></label><label>المدينة، اختياري<input name="city" maxlength="30"></label><label>كلام المريض كما كتبه<textarea name="text" rows="4" maxlength="600"></textarea></label><p class="err" role="alert"></p><button class="btn navy">انشره في الموقع</button></form>
    <div class="panel link"><h3>رابط المرضى</h3><p>أرسله للمريض على واتساب بعد زيارته، ويفتح له نموذج التقييم مباشرة.</p><button class="btn mint" id="cp">${ic("share-network")}<span>انسخ الرابط</span></button></div></aside></div>`;
  },
  words() {
    const r = Store.read().comments, g = (s) => r.filter((x) => x.status === s).map((x) => item("comments", x)).join(""), p = g("pending"), ok = g("ok"), no = g("no");
    return `${note}<h2>تنتظر موافقتك</h2>${p || `<div class="it"><p>ما فيه تعليق جديد. تعليقات المقالات توصل هنا قبل ما تظهر.</p></div>`}${ok ? `<h2>ظاهرة في الموقع</h2>${ok}` : ""}${no ? `<h2>مرفوضة أو مخفية</h2>${no}` : ""}`;
  },
  arts() {
    return `${note}${Store.all().map((a) => `<div class="it" data-a="${esc(a.id)}"><div><p><b>${esc(a.title)}</b></p><p class="meta">${SITE.cats[a.cat]} <span class="tag ${a.hidden ? "off" : ""}">${a.draft ? "مسودة" : a.hidden ? "مخفي" : "منشور"}</span></p></div><div class="do"><button class="btn ghost" data-do="edit">${ic("pencil-simple")}عدّل</button><button class="btn ghost" data-do="toggle">${ic(a.hidden ? "eye" : "eye-slash")}${a.hidden ? "انشره" : "أخفه"}</button>${SITE.topics.some((t) => t.id === a.id) ? "" : `<button class="btn no" data-do="del">${ic("trash")}احذف</button>`}</div></div>`).join("")}`;
  },
  edit() {
    const a = cur || { title: "", cat: "before", short: "", body: [], cover: "" };
    return `${note}<div class="edit"><form id="ef" novalidate><label>عنوان المقال<input name="title" maxlength="90" value="${esc(a.title)}"></label>
    <div class="two"><label>التصنيف<select name="cat">${Object.entries(SITE.cats).map(([k, t]) => `<option value="${k}" ${k === a.cat ? "selected" : ""}>${t}</option>`).join("")}</select></label><label>صورة المقال، اختيارية<span class="file"><input type="file" name="img" accept="image/*"><span id="fn">${ic("image")}${a.cover ? "غيّر الصورة" : "اختر صورة"}</span></span></label></div>
    <label>ملخص في سطرين<textarea name="short" rows="2" maxlength="260">${esc(a.short)}</textarea></label>
    <div><label for="body">نص المقال</label><div class="tools"><button type="button" class="btn ghost" data-ins="## ">${ic("text-h-two")}عنوان فرعي</button><button type="button" class="btn ghost" data-ins="- ">${ic("list")}نقطة</button></div><textarea id="body" name="body" rows="14">${esc(unparse(a.body))}</textarea></div>
    <p class="err" role="alert"></p><div class="do" style="display:flex;gap:10px;flex-wrap:wrap"><button class="btn navy" value="pub">انشر المقال</button><button class="btn ghost" value="draft">احفظ مسودة</button></div></form>
    <div class="pre art" aria-label="معاينة المقال" id="pre"></div></div>`;
  },
};
function show(t) { tab = t; head(); $("#view").innerHTML = views[t](); if (t === "edit") editor(); if (t === "revs") revs(); }
function revs() {
  $("#cp").onclick = async () => { const u = new URL("reviews.html#write", location.href).href, s = $("#cp span"); try { await navigator.clipboard.writeText(u); s.textContent = "انتسخ الرابط"; } catch { s.textContent = u; } };
  $("#rf").onsubmit = (e) => { e.preventDefault(); const f = Object.fromEntries(new FormData(e.target)), er = $(".err", e.target); er.textContent = !f.name.trim() ? "اكتب اسم المريض." : f.text.trim().length < 5 ? "اكتب كلام المريض." : ""; if (er.textContent) return; const ok = Store.add("reviews", { status: "ok", stars: +f.stars || undefined, name: f.name.trim(), city: f.city.trim(), text: f.text.trim() }); saved(ok, "صار ظاهرًا في الموقع"); if (ok) show("revs"); };
}
let img = "";
function editor() {
  const f = $("#ef"); img = cur?.cover || "";
  const pre = () => { const c = { icon: cur?.icon || "article", cover: img }; $("#pre").innerHTML = `<div class="bar"><h1>${esc(f.title.value || "عنوان المقال")}</h1>${cover(c)}</div><div class="text"><p class="lead">${esc(f.short.value || "الملخص يظهر هنا")}</p>${bodyHtml(parse(f.body.value))}</div>`; };
  f.oninput = pre; pre();
  $$("[data-ins]", f).forEach((b) => (b.onclick = () => { const x = f.body, s = x.selectionStart, line = x.value.lastIndexOf("\n", s - 1) + 1; x.setRangeText(b.dataset.ins, line, line, "end"); x.focus(); x.selectionStart = x.selectionEnd = s + b.dataset.ins.length; pre(); }));
  f.img.onchange = async () => {
    const file = f.img.files[0]; if (!file) return;
    try { const b = await createImageBitmap(file), k = Math.min(1, 900 / Math.max(b.width, b.height)), c = document.createElement("canvas"); c.width = b.width * k; c.height = b.height * k; c.getContext("2d").drawImage(b, 0, 0, c.width, c.height); img = c.toDataURL("image/webp", .8); $(".err", f).textContent = ""; $("#fn").textContent = file.name; pre(); }
    catch { $(".err", f).textContent = "ما قدرنا نفتح الصورة. اختر صورة JPG أو PNG."; }
  };
  f.onsubmit = (e) => {
    e.preventDefault(); const draft = e.submitter?.value === "draft", body = parse(f.body.value), er = $(".err", f);
    er.textContent = f.title.value.trim().length < 3 ? "اكتب عنوان المقال." : !draft && !f.short.value.trim() ? "اكتب ملخصًا قصيرًا، يظهر في قائمة المقالات." : !draft && !body.length ? "اكتب نص المقال." : "";
    if (er.textContent) return;
    const ok = Store.saveArticle({ ...(cur || {}), hidden: undefined, id: cur?.id || "a" + Date.now().toString(36), icon: cur?.icon || "article", title: f.title.value.trim(), cat: f.cat.value, short: f.short.value.trim(), body, cover: img, draft });
    saved(ok, draft ? "انحفظت المسودة" : "انتشر المقال"); if (ok) { cur = null; show("arts"); }
  };
}
$(".stabs").onclick = (e) => { const b = e.target.closest("button"); if (b) { cur = null; show(b.dataset.t); } };
$("#view").addEventListener("click", (e) => {
  const b = e.target.closest("[data-do]"), it = b?.closest(".it"); if (!b) return; const d = b.dataset.do;
  if (it.dataset.a) {
    const id = it.dataset.a;
    if (d === "edit") { cur = Store.all().find((a) => a.id === id); return show("edit"); }
    if (d === "toggle") saved(Store.toggle(id), "تم"); if (d === "del" && confirm("تحذف المقال نهائيًا؟ ما تقدر ترجعه.")) saved(Store.remove("articles", id), "انحذف المقال");
    return show("arts");
  }
  const { k, id } = it.dataset;
  if (/^(up|down|top)$/.test(d)) saved(Store.move(k, id, { up: -1, down: 1, top: 0 }[d]), "تغيّر الترتيب");
  else if (d === "del") { if (confirm("تحذفه نهائيًا؟ ما تقدر ترجعه.")) saved(Store.remove(k, id), "انحذف"); } else saved(Store.patch(k, id, { status: d }), d === "ok" ? "صار ظاهرًا في الموقع" : "ما يظهر في الموقع");
  show(k === "reviews" ? "revs" : "words");
});
$("#view").addEventListener("submit", (e) => { if (!e.target.matches(".ans")) return; e.preventDefault(); const { k, id } = e.target.closest(".it").dataset; saved(Store.patch(k, id, { reply: e.target.r.value.trim() }), "انحفظ الرد"); });

// رقم سري بسيط للنسخة التجريبية. الموقع بلا سيرفر، فهو يمنع الدخول بالخطأ ولا يحمي بيانات حساسة.
const CODE = "123456", IN = "dz-staff";
function enter() { document.body.classList.remove("locked"); $("#gate").hidden = true; show("revs"); }
if (sessionStorage.getItem(IN)) enter();
else {
  const g = $("#gate"), i = $("#code"), dots = $$(".dots i", g), er = $(".err", g);
  const upd = () => { i.value = i.value.replace(/[٠-٩]/g, (c) => "٠١٢٣٤٥٦٧٨٩".indexOf(c)).replace(/\D/g, "").slice(0, 6); dots.forEach((d, k) => d.classList.toggle("on", k < i.value.length)); if (i.value) er.textContent = ""; if (i.value.length === 6) { if (i.value === CODE) { sessionStorage.setItem(IN, 1); enter(); } else { er.textContent = "الرقم غير صحيح. جرّب مرة ثانية."; i.value = ""; dots.forEach((d) => d.classList.remove("on")); } } };
  i.oninput = upd; $(".pad", g).onclick = (e) => { const k = e.target.closest("button")?.dataset.k; if (k === undefined) return; i.value = k === "x" ? i.value.slice(0, -1) : i.value + k; upd(); }; if (matchMedia("(hover:hover)").matches) i.focus();
}
$("#out").onclick = () => { sessionStorage.removeItem(IN); location.reload(); };
