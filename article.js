const id = decodeURIComponent(location.hash.slice(1)), a = Store.articles().find((x) => x.id === id);
addEventListener("hashchange", () => location.reload());
if (!a) $("#art").innerHTML = `<div class="bar"><div><h1>المقال غير موجود</h1><p>ممكن الرابط ناقص، أو المقال مخفي الآن.</p><a href="articles.html">شوف كل المقالات</a></div></div>`;
else {
  document.title = `${a.title} | د. ظافر الشهري`;
  const next = Store.articles().filter((x) => x.id !== id).sort((x, y) => (y.cat === a.cat) - (x.cat === a.cat)).slice(0, 3);
  $("#art").innerHTML = `<div class="bar"><div><a href="articles.html#${a.cat}">${SITE.cats[a.cat]}</a><h1>${esc(a.title)}</h1><p>${mins(a)}</p></div>${cover(a)}</div>
  <div class="cols"><article class="text"><p class="lead">${esc(a.short)}</p>${bodyHtml(a.body)}${a.video ? `<button class="more" id="watch">${ic("play")}شاهد الدكتور يشرحها بنفسه</button>` : ""}</article>
  <aside class="side"><a class="btn navy" target="_blank" rel="noopener" href="${wa(`السلام عليكم، قرأت مقال «${a.title}» وعندي سؤال`)}">${ic("whatsapp-logo")}اسأل العيادة</a><button class="btn line" id="share">${ic("share-network")}<span>شارك المقال</span></button><p class="hint">المقال للتوعية، ولا يغني عن زيارة الطبيب.</p></aside></div>
  <section class="talk"><div class="in"><div><h2>التعليقات</h2><div id="cms"></div></div>
  <form class="panel" id="cf" novalidate><h3>اكتب تعليقك</h3><label>الاسم<input name="name" maxlength="40" autocomplete="name"></label><label>التعليق أو السؤال<textarea name="text" rows="4" maxlength="600"></textarea></label><p class="err" role="alert"></p><button class="btn navy">أرسل التعليق</button><p class="hint">تعليقك يظهر للجميع بعد موافقة العيادة، فلا تكتب معلومات طبية خاصة.</p></form></div></section>
  <section class="next"><h2>اقرأ بعده</h2>${next.map((x) => `<a class="card" href="article.html#${encodeURIComponent(x.id)}">${cover(x)}<span><b>${esc(x.title)}</b><p>${esc(x.short)}</p></span></a>`).join("")}</section>`;
  const cs = Store.shown("comments", (c) => c.article === id);
  $("#cms").innerHTML = cs.length ? cs.map((c) => `<div class="cm"><b>${esc(c.name)}</b><time>${day(c.at)}</time><p>${esc(c.text)}</p>${c.reply ? `<p class="reply"><b>رد العيادة:</b> ${esc(c.reply)}</p>` : ""}</div>`).join("") : `<p>ما فيه تعليقات إلى الآن. اكتب أول سؤال، والعيادة ترد عليك هنا.</p>`;
  if ($("#watch")) $("#watch").onclick = (e) => { const v = document.createElement("video"); Object.assign(v, { src: `assets/video/${id}.mp4`, poster: `assets/video/${id}.jpg`, controls: true, playsInline: true }); e.currentTarget.replaceWith(v); v.play().catch(() => {}); };
  $("#share").onclick = async (e) => { const s = $("span", e.currentTarget); try { if (navigator.share) await navigator.share({ title: a.title, url: location.href }); else { await navigator.clipboard.writeText(location.href); s.textContent = "انتسخ الرابط"; } } catch (x) { if (x.name !== "AbortError") s.textContent = "انسخ الرابط من شريط العنوان"; } };
  $("#cf").onsubmit = (e) => {
    e.preventDefault(); const f = Object.fromEntries(new FormData(e.target)), er = $(".err", e.target);
    er.textContent = !f.name.trim() ? "اكتب اسمك، أو اكتب الاسم الأول فقط." : f.text.trim().length < 3 ? "اكتب تعليقك أولًا." : "";
    if (er.textContent) return;
    if (!Store.add("comments", { article: id, name: f.name.trim(), text: f.text.trim() })) { er.textContent = "ما قدرنا نحفظ تعليقك. جرّب مرة ثانية أو أرسله على واتساب."; return; }
    e.target.innerHTML = `<div class="done" tabindex="-1">${ic("check")}<h3>وصل تعليقك</h3><p>يظهر هنا بعد موافقة العيادة.</p></div>`; $(".done").focus();
  };
  const m = () => { const r = $(".cols").getBoundingClientRect(); $("#meter").style.transform = `scaleX(${Math.min(1, Math.max(0, (innerHeight * .6 - r.top) / r.height))})`; };
  addEventListener("scroll", m, { passive: true }); m();
}
