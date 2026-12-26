/*
  build.js - turns the lesson notes in /content/*.md into /data/*.js for the website.

  Run it after you edit anything in /content:
      node tools/build.js
  (or in VS Code: Terminal > Run Build Task)

  It also checks the content: every marking key must add up to the marks
  promised in the task heading, and every quiz question needs one right answer.
*/
const fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..');
const { diagram } = require('./diagram.js');
const errors = [];

const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

/* ---------- code colouring ---------- */
const KW = {
  py: 'def|return|if|elif|else|for|while|in|not|and|or|class|import|from|as|try|except|finally|raise|with|lambda|True|False|None|break|continue|pass|global|yield|self',
  js: 'function|return|if|else|for|while|const|let|var|class|new|this|extends|super|import|export|from|try|catch|throw|async|await|true|false|null|undefined|of|in|break|typeof',
  cpp: 'int|char|double|float|bool|void|return|if|else|for|while|do|switch|case|break|class|struct|public|private|protected|virtual|override|new|delete|const|using|namespace|include|unsigned|long|auto|true|false|nullptr|template|typename|static|string',
  sql: 'SELECT|FROM|WHERE|JOIN|LEFT|RIGHT|INNER|OUTER|ON|GROUP|BY|ORDER|HAVING|INSERT|INTO|VALUES|UPDATE|SET|DELETE|CREATE|TABLE|PRIMARY|KEY|FOREIGN|REFERENCES|NOT|NULL|AND|OR|AS|IN|EXISTS|DISTINCT|COUNT|SUM|AVG|MIN|MAX|BEGIN|COMMIT|ROLLBACK|INDEX|DESC|ASC|LIMIT|UNIQUE|CHECK|DROP|ALTER|ADD|INTEGER|TEXT|REAL|TRANSACTION|LIKE|BETWEEN|IS|DEFAULT',
  asm: 'LOAD|STORE|ADD|SUB|MUL|DIV|MOV|CMP|JMP|JE|JNE|JG|JL|JZ|JNZ|BEQ|BNE|LW|SW|ADDI|CALL|RET|PUSH|POP|HALT|AND|OR|XOR|SHL|SHR|LEA|INC|DEC|lw|sw|add|addi|sub|beq|bne|j|or|and',
  sh: 'cd|ls|mkdir|rm|cp|mv|cat|grep|chmod|git|npm|node|python|sudo|echo|ping|ps|kill|pwd|ssh|curl|find'
};
KW.java = KW.cpp; KW.html = ''; KW.css = ''; KW.text = '';
function highlight(code, lang) {
  if (lang === 'html') return esc(code).replace(/(&lt;\/?)([\w-]+)/g, '$1<span class="k">$2</span>').replace(/(&quot;.*?&quot;)/g, '<span class="s">$1</span>');
  if (!KW[lang]) return esc(code);
  const com = { py: '#[^\\n]*', sh: '#[^\\n]*', sql: '--[^\\n]*', asm: '[;#][^\\n]*', js: '\\/\\/[^\\n]*|\\/\\*[\\s\\S]*?\\*\\/', cpp: '\\/\\/[^\\n]*|\\/\\*[\\s\\S]*?\\*\\/|#[^\\n]*', java: '\\/\\/[^\\n]*' }[lang];
  const re = new RegExp(`(${com})|("(?:\\\\.|[^"\\\\\\n])*"|'(?:\\\\.|[^'\\\\\\n])*'|\`[^\`]*\`)|\\b(${KW[lang]})\\b|\\b(\\d[\\w.]*)\\b`, 'g');
  let out = '', last = 0, m;
  while ((m = re.exec(code))) {
    out += esc(code.slice(last, m.index));
    out += `<span class="${m[1] ? 'c' : m[2] ? 's' : m[3] ? 'k' : 'n'}">${esc(m[0])}</span>`;
    last = re.lastIndex;
  }
  return out + esc(code.slice(last));
}

