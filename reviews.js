// عرض التقييمات: المتوسط، والمسرح في الرئيسية، ونموذج الإضافة
const starWords = ["سيئة", "مقبولة", "جيدة", "جيدة جدًا", "ممتازة"];
const who = (r) => [r.name, r.city].filter(Boolean).join("، ");
function scoreOf() { const r = Store.shown("reviews", (x) => x.stars); return { n: r.length, avg: r.length ? r.reduce((s, x) => s + x.stars, 0) / r.length : 0, by: [5, 4, 3, 2, 1].map((k) => [k, r.filter((x) => x.stars === k).length]) }; }
const scoreHtml = () => { const s = scoreOf(); return s.n ? `<p class="score"><strong>${s.avg.toFixed(1)}</strong><span>${stars(Math.round(s.avg))}<br>من ${s.n === 1 ? "تقييم واحد" : s.n === 2 ? "تقييمين" : s.n <= 10 ? s.n + " تقييمات" : s.n + " تقييمًا"}</span></p>` : ""; };
// حائط التقييمات: أعمدة تتحرك بهدوء في اتجاهين، وتقف عند اللمس أو التركيز أو بالزر
function voiceWall(el) {
  const real = Store.shown("reviews"), list = [...real, ...(SITE.samples || []).slice(0, Math.max(0, 12 - real.length)).map((text) => ({ text, demo: 1 }))];
  if (!list.length) { el.innerHTML = `<p>كن أول من يكتب تجربته.</p>`; return; }
  const card = (r, i, n) => `<li class="vc ${["navy", "mint", "ice"][(i + Math.floor(i / n)) % 3]}${r.demo ? " demo" : ""}">${r.demo ? `<span class="tagx">نموذج</span>` : r.stars ? stars(r.stars) : ic("chat-circle-text", "mark")}<p>${esc(r.text)}</p>${r.demo ? "" : `<b>${esc(who(r))}</b>`}${r.reply ? `<small>رد العيادة: ${esc(r.reply)}</small>` : ""}</li>`;
  const draw = () => {
    const n = innerWidth > 1180 ? 3 : innerWidth > 620 ? 2 : 1; if (+el.dataset.n === n) return; el.dataset.n = n;
    el.classList.toggle("swipe", n === 1);
    if (n === 1) { el.innerHTML = `<ul tabindex="0" aria-label="تقييمات المرضى، اسحب للتنقل">${list.map((r, i) => card(r, i, 1)).join("")}</ul>`; return; }
    // الحقيقي يتوزع على الأعمدة أولًا حتى يبان في كل عمود
    const cols = Array.from({ length: n }, () => []); list.forEach((r, i) => cols[i % n].push(card(r, i, n)));
    el.innerHTML = cols.map((c, k) => { while (c.length < 4) c.push(...c); return `<div class="vcol${k % 2 ? " up" : ""}" style="--t:${c.length * (k % 2 ? 9 : 7.5)}s"><ul>${c.join("")}</ul><ul aria-hidden="true">${c.join("")}</ul></div>`; }).join("");
  };
  draw(); addEventListener("resize", draw);
  new IntersectionObserver(([e]) => el.classList.toggle("off", !e.isIntersecting)).observe(el);
  // على الموبايل: بطاقات بالسحب، تتقدم وحدها كل أربع ثوان وتسكت لما المريض يلمسها
  let hold = 0; const wait = () => { hold = Date.now() + 9000; };
  el.addEventListener("pointerdown", wait); el.addEventListener("touchmove", wait, { passive: true });
  if (!calm.matches) setInterval(() => {
    const u = $("ul", el); if (!el.classList.contains("swipe") || el.matches(".off,.stop") || document.hidden || Date.now() < hold || el.contains(document.activeElement)) return;
    const [a, c] = u.children, end = Math.abs(u.scrollLeft) + u.clientWidth > u.scrollWidth - 30;
    end ? u.scrollTo({ left: 0, behavior: "smooth" }) : u.scrollBy({ left: c.offsetLeft - a.offsetLeft, behavior: "smooth" });
  }, 4000);
  const b = $("#vpause"); if (calm.matches) b.hidden = true;
  b.onclick = () => { const s = el.classList.toggle("stop"); b.setAttribute("aria-pressed", s); $("path", b).setAttribute("d", s ? "M8 5l11 7-11 7z" : "M7 5h3.4v14H7zM13.6 5H17v14h-3.4z"); $("span", b).textContent = s ? "شغّل الحركة" : "أوقف الحركة"; };
}
const rateField = (id = "s", legend = "تقييمك") => `<fieldset class="rate"><legend>${legend}</legend><div>${[5, 4, 3, 2, 1].map((n) => `<input type="radio" name="stars" id="${id}${n}" value="${n}"><label for="${id}${n}" aria-label="${n} من 5، ${starWords[n - 1]}">${ic("star-f")}</label>`).join("")}</div></fieldset>`;
