// يحول نص المقال المكتوب في المحرر إلى عناوين وفقرات وقوائم، والعكس
const parse = (s) => { const out = [["", ""]]; for (const l of s.split("\n")) l.startsWith("## ") ? out.push([l.slice(3).trim(), ""]) : (out.at(-1)[1] += l + "\n"); return out.map(([h, p]) => [h, p.trim()]).filter(([h, p]) => h || p); };
const unparse = (b) => b.map(([h, p]) => (h ? `## ${h}\n` : "") + p).join("\n\n");
const para = (p) => p.split(/\n{2,}/).map((x) => { const l = x.split("\n"); return l.every((i) => i.startsWith("- ")) ? `<ul>${l.map((i) => `<li>${esc(i.slice(2))}</li>`).join("")}</ul>` : `<p>${l.map(esc).join("<br>")}</p>`; }).join("");
const bodyHtml = (b) => b.map(([h, p]) => (h ? `<h2>${esc(h)}</h2>` : "") + (p ? para(p) : "")).join("");
