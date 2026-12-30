// مكان حفظ المقالات والتعليقات. النسخة المؤقتة تحفظ في متصفح الزائر نفسه.
// عند توفر سيرفر: غيّر read و write هنا فقط، وباقي الموقع يشتغل كما هو.
const KEY = "dz-site-v1";
const Store = {
  read() {
    let d = {}; try { d = JSON.parse(localStorage.getItem(KEY) || "{}"); } catch {}
    d = { articles: [], hidden: [], comments: [], reviews: [], ...d };
    // رسائل المرضى الحقيقية تدخل مرة واحدة، وبعدها تُدار من اللوحة
    if (!d.seed) { d.seed = 1; d.reviews = [...d.reviews, ...SITE.reviews.map((r) => ({ status: "ok", ...r }))]; }
    return d;
  },
  write(d) { try { localStorage.setItem(KEY, JSON.stringify(d)); return true; } catch { return false; } },
  // الأحدث أولًا، والمقال المعدل يحل محل الأصلي
  all() {
    const d = this.read(), ids = new Set(d.articles.map((x) => x.id));
    return [...d.articles.filter((x) => !SITE.topics.some((t) => t.id === x.id)), ...SITE.topics.map((t) => (ids.has(t.id) ? { ...t, ...d.articles.find((x) => x.id === t.id) } : t))]
      .map((x) => ({ icon: "article", ...x, hidden: d.hidden.includes(x.id) || !!x.draft }));
  },
  articles() { return this.all().filter((x) => !x.hidden); },
  add(kind, item) { const d = this.read(); d[kind].unshift({ id: Date.now().toString(36) + Math.random().toString(36).slice(2, 5), at: Date.now(), status: "pending", ...item }); return this.write(d) && d[kind][0].id; },
  patch(kind, id, p) { const d = this.read(); const x = d[kind].find((i) => i.id === id); if (x) Object.assign(x, p); return this.write(d); },
  // ترتيب الظهور في الموقع هو ترتيب القائمة نفسها
  move(kind, id, by) { const d = this.read(), a = d[kind], vis = a.filter((x) => x.status === "ok"), i = vis.findIndex((x) => x.id === id), to = by === 0 ? 0 : i + by; if (i < 0 || to < 0 || to >= vis.length) return true; const x = vis[i], y = vis[to]; a.splice(a.indexOf(x), 1); a.splice(a.indexOf(y) + (by > 0 ? 1 : 0), 0, x); return this.write(d); },
  remove(kind, id) { const d = this.read(); d[kind] = d[kind].filter((i) => i.id !== id); d.hidden = d.hidden.filter((x) => x !== id); return this.write(d); },
  saveArticle(a) { const d = this.read(), i = d.articles.findIndex((x) => x.id === a.id); i < 0 ? d.articles.unshift(a) : (d.articles[i] = a); d.hidden = d.hidden.filter((x) => x !== a.id); return this.write(d); },
  toggle(id) { const d = this.read(); const own = d.articles.find((x) => x.id === id); if (own) own.draft = false; d.hidden = d.hidden.includes(id) ? d.hidden.filter((x) => x !== id) : [...d.hidden, id]; return this.write(d); },
  shown(kind, f = () => true) { return this.read()[kind].filter((x) => x.status === "ok" && f(x)); },
};
