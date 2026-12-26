/*
  app.js - pages, progress, search, quizzes and exams.
  The address after # decides which page is shown, for example #/course/dsa/graphs
*/
(function () {
  const main = document.getElementById('main'), C = window.COURSES, byId = Object.fromEntries(C.map(c => [c.id, c]));
  const $ = (s, el = main) => el.querySelector(s), $$ = (s, el = main) => [...el.querySelectorAll(s)];
  const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  const plain = h => { const d = new DOMParser().parseFromString(h, 'text/html'); d.querySelectorAll('svg').forEach(x => x.remove()); return d.body.textContent.replace(/\s+/g, ' '); };
  const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const plural = (n, w) => `${n} ${w}${n === 1 ? '' : 's'}`;

  /* ---------- saved progress ---------- */
  const KEY = 'nibble', blank = { done: {}, quiz: {}, marks: {}, ans: {}, notes: {}, ch: {}, code: {}, know: {}, save: {}, last: '', plan: null };
  let S = { ...blank }; try { S = { ...blank, ...JSON.parse(localStorage.getItem(KEY) || '{}') }; } catch (e) {}
  let warned = false;
  function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { if (!warned) { warned = true; toast('This browser is not saving your progress. Private mode may be on.'); } } }
  let tt; function toast(m) { const t = document.getElementById('toast'); t.textContent = m; t.classList.add('show'); clearTimeout(tt); tt = setTimeout(() => t.classList.remove('show'), 3200); }
  const isDone = (c, l) => !!S.done[c.id + '/' + l.id], doneIn = c => c.lessons.filter(l => isDone(c, l)).length;
  const total = C.reduce((a, c) => a + c.lessons.length, 0), allDone = () => C.reduce((a, c) => a + doneIn(c), 0);
  const url = (c, l) => `#/course/${c.id}${l ? '/' + l.id : ''}`;
  let clean = [];   /* things to stop when leaving a page, such as timers */

  const bits = c => `<div class="bits">${c.lessons.map(l => { const d = isDone(c, l); return `<a class="bit${d ? ' on' : ''}" href="${url(c, l)}" title="${esc(l.title)}" aria-label="${esc(l.title)}, ${d ? 'finished' : 'not finished'}">${d ? 1 : 0}</a>`; }).join('')}</div>`;

  /* ---------- home ---------- */
  function home() {
    const [ci, li] = S.last.split('/'), lc = byId[ci], ll = lc && lc.lessons.find(l => l.id === li), n = allDone();
    main.innerHTML = `<div class="home"><div><h1>Learn computer science one bit at a time</h1>
      <p class="lede">${C.length} courses with diagrams, worked examples, tasks, solutions and marking keys. Run real code as you read, even with no internet.</p>
      <div class="row">${ll ? `<a class="btn primary" href="${url(lc, ll)}">Continue: ${esc(ll.title)}</a>` : `<a class="btn primary" href="${url(C[0], C[0].lessons[0])}">Start with programming</a>`}<a class="btn" href="#/roadmap">See the roadmap</a></div></div>
      <div class="map"><div class="map-head"><p><b>Your lessons.</b> Each square is one lesson. It turns from 0 to 1 when you finish it.</p><p class="mono">${n} / ${total}</p></div>${C.map(c => `<div class="map-row"><a href="${url(c)}">${esc(c.title)}</a>${bits(c)}</div>`).join('')}</div></div>
      <section class="section"><h2>Ways to study here</h2><ul class="jobs">
        <li><a href="#/courses">Read a lesson</a><p>Every idea comes with the reason behind it and a worked example.</p></li>
        <li><a href="#/lab">Run some code</a><p>Python, SQL, JavaScript and HTML, inside the page.</p></li>
        <li><a href="#/challenges">Solve a challenge</a><p>${CHALLENGES.length} problems that check your answer for you.</p></li>
        <li><a href="#/tools">Watch it work</a><p>Step through sorting, scheduling, paging and more.</p></li>
        <li><a href="#/exam">Sit a mock exam</a><p>A timed quiz or a written paper with a marking key.</p></li>
        <li><a href="#/downloads">Download PDFs</a><p>Notes, question papers, solutions and reference sheets.</p></li></ul></section>
      <section class="section" id="daily"></section>`;
    const pool = C.flatMap(c => c.quiz.map(q => ({ ...q, c }))), q = pool[Math.floor(Date.now() / 864e5) * 37 % pool.length];
    $('#daily').innerHTML = `<h2>Question of the day</h2><p class="soft">From ${esc(q.c.title)}</p><form class="prose"></form>`; quizForm($('#daily form'), [q], 'Check my answer');
  }

  /* ---------- courses ---------- */
  function courses() {
    const levels = [...new Set(C.map(c => c.level))].sort();
    main.innerHTML = `<h1>Courses</h1><p class="lede">The year is a guide to difficulty. Start anywhere, but check what each course builds on.</p>` + levels.map(l => `<section class="section"><h2>${l}</h2><ul class="list">${C.filter(c => c.level === l).map(c => `<li><div><h3><a href="${url(c)}">${esc(c.title)}</a></h3><p>${esc(c.summary)}</p></div>${bits(c)}</li>`).join('')}</ul></section>`).join('');
  }
  function course(c) {
    const h = Math.round(c.lessons.reduce((a, l) => a + l.min, 0) / 6) / 10, best = S.quiz[c.id];
    main.innerHTML = `<p class="crumb"><a href="#/courses">Courses</a></p><h1>${esc(c.title)}</h1><p class="lede">${esc(c.summary)}</p>
      <div class="two section"><div><h2>Lessons</h2><p class="soft">About ${h} hours of reading. ${doneIn(c)} of ${c.lessons.length} finished.</p><div class="rail" style="position:static;max-height:none;background:none;padding:0"><ul>${railItems(c)}</ul></div></div>
      <div><h2>By the end you can</h2><ul>${c.outcomes.map(o => `<li>${esc(o)}</li>`).join('')}</ul>
      ${c.prereq.length ? `<h3>Study first</h3><p>${c.prereq.map(p => `<a href="${url(byId[p])}">${esc(byId[p].title)}</a>`).join(', ')}</p>` : '<p>No earlier course is needed.</p>'}
      <h3>Test yourself</h3><ul><li><a href="${url(c)}/tasks">${c.tasks.length} written tasks</a> with solutions and marking keys</li><li><a href="${url(c)}/quiz">${c.quiz.length}-question quiz</a>${best !== undefined ? ` (your best: ${best} of ${c.quiz.length})` : ''}</li>${CHALLENGES.filter(x => x.course === c.id).map(x => `<li>Challenge: <a href="#/challenges/${x.id}">${esc(x.title)}</a></li>`).join('')}${TOOLS.filter(x => x.course === c.id).map(x => `<li>Simulator: <a href="#/tools/${x.id}">${esc(x.title)}</a></li>`).join('')}</ul>
      <h3>PDFs</h3><ul><li><a href="pdfs/${c.id}-notes.pdf" download>Notes</a></li><li><a href="pdfs/${c.id}-questions.pdf" download>Question paper</a></li><li><a href="pdfs/${c.id}-solutions.pdf" download>Solutions and marking key</a></li></ul></div></div>`;
  }
  const railItems = (c, cur) => c.lessons.map(l => { const d = isDone(c, l); return `<li><a href="${url(c, l)}"${cur === l.id ? ' aria-current="page"' : ''}><span class="b${d ? ' on' : ''}" aria-label="${d ? 'finished' : 'not finished'}">${d ? 1 : 0}</span><span>${esc(l.title)}</span></a></li>`; }).join('');
  const rail = (c, cur) => `<aside class="rail" aria-label="${esc(c.title)}"><h2><a href="${url(c)}">${esc(c.title)}</a></h2><ul>${railItems(c, cur)}<li class="sep"><a href="${url(c)}/tasks"${cur === 'tasks' ? ' aria-current="page"' : ''}><span></span><span>Tasks and marking keys</span></a></li><li><a href="${url(c)}/quiz"${cur === 'quiz' ? ' aria-current="page"' : ''}><span></span><span>Quiz</span></a></li></ul></aside>`;

  function lesson(c, l) {
    const i = c.lessons.indexOf(l), next = c.lessons[i + 1], prev = c.lessons[i - 1], k = c.id + '/' + l.id; S.last = k; save();
    main.innerHTML = `<div class="study">${rail(c, l.id)}<article class="prose"><h1>${esc(l.title)}</h1>
      <div class="bar"><span class="soft">About ${l.min} minutes</span><button class="js-save" aria-pressed="${!!S.save[k]}">${S.save[k] ? 'Saved' : 'Save for later'}</button><button class="js-print">Print or save as PDF</button></div>
      ${l.html}
      <div class="bar noprint" style="margin-top:2.6em"><button class="primary js-done">${isDone(c, l) ? 'Mark as not finished' : 'I understand this lesson'}</button>${prev ? `<a class="btn" href="${url(c, prev)}">Previous</a>` : ''}<a class="btn" href="${next ? url(c, next) : url(c) + '/tasks'}">${next ? 'Next: ' + esc(next.title) : 'Go to the tasks'}</a></div>
      <section class="noprint"><h3>My notes</h3><label class="vh" for="note">Notes for this lesson</label><textarea id="note" rows="5" style="width:100%" placeholder="Explain the idea in your own words. If you can teach it, you know it.">${esc(S.notes[k] || '')}</textarea></section></article></div>`;
    code(main);
    $('.js-done').onclick = e => { if (isDone(c, l)) delete S.done[k]; else S.done[k] = 1; save(); const d = isDone(c, l); e.target.textContent = d ? 'Mark as not finished' : 'I understand this lesson'; const b = $('.rail [aria-current] .b'); b.className = 'b' + (d ? ' on' : ''); b.textContent = d ? 1 : 0; toast(d ? `Finished. ${allDone()} of ${total} lessons.` : 'Marked as not finished.'); };
    $('.js-save').onclick = e => { if (S.save[k]) delete S.save[k]; else S.save[k] = 1; save(); e.target.textContent = S.save[k] ? 'Saved' : 'Save for later'; e.target.setAttribute('aria-pressed', !!S.save[k]); };
    $('.js-print').onclick = () => window.print();
    $('#note').oninput = e => { if (e.target.value) S.notes[k] = e.target.value; else delete S.notes[k]; save(); };
  }

  /* Copy and "Run and edit" buttons on code blocks */
  function code(root) {
    $$('.code', root).forEach(box => {
      const cp = $('.js-copy', box), rn = $('.js-run', box), src = () => { const t = $('textarea', box); return t ? t.value : $('pre', box).textContent; };
      if (cp) cp.onclick = () => copy(src());
      if (rn) rn.onclick = async () => {
        let ta = $('textarea', box);
        if (!ta) { const pre = $('pre', box); ta = Runner.editor(document.createElement('textarea')); ta.className = 'ed'; ta.value = pre.textContent; ta.rows = Math.min(28, ta.value.split('\n').length + 1); ta.setAttribute('aria-label', 'Code editor'); pre.replaceWith(ta); const o = document.createElement('div'); o.className = 'out'; o.setAttribute('aria-live', 'polite'); box.appendChild(o); rn.textContent = 'Run'; ta.addEventListener('keydown', e => { if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') { e.preventDefault(); rn.click(); } }); }
        rn.disabled = true; await Runner.run(box.dataset.lang, ta.value, $('.out', box)); rn.disabled = false;
      };
    });
  }
  function copy(t) {
    const old = () => { const a = document.createElement('textarea'); a.value = t; document.body.appendChild(a); a.select(); const ok = document.execCommand('copy'); a.remove(); toast(ok ? 'Copied.' : 'Copying was blocked. Select the code and press Ctrl + C.'); };
    if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(t).then(() => toast('Copied.'), old); else old();
  }

  /* ---------- tasks with marking keys ---------- */
  function taskCard(c, i, opts = {}) {
    const t = c.tasks[i], k = c.id + '/' + i, el = document.createElement('section'); el.className = 'task';
    el.innerHTML = `<h2>${esc(t.title)}</h2><div class="bar"><span class="tag ${t.level}">${t.level}</span><span>${plural(t.marks, 'mark')}</span>${opts.from ? `<span class="soft">${esc(c.title)}</span>` : ''}</div>${t.q}
      <label class="noprint">Your answer or plan<textarea class="ans">${esc(opts.blank ? '' : S.ans[k] || '')}</textarea></label>
      <details class="sol"><summary>Show solution</summary><div>${t.sol}</div></details>
      <details class="key"><summary>Mark my answer</summary><div><p>Tick only what your answer really shows.</p><ul class="keylist">${t.key.map((m, j) => `<li><label><input type="checkbox" value="${j}"><span>${m.t}</span><b>${m.m}</b></label></li>`).join('')}</ul><p class="score" aria-live="polite"></p></div></details>`;
    const boxes = $$('.keylist input', el), old = opts.blank ? [] : S.marks[k] || []; boxes.forEach((b, j) => b.checked = old.includes(j));
    const score = () => { const g = boxes.reduce((a, b, j) => a + (b.checked ? t.key[j].m : 0), 0), p = Math.round(g / t.marks * 100); $('.score', el).textContent = `${g} of ${t.marks} marks (${p}%). ${p >= 80 ? 'Strong answer.' : p >= 50 ? 'A pass. Study the marks you missed.' : g ? 'Read the lesson again, then retry without looking.' : ''}`; el.dataset.got = g; };
    boxes.forEach(b => b.onchange = () => { S.marks[k] = boxes.flatMap((x, j) => x.checked ? [j] : []); save(); score(); opts.onscore && opts.onscore(); });
    $('.ans', el).oninput = e => { S.ans[k] = e.target.value; save(); }; score(); code(el); return el;
  }
  function tasks(c) {
    main.innerHTML = `<div class="study">${rail(c, 'tasks')}<article class="prose"><h1>Tasks</h1><p>Try each task on paper or in the box <b>before</b> you open the solution. Then mark yourself with the key, just as an examiner would.</p><div class="bar"><a class="btn" href="pdfs/${c.id}-questions.pdf" download>Question paper (PDF)</a><a class="btn" href="pdfs/${c.id}-solutions.pdf" download>Solutions and marking key (PDF)</a></div><div id="t"></div><a class="btn primary" href="${url(c)}/quiz">Go to the quiz</a></article></div>`;
    c.tasks.forEach((_, i) => $('#t').appendChild(taskCard(c, i)));
  }

  /* ---------- quizzes ---------- */
  function quizForm(form, qs, label, onEnd) {
    const id = 'q' + Math.random().toString(36).slice(2, 7), order = qs.map(q => shuffle(q.o.map((_, i) => i)));
    form.innerHTML = qs.map((q, n) => `<fieldset class="q"><legend>${qs.length > 1 ? n + 1 + '. ' : ''}${q.q}</legend>${order[n].map(i => `<label class="opt"><input type="radio" name="${id}${n}" value="${i}"><span>${q.o[i]}</span></label>`).join('')}<div class="expl" aria-live="polite"></div></fieldset>`).join('') + `<button class="primary">${label}</button> <span class="msg soft" role="status"></span>`;
    let over = false;
    const finish = force => {
      if (over) return; const pick = qs.map((_, n) => { const r = $(`input[name=${id}${n}]:checked`, form); return r ? +r.value : -1; }), miss = pick.filter(p => p < 0).length;
      if (miss && !force) { $('.msg', form).textContent = qs.length === 1 ? 'Choose an answer first.' : `${plural(miss, 'question')} left to answer.`; const f = $$('.q', form)[pick.indexOf(-1)]; f.scrollIntoView({ block: 'center' }); return; }
      over = true; let good = 0; $$('.q', form).forEach((f, n) => { const q = qs[n], ok = pick[n] === q.a; good += ok; $$('.opt', f).forEach(o => { const i = $('input', o); i.disabled = true; if (+i.value === q.a) o.classList.add('good'); else if (i.checked) o.classList.add('bad'); }); $('.expl', f).innerHTML = `<b class="${ok ? '' : 'no'}">${ok ? 'Correct.' : pick[n] < 0 ? 'Not answered.' : 'Not quite.'}</b> ${q.e}`; });
      $('button.primary', form).remove(); $('.msg', form).textContent = ''; onEnd && onEnd(good);
    };
    form.onsubmit = e => { e.preventDefault(); finish(false); }; return finish;
  }
  function quiz(c) {
    main.innerHTML = `<div class="study">${rail(c, 'quiz')}<article class="prose"><h1>Quiz</h1><div id="res"></div><form></form></article></div>`;
    quizForm($('form'), shuffle(c.quiz), 'Mark my quiz', g => { const n = c.quiz.length, b = S.quiz[c.id]; if (b === undefined || g > b) S.quiz[c.id] = g; save(); $('#res').innerHTML = `<div class="result"><p class="score">${g} of ${n} correct</p><p>${g === n ? 'Full marks. Try the harder tasks next.' : g >= n * .7 ? 'Good work. Read the explanations for the ones you missed.' : 'Go back to the lessons for the questions you missed, then try again tomorrow.'}</p><p><button class="again">Try again</button> <a class="btn" href="${url(c)}">Back to the course</a></p></div>`; $('.again').onclick = () => quiz(c); window.scrollTo(0, 0); });
  }

  /* ---------- mock exam ---------- */
  function exam() {
    main.innerHTML = `<h1>Mock exam</h1><p class="lede">Practise under time pressure. Choose the courses, then a quick quiz or a written paper.</p><form class="prose"><fieldset class="checks"><legend>Courses</legend>${C.map(c => `<label><input type="checkbox" value="${c.id}"> ${esc(c.title)}</label>`).join('')}</fieldset>
      <div class="fields"><label>Type<select name="type"><option value="quiz">Multiple choice</option><option value="paper">Written paper</option></select></label><label>Length<select name="len"><option value="s">Short</option><option value="m" selected>Medium</option><option value="l">Long</option></select></label></div><p class="soft what"></p><button class="primary">Start the exam</button> <span class="msg soft" role="status"></span></form>`;
    const f = $('form'), L = { quiz: { s: 10, m: 20, l: 40 }, paper: { s: 25, m: 50, l: 100 } }, info = () => { const t = f.type.value, n = L[t][f.len.value]; $('.what').textContent = t === 'quiz' ? `${n} questions, ${n * 1.5} minutes.` : `About ${n} marks, ${Math.round(n * 1.8)} minutes. You mark it yourself with the key.`; }; f.onchange = info; info();
    f.onsubmit = e => {
      e.preventDefault(); const pick = $$('input:checked', f).map(i => byId[i.value]); if (!pick.length) { $('.msg').textContent = 'Choose at least one course.'; return; }
      const type = f.type.value, n = L[type][f.len.value]; type === 'quiz' ? examQuiz(pick, n) : examPaper(pick, n);
    };
  }
  function countdown(sec, end) { const el = $('.timer'), stop = Date.now() + sec * 1000; const tick = () => { const s = Math.max(0, Math.round((stop - Date.now()) / 1000)); el.textContent = `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; if (!s) { clearInterval(t); end(); } }; const t = setInterval(tick, 500); tick(); clean.push(() => clearInterval(t)); return () => clearInterval(t); }
  function examQuiz(cs, n) {
    const qs = shuffle(cs.flatMap(c => c.quiz.map(q => ({ ...q, c })))).slice(0, n); main.innerHTML = `<div class="prose"><h1>Mock exam</h1><div class="stickybar"><span>${plural(qs.length, 'question')}</span><span class="timer" role="timer"></span></div><div id="res"></div><form></form></div>`;
    let stop; const fin = quizForm($('form'), qs, 'Hand in my exam', g => { stop && stop(); const by = {}; $$('.q').forEach((f, i) => { const b = by[qs[i].c.id] = by[qs[i].c.id] || [0, 0]; b[1]++; if (!$('.opt.bad', f) && $('input:checked', f)) b[0]++; }); $('#res').innerHTML = `<div class="result"><p class="score">${g} of ${qs.length} (${Math.round(g / qs.length * 100)}%)</p><ul>${Object.entries(by).map(([id, [a, b]]) => `<li><a href="${url(byId[id])}">${esc(byId[id].title)}</a>: ${a} of ${b}${a / b < .6 ? '. Revise this one first.' : ''}</li>`).join('')}</ul><p><button class="again">New exam</button></p></div>`; $('.again').onclick = () => { exam(); window.scrollTo(0, 0); }; window.scrollTo(0, 0); });
    stop = countdown(qs.length * 90, () => { fin(true); toast('Time is up. Your exam was handed in.'); }); window.scrollTo(0, 0);
  }
  function examPaper(cs, n) {
    const pool = shuffle(cs.flatMap(c => c.tasks.map((t, i) => ({ c, i, m: t.marks })))), sel = []; let m = 0; for (const x of pool) if (m + x.m <= n + 4) { sel.push(x); m += x.m; if (m >= n - 3) break; }
    main.innerHTML = `<div class="prose"><h1>Written paper</h1><div class="stickybar"><span class="tot">${m} marks</span><span class="timer" role="timer"></span><button class="primary fin">Finish and mark</button></div><div id="t"></div></div>`;
    const cards = sel.map(x => { const k = taskCard(x.c, x.i, { from: 1, blank: 1, onscore: sum }); $$('details.sol, details.key', k).forEach(d => d.hidden = true); $('#t').appendChild(k); return k; });
    function sum() { const g = cards.reduce((a, k) => a + +k.dataset.got, 0); $('.tot').textContent = `${g} of ${m} marks (${Math.round(g / m * 100)}%)`; }
    const end = () => { stop(); $$('details', $('#t')).forEach(d => d.hidden = false); $$('.ans').forEach(a => a.readOnly = true); $('.fin').remove(); $('.timer').textContent = ''; sum(); window.scrollTo(0, 0); toast('Now open each solution and mark yourself.'); };
    const stop = countdown(Math.round(m * 1.8) * 60, end); $('.fin').onclick = end; window.scrollTo(0, 0);
  }

  /* ---------- code lab ---------- */
  const START = { py: 'name = input("Your name? ")\nprint("Hello,", name)\n\nfor i in range(1, 4):\n    print(i, "squared is", i * i)\n', sql: 'SELECT * FROM students;\nSELECT * FROM courses;\nSELECT * FROM enrolments;\n', js: 'const marks = [62, 48, 91];\nconst average = marks.reduce((a, b) => a + b, 0) / marks.length;\nconsole.log("Average:", average);\n', html: '<h1>My page</h1>\n<p>Edit me and press Run.</p>\n<button onclick="this.textContent = \'Clicked\'">Press</button>\n' };
  function lab(lang = 'py') {
    if (!START[lang]) lang = 'py'; const names = { py: 'Python', sql: 'SQL', js: 'JavaScript', html: 'HTML' }, k = 'lab-' + lang;
    main.innerHTML = `<h1>Code lab</h1><div class="tabs">${Object.entries(names).map(([i, n]) => `<button aria-pressed="${i === lang}" data-l="${i}">${n}</button>`).join('')}</div><div class="two lab"><div class="code"><div class="code-bar"><span>${names[lang]}</span><span><button class="rs">Start again</button><button class="dl">Download</button><button class="primary go">Run</button></span></div><label class="vh" for="ed">Code editor</label><textarea id="ed" class="ed"></textarea></div>
      <div><div class="code"><div class="code-bar"><span>Output</span></div><div class="out" style="border:0;min-height:200px" aria-live="polite">Press Run, or Ctrl + Enter.</div></div>${lang === 'py' ? '<label style="display:block;margin-top:16px">Input for the program, one line for each input()<textarea id="in" rows="3" style="width:100%">Mary</textarea></label>' : ''}${lang === 'sql' ? '<p style="margin-top:16px"><button class="rdb">Reset the database</button></p><p class="soft">Tables: students(id, name, year, programme), courses(id, title, credits), enrolments(student_id, course_id, mark).</p>' : ''}</div></div>
      <section class="section prose"><h2>What runs here</h2><p>Everything runs on your own computer. Python here is made for learning: the core language, math, random and re all work, but large libraries such as NumPy do not. For those, and for C++ and Java, use VS Code. The <a href="#/sheets/git-vscode">VS Code reference sheet</a> has the commands.</p><p class="soft">In the editor, Tab adds spaces. Press Escape first if you want Tab to move to the next control.</p></section>`;
    const ed = Runner.editor($('#ed')); ed.value = S.code[k] || START[lang]; ed.oninput = () => { S.code[k] = ed.value; save(); };
    const go = async () => { $('.go').disabled = true; await Runner.run(lang, ed.value, $('.out'), $('#in') ? $('#in').value : ''); if ($('.go')) $('.go').disabled = false; };
    $('.go').onclick = go; ed.addEventListener('keydown', e => { if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') { e.preventDefault(); go(); } });
    $('.rs').onclick = () => { ed.value = START[lang]; delete S.code[k]; save(); }; $('.dl').onclick = () => file('my-code.' + lang, ed.value);
    if ($('.rdb')) $('.rdb').onclick = async () => { await Runner.resetSql(); toast('Database reset.'); }; $$('.tabs button').forEach(b => b.onclick = () => { location.hash = '#/lab/' + b.dataset.l; });
  }
  function file(name, data) { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([data], { type: 'text/plain' })); a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1000); }

  /* ---------- challenges ---------- */
  function challenges() {
    const row = x => `<li><div><h3><a href="#/challenges/${x.id}">${esc(x.title)}</a></h3><p>${x.text}</p></div><div><span class="tag ${x.level}">${x.level}</span> ${S.ch[x.id] ? '<span class="pass">Solved</span>' : ''}</div></li>`, n = CHALLENGES.filter(x => S.ch[x.id]).length;
    main.innerHTML = `<h1>Challenges</h1><p class="lede">Write the code and the site tests it for you. ${n} of ${CHALLENGES.length} solved.</p>` + [['py', 'Python'], ['sql', 'SQL']].map(([l, t]) => `<section class="section"><h2>${t}</h2><ul class="list">${CHALLENGES.filter(x => x.lang === l).map(row).join('')}</ul></section>`).join('') + `<section class="section"><h2>Want more?</h2><p>See the <a href="#/resources">practice sites</a> on the resources page.</p></section>`;
  }
  function challenge(x) {
    const k = 'ch-' + x.id, i = CHALLENGES.indexOf(x), nx = CHALLENGES[i + 1];
    main.innerHTML = `<p class="crumb"><a href="#/challenges">Challenges</a></p><h1>${esc(x.title)}</h1><div class="two lab"><div><div class="bar"><span class="tag ${x.level}">${x.level}</span><span class="soft">Uses <a href="${url(byId[x.course])}">${esc(byId[x.course].title)}</a></span></div><p>${x.text}</p>${x.lang === 'py' ? `<p>Examples:</p><ul>${x.tests.slice(0, 3).map(t => `<li><code>${esc(t[0])}</code> gives <code>${esc(t[1])}</code></li>`).join('')}</ul>` : '<p class="soft">Tables: students(id, name, year, programme), courses(id, title, credits), enrolments(student_id, course_id, mark).</p>'}<div id="r" aria-live="polite"></div><details class="check"><summary>Show a hint</summary><div><p>${esc(x.hint)}</p></div></details><details class="check"><summary>Show a solution</summary><div><pre style="overflow-x:auto"><code>${esc(x.sol)}</code></pre></div></details>${nx ? `<a class="btn" href="#/challenges/${nx.id}">Next: ${esc(nx.title)}</a>` : ''}</div>
      <div class="code"><div class="code-bar"><span>${x.lang === 'py' ? 'Python' : 'SQL'}</span><span><button class="rs">Start again</button><button class="run">Run</button><button class="primary go">Check my answer</button></span></div><label class="vh" for="ed">Code editor</label><textarea id="ed" class="ed" style="min-height:320px"></textarea><div class="out" aria-live="polite">Run shows your output. Check tests your answer.</div></div></div>`;
    const ed = Runner.editor($('#ed')); ed.value = S.code[k] || x.start; ed.oninput = () => { S.code[k] = ed.value; save(); }; $('.rs').onclick = () => { ed.value = x.start; delete S.code[k]; save(); };
    $('.run').onclick = () => Runner.run(x.lang, ed.value, $('.out'));
    $('.go').onclick = async () => {
      const b = $('.go'), r = $('#r'); b.disabled = true; r.textContent = 'Checking…'; await new Promise(q => setTimeout(q, 20)); const z = await Runner.check(x, ed.value); b.disabled = false;
      r.innerHTML = `<div class="result"><p class="${z.ok ? 'pass' : 'fail'}">${z.ok ? 'All tests passed.' : 'Not yet.'}</p>${z.error ? `<p>${esc(z.error)}</p>` : ''}${z.rows.length && !z.error ? `<ul>${z.rows.map(q => `<li><code>${esc(q.name)}</code> ${q.ok ? '<span class="pass">passed</span>' : `should give <code>${esc(q.want)}</code> but gave <code>${esc(q.got)}</code>`}</li>`).join('')}</ul>` : ''}</div>`;
      if (z.want && !z.ok) { const d = $('.result'); d.append('Your result:', z.got, 'Expected:', z.want); } if (z.ok && !S.ch[x.id]) { S.ch[x.id] = 1; save(); toast('Solved. Well done.'); }
    };
  }

  /* ---------- simulators ---------- */
  function tools() { main.innerHTML = `<h1>Simulators</h1><p class="lede">Put in your own numbers and see each step. Useful for checking homework, once you have tried it by hand.</p><ul class="list section">${TOOLS.map(t => `<li><div><h3><a href="#/tools/${t.id}">${esc(t.title)}</a></h3><p>${esc(t.about)}</p></div><a href="${url(byId[t.course])}">${esc(byId[t.course].title)}</a></li>`).join('')}</ul>`; }
  function tool(t) { main.innerHTML = `<p class="crumb"><a href="#/tools">Simulators</a></p><h1>${esc(t.title)}</h1><p class="lede">${esc(t.about)}</p><div id="tool"></div>`; t.draw($('#tool')); }

  /* ---------- downloads ---------- */
  function downloads() {
    const a = (f, t) => `<a href="pdfs/${encodeURIComponent(f)}" download>${esc(t)}</a>`;
    main.innerHTML = `<h1>Downloads</h1><p class="lede">PDFs to read on your phone or print. Print the question paper alone if you want an honest test.</p>
      <section class="section"><h2>Courses</h2><div class="table"><table><thead><tr><th>Course</th><th>Notes</th><th>Question paper</th><th>Solutions and marking key</th></tr></thead><tbody>${C.map(c => `<tr><td><a href="${url(c)}">${esc(c.title)}</a></td><td>${a(c.id + '-notes.pdf', 'Notes')}</td><td>${a(c.id + '-questions.pdf', 'Questions')}</td><td>${a(c.id + '-solutions.pdf', 'Solutions')}</td></tr>`).join('')}</tbody></table></div></section>
      <section class="section"><h2>Reference sheets</h2><div class="table"><table><tbody>${SHEETS.map(s => `<tr><td>${esc(s.title)}</td><td><a href="#/sheets/${s.id}">Read here</a></td><td>${a('sheet-' + s.id + '.pdf', 'Download')}</td></tr>`).join('')}</tbody></table></div></section>
      <section class="section prose"><h2>Your own files</h2>${MY_PDFS.length ? `<ul>${MY_PDFS.map(p => `<li>${a(p.file, p.title)}${p.note ? ` <span class="soft">${esc(p.note)}</span>` : ''}</li>`).join('')}</ul>` : ''}<p>To add lecture slides or past papers, copy the PDF into the <code>pdfs</code> folder and add one line to <code>data/my-pdfs.js</code>. The file explains how.</p></section>`;
  }
  function sheet(s) { main.innerHTML = `<p class="crumb"><a href="#/downloads">Downloads</a></p><article class="prose"><h1>${esc(s.title)}</h1><div class="bar"><a class="btn" href="pdfs/sheet-${s.id}.pdf" download>Download PDF</a></div>${s.html}</article>`; }

  /* ---------- more ---------- */
  function more() {
    main.innerHTML = `<h1>More</h1><ul class="jobs section">
      <li><a href="#/roadmap">Roadmap, projects and careers</a><p>What to learn in what order, what to build, and where it leads.</p></li>
      <li><a href="#/study">Study planner and timer</a><p>A day-by-day plan to your exam date, and a focus timer.</p></li>
      <li><a href="#/glossary">Word list</a><p>${GLOSSARY.length} terms in plain language.</p></li><li><a href="#/flashcards">Flashcards</a><p>Learn the terms by recalling them.</p></li>
      <li><a href="#/resources">Practice sites and books</a><p>Good places to go next.</p></li><li><a href="#/saved">Saved lessons and notes</a><p>Everything you kept.</p></li>
      <li><a href="#/help">Help and backup</a><p>How to use, edit and move this site.</p></li></ul>`;
  }
  function glossary() {
    main.innerHTML = `<h1>Word list</h1><div class="fields"><label>Find a word<input id="g" type="search"></label></div><dl id="gl" class="prose"></dl><p><a class="btn" href="#/flashcards">Practise with flashcards</a></p>`;
    const show = () => { const q = $('#g').value.toLowerCase(), r = GLOSSARY.filter(g => (g[0] + g[1]).toLowerCase().includes(q)); $('#gl').innerHTML = r.length ? r.map(g => `<dt><b>${esc(g[0])}</b></dt><dd style="margin:0 0 1em">${esc(g[1])} <a href="${url(byId[g[2]])}">${esc(byId[g[2]].title)}</a></dd>`).join('') : '<p>No match. Try a shorter word.</p>'; }; $('#g').oninput = show; show();
  }
  function flashcards() {
    main.innerHTML = `<div class="prose"><h1>Flashcards</h1><div class="fields"><label>Course<select id="fc"><option value="">All courses</option>${C.filter(c => GLOSSARY.some(g => g[2] === c.id)).map(c => `<option value="${c.id}">${esc(c.title)}</option>`).join('')}</select></label></div><p class="soft st" role="status"></p><button class="card"></button><div class="row" style="margin-top:14px"><button class="no">Show me again soon</button><button class="yes primary">I knew it</button><button class="rst">Reset this set</button></div></div>`;
    let deck = [], back = false; const set = () => GLOSSARY.filter(g => !$('#fc').value || g[2] === $('#fc').value);
    const draw = () => { const all = set(), kn = all.filter(g => S.know[g[0]]).length; $('.st').textContent = `${kn} of ${all.length} known`; const g = deck[0]; $('.card').innerHTML = !g ? '<span><b>Set finished</b>Reset it to go round again.</span>' : back ? `<span>${esc(g[1])}</span>` : `<span><b>${esc(g[0])}</b>Say the meaning aloud, then press to check.</span>`; $('.yes').disabled = $('.no').disabled = !g || !back; };
    const fill = () => { deck = shuffle(set().filter(g => !S.know[g[0]])); back = false; draw(); };
    $('.card').onclick = () => { back = !back; draw(); }; $('#fc').onchange = fill; $('.yes').onclick = () => { S.know[deck.shift()[0]] = 1; save(); back = false; draw(); }; $('.no').onclick = () => { deck.splice(Math.min(4, deck.length), 0, deck.shift()); back = false; draw(); }; $('.rst').onclick = () => { set().forEach(g => delete S.know[g[0]]); save(); fill(); }; fill();
  }
  function resources() { main.innerHTML = `<h1>Practice sites and books</h1><p class="lede">These open in a new tab and need internet. Some sites also have paid parts. The free parts are enough to start.</p>` + RESOURCES.map(g => `<section class="section"><h2>${esc(g.group)}</h2><ul class="list">${g.items.map(i => `<li><div><h3><a href="${i[1]}" target="_blank" rel="noopener">${esc(i[0])}</a></h3><p>${esc(i[2])}</p></div></li>`).join('')}</ul></section>`).join(''); }
  function roadmap() {
    const cl = ids => ids.map(i => `<a href="${url(byId[i])}">${esc(byId[i].title)}</a>`).join(', ');
    main.innerHTML = `<h1>Roadmap</h1><ol class="list section">${ROADMAP.map(r => `<li><div><h3>${esc(r.title)}</h3><p>${esc(r.text)}</p><p style="margin-top:6px">${cl(r.ids)}</p></div></li>`).join('')}</ol>
      <section class="section"><h2>Projects to build</h2><p class="prose">A finished small project teaches more than an unfinished large one. Put each on GitHub with a short README.</p><ul class="list">${PROJECTS.map(p => `<li><div><h3>${esc(p.title)}</h3><ol>${p.steps.map(s => `<li>${esc(s)}</li>`).join('')}</ol><p>Uses ${cl([p.uses])}</p></div><span class="tag ${p.level}">${p.level}</span></li>`).join('')}</ul></section>
      <section class="section"><h2>Careers</h2><div class="table"><table><thead><tr><th>Role</th><th>What they do</th><th>Courses that matter most</th></tr></thead><tbody>${CAREERS.map(c => `<tr><td><b>${esc(c[0])}</b></td><td>${esc(c[1])}</td><td>${cl(c[2])}</td></tr>`).join('')}</tbody></table></div></section>`;
  }
  function saved() {
    const get = k => { const [a, b] = k.split('/'), c = byId[a], l = c && c.lessons.find(x => x.id === b); return l && { c, l, k }; }, sv = Object.keys(S.save).map(get).filter(Boolean), nt = Object.keys(S.notes).map(get).filter(Boolean);
    main.innerHTML = `<h1>Saved lessons and notes</h1><div class="prose"><h2>Saved lessons</h2>${sv.length ? `<ul>${sv.map(x => `<li><a href="${url(x.c, x.l)}">${esc(x.l.title)}</a> <span class="soft">${esc(x.c.title)}</span></li>`).join('')}</ul>` : '<p>Press "Save for later" at the top of a lesson and it will appear here.</p>'}<h2>My notes</h2>${nt.length ? nt.map(x => `<h3><a href="${url(x.c, x.l)}">${esc(x.l.title)}</a></h3><p style="white-space:pre-wrap">${esc(S.notes[x.k])}</p>`).join('') + '<button class="ex">Download my notes</button>' : '<p>Each lesson has a notes box at the end.</p>'}</div>`;
    if ($('.ex')) $('.ex').onclick = () => file('my-notes.txt', nt.map(x => `${x.c.title}: ${x.l.title}\n\n${S.notes[x.k]}\n`).join('\n----------\n\n'));
  }

  /* ---------- planner and timer ---------- */
  const iso = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  function study() {
    const P = S.plan || { ids: [], date: '' };
    main.innerHTML = `<h1>Study planner and timer</h1><div class="two section"><form class="pl"><h2>Plan to an exam</h2><fieldset class="checks"><legend>Courses to cover</legend>${C.map(c => `<label><input type="checkbox" value="${c.id}"${P.ids.includes(c.id) ? ' checked' : ''}> ${esc(c.title)}</label>`).join('')}</fieldset><div class="fields"><label>Exam date<input type="date" name="d" value="${P.date}" required></label><button class="primary">Make my plan</button></div><p class="msg soft" role="status"></p><div class="planout"></div></form>
      <div><h2>Focus timer</h2><p>Work with full attention, then rest. Put the phone in another room.</p><div class="big-time" role="timer">25:00</div><p class="ph">Work</p><div class="row"><button class="primary tg">Start</button><button class="tr">Reset</button></div>
      <h2>How to study so it stays</h2><ul><li><b>Recall, do not re-read.</b> Close the page and write what you remember. The effort is what builds memory.</li><li><b>Space it out.</b> Return after 1 day, 3 days, a week and two weeks.</li><li><b>Mix topics.</b> Exams do not tell you which method to use, so practise choosing.</li><li><b>Trace code by hand</b> before you run it.</li><li><b>Explain it</b> to a friend. The place where you get stuck is what to study next.</li><li><b>Stuck for 20 minutes?</b> Look at one hint, not the whole solution.</li></ul></div></div>`;
    const plan = () => {
      const p = S.plan; if (!p) return; const L = p.ids.flatMap(i => byId[i].lessons.filter(l => !isDone(byId[i], l)).map(l => ({ t: l.title, u: url(byId[i], l), m: l.min }))), today = new Date(); today.setHours(0, 0, 0, 0); const [y, m, d] = p.date.split('-').map(Number), ex = new Date(y, m - 1, d), days = Math.round((ex - today) / 864e5);
      if (days < 1) { $('.pl .msg').textContent = 'Choose a date after today.'; $('.planout').innerHTML = ''; return; }
      const rev = Math.max(days > 2 ? 1 : 0, Math.round(days * .25)), st = Math.max(1, days - rev), per = L.length / st, out = []; let a = 0; for (let i = 0; i < days; i++) { const dt = new Date(today); dt.setDate(dt.getDate() + i); const nm = dt.toLocaleDateString(undefined, { weekday: 'short', day: 'numeric', month: 'short' }); if (i < st) { const b = Math.round((i + 1) * per), x = L.slice(a, b); a = b; out.push([nm, x.length ? x.map(l => `<a href="${l.u}">${esc(l.t)}</a>`).join(', ') : 'Rest, or redo a quiz']); } else { const c = byId[p.ids[(i - st) % p.ids.length]]; out.push([nm, i === days - 1 ? 'Reference sheets, then sleep early' : `<a href="${url(c)}/tasks">Tasks: ${esc(c.title)}</a> and a <a href="#/exam">mock exam</a>`]); } }
      $('.pl .msg').textContent = `${plural(days, 'day')} left, ${plural(L.length, 'lesson')} to go, about ${Math.ceil(L.reduce((q, l) => q + l.m, 0) / st)} minutes of reading a day.`; $('.planout').innerHTML = `<div class="table"><table><tbody>${out.slice(0, 120).map(r => `<tr><td style="white-space:nowrap">${r[0]}</td><td>${r[1]}</td></tr>`).join('')}</tbody></table></div>`;
    };
    $('.pl').d.min = iso(new Date(Date.now() + 864e5)); $('.pl').onsubmit = e => { e.preventDefault(); const ids = $$('.pl .checks input:checked').map(i => i.value); if (!ids.length) { $('.pl .msg').textContent = 'Choose at least one course.'; return; } S.plan = { ids, date: e.target.d.value }; save(); plan(); }; plan();
    let work = true, left = 1500, end = 0, t = null; const show = () => { $('.big-time').textContent = `${String(Math.floor(left / 60)).padStart(2, '0')}:${String(left % 60).padStart(2, '0')}`; $('.ph').textContent = work ? 'Work' : 'Rest'; }, stop = () => { clearInterval(t); t = null; }; clean.push(stop);
    $('.tg').onclick = e => { if (t) { stop(); e.target.textContent = 'Start'; return; } e.target.textContent = 'Pause'; end = Date.now() + left * 1000; t = setInterval(() => { left = Math.max(0, Math.round((end - Date.now()) / 1000)); if (!left) { work = !work; left = work ? 1500 : 300; end = Date.now() + left * 1000; toast(work ? 'Back to work.' : 'Take five minutes. Stand up and drink some water.'); } show(); }, 500); };
    $('.tr').onclick = () => { stop(); work = true; left = 1500; $('.tg').textContent = 'Start'; show(); };
  }

  /* ---------- help ---------- */
  function help() {
    main.innerHTML = `<article class="prose"><h1>Help and backup</h1><h2>Keep your progress safe</h2><p>Progress, notes and code are stored in this browser. Clearing your browser data deletes them, so download a backup now and then.</p><div class="row"><button class="primary ex">Download my progress</button><label class="btn">Load a backup<input class="im vh" type="file" accept=".json"></label><button class="wipe">Delete my progress</button></div><div class="wq"></div>
      <h2>Getting the most from a course</h2><ol><li>Read a lesson and run its code. Change something and predict what will happen.</li><li>Answer the "Check yourself" questions before you open them.</li><li>Do the tasks with the solution closed, then mark yourself with the key.</li><li>Take the quiz a few days later, not straight away.</li></ol>
      <h2>Found a mistake?</h2><p>Use <b>Report a mistake on this page</b> at the bottom of any page.</p>
      <h2>Sharing the material</h2><p>You may copy, print, translate and change the lessons, tasks and PDFs, even for a class, if you give credit to Nibble by Chabota (${esc(SITE.url)}) and link to the <a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noopener">CC BY 4.0 licence</a>. The website code uses the MIT licence.</p>
      <h2>Keyboard</h2><p>Press <code>/</code> to search. In a code editor, press Ctrl + Enter to run.</p>
      <h2>Editing the site in VS Code</h2><ul><li>Lessons, tasks and quizzes are text files in <code>content</code>. After a change, open the Terminal menu, choose Run Build Task, and refresh.</li><li>Challenges, word list, links and projects are in <code>data/extras.js</code>.</li><li>Your own PDFs are listed in <code>data/my-pdfs.js</code>.</li><li>Where reports go is set in <code>data/site.js</code>.</li><li>Colours are at the top of <code>css/style.css</code>.</li></ul><p>The <code>README.md</code> file has the full guide, including how to put the site online.</p>
      <h2>If something does not work</h2><ul><li><b>Code does not run:</b> keep the <code>vendor</code> folder beside <code>index.html</code>.</li><li><b>A PDF will not open:</b> keep the <code>pdfs</code> folder too.</li><li><b>A page is blank after an edit:</b> press F12 and read the first red message in the Console.</li></ul></article>`;
    $('.ex').onclick = () => file('nibble-progress.json', JSON.stringify(S));
    $('.im').onchange = async e => { try { const d = JSON.parse(await e.target.files[0].text()); if (!d || typeof d.done !== 'object') throw 0; S = { ...blank, ...d }; save(); toast('Backup loaded.'); theme(); } catch (x) { toast('That is not a progress backup from this site.'); } };
    $('.wipe').onclick = () => { $('.wq').innerHTML = '<div class="result"><p>This deletes all finished lessons, marks, notes and code. It cannot be undone.</p><p><button class="y">Delete everything</button> <button class="n">Keep it</button></p></div>'; $('.y').onclick = () => { S = JSON.parse(JSON.stringify({ done: {}, quiz: {}, marks: {}, ans: {}, notes: {}, ch: {}, code: {}, know: {}, save: {}, last: '', plan: null, theme: S.theme })); save(); $('.wq').innerHTML = ''; toast('Progress deleted.'); }; $('.n').onclick = () => { $('.wq').innerHTML = ''; }; };
  }

  /* ---------- report a mistake ---------- */
  let seen = { t: 'Home', h: '#/' };   /* the page the reader came from */
  function report() {
    const from = seen, mail = SITE.reportEmail;
    main.innerHTML = `<div class="prose"><h1>Report a mistake</h1><p class="lede">A wrong answer, an unclear sentence or a broken button: every report makes the site better for the next student.</p>
      <form><p>Page: <b>${esc(from.t)}</b></p><label for="rw"><b>What is wrong?</b></label><textarea id="rw" rows="6" style="width:100%" maxlength="3000" required placeholder="For example: step 2 says 17 % 5 is 3, but it should be 2."></textarea>
      <p class="soft">Reports on GitHub are public, so leave out private details. GitHub asks you to sign in with a free account.${mail ? ' Email needs no account.' : ' No account? Copy the report and send it to the person who shared this site with you.'}</p>
      <div class="row"><button class="primary" value="gh">Continue on GitHub</button>${mail ? '<button value="mail">Send by email</button>' : ''}<button value="copy">Copy the report</button><a class="btn" href="${esc(from.h)}">Cancel</a></div></form></div>`;
    $('form').onsubmit = e => {
      e.preventDefault(); const how = e.submitter ? e.submitter.value : 'gh', title = 'Mistake: ' + from.t, body = `Page: ${from.t}\nAddress: ${location.protocol === 'file:' ? from.h : location.href.split('#')[0] + from.h}\n\n${$('#rw').value.trim()}`, q = encodeURIComponent;
      if (how === 'copy') copy(title + '\n' + body);
      else if (how === 'mail') location.href = `mailto:${mail}?subject=${q(title)}&body=${q(body)}`;
      else window.open(`https://github.com/${SITE.repo}/issues/new?title=${q(title)}&body=${q(body)}`, '_blank', 'noopener');
    };
  }

  /* ---------- search ---------- */
  let idx; const index = () => idx || (idx = [...C.flatMap(c => [{ t: c.title, x: c.summary, u: url(c), k: 'Course' }, ...c.lessons.map(l => ({ t: l.title, x: plain(l.html), u: url(c, l), k: c.title })), ...c.tasks.map(t => ({ t: t.title, x: plain(t.q), u: url(c) + '/tasks', k: c.title + ', task' }))]), ...GLOSSARY.map(g => ({ t: g[0], x: g[1], u: url(byId[g[2]]), k: 'Word list' })), ...CHALLENGES.map(c => ({ t: c.title, x: plain(c.text), u: '#/challenges/' + c.id, k: 'Challenge' })), ...TOOLS.map(t => ({ t: t.title, x: t.about, u: '#/tools/' + t.id, k: 'Simulator' })), ...SHEETS.map(s => ({ t: s.title, x: plain(s.html), u: '#/sheets/' + s.id, k: 'Reference sheet' }))]);
  function search(q) {
    const w = q.toLowerCase().split(/\s+/).filter(Boolean), r = index().map(d => { const t = d.t.toLowerCase(), x = d.x.toLowerCase(); let s = 0; for (const a of w) { const n = t.includes(a) ? 30 : 0, m = Math.min(12, x.split(a).length - 1); if (!n && !m) return null; s += n + m; } if (t.startsWith(q.toLowerCase())) s += 15; return { d, s }; }).filter(Boolean).sort((a, b) => b.s - a.s).slice(0, 40);
    const snip = x => { const i = Math.max(0, x.toLowerCase().indexOf(w[0]) - 60), s = x.slice(i, i + 190); return (i ? '…' : '') + esc(s) + (i + 190 < x.length ? '…' : ''); };
    main.innerHTML = `<h1>Results for “${esc(q)}”</h1>${r.length ? `<ul class="list">${r.map(({ d }) => `<li><div><h3><a href="${d.u}">${esc(d.t)}</a></h3><p>${snip(d.x)}</p></div><span class="soft">${esc(d.k)}</span></li>`).join('')}</ul>` : '<p>Nothing matched every word. Try one word, such as "recursion" or "subnet".</p>'}`;
  }

  /* ---------- router ---------- */
  function route() {
    clean.forEach(f => f()); clean = []; let p; try { p = decodeURIComponent(location.hash.slice(2)).split('/'); } catch (e) { p = ['']; } const [a, b, d] = p, c = byId[b]; let ok = true;
    const simple = { '': home, courses, exam, downloads, more, glossary, flashcards, resources, roadmap, saved, study, help, report };
    if (a === 'course' && c) { const l = c.lessons.find(x => x.id === d); if (!d) course(c); else if (d === 'tasks') tasks(c); else if (d === 'quiz') quiz(c); else if (l) lesson(c, l); else ok = false; }
    else if (a === 'lab') lab(b); else if (a === 'search') search(p.slice(1).join('/'));
    else if (a === 'tools') { const t = TOOLS.find(x => x.id === b); b ? t ? tool(t) : ok = false : tools(); }
    else if (a === 'challenges') { const x = CHALLENGES.find(q => q.id === b); b ? x ? challenge(x) : ok = false : challenges(); }
    else if (a === 'sheets' && SHEETS.some(s => s.id === b)) sheet(SHEETS.find(s => s.id === b));
    else if (Object.hasOwn(simple, a || '')) simple[a || '']();
    else ok = false;
    if (!ok) main.innerHTML = '<h1>That page does not exist</h1><p>The address may be mistyped. Use the search box, or <a href="#/courses">choose a course</a>.</p>';
    const h = $('h1'); document.title = (a && h ? h.textContent + ' | ' : '') + 'Nibble: learn computer science free';
    if (a !== 'report') seen = { t: a && h ? (c ? c.title + ', ' : '') + h.textContent : 'Home', h: location.hash || '#/' };
    const top = { course: 'courses', sheets: 'downloads', glossary: 'more', flashcards: 'more', resources: 'more', roadmap: 'more', saved: 'more', study: 'more', help: 'more' }[a] || a;
    document.querySelectorAll('#nav a').forEach(x => x.getAttribute('href') === '#/' + top ? x.setAttribute('aria-current', 'page') : x.removeAttribute('aria-current'));
    document.getElementById('nav').classList.remove('open'); document.getElementById('menuBtn').setAttribute('aria-expanded', 'false'); window.scrollTo(0, 0);
  }
  addEventListener('hashchange', () => { route(); main.focus({ preventScroll: true }); });

  /* pressing a link to the page you are already on opens it again from the start */
  addEventListener('click', e => { const a = e.target.closest && e.target.closest('a[href^="#/"]'); if (a && a.getAttribute('href') === location.hash) route(); });

  /* ---------- top bar ---------- */
  const tb = document.getElementById('themeBtn'), theme = () => { document.documentElement.dataset.theme = S.theme || 'light'; tb.textContent = S.theme === 'dark' ? 'Light' : 'Dark'; tb.setAttribute('aria-label', `Switch to ${S.theme === 'dark' ? 'light' : 'dark'} colours`); };
  tb.onclick = () => { S.theme = S.theme === 'dark' ? 'light' : 'dark'; save(); theme(); };
  document.getElementById('menuBtn').onclick = e => { const o = document.getElementById('nav').classList.toggle('open'); e.target.setAttribute('aria-expanded', o); };
  document.getElementById('searchForm').onsubmit = e => { e.preventDefault(); const q = document.getElementById('search').value.trim(); if (q) location.hash = '#/search/' + encodeURIComponent(q); };
  document.querySelector('.skip').onclick = e => { e.preventDefault(); main.focus(); };
  addEventListener('keydown', e => { if (e.key === '/' && !/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName)) { e.preventDefault(); document.getElementById('search').focus(); } });
  theme(); route();
})();
