/*
  runner.js - runs student code inside the browser. Nothing is sent to a server.
    Python      Skulpt   (vendor/skulpt.min.js)
    SQL         SQLite   (vendor/sql-asm.js)
    JavaScript  a Web Worker, stopped after 4 seconds
    HTML        a sandboxed frame
*/
window.Runner = (function () {
  const loaded = {};
  function load(src) {
    return loaded[src] || (loaded[src] = new Promise((ok, no) => {
      const s = document.createElement('script'); s.src = src; s.onload = ok;
      s.onerror = () => { delete loaded[src]; no(new Error('Could not load ' + src + '. Keep the vendor folder next to index.html.')); };
      document.head.appendChild(s);
    }));
  }
  const text = t => document.createTextNode(t);
  function fail(out, msg) { const e = document.createElement('span'); e.className = 'err'; e.textContent = msg; out.appendChild(e); }

  async function python(code, write, stdin) {
    await load('vendor/skulpt.min.js'); await load('vendor/skulpt-stdlib.js');
    const lines = (stdin || '').split('\n'); let at = 0;
    Sk.configure({
      output: write, __future__: Sk.python3, execLimit: 8000, yieldLimit: 100,
      read: f => { if (!Sk.builtinFiles || !Sk.builtinFiles.files[f]) throw 'File not found: ' + f; return Sk.builtinFiles.files[f]; },
      inputfun: p => { if (at >= lines.length || (lines.length === 1 && lines[0] === '')) throw new Error('The program called input() but there is no more input. Type it in the input box, one line for each input().'); const v = lines[at++]; write((p || '') + v + '\n'); return v; },
      inputfunTakesPrompt: true
    });
    try { await Sk.misceval.asyncToPromise(() => Sk.importMainWithBody('<stdin>', false, code, true)); }
    catch (e) {
      let m = e && e.toString ? e.toString() : String(e);
      if (/TimeLimitError|time limit/i.test(m)) m = 'Stopped: the program ran for more than 8 seconds. Look for a loop that never ends.';
      throw new Error(m.replace(/ on line (\d+).*$/, ' (line $1)').replace('<stdin>', 'your code').replace(/^ExternalError: (Error: )?/, ''));
    }
  }

  function javascript(code, write) {
    return new Promise((ok, no) => {
      const boot = `const show=v=>typeof v==='string'?v:v===undefined?'undefined':typeof v==='function'?String(v):v instanceof Error?String(v):JSON.stringify(v);
        ['log','info','warn','error'].forEach(k=>console[k]=(...a)=>postMessage({t:a.map(show).join(' ')}));
        let open=0;const st=setTimeout;self.setTimeout=(f,ms,...a)=>{open++;return st(()=>{try{f(...a)}finally{open--;end()}},ms)};
        const end=()=>st(()=>{if(!open)postMessage({done:1})},0);
        self.addEventListener('unhandledrejection',e=>{postMessage({err:String(e.reason)})});
        onmessage=async e=>{try{await (0,eval)('(async()=>{'+e.data+'\\n})()')}catch(x){postMessage({err:String(x)})}end()};`;
      const url = URL.createObjectURL(new Blob([boot], { type: 'text/javascript' })), w = new Worker(url);
      const stop = () => { clearTimeout(t); w.terminate(); URL.revokeObjectURL(url); };
      const t = setTimeout(() => { stop(); no(new Error('Stopped after 4 seconds. Look for a loop that never ends.')); }, 4000);
      w.onmessage = e => { if (e.data.t !== undefined) write(e.data.t + '\n'); if (e.data.err) { stop(); no(new Error(e.data.err)); } if (e.data.done) { stop(); ok(); } };
      w.onerror = e => { stop(); no(new Error(e.message)); };
      w.postMessage(code);
    });
  }

  let SQL = null, db = null;
  async function sqlDb(fresh) {
    await load('vendor/sql-asm.js'); SQL = SQL || await initSqlJs();
    if (fresh === 'new') { const d = new SQL.Database(); d.run(SAMPLE_SQL); return d; }
    if (!db || fresh) { if (db) db.close(); db = new SQL.Database(); db.run(SAMPLE_SQL); }
    return db;
  }
  function sqlTable(r) {
    const d = document.createElement('div'); d.className = 'table'; const t = document.createElement('table'), h = t.createTHead().insertRow();
    r.columns.forEach(c => { const th = document.createElement('th'); th.textContent = c; h.appendChild(th); });
    const b = t.createTBody(); r.values.forEach(v => { const tr = b.insertRow(); v.forEach(x => { tr.insertCell().textContent = x === null ? 'NULL' : x; }); });
    d.appendChild(t); return d;
  }

  /* run code and show the result in the element "out" */
  async function run(lang, code, out, stdin) {
    out.textContent = 'Running…'; await new Promise(r => setTimeout(r, 20));
    let first = true, size = 0;
    const write = t => { if (first) { out.textContent = ''; first = false; } size += t.length; if (size < 60000) out.appendChild(text(t)); };
    try {
      if (lang === 'py') await python(code, write, stdin);
      else if (lang === 'js') await javascript(code, write);
      else if (lang === 'sql') {
        const d = await sqlDb(), res = d.exec(code); first = false; out.textContent = '';
        res.forEach(r => out.appendChild(sqlTable(r)));
        if (!res.length) out.textContent = /^\s*(--.*\n\s*)*select/i.test(code) ? 'No rows matched.' : 'Done. ' + d.getRowsModified() + ' row(s) changed by the last statement.';
      }
      else if (lang === 'html') { first = false; out.textContent = ''; const f = document.createElement('iframe'); f.setAttribute('sandbox', 'allow-scripts allow-forms'); f.title = 'Your page'; f.srcdoc = code; out.appendChild(f); }
      if (first) out.textContent = 'Finished. The program printed nothing.';
    } catch (e) { if (first) out.textContent = ''; fail(out, e.message || String(e)); return false; }
    return true;
  }

  /* check a challenge. Returns { ok, rows: [{ name, ok, got, want }], error } */
  async function check(ch, code) {
    try {
      if (ch.lang === 'py') {
        let buf = ''; const rows = [];
        for (const [call, want] of ch.tests) {
          buf = ''; const mark = '@@R@@';
          try {
            await python(code + `\n\n__got = ${call}\n__want = ${want}\nprint("${mark}" + ("1" if __got == __want and type(__got) == type(__want) else "0") + repr(__got))\n`, t => { buf += t; });
            const i = buf.lastIndexOf(mark); rows.push({ name: call, want, ok: buf[i + mark.length] === '1', got: buf.slice(i + mark.length + 1).trim() });
          } catch (e) { rows.push({ name: call, want, ok: false, got: e.message }); if (/Stopped|SyntaxError|Indentation/i.test(e.message)) return { ok: false, rows, error: e.message }; }
        }
        return { ok: rows.every(r => r.ok), rows };
      }
      const a = await sqlDb('new'), b = await sqlDb('new');
      const got = a.exec(code).pop() || { columns: [], values: [] }, want = b.exec(ch.sol).pop(); a.close(); b.close();
      const k = r => { const v = r.values.map(x => JSON.stringify(x)); return JSON.stringify(ch.ordered ? v : v.sort()); };
      return { ok: got.columns.length === want.columns.length && k(got) === k(want), got: sqlTable(got), want: sqlTable(want), rows: [] };
    } catch (e) { return { ok: false, rows: [], error: e.message || String(e) }; }
  }

  /* make a textarea behave a little like a code editor */
  function editor(ta) {
    ta.spellcheck = false; ta.setAttribute('autocapitalize', 'off'); ta.setAttribute('autocomplete', 'off');
    ta.addEventListener('keydown', e => {
      const s = ta.selectionStart, put = t => { ta.setRangeText(t, ta.selectionStart, ta.selectionEnd, 'end'); ta.dispatchEvent(new Event('input')); };
      if (e.key === 'Tab' && !e.shiftKey && !ta.dataset.esc) { e.preventDefault(); put('    '); }
      else if (e.key === 'Escape') { ta.dataset.esc = 1; return; }
      else if (e.key === 'Enter' && !e.ctrlKey && !e.metaKey) { e.preventDefault(); const line = ta.value.slice(ta.value.lastIndexOf('\n', s - 1) + 1, s); put('\n' + line.match(/^\s*/)[0] + (/[:{]\s*$/.test(line) ? '    ' : '')); }
      if (e.key !== 'Tab') delete ta.dataset.esc;
    });
    return ta;
  }
  return { run, check, editor, resetSql: () => sqlDb(true) };
})();
