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
const EXTRA = [["mot", "mot", "Πότε κάνω MOT και για τι κόβεσαι; MOT αυτοκινήτου στην Κύπρο"], ["dikaiomata", "dikaiomata", "Σε σταμάτησε η Αστυνομία; Τι δικαιούσαι και τι όχι στην Κύπρο"], ["patini", "patini", "Ηλεκτρικό πατίνι στην Κύπρο: ηλικία, κράνος, πού κυκλοφορείς, πρόστιμα"]];

const s = h.indexOf("const T=["), e = h.indexOf("const L={");
const { T, M, P, R } = new Function(h.slice(s, e) + ";return {T,M,P:typeof P=='undefined'?[]:P,R:typeof R=='undefined'?[]:R}")();
const ALL = T.concat(M);
for (const x of ALL) if (!SLUG[x.id]) throw new Error("Λείπει slug για " + x.id);

const esc = v => String(v).replace(/[&<>"']/g, m => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[m]));
const L = { ok: "Επιτρέπεται, με όρους", warn: "Θέλει έγκριση", no: "Απαγορεύεται", r: "Δικαίωμά σου", d: "Υποχρέωσή σου" };
const QM = { y: "✓", n: "✗", w: "!", i: "i", u: "?" }, QL = { y: "Ναι", n: "Όχι", w: "Με όρους", i: "Καλό να ξέρεις", u: "Δεν διευκρινίζεται" };
const cut = (t, n) => t.length <= n ? t : t.slice(0, t.lastIndexOf(" ", n - 1)) + "…";
const between = (a, b) => { const i = h.indexOf(a), j = h.indexOf(b, i); if (i < 0 || j < 0) throw new Error("Δεν βρέθηκε " + a); return h.slice(i, j + b.length); };

const checked = (h.match(/Ελέγχθηκε: (\d+)\/(\d+)\/(\d{4})/) || []);
// Σελίδες που άλλαξε το περιεχόμενό τους μετά τον τελευταίο γενικό έλεγχο (ΕΕΕΕ-ΜΜ-ΗΗ)
const MOD = { "": "2026-12-17", patini: "2026-12-17", dikaiomata: "2026-12-17" };
const lastmod = checked.length ? `${checked[3]}-${checked[2].padStart(2, "0")}-${checked[1].padStart(2, "0")}` : new Date().toISOString().slice(0, 10);

// ---- κοινά κομμάτια από το index.html
const style = between("<style>", "</style>");
const notice = between('<div class="notice">', "</div></div>");
const suggest = between('<section class="band suggest"', "</section>");
const footerInner = between('<footer class="band">', "</footer>").replace(/<nav class="topics"[\s\S]*?<\/nav>/, "");

const topicNav = () => `<nav class="topics" aria-label="Όλα τα θέματα"><b>Θέματα:</b> ` +
  ALL.map(x => `<a href="/${SLUG[x.id]}/">${esc(x.t)}</a>`).concat(EXTRA.map(([, sl, t]) => `<a href="/${sl}/">${esc({ mot: "MOT αυτοκινήτου", dikaiomata: "Δικαιώματα με την Αστυνομία", patini: "Ηλεκτρικό πατίνι" }[sl])}</a>`)).join(" · ") + `</nav>`;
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
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<link rel="icon" href="/favicon-32.png" sizes="32x32" type="image/png">
<link rel="apple-touch-icon" href="/apple-touch-icon.png">
<link rel="manifest" href="/site.webmanifest">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link href="https://fonts.googleapis.com/css2?family=Commissioner:wght@500;700;800&family=Noto+Sans:wght@400;600;700&display=swap" rel="stylesheet">
${style}
<style>main .aka+.cards,main h1+.cards{margin-top:18px}.aka{margin:8px 0 0;opacity:.75;font-size:15px}.faq{margin-top:28px}.faq h3{font-size:17px;line-height:1.35;margin:18px 0 4px}.faq p{margin:0}.faq .faqsrc{margin-top:14px;font-size:14px;opacity:.75}.crumb{margin:0 0 14px;font-size:15px}.crumb a{color:inherit}.topics{margin-top:12px;font-size:14px;line-height:1.9}.topics a{color:inherit}.seealso{margin-top:22px}.seealso a{color:inherit}</style>
</head>
<body>
${notice}
<nav class="tabs" aria-label="Ενότητες"><div class="tabrow">
<a href="/#auto">Αυτοκίνητο</a><a href="/#moto">Μοτοσικλέτα</a><a href="/patini/">Πατίνι</a><a href="/mot/">MOT</a><a href="/dikaiomata/">Δικαιώματα</a><a href="/#piges">Πηγές</a>
</div></nav>
`;
const tail = `
${suggest}

${footer}
</body>
</html>
`;

const C = { ok: "#1fae5b", warn: "#f2a900", no: "#e0362c", r: "#1fae5b", d: "#f2a900" };
const cardHTML = x => `<details class="card seen" id="${x.id}" open><summary>
<span class="sdots">${x.s.map(s => `<i class="dot d-${s}" title="${L[s]}"></i>`).join("")}</span>
<span class="stitle"><span class="num">${x.n}</span>${esc(x.t)}</span><span class="chev" aria-hidden="true"></span>
<span class="sshort ${x.vs ? "v-" + x.vs : ""}">${x.v ? `<span class="verdict" style="--u:${x.u || (x.s.length > 1 ? `linear-gradient(90deg,${C[x.s[0]]} 50%,${C[x.s[1]]} 50%)` : C[x.s[0]] || "#888")}">${esc(x.v)}</span>` : ""}${esc(x.sh)}</span></summary>
<div class="cbody">
${x.q ? `<ul class="quick">${x.q.map(([m, t]) => `<li><span class="m m-${m}" aria-label="${QL[m]}">${QM[m]}</span><span>${esc(t)}</span></li>`).join("")}</ul>
<details class="more"><summary>Γιατί: όλες οι λεπτομέρειες και ο νόμος</summary><div>` : ""}
<p>${esc(x.b)}</p>
${x.c.length ? `<ul>${x.c.map(i => `<li>${esc(i)}</li>`).join("")}</ul>` : ""}
${x.q ? "</div></details>" : ""}
<div class="src">Πηγή: ${x.full ? "" : "Εγχειρίδιο ΤΟΜ, "}${esc(x.src)} · <a href="/#piges">Βρήκες λάθος;</a></div>
</div></details>`;


// ---- Πώς το ψάχνει ο κόσμος: ερώτηση-τίτλος, άλλα ονόματα, ερωτήσεις.
// Οι απαντήσεις ΔΕΝ γράφονται εδώ: είναι αυτολεξεί γραμμές της κάρτας (αριθμός = γραμμή του q, "c:αρχή" = γραμμή του c).
const ASK = {
  fime: { h: "Επιτρέπονται τα φιμέ τζάμια στην Κύπρο;", aka: "φιμέ, tint, μαύρα τζάμια, μεμβράνη στα τζάμια", faq: [["Μπορώ να βάλω φιμέ στα μπροστινά τζάμια;", 0], ["Μπορώ να βάλω φιμέ στα πίσω τζάμια;", 1], ["Τι ποσοστό φιμέ επιτρέπεται;", "c:Πόσο σκούρο"], ["Υπάρχει μεμβράνη που επιτρέπεται μπροστά;", 2], ["Ποιο είναι το πρόστιμο για φιμέ τζάμια;", 3]] },
  fota: { h: "Επιτρέπεται φιμέ ή χρώμα στα φανάρια του αυτοκινήτου;", aka: "φιμέ φανάρια, smoked φανάρια, μεμβράνη στα φώτα, βαμμένα φανάρια", faq: [["Μπορώ να βάλω μεμβράνη ή να βάψω τα φανάρια;", 0], ["Περνώ MOT με καλυμμένα φανάρια;", 1]] },
  provoleis: { h: "Επιτρέπονται τα spot και τα LED φώτα στο αυτοκίνητο στην Κύπρο;", aka: "spot, πρόσθετοι προβολείς, φώτα ομίχλης, λάμπες LED, xenon", faq: [["Επιτρέπονται τα spot στο αυτοκίνητο;", 0], ["Επιτρέπονται τα φώτα ομίχλης;", 1], ["Μπορώ να βάλω λάμπες LED ή xenon;", 2]] },
  bullbar: { h: "Επιτρέπεται το bull bar στην Κύπρο;", aka: "bull bar, ράβδοι, κάγκελο στον μπροστινό προφυλακτήρα", faq: [["Μπορώ να βάλω bull bar στο αυτοκίνητο ή στο τζιπ;", 0]] },
  plaisio: { h: "Επιτρέπεται συγκόλληση ή κόψιμο στο σασί;", aka: "σασί, πλαίσιο, συγκόλληση, κόψιμο, βάρος", faq: [["Μπορώ να κάνω συγκόλληση στο σασί;", 0], ["Μπορώ να αλλάξω ολόκληρο σασί;", 2]] },
  isxys: { h: "Είναι νόμιμο το τσιπάρισμα, το turbo και το νίτρο στην Κύπρο;", aka: "τσιπάρισμα, πρόγραμμα, remap, εγκέφαλος, ECU, tuning, turbo, νίτρο, αλλαγή μηχανής", faq: [["Είναι νόμιμο το τσιπάρισμα (remap);", 4], ["Επιτρέπεται να αλλάξω εγκέφαλο (ECU);", ["c:Αν το πρόγραμμα", 5]], ["Μπορώ να βάλω turbo;", 1], ["Μπορώ να βάλω νίτρο;", 0], ["Μπορώ να αλλάξω μηχανή στο αυτοκίνητο;", [3, 2]]] },
  exatmisi: { h: "Επιτρέπεται να αλλάξω την εξάτμιση στην Κύπρο;", aka: "εξάτμιση, εξάμιση, μπουρί, καταλύτης, σιλανσιέ, θόρυβος", faq: [["Χρειάζομαι έγκριση για καινούργια εξάτμιση;", [0, 1]], ["Μπορώ να βγάλω τον καταλύτη;", 2], ["Πόσος θόρυβος επιτρέπεται;", 3], ["Ποιο είναι το πρόστιμο για δυνατή εξάτμιση;", 4]] },
  kivotio: { h: "Επιτρέπεται να αλλάξω το κιβώτιο ταχυτήτων;", aka: "κιβώτιο, αυτόματο σε χειροκίνητο, διαφορικό, σχέσεις", faq: [["Μπορώ να κάνω το αυτόματο χειροκίνητο;", 1], ["Οδηγώ μέχρι να βγει το νέο Πιστοποιητικό Εγγραφής;", 2]] },
  xroma: { h: "Μπορώ να αλλάξω χρώμα στο αυτοκίνητο στην Κύπρο;", aka: "βάψιμο, αλλαγή χρώματος, wrap, περιτύλιγμα", faq: [["Τι κάνω αν βάψω το αυτοκίνητο άλλο χρώμα;", 0], ["Οδηγώ πριν βγει το νέο Πιστοποιητικό Εγγραφής;", 1], ["Χρειάζεται δήλωση για wrap;", 2]] },
  zantes: { h: "Πόσο μεγαλύτερες ζάντες επιτρέπονται στην Κύπρο;", aka: "ζάντες, λάστιχα, ίντσες, φαρδιά λάστιχα, τροχοί", faq: [["Πόσο μεγαλύτερες ζάντες μπορώ να βάλω;", 0], ["Μπορούν τα λάστιχα να εξέχουν από το αμάξωμα;", 1], ["Μπορώ να ανοίξω τις τρύπες στις ζάντες;", 2]] },
  anartisi: { h: "Επιτρέπεται το χαμήλωμα του αυτοκινήτου στην Κύπρο;", aka: "χαμήλωμα, κατέβασμα, coilover, ελατήρια, αμορτισέρ, ανύψωση, lift kit", faq: [["Χρειάζομαι έγκριση για χαμήλωμα ή coilover;", 0], ["Πόσο χαμηλά επιτρέπεται;", 1], ["Επιτρέπεται η ανύψωση (lift kit);", [0, 2]]] },
  exoterika: { h: "Επιτρέπονται αεροτομές και γρίλιες στο αυτοκίνητο στην Κύπρο;", aka: "αεροτομή, φτερό, spoiler, γρίλιες, προφυλακτήρες, σχάρα οροφής", faq: [["Χρειάζομαι έγκριση για αεροτομή ή γρίλιες;", 0], ["Πόσο χαμηλά επιτρέπεται να είναι;", 1], ["Τι χρειάζομαι για σχάρα οροφής;", 2]] },
  esoterika: { h: "Επιτρέπεται να αλλάξω καθίσματα ή ηχοσύστημα;", aka: "καθίσματα μπάκετ, ηχοσύστημα, οθόνη, πόμολο ταχυτήτων, κοντέρ", faq: [["Μπορώ να αλλάξω τα καθίσματα;", [0, 1]], ["Μπορώ να πειράξω το κοντέρ;", 2]] },
  filtro: { h: "Επιτρέπεται να αλλάξω το φίλτρο αέρα;", aka: "φίλτρο αέρα, κωνικό φίλτρο, cold air intake", faq: [["Μπορώ να βάλω όποιο φίλτρο αέρα θέλω;", 0], ["Θέλει έγκριση το cold air intake;", 1]] },
  "m-mot": { h: "Πότε κάνει MOT η μοτοσικλέτα στην Κύπρο;", aka: "MOT μηχανής, μοτοσικλέτα, μοτοποδήλατο, παπάκι", faq: [["Πότε κάνει το πρώτο MOT η μηχανή;", 0], ["Τι γίνεται αν δεν την πάω στο MOT;", 1], ["Τι ελέγχουν στο MOT της μοτοσικλέτας;", 2]] },
  "m-fota": { h: "Επιτρέπονται spot και LED στη μοτοσικλέτα;", aka: "φώτα μηχανής, spot, LED", faq: [["Μπορώ να βάλω spot στη μηχανή;", 0], ["Πρέπει να έχω τα φώτα αναμμένα τη μέρα;", 1], ["Μπορώ να βάλω λάμπες LED;", 2]] },
  "m-exatmisi": { h: "Πόσος θόρυβος επιτρέπεται στην εξάτμιση της μοτοσικλέτας;", aka: "εξάτμιση μηχανής, σιλανσιέ, θόρυβος, dB", faq: [["Μπορώ να βγάλω τον σιγαστήρα;", 0], ["Πόσα dB επιτρέπονται;", 1], ["Ποιο είναι το πρόστιμο;", 2]] },
  "m-metatropes": { h: "Τι μετατροπές επιτρέπονται στη μοτοσικλέτα;", aka: "μετατροπές μηχανής, φρένα, τιμόνι, πλαίσιο", faq: [["Χρειάζομαι άδεια για αλλαγές στη μηχανή;", 0], ["Πού κάνω την αίτηση;", 1]] },
};
const answer = (x, a) => [].concat(a).map(r => {
  if (typeof r === "string") { const t = x.c.find(c => c.startsWith(r.slice(2))); if (!t) throw new Error(x.id + ": δεν βρέθηκε " + r); return t; }
  if (!x.q[r]) throw new Error(x.id + ": δεν υπάρχει γραμμή " + r); return x.q[r][1];
}).join(" ");
const ORG = { "@type": "Organization", "@id": SITE + "/#org", name: "Ξεκάθαρα Κύπρος", url: SITE + "/", email: "ksekatharacy@gmail.com", logo: SITE + "/icon-512.png" };
const ld = o => `<script type="application/ld+json">${JSON.stringify(o).replace(/</g, "\\u003c")}</script>`;

const urls = [[SITE + "/", "1.0"]];
const write = (sl, html) => { fs.mkdirSync(path.join(ROOT, sl), { recursive: true }); fs.writeFileSync(path.join(ROOT, sl, "index.html"), html); urls.push([`${SITE}/${sl}/`, "0.8"]); };

for (const x of ALL) {
  const sl = SLUG[x.id], moto = x.id.startsWith("m-"), A = ASK[x.id];
  if (!A) throw new Error("Λείπει ερώτηση για " + x.id);
  const url = `${SITE}/${sl}/`;
  const title = `${A.h} ${x.v} | Ξεκάθαρα Κύπρος`;
  const desc = cut(`${x.v}. ${(x.q && x.q[0] ? x.q[0][1] : x.b)}`, 158);
  const faq = A.faq.map(([q, a]) => [q, answer(x, a)]);
  const same = (moto ? M : T).filter(y => y !== x).map(y => `<a href="/${SLUG[y.id]}/">${esc(y.t)}</a>`).join(" · ");
  const graph = { "@context": "https://schema.org", "@graph": [
    ORG,
    { "@type": "WebPage", "@id": url, url, name: A.h, description: desc, inLanguage: "el", dateModified: lastmod, publisher: { "@id": SITE + "/#org" }, isPartOf: { "@id": SITE + "/#site" } },
    { "@type": "BreadcrumbList", itemListElement: [
      { "@type": "ListItem", position: 1, name: "Ξεκάθαρα Κύπρος", item: SITE + "/" },
      { "@type": "ListItem", position: 2, name: moto ? "Μοτοσικλέτα" : "Αυτοκίνητο", item: SITE + (moto ? "/#moto" : "/#auto") },
      { "@type": "ListItem", position: 3, name: x.t, item: url }] },
    { "@type": "FAQPage", mainEntity: faq.map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })) }] };
  write(sl, head({ title, desc, url }).replace("</head>", ld(graph) + "\n</head>") + `
<main class="band"><div class="wrap">
<p class="crumb"><a href="/${moto ? "#moto" : "#auto"}">← Όλα τα θέματα για ${moto ? "μοτοσικλέτα" : "αυτοκίνητο"}</a></p>
<h1>${esc(A.h)}</h1>
<p class="aka">Το ψάχνεις και ως: ${esc(A.aka)}</p>
<div class="cards">${cardHTML(x)}</div>
<section class="faq"><h2>Ερωτήσεις που κάνει ο κόσμος</h2>
${faq.map(([q, a]) => `<h3>${esc(q)}</h3>\n<p>${esc(a)}</p>`).join("\n")}
<p class="faqsrc">Οι απαντήσεις είναι οι ίδιες γραμμές με την κάρτα πιο πάνω. Η πηγή είναι γραμμένη στην κάρτα.</p>
</section>
<p class="seealso"><b>Δες και:</b> ${same}</p>
</div></main>
` + tail);
}

for (const [id, sl, title] of EXTRA) {
  let v = between(`id="${id}" hidden>`, "</div></section>");
  const open = h.slice(h.lastIndexOf("<section", h.indexOf(`id="${id}" hidden>`)), h.indexOf(`id="${id}" hidden>`)) + `id="${id}">`;
  v = open.replace(" view", "") + v.slice(`id="${id}" hidden>`.length);
  v = v.replace(/href="#mot"/g, 'href="/mot/"').replace(/href="#(auto|moto|patini|piges)"/g, 'href="/#$1"').replace(/href="#dikaiomata"/g, 'href="/dikaiomata/"');
  const LIST = { dikaiomata: ["rcards", R], patini: ["pcards", P] }[id];
  let faqLD = null;
  if (LIST) {
    const [cid, arr] = LIST;
    if (!v.includes(`<div class="list" id="${cid}"></div>`)) throw new Error("Δεν βρέθηκε " + cid);
    const qa = arr.filter(x => /[;;]$/.test(x.t) && x.q && x.q[0]).map(x => [x.t, `${x.v}. ${x.q[0][1]}`]);
    v = v.replace(`<div class="list" id="${cid}"></div>`, `<div class="cards">${arr.map(cardHTML).join("\n")}</div>` +
      (qa.length ? `\n<section class="faq"><h2>Ερωτήσεις που κάνει ο κόσμος</h2>\n${qa.map(([q, a]) => `<h3>${esc(q)}</h3>\n<p>${esc(a)}</p>`).join("\n")}\n<p class="faqsrc">Οι απαντήσεις είναι οι ίδιες γραμμές με τις κάρτες πιο πάνω. Η πηγή είναι γραμμένη σε κάθε κάρτα.</p>\n</section>` : ""));
    if (qa.length) faqLD = { "@type": "FAQPage", mainEntity: qa.map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })) };
  }
  v = v.replace(/ data-to="[^"]*"/g, "");
  const text = v.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
  const h2 = (v.match(/<h[12][^>]*>([\s\S]*?)<\/h[12]>/) || [, ""])[1].replace(/<[^>]+>/g, "").replace(/\s+/g, " ").trim();
  write(sl, head({ title: `${title} | Ξεκάθαρα Κύπρος`, desc: cut(text.slice(h2.length).trim(), 158), url: `${SITE}/${sl}/` }).replace("</head>", ld({ "@context": "https://schema.org", "@graph": [ORG, { "@type": "WebPage", "@id": `${SITE}/${sl}/`, url: `${SITE}/${sl}/`, name: title, inLanguage: "el", dateModified: MOD[sl] || lastmod, publisher: { "@id": SITE + "/#org" } }, { "@type": "BreadcrumbList", itemListElement: [{ "@type": "ListItem", position: 1, name: "Ξεκάθαρα Κύπρος", item: SITE + "/" }, { "@type": "ListItem", position: 2, name: title.split(";")[0].split(":")[0], item: `${SITE}/${sl}/` }] }].concat(faqLD ? [faqLD] : []) }) + "\n</head>") + "\n<main>\n" + v + "\n</main>\n" + tail);
}

// ---- η παλιά σελίδα /ti-kano/ στέλνει στο «Πώς γίνεται η αλλαγή» της καρτέλας Αυτοκίνητο
fs.mkdirSync(path.join(ROOT, "ti-kano"), { recursive: true });
fs.writeFileSync(path.join(ROOT, "ti-kano", "index.html"), `<!DOCTYPE html><html lang="el"><head><meta charset="utf-8"><title>Μεταφέρθηκε | Ξεκάθαρα Κύπρος</title><link rel="canonical" href="${SITE}/"><meta name="robots" content="noindex"><meta http-equiv="refresh" content="0;url=/#diadikasia"></head><body><p>Η σελίδα μεταφέρθηκε. <a href="/#diadikasia">Πάτησε εδώ</a>.</p></body></html>\n`);

// ---- σελίδα «δεν βρέθηκε» (GitHub Pages τη δείχνει μόνη της)
fs.writeFileSync(path.join(ROOT, "404.html"), head({ title: "Δεν βρέθηκε η σελίδα | Ξεκάθαρα Κύπρος", desc: "Η σελίδα που ζήτησες δεν υπάρχει.", url: SITE + "/404.html" }).replace('<link rel="canonical"', '<meta name="robots" content="noindex">\n<link rel="canonical"') + `
<main class="band"><div class="wrap" style="text-align:center;padding-block:40px">
<img src="/favicon.svg" width="96" height="96" alt="" style="display:block;margin:0 auto 18px;border-radius:22px">
<h1>Δεν βρήκαμε αυτή τη σελίδα</h1>
<p>Μπορεί το link να είναι λάθος ή να άλλαξε. Δοκίμασε από την αρχή.</p>
<p style="margin-top:22px"><a class="sbtn" href="/">Πήγαινε στην αρχική</a></p>
</div></main>
` + tail);

// ---- sitemap, robots
fs.writeFileSync(path.join(ROOT, "sitemap.xml"), `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map(([u, p]) => `<url><loc>${u}</loc><lastmod>${MOD[u.slice(SITE.length + 1).replace(/\/$/, "")] || lastmod}</lastmod><priority>${p}</priority></url>`).join("\n")}
</urlset>
`);
fs.writeFileSync(path.join(ROOT, "robots.txt"), `User-agent: *\nAllow: /\n\nSitemap: ${SITE}/sitemap.xml\n`);

// ---- αρχική σελίδα: στοιχεία για Google/Viber και λίστα θεμάτων στο τέλος
const homeTitle = "Τι επιτρέπεται στο αυτοκίνητο, τη μοτοσικλέτα και το πατίνι στην Κύπρο | Ξεκάθαρα Κύπρος";
const homeDesc = "Φιμέ, εξάτμιση, ζάντες, χαμήλωμα, MOT, ηλεκτρικό πατίνι, και τι δικαιούσαι αν σε σταματήσει η Αστυνομία. Απλά λόγια, με την επίσημη πηγή.";
const seo = `<!--seo-->\n` + head({ title: homeTitle, desc: homeDesc, url: SITE + "/" })
  .split("\n").filter(l => /<meta name="description"|<link rel="canonical"|og:|twitter:|theme-color|rel="icon"|apple-touch-icon|rel="manifest"/.test(l)).join("\n")
  .replace('content="article"', 'content="website"') + '\n' + ld({ "@context": "https://schema.org", "@graph": [ORG, { "@type": "WebSite", "@id": SITE + "/#site", url: SITE + "/", name: "Ξεκάθαρα Κύπρος", inLanguage: "el", publisher: { "@id": SITE + "/#org" } }] }) + `\n<!--/seo-->`;
h = h.replace(/<title>[^<]*<\/title>/, `<title>${esc(homeTitle)}</title>`);
h = /<!--seo-->/.test(h) ? h.replace(/<!--seo-->[\s\S]*?<!--\/seo-->/, seo) : h.replace("</title>", "</title>\n" + seo);
h = h.replace(/<nav class="topics"[\s\S]*?<\/nav>/, "");
h = h.replace(/(<footer class="band">[\s\S]*?)<\/div><\/footer>/, `$1${topicNav()}</div></footer>`);
if (!/\.topics\{/.test(h)) h = h.replace("</style>", ".topics{margin-top:12px;font-size:14px;line-height:1.9}.topics a{color:inherit}\n</style>");
h = h.replace(/\/\*sl\*\/[\s\S]*?\/\*\/sl\*\//, `/*sl*/const SL=${JSON.stringify(SLUG)};/*/sl*/`);
fs.writeFileSync(path.join(ROOT, "index.html"), h);
console.log(`ΟΚ: ${urls.length - 1} σελίδες θεμάτων, sitemap με ${urls.length} διευθύνσεις, lastmod ${lastmod}`);
