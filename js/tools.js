/* tools.js - the interactive simulators. Each one is { id, title, about, course, draw(el) }. */
window.TOOLS = (function () {
  const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  const $ = (el, s) => el.querySelector(s);
  const table = (head, rows, cls = '') => `<div class="table"><table class="${cls}"><thead><tr>${head.map(h => `<th>${h}</th>`).join('')}</tr></thead><tbody>${rows.map(r => `<tr>${r.map(c => String(c).startsWith('<td') ? c : `<td>${c}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
  const live = (el, fn) => { const go = () => { const o = $(el, '.o'); try { o.innerHTML = fn(); } catch (e) { o.innerHTML = `<p class="fail">${esc(e.message)}</p>`; } }; el.addEventListener('input', go); go(); return go; };
  const nums = s => { const a = s.split(/[\s,]+/).filter(Boolean).map(Number); if (a.some(isNaN)) throw Error('Use numbers separated by spaces or commas.'); return a; };

  /* a small expression reader shared by the truth table and the root finder */
  function parser(src, spec) {
    const t = []; let re = spec.tokens, m, p = 0; const s = src.trim(); re.lastIndex = 0;
    while (p < s.length) { re.lastIndex = p; m = re.exec(s); if (!m || m.index !== p) throw Error(`I do not understand "${s.slice(p, p + 6)}".`); if (m[0].trim()) t.push(m[0].trim()); p = re.lastIndex; }
    let i = 0; const peek = () => t[i], eat = x => { if (t[i] !== x) throw Error(t[i] === undefined ? `Something is missing at the end (expected "${x}").` : `Expected "${x}" but found "${t[i]}".`); i++; };
    const r = spec.parse({ peek, next: () => t[i++], eat }); if (i < t.length) throw Error(`Unexpected "${t[i]}".`); return r;
  }
  function logic(src) {
    const vars = new Set(), norm = { '¬': '!', '~': '!', not: '!', '∧': '&', and: '&', '&&': '&', '∨': '|', or: '|', '||': '|', '+': '|', xor: '^', '⊕': '^', '->': '>', '=>': '>', '→': '>', '<->': '=', '<=>': '=', '↔': '=', '==': '=' };
    const n = x => x === undefined ? x : norm[x.toLowerCase()] || x;
    const f = parser(src, { tokens: /\s*(<->|<=>|->|=>|&&|\|\||==|[A-Za-z]+|[()!~¬&∧|∨+^⊕→↔01])\s*/g, parse(k) {
      const bin = (sub, op, fn) => () => { let a = sub(); while (n(k.peek()) === op) { k.next(); const l = a, r = sub(); a = e => fn(l(e), r(e)); } return a; };
      const atom = () => { const x = k.next(), y = n(x); if (y === '!') { const a = atom(); return e => !a(e); } if (y === '(') { const a = iff(); k.eat(')'); return a; } if (y === '0' || y === '1') return () => y === '1'; if (x && /^[A-Za-z]$/.test(x)) { vars.add(x); return e => e[x]; } throw Error(x ? `"${x}" is not expected here. Use single letters for variables.` : 'The expression is not finished.'); };
      const and = bin(atom, '&', (a, b) => a && b), xor = bin(and, '^', (a, b) => a !== b), or = bin(xor, '|', (a, b) => a || b);
      const imp = () => { const a = or(); if (n(k.peek()) === '>') { k.next(); const b = imp(); return e => !a(e) || b(e); } return a; };
      const iff = bin(imp, '=', (a, b) => a === b); return iff();
    } });
    return { f, vars };
  }
  function maths(src) {
    const F = { sin: Math.sin, cos: Math.cos, tan: Math.tan, exp: Math.exp, ln: Math.log, log: Math.log10, sqrt: Math.sqrt, abs: Math.abs };
    return parser(src.replace(/−/g, '-').replace(/\*\*/g, '^'), { tokens: /\s*(\d+\.?\d*|\.\d+|[A-Za-z]+|[-+*/^()])\s*/g, parse(k) {
      const starts = x => x !== undefined && /^[\d.A-Za-z(]/.test(x);
      const atom = () => { const x = k.next(); if (x === '(') { const a = sum(); k.eat(')'); return a; } if (/^[\d.]/.test(x || '')) return () => +x; if (x === 'x') return v => v; if (x === 'e') return () => Math.E; if (x === 'pi') return () => Math.PI; if (F[x]) { k.eat('('); const a = sum(); k.eat(')'); return v => F[x](a(v)); } throw Error(x ? `"${x}" is not expected here.` : 'The equation is not finished.'); };
      const pow = () => { const a = atom(); if (k.peek() === '^') { k.next(); const b = un(); return v => Math.pow(a(v), b(v)); } return a; };
      const un = () => { if (k.peek() === '-') { k.next(); const a = un(); return v => -a(v); } if (k.peek() === '+') k.next(); return pow(); };
      const mul = () => { let a = un(); for (;;) { const o = k.peek(), l = a; if (o === '*' || o === '/') { k.next(); const r = un(); a = o === '*' ? v => l(v) * r(v) : v => l(v) / r(v); } else if (starts(o)) { const r = pow(); a = v => l(v) * r(v); } else return a; } };
      const sum = () => { let a = mul(); while (k.peek() === '+' || k.peek() === '-') { const o = k.next(), l = a, r = mul(); a = o === '+' ? v => l(v) + r(v) : v => l(v) - r(v); } return a; };
      return sum();
    } });
  }

  /* ---------- sorting ---------- */
  function sortFrames(kind, input) {
    const a = input.slice(), F = [], done = new Set(), snap = (hi, msg) => F.push({ a: a.slice(), hi, ok: [...done], msg }), sw = (i, j) => { [a[i], a[j]] = [a[j], a[i]]; }, n = a.length;
    snap([], 'Starting list.');
    if (kind === 'Bubble') for (let i = n - 1; i > 0; i--) { let s = false; for (let j = 0; j < i; j++) { const big = a[j] > a[j + 1]; snap([j, j + 1], `Compare ${a[j]} and ${a[j + 1]}. ${big ? 'Wrong order, so swap.' : 'Right order, leave them.'}`); if (big) { sw(j, j + 1); s = true; snap([j, j + 1], 'Swapped.'); } } done.add(i); snap([i], `${a[i]} is in its final place.`); if (!s) { snap([], 'No swaps in this pass, so the list is sorted.'); break; } }
    if (kind === 'Selection') for (let i = 0; i < n - 1; i++) { let m = i; for (let j = i + 1; j < n; j++) { snap([m, j], `Smallest so far is ${a[m]}. Compare with ${a[j]}.`); if (a[j] < a[m]) m = j; } sw(i, m); done.add(i); snap([i], `Put ${a[i]} in position ${i}.`); }
    if (kind === 'Insertion') for (let i = 1; i < n; i++) { let j = i; snap([i], `Take ${a[i]} and slide it left to where it fits.`); while (j > 0 && a[j - 1] > a[j]) { sw(j, j - 1); j--; snap([j], `${a[j]} moves past ${a[j + 1]}.`); } snap([j], `${a[j]} fits here. The first ${i + 1} items are in order.`); }
    if (kind === 'Merge') { const ms = (l, r) => { if (r - l < 2) return; const m = (l + r) >> 1; ms(l, m); ms(m, r); const L = a.slice(l, m), R = a.slice(m, r); snap([...Array(r - l).keys()].map(x => x + l), `Merge [${L}] with [${R}].`); let i = 0, j = 0, k = l; while (i < L.length || j < R.length) a[k++] = j >= R.length || (i < L.length && L[i] <= R[j]) ? L[i++] : R[j++]; snap([...Array(r - l).keys()].map(x => x + l), `Merged into [${a.slice(l, r)}].`); }; ms(0, n); }
    if (kind === 'Quick') { const qs = (l, r) => { if (l > r) return; if (l === r) { done.add(l); return; } const p = a[r]; let i = l; snap([r], `Pivot is ${p}, the last item of this part.`); for (let j = l; j < r; j++) { const s = a[j] < p; snap([j, r], `${a[j]} is ${s ? 'smaller than the pivot, so it goes left.' : 'not smaller, so it stays right.'}`); if (s) { sw(i, j); i++; } } sw(i, r); done.add(i); snap([i], `Pivot ${p} is now in its final place.`); qs(l, i - 1); qs(i + 1, r); }; qs(0, n - 1); }
    a.forEach((_, i) => done.add(i)); snap([], 'Sorted.'); return F;
  }
  function sorting(el) {
    el.innerHTML = `<div class="fields"><label>Numbers (2 to 14)<input class="n" value="38 27 43 3 9 82 10" size="28"></label><label>Algorithm<select class="k">${['Bubble', 'Selection', 'Insertion', 'Merge', 'Quick'].map(k => `<option>${k}</option>`).join('')}</select></label><button class="rnd">Random numbers</button></div>
      <div class="bars" aria-hidden="true"></div><p class="msg" aria-live="polite"></p><div class="row"><button class="b">Back</button><button class="f primary">Next step</button><button class="p">Play</button><span class="soft c"></span></div>`;
    let F = [], i = 0, t = null;
    const show = () => { const f = F[i], mx = Math.max(...f.a.map(Math.abs), 1); $(el, '.bars').innerHTML = f.a.map((v, j) => `<div class="${f.hi.includes(j) ? 'hi' : f.ok.includes(j) ? 'ok' : ''}" style="height:${12 + 88 * Math.max(v, 0) / mx}%">${v}</div>`).join(''); $(el, '.msg').textContent = f.msg; $(el, '.c').textContent = `Step ${i + 1} of ${F.length}`; $(el, '.b').disabled = !i; $(el, '.f').disabled = i === F.length - 1; };
    const stop = () => { clearInterval(t); t = null; const p = $(el, '.p'); if (p) p.textContent = 'Play'; };
    const make = () => { stop(); try { const a = nums($(el, '.n').value); if (a.length < 2 || a.length > 14) throw Error('Enter between 2 and 14 numbers.'); F = sortFrames($(el, '.k').value, a); i = 0; show(); } catch (e) { $(el, '.msg').textContent = e.message; } };
    $(el, '.n').oninput = make; $(el, '.k').onchange = make; $(el, '.rnd').onclick = () => { $(el, '.n').value = Array.from({ length: 9 }, () => 1 + Math.floor(Math.random() * 99)).join(' '); make(); };
    $(el, '.f').onclick = () => { stop(); if (i < F.length - 1) i++; show(); }; $(el, '.b').onclick = () => { stop(); if (i) i--; show(); };
    $(el, '.p').onclick = () => { if (t) return stop(); if (i === F.length - 1) i = 0; $(el, '.p').textContent = 'Pause'; t = setInterval(() => { if (!el.isConnected || i >= F.length - 1) return stop(); i++; show(); }, 650); };
    make();
  }

  /* ---------- number converter ---------- */
  function numbers(el) {
    el.innerHTML = `<div class="fields"><label>Value<input class="v" value="-37"></label><label>It is written in<select class="b"><option value="10">Decimal</option><option value="2">Binary</option><option value="16">Hexadecimal</option><option value="8">Octal</option></select></label><label>Bits<select class="w"><option>8</option><option>16</option><option>32</option></select></label></div><div class="o"></div>`;
    live(el, () => {
      const s = $(el, '.v').value.trim().replace(/^0[xb]/i, '').replace(/\s/g, ''), b = +$(el, '.b').value, w = +$(el, '.w').value, ok = { 10: /^-?\d+$/, 2: /^-?[01]+$/, 16: /^-?[0-9a-f]+$/i, 8: /^-?[0-7]+$/ }[b];
      if (!ok.test(s)) throw Error('That is not a valid number in this base.');
      const n = parseInt(s, b), a = Math.abs(n); if (a > 2 ** 40) throw Error('Please use a smaller number.');
      const steps = []; let q = a; do { steps.push([`${q} ÷ 2`, Math.floor(q / 2), q % 2]); q = Math.floor(q / 2); } while (q);
      const lo = -(2 ** (w - 1)), hi = 2 ** (w - 1) - 1, grp = x => x.replace(/(.{4})(?=.)/g, '$1 '), pad = a.toString(2).padStart(w, '0');
      let two; if (n < lo || n > hi) two = `<p>${n} does not fit in ${w} bits. The range is ${lo} to ${hi}.</p>`;
      else if (n >= 0) two = `<p>${n} is not negative, so its ${w}-bit pattern is simply <code>${grp(pad)}</code>.</p>`;
      else { const fl = [...pad].map(c => c === '0' ? 1 : 0).join(''), r = (2 ** w + n).toString(2); two = `<ol><li>${a} in ${w} bits: <code>${grp(pad)}</code></li><li>Flip every bit: <code>${grp(fl)}</code></li><li>Add 1: <code>${grp(r)}</code> which is hex <code>${(2 ** w + n).toString(16).toUpperCase()}</code></li></ol>`; }
      const sg = n < 0 ? '−' : '';
      return table(['Base', 'Value'], [['Decimal', n], ['Binary', `<code>${sg}${a.toString(2)}</code>`], ['Hexadecimal', `<code>${sg}${a.toString(16).toUpperCase()}</code>`], ['Octal', `<code>${sg}${a.toString(8)}</code>`]]) + `<h3>Stored in ${w} bits (two's complement)</h3>${two}<h3>Working for ${a} to binary</h3>${table(['Divide', 'Result', 'Remainder'], steps)}<p>Read the remainders from bottom to top: <code>${a.toString(2)}</code></p>`;
    });
  }

  /* ---------- truth tables ---------- */
  function truth(el) {
    el.innerHTML = `<div class="fields"><label>Expression<input class="a" value="p -> q" size="26"></label><label>Compare with (optional)<input class="b" value="!q -> !p" size="26"></label></div><p class="soft">Use single letters with <code>!</code> <code>&amp;</code> <code>|</code> <code>^</code> <code>-&gt;</code> <code>&lt;-&gt;</code>, or the words not, and, or, xor.</p><div class="o"></div>`;
    live(el, () => {
      const E = [$(el, '.a').value, $(el, '.b').value].filter(s => s.trim()); if (!E.length) throw Error('Type an expression.');
      const P = E.map(logic), vs = [...new Set(P.flatMap(p => [...p.vars]))].sort(); if (vs.length > 5) throw Error('Use at most 5 variables.');
      const rows = [], res = P.map(() => []);
      for (let i = 0; i < 2 ** vs.length; i++) { const env = {}; vs.forEach((v, j) => env[v] = !(i >> (vs.length - 1 - j) & 1)); const r = P.map((p, k) => { const x = !!p.f(env); res[k].push(x); return `<b>${x ? 'T' : 'F'}</b>`; }); rows.push([...vs.map(v => env[v] ? 'T' : 'F'), ...r]); }
      const kind = r => r.every(Boolean) ? 'always true (a tautology)' : r.some(Boolean) ? 'sometimes true (a contingency)' : 'never true (a contradiction)';
      return table([...vs, ...E.map(esc)], rows, 'grid-t') + E.map((e, i) => `<p><code>${esc(e)}</code> is ${kind(res[i])}.</p>`).join('') + (E.length > 1 ? `<p class="${String(res[0]) === String(res[1]) ? 'pass' : 'fail'}">${String(res[0]) === String(res[1]) ? 'Equivalent: the columns match in every row.' : 'Not equivalent: the columns differ in at least one row.'}</p>` : '');
    });
  }

  /* ---------- CPU scheduling ---------- */
  function schedule(P, alg, q) {
    const p = P.map((x, i) => ({ ...x, left: x.burst, i })), G = []; let t = 0, ready = [], cur = null, used = 0; const add = n => { const l = G[G.length - 1]; if (l && l.n === n && !(alg === 'Round robin' && used === 1)) l.e = t + 1; else G.push({ n, s: t, e: t + 1 }); };
    const arrive = () => p.filter(x => x.at === t).forEach(x => ready.push(x)); let guard = 0;
    while (p.some(x => x.left) && guard++ < 2000) {
      arrive();
      if (cur && alg === 'Round robin' && used === q) { ready.push(cur); cur = null; }
      const key = { 'Shortest job first': x => x.burst, 'Shortest remaining time': x => x.left, Priority: x => x.pr }[alg];
      if (cur && alg === 'Shortest remaining time' && ready.some(x => x.left < cur.left)) { ready.push(cur); cur = null; }
      if (!cur && ready.length) { let b = 0; if (key) ready.forEach((x, i) => { const y = ready[b]; if (key(x) < key(y) || (key(x) === key(y) && (x.at < y.at || (x.at === y.at && x.i < y.i)))) b = i; }); cur = ready.splice(b, 1)[0]; used = 0; }
      if (cur) { used++; add(cur.name); cur.left--; if (!cur.left) { cur.fin = t + 1; cur = null; } } else { used = 0; add('idle'); }
      t++;
    }
    return { G, p };
  }
  function scheduling(el) {
    el.innerHTML = `<div class="fields"><label>One process per line: name, arrival, burst, priority<textarea class="d mono" rows="5" cols="32">P1 0 5 2\nP2 1 3 1\nP3 2 1 3</textarea></label><label>Algorithm<select class="k">${['First come, first served', 'Shortest job first', 'Shortest remaining time', 'Round robin', 'Priority'].map(k => `<option>${k}</option>`).join('')}</select></label><label>Quantum (round robin)<input class="q" type="number" min="1" value="2" style="width:7em"></label></div><p class="soft">Priority: a smaller number is more important, and a running process is not interrupted. In round robin, a process that arrives just as a turn ends joins the queue first.</p><div class="o"></div>`;
    live(el, () => {
      const P = $(el, '.d').value.trim().split('\n').filter(l => l.trim()).map((l, i) => { const x = l.trim().split(/[\s,]+/); const o = { name: x[0], at: +x[1], burst: +x[2], pr: +(x[3] || 0) }; if (!Number.isInteger(o.at) || !Number.isInteger(o.burst) || o.at < 0 || o.burst < 1 || isNaN(o.pr)) throw Error(`Line ${i + 1}: write a name, then whole numbers for arrival and burst, such as "P1 0 5".`); return o; });
      if (!P.length) throw Error('Add at least one process.'); if (P.length > 10 || P.reduce((a, x) => a + x.burst, 0) > 120) throw Error('Use at most 10 processes and 120 time units.');
      const q = Math.max(1, Math.floor(+$(el, '.q').value) || 1), { G, p } = schedule(P, $(el, '.k').value, q), names = [...new Set(P.map(x => x.name))], T = p.map(x => x.fin - x.at), W = p.map((x, i) => T[i] - x.burst), av = a => (a.reduce((x, y) => x + y, 0) / a.length).toFixed(2);
      return `<div class="gantt">${G.map((g, i) => `<div class="${g.n === 'idle' ? '' : 'g' + names.indexOf(g.n) % 4}" style="flex-grow:${g.e - g.s}">${esc(g.n)}<span>${g.s}</span>${i === G.length - 1 ? `<span class="end">${g.e}</span>` : ''}</div>`).join('')}</div>` + table(['Process', 'Arrival', 'Burst', 'Finish', 'Turnaround', 'Waiting'], p.map((x, i) => [esc(x.name), x.at, x.burst, x.fin, `${x.fin} − ${x.at} = ${T[i]}`, `${T[i]} − ${x.burst} = ${W[i]}`])) + `<p>Average turnaround <b>${av(T)}</b>. Average waiting <b>${av(W)}</b>.</p>`;
    });
  }

  /* ---------- page replacement ---------- */
  function pageRun(ref, n, alg) {
    const fr = [], cols = []; let faults = 0; const used = {}, came = {};
    ref.forEach((r, t) => { let hit = fr.includes(r); if (!hit) { faults++; if (fr.length < n) fr.push(r); else { let v = 0; const next = x => { const k = ref.indexOf(x, t + 1); return k < 0 ? Infinity : k; }; fr.forEach((x, i) => { const y = fr[v]; if (alg === 'FIFO' ? came[x] < came[y] : alg === 'LRU' ? used[x] < used[y] : next(x) > next(y)) v = i; }); fr[v] = r; } came[r] = t; } used[r] = t; cols.push({ f: fr.slice(), hit }); });
    return { cols, faults };
  }
  function paging(el) {
    el.innerHTML = `<div class="fields"><label>Pages requested, in order<input class="r" value="7 0 1 2 0 3 0 4" size="32"></label><label>Frames<input class="n" type="number" min="1" max="8" value="3" style="width:6em"></label></div><div class="o"></div>`;
    live(el, () => { const r = nums($(el, '.r').value), n = Math.floor(+$(el, '.n').value); if (!r.length || r.length > 40) throw Error('Enter 1 to 40 page numbers.'); if (!(n >= 1 && n <= 8)) throw Error('Use 1 to 8 frames.');
      return ['FIFO', 'LRU', 'Optimal'].map(a => { const { cols, faults } = pageRun(r, n, a); return `<h3>${a}: ${faults} faults, ${r.length - faults} hits</h3>` + table(['Page', ...r], [...Array(n).keys()].map(i => [`Frame ${i + 1}`, ...cols.map(c => c.f[i] === undefined ? '<td></td>' : `<td class="${!c.hit && c.f[i] === r[cols.indexOf(c)] ? 'fault' : ''}">${c.f[i]}</td>`)]), 'grid-t'); }).join('') + '<p class="soft">A shaded cell is a page fault: that page was just loaded.</p>'; });
  }

  /* ---------- subnets ---------- */
  function subnet(el) {
    el.innerHTML = `<div class="fields"><label>Address and prefix<input class="a" value="192.168.10.77/26" size="22"></label></div><div class="o"></div>`;
    live(el, () => { const m = $(el, '.a').value.trim().match(/^(\d+)\.(\d+)\.(\d+)\.(\d+)\/(\d+)$/); if (!m || m.slice(1, 5).some(x => +x > 255) || +m[5] > 32) throw Error('Write it like 192.168.10.77/26.');
      const ip = m.slice(1, 5).reduce((a, x) => a * 256 + +x, 0), p = +m[5], size = 2 ** (32 - p), net = Math.floor(ip / size) * size, bc = net + size - 1, d = x => [24, 16, 8, 0].map(s => Math.floor(x / 2 ** s) % 256).join('.'), b = x => d(x).split('.').map(o => (+o).toString(2).padStart(8, '0')).join('.'), mask = 2 ** 32 - size;
      const hosts = p >= 31 ? (p === 32 ? 1 : 2) : size - 2, o = p ? Math.ceil(p / 8) : 1, bs = 2 ** (8 * o - p);
      return table(['', 'Value', 'Binary'], [['Address', d(ip), `<code>${b(ip)}</code>`], ['Mask', d(mask), `<code>${b(mask)}</code>`], ['Network', `<b>${d(net)}</b>`, `<code>${b(net)}</code>`], ['Broadcast', `<b>${d(bc)}</b>`, `<code>${b(bc)}</code>`]]) + `<p>Usable hosts: <b>${hosts}</b>${p < 31 ? `, from ${d(net + 1)} to ${d(bc - 1)}. That is 2<sup>${32 - p}</sup> − 2.` : p === 31 ? ' (a /31 is allowed for a link between two routers).' : ' (a single address).'}</p>` + (p % 8 ? `<h3>Working</h3><ol><li>The mask changes in part ${o}: ${d(mask).split('.')[o - 1]}.</li><li>Block size = 256 − ${d(mask).split('.')[o - 1]} = ${bs}.</li><li>Part ${o} of the address is ${m[o]}. The multiple of ${bs} at or below it is ${d(net).split('.')[o - 1]}.</li><li>The next network starts at ${+d(net).split('.')[o - 1] + bs}, so the broadcast is one address before it.</li></ol>` : ''); });
  }

  /* ---------- roots ---------- */
  function roots(el) {
    el.innerHTML = `<div class="fields"><label>f(x) =<input class="f" value="x^3 - x - 2" size="24"></label><label>a<input class="a" value="1" size="6"></label><label>b<input class="b" value="2" size="6"></label><label>Newton start<input class="s" value="1.5" size="6"></label></div><p class="soft">You can use + − * / ^, brackets, sin, cos, tan, exp, ln, log, sqrt, abs, pi and e. The slope for Newton is estimated numerically.</p><div class="o"></div>`;
    live(el, () => { const f = maths($(el, '.f').value), [a0, b0, s0] = ['.a', '.b', '.s'].map(c => { const v = parseFloat($(el, c).value); if (isNaN(v)) throw Error('Fill in a, b and the starting value.'); return v; }), g = x => +x.toFixed(7); let h = '', a = a0, b = b0, R = [];
      if (!(f(a) * f(b) <= 0)) h += `<h3>Bisection</h3><p class="fail">f(${a}) = ${g(f(a))} and f(${b}) = ${g(f(b))} do not have opposite signs, so bisection cannot start. Choose a different interval.</p>`;
      else { for (let i = 1; i <= 25; i++) { const m = (a + b) / 2, y = f(m); R.push([i, g(a), g(b), g(m), g(y)]); if (y === 0 || b - a < 2e-6) break; if (f(a) * y <= 0) b = m; else a = m; } h += `<h3>Bisection: ${g((a + b) / 2)}</h3>` + table(['Step', 'a', 'b', 'Middle', 'f(middle)'], R); }
      let x = s0, N = [], ok = false; for (let i = 1; i <= 30; i++) { const y = f(x), d = (f(x + 1e-6) - f(x - 1e-6)) / 2e-6, nx = x - y / d; N.push([i, g(x), g(y), g(d), isFinite(nx) ? g(nx) : 'undefined']); if (!isFinite(nx)) break; if (Math.abs(nx - x) < 1e-8) { ok = true; x = nx; break; } x = nx; }
      h += `<h3>Newton-Raphson: ${ok ? `${g(x)} after ${N.length} steps` : 'did not settle'}</h3>` + (ok ? '' : '<p class="fail">Try a start closer to the root, or check that a root exists.</p>') + table(['Step', 'x', 'f(x)', "f′(x)", 'Next x'], N.slice(0, 15));
      let p = a0, q = b0, S = [], sk = false; for (let i = 1; i <= 30; i++) { const n = q - f(q) * (q - p) / (f(q) - f(p)); S.push([i, g(p), g(q), isFinite(n) ? g(n) : 'undefined']); if (!isFinite(n)) break; if (Math.abs(n - q) < 1e-8) { sk = true; q = n; break; } p = q; q = n; }
      return h + `<h3>Secant: ${sk ? `${g(q)} after ${S.length} steps` : 'did not settle'}</h3>` + table(['Step', 'Previous', 'Current', 'Next'], S.slice(0, 15)); });
  }

  /* ---------- binary search tree ---------- */
  function bst(el) {
    el.innerHTML = `<div class="fields"><label>Insert in this order (up to 20)<input class="n" value="50 30 70 20 40 60 80" size="36"></label></div><div class="o"></div>`;
    live(el, () => { const ks = nums($(el, '.n').value); if (!ks.length || ks.length > 20) throw Error('Enter 1 to 20 numbers.'); let root = null; const dup = [];
      ks.forEach(k => { const n = { k }; if (!root) { root = n; return; } let c = root; for (;;) { if (k === c.k) { dup.push(k); return; } const s = k < c.k ? 'l' : 'r'; if (!c[s]) { c[s] = n; return; } c = c[s]; } });
      let i = 0, H = 0; const place = (n, d) => { if (!n) return; place(n.l, d + 1); n.x = 34 + 50 * i++; n.y = 30 + d * 62; H = Math.max(H, d); place(n.r, d + 1); }; place(root, 0); let s = ''; const dr = n => { [n.l, n.r].forEach(c => { if (c) { s = `<path class="ed" d="M${n.x} ${n.y}L${c.x} ${c.y}"/>` + s; dr(c); } }); s += `<circle class="sh a" cx="${n.x}" cy="${n.y}" r="20"/><text x="${n.x}" y="${n.y + 5}">${n.k}</text>`; }; dr(root);
      const pre = n => n ? [n.k, ...pre(n.l), ...pre(n.r)] : [], ino = n => n ? [...ino(n.l), n.k, ...ino(n.r)] : [], post = n => n ? [...post(n.l), ...post(n.r), n.k] : [], W = 18 + 50 * i, best = Math.floor(Math.log2(i));
      return `<div class="treebox" style="overflow-x:auto"><svg width="${W}" height="${60 + H * 62}" viewBox="0 0 ${W} ${60 + H * 62}" role="img" aria-label="Binary search tree">${s}</svg></div>` + table(['Walk', 'Order'], [['Pre-order', pre(root).join(' ')], ['In-order', ino(root).join(' ')], ['Post-order', post(root).join(' ')]]) + `<p>Height ${H}. The best possible for ${i} nodes is ${best}.${H > best + 2 ? ' This tree is badly balanced. Try inserting the middle values first.' : ''}${dup.length ? ` Repeated values were skipped: ${dup.join(', ')}.` : ''}</p>`; });
  }

  return [
    { id: 'sorting', title: 'Sorting visualiser', about: 'Step through five sorting algorithms on your own numbers.', course: 'dsa', draw: sorting },
    { id: 'tree', title: 'Binary search tree builder', about: 'Insert numbers, see the tree, and read its three traversals.', course: 'dsa', draw: bst },
    { id: 'numbers', title: 'Number converter', about: "Binary, decimal, hexadecimal and two's complement, with working.", course: 'systems', draw: numbers },
    { id: 'truth', title: 'Truth table maker', about: 'Build a table for any formula and test whether two are equivalent.', course: 'discrete', draw: truth },
    { id: 'scheduling', title: 'CPU scheduling simulator', about: 'Gantt charts and waiting times for five algorithms.', course: 'os', draw: scheduling },
    { id: 'paging', title: 'Page replacement simulator', about: 'Compare FIFO, LRU and Optimal on the same requests.', course: 'os', draw: paging },
    { id: 'subnet', title: 'Subnet calculator', about: 'Network, broadcast and host range, with the working shown.', course: 'networks', draw: subnet },
    { id: 'roots', title: 'Root finder', about: 'Compare bisection, Newton and secant on your own equation.', course: 'numerical', draw: roots }
  ];
})();