/* ---------- inline text ---------- */
function inline(s) {
  const codes = [];
  s = s.replace(/`([^`]+)`/g, (_, c) => { codes.push(`<code>${esc(c)}</code>`); return `\u0001${codes.length - 1}\u0001`; });
  s = esc(s)
    .replace(/\[([^\]]+)\]\(([^)]+)\)/g, (_, t, u) => `<a href="${u}"${/^http/.test(u) ? ' target="_blank" rel="noopener"' : ''}>${t}</a>`)
    .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
    .replace(/(^|[^\w*])\*([^*\s][^*]*)\*(?!\w)/g, '$1<em>$2</em>')
    .replace(/_\{([^}]*)\}/g, '<sub>$1</sub>')
    .replace(/\^\{([^}]*)\}/g, '<sup>$1</sup>');
  return s.replace(/\u0001(\d+)\u0001/g, (_, i) => codes[i]);
}

/* ---------- blocks ---------- */
const BOX = { why: 'Why it works', example: 'Worked example', mistakes: 'Common mistakes', key: 'Remember', tip: 'Tip', real: 'In the real world' };
function render(src, where) {
  const L = src.split('\n'); let i = 0, out = '';
  const isBlock = l => /^(```|:::|#{2,4} |\||[-*] |\d+\. |\?\? |\s*$)/.test(l);
  while (i < L.length) {
    const l = L[i];
    let m;
    if (!l.trim()) { i++; continue; }
    if ((m = l.match(/^```(\w*)\s*(.*)$/))) {
      const buf = []; i++;
      while (i < L.length && !/^```\s*$/.test(L[i])) buf.push(L[i++]);
      if (i >= L.length) errors.push(`${where}: code fence never closed`);
      i++;
      const code = buf.join('\n'), lang = m[1] || 'text';
      if (lang === 'diagram') { out += diagram(code, m[2], e => errors.push(`${where}: diagram: ${e}`)); continue; }
      const run = /\brun\b/.test(m[2]);
      const names = { py: 'Python', js: 'JavaScript', cpp: 'C++', java: 'Java', sql: 'SQL', html: 'HTML', asm: 'Assembly', sh: 'Terminal', css: 'CSS', text: '' };
      out += `<div class="code" data-lang="${lang}">` + (names[lang] || run ? `<div class="code-bar"><span>${names[lang]}</span><span>${run ? '<button type="button" class="js-run">Run and edit</button>' : ''}<button type="button" class="js-copy">Copy</button></span></div>` : '') + `<pre tabindex="0"><code>${highlight(code, lang)}</code></pre></div>`;
      continue;
    }
    if ((m = l.match(/^:::(\w+)\s*(.*)$/))) {
      const buf = []; i++; 
      while (i < L.length && L[i].trim() !== ':::') buf.push(L[i++]);
      if (i >= L.length) errors.push(`${where}: ::: box never closed`);
      i++;
      if (!BOX[m[1]]) errors.push(`${where}: unknown box ${m[1]}`);
      out += `<aside class="box box-${m[1]}"><h4>${m[1] === 'why' && m[2] ? inline(m[2]) : BOX[m[1]] + (m[2] ? ': ' + inline(m[2]) : '')}</h4>${render(buf.join('\n'), where)}</aside>`;
      continue;
    }
    if ((m = l.match(/^(#{2,4}) (.*)$/))) { const n = m[1].length + 1; out += `<h${n}>${inline(m[2])}</h${n}>`; i++; continue; }
    if (/^\?\? /.test(l)) {
      const q = l.slice(3); i++; const buf = [];
      while (i < L.length && /^>> /.test(L[i])) buf.push(L[i++].slice(3));
      if (!buf.length) errors.push(`${where}: question without answer: ${q}`);
      out += `<details class="check"><summary><b>Check yourself</b> ${inline(q)}</summary><div>${render(buf.join('\n\n'), where)}</div></details>`;
      continue;
    }
    if (/^\|/.test(l)) {
      const rows = []; while (i < L.length && /^\|/.test(L[i])) rows.push(L[i++]);
      const cells = r => r.trim().replace(/^\||\|$/g, '').split('|').map(c => inline(c.trim().replace(/¦/g, '|')));
      const head = /^\|[\s:|-]+\|$/.test(rows[1] || '') ? cells(rows[0]) : null;
      const body = rows.slice(head ? 2 : 0).map(cells);
      if (head) body.forEach(r => { if (r.length !== head.length) errors.push(`${where}: table row has ${r.length} cells, heading has ${head.length}: ${r[0]}`); });
      out += `<div class="table"><table>${head ? `<thead><tr>${head.map(c => `<th>${c}</th>`).join('')}</tr></thead>` : ''}<tbody>${body.map(r => `<tr>${r.map(c => `<td>${c}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
      continue;
    }
    if (/^([-*]|\d+\.) /.test(l)) {
      const ord = /^\d/.test(l), items = [];
      while (i < L.length && (/^([-*]|\d+\.) /.test(L[i]) || /^  +\S/.test(L[i]))) {
        if (/^  +\S/.test(L[i])) items[items.length - 1] += ' ' + L[i].trim(); else items.push(L[i].replace(/^([-*]|\d+\.) /, ''));
        i++;
      }
      out += `<${ord ? 'ol' : 'ul'}>${items.map(t => `<li>${inline(t)}</li>`).join('')}</${ord ? 'ol' : 'ul'}>`;
      continue;
    }
    const buf = [L[i++]]; while (i < L.length && !isBlock(L[i])) buf.push(L[i++]);
    out += `<p>${buf.map(inline).join('<br>')}</p>`;
  }
  return out;
}

/* split text at heading lines, but never inside a code fence */
function splitAt(src, re) {
  const parts = []; let cur = null, fence = false;
  for (const l of src.split('\n')) {
    if (/^```/.test(l)) fence = !fence;
    const m = !fence && l.match(re);
    if (m) { cur = { m, body: [] }; parts.push(cur); } else if (cur) cur.body.push(l);
  }
  return parts.map(p => ({ m: p.m, body: p.body.join('\n') }));
}
const slug = s => s.toLowerCase().replace(/c\+\+/g, 'cpp').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

function course(file) {
  const src = fs.readFileSync(path.join(ROOT, 'content', file), 'utf8').replace(/\r/g, '');
  const fm = src.match(/^---\n([\s\S]*?)\n---\n/); if (!fm) throw Error(file + ': missing --- header');
  const c = {}; fm[1].split('\n').forEach(l => { const k = l.indexOf(':'); c[l.slice(0, k).trim()] = l.slice(k + 1).trim(); });
  c.order = +c.order; c.outcomes = c.outcomes.split(';').map(s => s.trim()); c.prereq = c.prereq ? c.prereq.split(',').map(s => s.trim()) : [];
  c.lessons = []; c.tasks = []; c.quiz = [];
  for (const s of splitAt(src.slice(fm[0].length), /^# (.*)$/)) {
    const h = s.m[1], w = `${file} > ${h}`;
    if (h === 'Tasks') {
      for (const t of splitAt(s.body, /^## (.*)$/)) {
        const [title, level, marks] = t.m[1].split('|').map(x => x.trim()), n = parseInt(marks), tw = `${w} > ${title}`;
        const cut = splitAt(t.body, /^### (Solution|Marking key)\s*$/);
        const q = t.body.slice(0, t.body.search(/^### Solution/m));
        const key = cut[1].body.split('\n').filter(l => /^- /.test(l)).map(l => { const [a, ...b] = l.slice(2).split('|'); return { m: +a, t: inline(b.join('|').trim().replace(/¦/g, '|')) }; });
        const sum = key.reduce((a, k) => a + k.m, 0);
        if (sum !== n) errors.push(`${tw}: marking key adds to ${sum}, heading says ${n}`);
        if (!['Easy', 'Medium', 'Hard'].includes(level)) errors.push(`${tw}: level ${level}`);
        c.tasks.push({ title, level, marks: n, q: render(q, tw), sol: render(cut[0].body, tw), key });
      }
    } else if (h === 'Quiz') {
      for (const block of s.body.trim().split(/\n\s*\n/)) {
        const ls = block.split('\n'), q = { q: '', o: [], a: -1, e: '' };
        ls.forEach(l => { if (/^Q\. /.test(l)) q.q = inline(l.slice(3)); else if (/^\* /.test(l)) { if (q.a >= 0) errors.push(`${w}: two answers: ${q.q}`); q.a = q.o.length; q.o.push(inline(l.slice(2))); } else if (/^- /.test(l)) q.o.push(inline(l.slice(2))); else if (/^! /.test(l)) q.e = inline(l.slice(2)); else errors.push(`${w}: odd quiz line: ${l}`); });
        if (!q.q || q.a < 0 || q.o.length < 3 || !q.e) errors.push(`${w}: incomplete question: ${block.slice(0, 60)}`);
        c.quiz.push(q);
      }
    } else {
      const [title, min] = h.split('|').map(x => x.trim());
      const html = render(s.body, w);
      c.lessons.push({ id: slug(title), title, min: parseInt(min), html });
    }
  }
  return c;
}

const files = fs.readdirSync(path.join(ROOT, 'content')).filter(f => /\.md$/.test(f)).sort();
const all = files.map(course).sort((a, b) => a.order - b.order);
const ids = new Set(all.map(c => c.id));
all.forEach(c => c.prereq.forEach(p => { if (!ids.has(p)) errors.push(`${c.id}: unknown prerequisite ${p}`); }));
const sheetDir = path.join(ROOT, 'content', 'sheets');
const sheets = fs.readdirSync(sheetDir).filter(f => /\.md$/.test(f)).sort().map(f => {
  const src = fs.readFileSync(path.join(sheetDir, f), 'utf8').replace(/\r/g, ''), nl = src.indexOf('\n');
  return { id: f.replace(/^\d+-|\.md$/g, ''), title: src.slice(0, nl).trim(), html: render(src.slice(nl + 1), f) };
});
if (errors.length) { console.error('Content problems:\n - ' + errors.join('\n - ')); process.exitCode = 1; }
fs.mkdirSync(path.join(ROOT, 'data'), { recursive: true });
fs.writeFileSync(path.join(ROOT, 'data', 'courses.js'), '/* Made by tools/build.js from /content. Edit the .md files, not this one. */\nwindow.COURSES = [\n' + all.map(c => JSON.stringify(c)).join(',\n') + '\n];\nwindow.SHEETS = ' + JSON.stringify(sheets) + ';\n');
const n = k => all.reduce((a, c) => a + c[k].length, 0);
console.log(`${all.length} courses, ${n('lessons')} lessons, ${n('tasks')} tasks, ${n('quiz')} quiz questions`);
