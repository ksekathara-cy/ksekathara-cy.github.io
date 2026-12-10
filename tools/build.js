// Φτιάχνει μια σελίδα για κάθε θέμα, το sitemap και τα στοιχεία για Google/Viber/Facebook
// από το index.html. Τρέξε: node tools/build.js   (μετά από κάθε αλλαγή στο index.html)
const fs = require("fs"), path = require("path");
const ROOT = path.join(__dirname, ".."), SITE = "https://ksekathara-cy.github.io";
let h = fs.readFileSync(path.join(ROOT, "index.html"), "utf8");

const SLUG = {
  fime: "fime-tzamia", fota: "fota-poreias", provoleis: "provoleis-spot", bullbar: "bullbar",
  plaisio: "plaisio-vaos", isxys: "nitro-turbo-tuning", exatmisi: "exatmisi", kivotio: "kivotio-taxytiton",
  xroma: "allagi-xromatos", zantes: "zantes-lastixa", anartisi: "anartisi-xamilwma", exoterika: "aerotomes-grilies",
  esoterika: "kathismata-ixosystima", filtro: "filtro-aera",
  "m-mot": "mot-motosikletas", "m-fota": "fota-motosikletas", "m-exatmisi": "exatmisi-motosikletas", "m-metatropes": "metatropes-motosikletas",
};
const EXTRA = [["mot", "mot", "MOT αυτοκινήτου: πότε και για τι κόβεσαι"], ["diadikasia", "ti-kano", "Τι κάνω: έντυπα, Αστυνομία, πρόστιμα"]];

const s = h.indexOf("const T=["), e = h.indexOf("const L={");
const { T, M } = new Function(h.slice(s, e) + ";return {T,M}")();
const ALL = T.concat(M);
for (const x of ALL) if (!SLUG[x.id]) throw new Error("Λείπει slug για " + x.id);

