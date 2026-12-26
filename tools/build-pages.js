/*
  build-pages.js - makes one real web page per lesson, so search engines can find it.

  Search engines ignore everything after # in an address, so without this they
  would only see the home page. GitHub runs it on every change. To try it:
      node tools/build-pages.js _site
  It writes learn/, sitemap.xml and 404.html into the folder you name, and adds
  a link to them on the home page there.
*/
const fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..'), OUT = path.resolve(process.argv[2] || '_site');
global.window = {};
for (const f of ['courses', 'extras', 'site']) require(path.join(ROOT, 'data', f + '.js'));
const { COURSES, SITE } = window, BASE = SITE.url.replace(/\/?$/, '/');
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const text = h => h.replace(/<(figure|pre|table|h\d)[\s\S]*?<\/\1>/g, ' ').replace(/<br>/g, ' ').replace(/<[^>]+>/g, '').replace(/&quot;/g, '"').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&').replace(/\s+/g, ' ').trim();
const short = s => s.length <= 155 ? s : s.slice(0, 152).replace(/\s+\S*$/, '') + '…';
const urls = [];

/* where = path under the site, ending in "/" ; crumbs = [[title, path], ...] */
function page(where, title, desc, crumbs, body, app) {
  const up = '../'.repeat(where.split('/').length - 1), url = BASE + where; urls.push(url);
  body = body.replace(/href="#\//g, `href="${up}#/`).replace(/<button type="button" class="js-(run|copy)">[^<]*<\/button>/g, '').replace(/ tabindex="0"/g, '');
  const ld = { '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: [...crumbs, [title, where]].map(([name, p], i) => ({ '@type': 'ListItem', position: i + 1, name, item: BASE + p })) };
  const html = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)} | Nibble</title>
<meta name="description" content="${esc(short(desc))}">
<link rel="canonical" href="${url}">
<meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(short(desc))}"><meta property="og:type" content="article"><meta property="og:url" content="${url}">
<link rel="license" href="https://creativecommons.org/licenses/by/4.0/">
<link rel="stylesheet" href="${up}css/style.css">
<script>try{var t=JSON.parse(localStorage.getItem('nibble')||'{}').theme;if(t)document.documentElement.dataset.theme=t}catch(e){}</script>
<script type="application/ld+json">${JSON.stringify(ld).replace(/</g, '\\u003c')}</script>
</head>
<body>
<header class="top"><a class="brand" href="${up}"><span class="logo" aria-hidden="true"><i class="on"></i><i></i><i class="on"></i><i class="on"></i></span>Nibble</a><a href="${up}learn/">All lessons</a></header>
<main><article class="prose">
<p class="crumb">${crumbs.map(([t, p]) => `<a href="${up}${p}">${esc(t)}</a>`).join(' / ')}</p>
<h1>${esc(title)}</h1>
<div class="bar noprint"><a class="btn primary" href="${up}${app}">Open in the full site</a><span class="soft">Run the code, save your progress and take the quiz. Free, no account.</span></div>
${body}
</article></main>
<footer class="foot"><p>Free to share under <a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a>.</p><p><a href="${up}#/report">Report a mistake</a></p></footer>
</body>
</html>
`;
  const dir = path.join(OUT, where); fs.mkdirSync(dir, { recursive: true }); fs.writeFileSync(path.join(dir, 'index.html'), html);
}

const home = ['Nibble', ''], all = ['All lessons', 'learn/'];
page('learn/', 'Free computer science lessons', `${COURSES.length} free computer science courses with diagrams, worked examples, tasks, solutions and marking keys.`, [home],
  COURSES.map(c => `<h2><a href="${c.id}/">${esc(c.title)}</a></h2><p>${esc(c.summary)}</p><ul>${c.lessons.map(l => `<li><a href="${c.id}/${l.id}/">${esc(l.title)}</a></li>`).join('')}<li><a href="${c.id}/tasks/">Tasks with solutions and marking keys</a></li></ul>`).join(''), '#/courses');
for (const c of COURSES) {
  const at = `learn/${c.id}/`, cr = [home, all, [c.title, at]];
  page(at, c.title, c.summary, [home, all], `<p class="lede">${esc(c.summary)}</p><h2>By the end you can</h2><ul>${c.outcomes.map(o => `<li>${esc(o)}</li>`).join('')}</ul><h2>Lessons</h2><ol>${c.lessons.map(l => `<li><a href="${l.id}/">${esc(l.title)}</a></li>`).join('')}</ol><h2>Practise</h2><ul><li><a href="tasks/">${c.tasks.length} tasks with solutions and marking keys</a></li><li><a href="../../pdfs/${c.id}-notes.pdf">Notes (PDF)</a></li><li><a href="../../pdfs/${c.id}-questions.pdf">Question paper (PDF)</a></li><li><a href="../../pdfs/${c.id}-solutions.pdf">Solutions and marking key (PDF)</a></li></ul>`, `#/course/${c.id}`);
  c.lessons.forEach((l, i) => {
    const p = c.lessons[i - 1], n = c.lessons[i + 1];
    page(at + l.id + '/', `${l.title} (${c.title})`, text(l.html), cr, l.html + `<nav class="bar noprint" aria-label="Lessons" style="margin-top:2.6em">${p ? `<a class="btn" href="../${p.id}/">Previous: ${esc(p.title)}</a>` : ''}<a class="btn" href="../${n ? n.id : 'tasks'}/">Next: ${n ? esc(n.title) : 'Tasks'}</a></nav>`, `#/course/${c.id}/${l.id}`);
  });
  page(at + 'tasks/', `${c.title}: tasks, solutions and marking keys`, `${c.tasks.length} practice tasks for ${c.title} with full solutions and marking keys: ${c.tasks.map(t => t.title).join(', ')}.`, cr,
    c.tasks.map(t => `<section class="task"><h2>${esc(t.title)}</h2><p>${t.level}, ${t.marks} marks</p>${t.q}<details><summary>Show solution and marking key</summary><div>${t.sol}<h3>Marking key</h3><ul>${t.key.map(k => `<li>${k.m} ${k.m === 1 ? 'mark' : 'marks'}: ${k.t}</li>`).join('')}</ul></div></details></section>`).join(''), `#/course/${c.id}/tasks`);
}

fs.writeFileSync(path.join(OUT, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${[BASE, ...urls].map(u => `<url><loc>${esc(u)}</loc></url>`).join('\n')}\n</urlset>\n`);
fs.writeFileSync(path.join(OUT, '404.html'), `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Page not found | Nibble</title><link rel="stylesheet" href="${BASE}css/style.css"></head><body><main><h1>That page does not exist</h1><p>It may have moved. <a href="${BASE}">Go to the home page</a> or <a href="${BASE}learn/">see all lessons</a>.</p></main></body></html>\n`);

/* on the published home page only: link to the lesson pages */
const f = path.join(OUT, 'index.html'), mark = '<!-- lesson pages -->', h = fs.readFileSync(f, 'utf8');
if (!h.includes(mark)) throw Error('index.html has lost the "lesson pages" marker in its footer');
fs.writeFileSync(f, h.replace(mark, '<p><a href="learn/">All lessons as plain pages</a></p>'));
console.log(`${urls.length} pages and a sitemap written to ${OUT}`);