const esc = v => String(v).replace(/[&<>"']/g, m => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[m]));
const L = { ok: "Επιτρέπεται, με όρους", warn: "Θέλει έγκριση", no: "Απαγορεύεται" };
const QM = { y: "✓", n: "✗", w: "!", i: "i", u: "?" }, QL = { y: "Ναι", n: "Όχι", w: "Με όρους", i: "Καλό να ξέρεις", u: "Δεν διευκρινίζεται" };
const cut = (t, n) => t.length <= n ? t : t.slice(0, t.lastIndexOf(" ", n - 1)) + "…";
const between = (a, b) => { const i = h.indexOf(a), j = h.indexOf(b, i); if (i < 0 || j < 0) throw new Error("Δεν βρέθηκε " + a); return h.slice(i, j + b.length); };

const checked = (h.match(/Ελέγχθηκε: (\d+)\/(\d+)\/(\d{4})/) || []);
const lastmod = checked.length ? `${checked[3]}-${checked[2].padStart(2, "0")}-${checked[1].padStart(2, "0")}` : new Date().toISOString().slice(0, 10);

// ---- κοινά κομμάτια από το index.html
const style = between("<style>", "</style>");
const notice = between('<div class="notice">', "</div></div>");
const suggest = between('<section class="band suggest"', "</section>");
const footerInner = between('<footer class="band">', "</footer>").replace(/<nav class="topics"[\s\S]*?<\/nav>/, "");

const topicNav = () => `<nav class="topics" aria-label="Όλα τα θέματα"><b>Θέματα:</b> ` +
  ALL.map(x => `<a href="/${SLUG[x.id]}/">${esc(x.t)}</a>`).concat(EXTRA.map(([, sl, t]) => `<a href="/${sl}/">${esc(t.split(":")[0])}</a>`)).join(" · ") + `</nav>`;
const footer = footerInner.replace("</div></footer>", topicNav() + "</div></footer>");

const head = ({ title, desc, url }) => `<!DOCTYPE html>
<html lang="el">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}">
<link rel="canonical" href="${url}">
<meta property="og:type" content="article">
<meta property="og:site_name" content="Ξεκάθαρα Κύπρος">
<meta property="og:locale" content="el_GR">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(desc)}">
<meta property="og:url" content="${url}">
<meta property="og:image" content="${SITE}/og.png">
<meta property="og:image:width" content="1200"><meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#16191c">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link href="https://fonts.googleapis.com/css2?family=Commissioner:wght@500;700;800&family=Noto+Sans:wght@400;600;700&display=swap" rel="stylesheet">
${style}
<style>main h1+.cards{margin-top:18px}.crumb{margin:0 0 14px;font-size:15px}.crumb a{color:inherit}.topics{margin-top:12px;font-size:14px;line-height:1.9}.topics a{color:inherit}.seealso{margin-top:22px}.seealso a{color:inherit}</style>
</head>
<body>
${notice}
<nav class="tabs" aria-label="Ενότητες"><div class="tabrow">
<a href="/#auto">Αυτοκίνητο</a><a href="/#moto">Μοτοσικλέτα</a><a href="/mot/">MOT</a><a href="/ti-kano/">Τι κάνω</a><a href="/#piges">Πηγές</a>
</div></nav>
`;
const tail = `
${suggest}

${footer}
</body>
</html>
`;

const cardHTML = x => `<details class="card" id="${x.id}" open><summary>
<span class="sdots">${x.s.map(s => `<i class="dot d-${s}" title="${L[s]}"></i>`).join("")}</span>
<span class="stitle"><span class="num">${x.n}</span>${esc(x.t)}</span><span class="chev" aria-hidden="true"></span>
<span class="sshort ${x.vs ? "v-" + x.vs : ""}">${x.v ? `<span class="verdict">${esc(x.v)}</span>` : ""}${esc(x.sh)}</span></summary>
<div class="cbody">
${x.q ? `<ul class="quick">${x.q.map(([m, t]) => `<li><span class="m m-${m}" aria-label="${QL[m]}">${QM[m]}</span><span>${esc(t)}</span></li>`).join("")}</ul>
<details class="more"><summary>Γιατί: όλες οι λεπτομέρειες και ο νόμος</summary><div>` : ""}
<p>${esc(x.b)}</p>
${x.c.length ? `<ul>${x.c.map(i => `<li>${esc(i)}</li>`).join("")}</ul>` : ""}
${x.q ? "</div></details>" : ""}
<div class="src">Πηγή: ${x.full ? "" : "Εγχειρίδιο ΤΟΜ, "}${esc(x.src)} · <a href="/#piges">Βρήκες λάθος;</a></div>
</div></details>`;

const urls = [[SITE + "/", "1.0"]];
const write = (sl, html) => { fs.mkdirSync(path.join(ROOT, sl), { recursive: true }); fs.writeFileSync(path.join(ROOT, sl, "index.html"), html); urls.push([`${SITE}/${sl}/`, "0.8"]); };

for (const x of ALL) {
  const sl = SLUG[x.id], moto = x.id.startsWith("m-");
  const where = moto ? "" : " στο αυτοκίνητο";
  const title = `${x.t}${where} στην Κύπρο: ${x.v} | Ξεκάθαρα Κύπρος`;
  const desc = cut(`${x.v}. ${(x.q && x.q[0] ? x.q[0][1] : x.b)}`, 158);
  const same = (moto ? M : T).filter(y => y !== x).map(y => `<a href="/${SLUG[y.id]}/">${esc(y.t)}</a>`).join(" · ");
  write(sl, head({ title, desc, url: `${SITE}/${sl}/` }) + `
<main class="band"><div class="wrap">
<p class="crumb"><a href="/${moto ? "#moto" : "#auto"}">← Όλα τα θέματα για ${moto ? "μοτοσικλέτα" : "αυτοκίνητο"}</a></p>
<h1>${esc(x.t)}${where} στην Κύπρο: τι επιτρέπεται</h1>
<div class="cards">${cardHTML(x)}</div>
<p class="seealso"><b>Δες και:</b> ${same}</p>
</div></main>
` + tail);
}

for (const [id, sl, title] of EXTRA) {
  let v = between(`id="${id}" hidden>`, "</div></section>");
  const open = h.slice(h.lastIndexOf("<section", h.indexOf(`id="${id}" hidden>`)), h.indexOf(`id="${id}" hidden>`)) + `id="${id}">`;
  v = open.replace(" view", "") + v.slice(`id="${id}" hidden>`.length);
  v = v.replace(/href="#mot"/g, 'href="/mot/"').replace(/href="#(auto|moto|piges)"/g, 'href="/#$1"');
  const text = v.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
  const h2 = (v.match(/<h2[^>]*>([\s\S]*?)<\/h2>/) || [, ""])[1].replace(/<[^>]+>/g, "");
  write(sl, head({ title: `${title} | Ξεκάθαρα Κύπρος`, desc: cut(text.slice(h2.length).trim(), 158), url: `${SITE}/${sl}/` }) + "\n<main>\n" + v + "\n</main>\n" + tail);
}

// ---- sitemap, robots
fs.writeFileSync(path.join(ROOT, "sitemap.xml"), `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map(([u, p]) => `<url><loc>${u}</loc><lastmod>${lastmod}</lastmod><priority>${p}</priority></url>`).join("\n")}
</urlset>
`);
fs.writeFileSync(path.join(ROOT, "robots.txt"), `User-agent: *\nAllow: /\n\nSitemap: ${SITE}/sitemap.xml\n`);

// ---- αρχική σελίδα: στοιχεία για Google/Viber και λίστα θεμάτων στο τέλος
const homeTitle = "Τι επιτρέπεται να αλλάξεις στο αυτοκίνητο και στη μοτοσικλέτα στην Κύπρο | Ξεκάθαρα Κύπρος";
const homeDesc = "Φιμέ, φώτα, εξάτμιση, ζάντες, χαμήλωμα, MOT: τι επιτρέπεται, τι θέλει έγκριση από το ΤΟΜ και τι απαγορεύεται. Με απλά λόγια και με την επίσημη πηγή.";
const seo = `<!--seo-->\n` + head({ title: homeTitle, desc: homeDesc, url: SITE + "/" })
  .split("\n").filter(l => /<meta name="description"|<link rel="canonical"|og:|twitter:|theme-color/.test(l)).join("\n")
  .replace('content="article"', 'content="website"') + `\n<!--/seo-->`;
h = h.replace(/<title>[^<]*<\/title>/, `<title>${esc(homeTitle)}</title>`);
h = /<!--seo-->/.test(h) ? h.replace(/<!--seo-->[\s\S]*?<!--\/seo-->/, seo) : h.replace("</title>", "</title>\n" + seo);
h = h.replace(/<nav class="topics"[\s\S]*?<\/nav>/, "");
h = h.replace(/(<footer class="band">[\s\S]*?)<\/div><\/footer>/, `$1${topicNav()}</div></footer>`);
if (!/\.topics\{/.test(h)) h = h.replace("</style>", ".topics{margin-top:12px;font-size:14px;line-height:1.9}.topics a{color:inherit}\n</style>");
h = h.replace(/\/\*sl\*\/[\s\S]*?\/\*\/sl\*\//, `/*sl*/const SL=${JSON.stringify(SLUG)};/*/sl*/`);
fs.writeFileSync(path.join(ROOT, "index.html"), h);
console.log(`ΟΚ: ${urls.length - 1} σελίδες θεμάτων, sitemap με ${urls.length} διευθύνσεις, lastmod ${lastmod}`);
