/*
  diagram.js - draws the lesson diagrams from short text descriptions.

  ```diagram Caption goes here
  size 600 200
  box   id x y "Text"  tone          box, round, circle, diamond, cyl, plain
  edge  from to "label" dash both none curve=30 red
  cells x y "7|2|9" w=44 h=36 on=0,2 labels="0|1|2" id=arr
  group x y w h "Label"
  text  x y "words" small bold left
  line  x1 y1 x2 y2 dash arrow tone
  axes  x y w h xmin xmax ymin ymax "x label" "y label"
  plot  "x*x-2" from to tone          (after axes; JavaScript expression in x)
  dot   x y "label"                   (after axes; uses axis units)
  ```
  x and y are the CENTRE of a shape. Tones: a (green), b (orange), c (grey).
*/
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
let uid = 0;
function toks(l) { return [...l.matchAll(/([\w]+="[^"]*")|"((?:[^"\\]|\\.)*)"|(\S+)/g)].map(m => m[1] !== undefined ? { v: m[1].replace(/"/g, '') } : m[2] !== undefined ? { q: 1, v: m[2].replace(/\\"/g, '"') } : { v: m[3] }); }
const clean = v => +v.toFixed(1);
function label(x, y, txt, cls = '', lh = 17) {
  const ls = txt.split('\\n'), y0 = y - (ls.length - 1) * lh / 2 + 5;
  return `<text class="${cls}" x="${clean(x)}" y="${clean(y0)}">` + ls.map((t, i) => `<tspan x="${clean(x)}" ${i ? `dy="${lh}"` : ''}>${esc(t)}</tspan>`).join('') + '</text>';
}
function diagram(src, caption, err) {
  const id = 'd' + (++uid), N = {}; let W = 600, H = 200, groups = '', shapes = '', edges = '', top = '', ax = null;
  const tone = o => ['a', 'b', 'c'].find(t => o.includes(t)) || '';
  const lines = src.split('\n').filter(l => l.trim());
  const deferred = [];
  for (const l of lines) {
    const t = toks(l), k = t[0].v, a = t.slice(1), opt = a.map(x => x.q ? '' : x.v), kv = {}; a.forEach(x => { const m = !x.q && x.v.match(/^(\w+)=(.*)$/); if (m) kv[m[1]] = m[2]; });
    const strs = a.filter(x => x.q).map(x => x.v);
    if (k === 'size') { W = +a[0].v; H = +a[1].v; }
    else if (['box', 'round', 'circle', 'diamond', 'cyl', 'plain'].includes(k)) {
      const n = a[0].v, x = +a[1].v, y = +a[2].v, txt = strs[0] ?? n, ls = txt.split('\\n');
      if (isNaN(x) || isNaN(y)) { err('bad position: ' + l); continue; }
      const tw = Math.max(...ls.map(s => s.length)) * 7.4;
      let w = +(kv.w || Math.max(44, tw + 24)), h = +(kv.h || ls.length * 17 + 19);
      if (k === 'circle') { w = h = +(kv.w || Math.max(42, tw + 18)); }
      if (k === 'diamond') { w = kv.w ? +kv.w : tw * 1.45 + 40; h = kv.h ? +kv.h : ls.length * 26 + 34; }
      if (k === 'cyl') h += kv.h ? 0 : 16;
      N[n] = { x, y, w, h, k };
      if (x - w / 2 < -1 || x + w / 2 > W + 1 || y - h / 2 < -1 || y + h / 2 > H + 1) err(`"${txt}" runs off the edge (${W}x${H}): x ${clean(x - w / 2)}..${clean(x + w / 2)} y ${clean(y - h / 2)}..${clean(y + h / 2)} in "${caption}"`);
      for (const [m, o] of Object.entries(N)) if (m !== n && Math.abs(o.x - x) < (o.w + w) / 2 - 1 && Math.abs(o.y - y) < (o.h + h) / 2 - 1) err(`"${m}" overlaps "${n}" in "${caption}"`);
      const c = `class="sh ${tone(opt.slice(3))}"`;
      if (k === 'box') shapes += `<rect ${c} x="${clean(x - w / 2)}" y="${clean(y - h / 2)}" width="${clean(w)}" height="${h}" rx="3"/>`;
      if (k === 'round') shapes += `<rect ${c} x="${clean(x - w / 2)}" y="${clean(y - h / 2)}" width="${clean(w)}" height="${h}" rx="${h / 2}"/>`;
      if (k === 'circle') shapes += `<circle ${c} cx="${x}" cy="${y}" r="${clean(w / 2)}"/>`;
      if (k === 'diamond') shapes += `<path ${c} d="M${x} ${y - h / 2}L${clean(x + w / 2)} ${y}L${x} ${y + h / 2}L${clean(x - w / 2)} ${y}Z"/>`;
      if (k === 'cyl') { const l = clean(x - w / 2), r = clean(x + w / 2), tY = y - h / 2 + 7, bY = y + h / 2 - 7; shapes += `<path ${c} d="M${l} ${tY}A${clean(w / 2)} 7 0 0 1 ${r} ${tY}V${bY}A${clean(w / 2)} 7 0 0 1 ${l} ${bY}Z"/><path ${c} style="fill:none" d="M${l} ${tY}A${clean(w / 2)} 7 0 0 0 ${r} ${tY}"/>`; }
      top += label(x, y + (k === 'cyl' ? 4 : 0), txt);
    }
    else if (k === 'cells') {
      const x = +a[0].v, y = +a[1].v, vals = strs[0].split('|'), w = +(kv.w || 44), h = +(kv.h || 36), on = (kv.on || '').split(',').filter(Boolean).map(Number), on2 = (kv.on2 || '').split(',').filter(Boolean).map(Number), lab = kv.labels ? kv.labels.split('|') : null;
      if (x + w * vals.length > W + 1) err(`cells run off the edge in "${caption}"`);
      if (kv.id) N[kv.id] = { x: x + w * vals.length / 2, y: y + h / 2, w: w * vals.length, h, k: 'box' };
      vals.forEach((v, i) => {
        if (v.length * 7.4 > w - 2) err(`cell "${v}" too narrow in "${caption}"`);
        if (kv.id) N[kv.id + i] = { x: x + w * i + w / 2, y: y + h / 2, w, h, k: 'box' };
        shapes += `<rect class="sh ${on.includes(i) ? 'a' : on2.includes(i) ? 'b' : ''}" x="${x + w * i}" y="${y}" width="${w}" height="${h}"/>`; top += label(x + w * i + w / 2, y + h / 2, v);
        if (lab && lab[i]) top += label(x + w * i + w / 2, y + h + 12, lab[i], 'sm');
      });
    }
    else if (k === 'group') { const [x, y, w, h] = a.slice(0, 4).map(v => +v.v); groups += `<rect class="grp" x="${x}" y="${y}" width="${w}" height="${h}" rx="4"/>`; if (strs[0]) top += label(x + 10, y + 15, strs[0], 'sm left'); }
    else if (k === 'text') top += label(+a[0].v, +a[1].v, strs[0], (opt.includes('small') ? 'sm ' : '') + (opt.includes('bold') ? 'bd ' : '') + (opt.includes('left') ? 'left' : ''));
    else if (k === 'line') { const [x1, y1, x2, y2] = a.slice(0, 4).map(v => +v.v); edges += `<path class="ed ${opt.includes('dash') ? 'dash' : ''} ${tone(opt.slice(4))}" d="M${x1} ${y1}L${x2} ${y2}" ${opt.includes('arrow') ? `marker-end="url(#${id}e)"` : ''}/>`; }
    else if (k === 'axes') {
      const [x, y, w, h, x0, x1, y0, y1] = a.slice(0, 8).map(v => +v.v);
      ax = { X: v => x + (v - x0) / (x1 - x0) * w, Y: v => y + h - (v - y0) / (y1 - y0) * h, y0, y1 };
      const oy = y0 <= 0 && y1 >= 0 ? ax.Y(0) : y + h, ox = x0 <= 0 && x1 >= 0 ? ax.X(0) : x;
      edges += `<path class="ed" d="M${x} ${clean(oy)}H${x + w + 8}" marker-end="url(#${id}e)"/><path class="ed" d="M${clean(ox)} ${y + h}V${y - 8}" marker-end="url(#${id}e)"/>`;
      if (strs[0]) top += label(x + w - 4, y + h + 16, strs[0], 'sm'); if (strs[1]) top += label(ox + 8, y - 6, strs[1], 'sm left');
    }
    else if (k === 'plot') {
      const f = new Function('x', 'return ' + strs[0]), [p, q] = [+a[1].v, +a[2].v]; let d = '', pen = false;
      for (let i = 0; i <= 120; i++) { const x = p + (q - p) * i / 120, y = f(x); if (!(y >= ax.y0 - 1e-9 && y <= ax.y1 + 1e-9)) { pen = false; continue; } d += `${pen ? 'L' : 'M'}${clean(ax.X(x))} ${clean(ax.Y(y))}`; pen = true; }
      edges += `<path class="pl ${tone(opt.slice(3))} ${opt.includes('dash') ? 'dash' : ''}" d="${d}"/>`;
    }
    else if (k === 'dot') { const x = ax.X(+a[0].v), y = ax.Y(+a[1].v); top += `<circle class="dt" cx="${clean(x)}" cy="${clean(y)}" r="4.5"/>`; if (strs[0]) top += label(x + (+kv.dx || 9), y + (+kv.dy || -12), strs[0], 'sm left'); }
    else if (k === 'edge') deferred.push([a, opt, kv, strs]);
    else err(`unknown word "${k}" in "${caption}"`);
  }
  for (const [a, opt, kv, strs] of deferred) {
    const A = N[a[0].v], B = N[a[1].v]; if (!A || !B) { err(`edge ${a[0].v} -> ${a[1].v}: unknown shape in "${caption}"`); continue; }
    const cv = +(kv.curve || 0), mx = (A.x + B.x) / 2, my = (A.y + B.y) / 2, dx = B.x - A.x, dy = B.y - A.y, len = Math.hypot(dx, dy) || 1;
    const o = opt.slice(2), mk = o.includes('none') ? '' : `marker-end="url(#${id}e)"`, mb = o.includes('both') ? `marker-start="url(#${id}s)"` : '', cls = `class="ed ${o.includes('dash') ? 'dash' : ''} ${tone(o)}"`;
    const clip = (n, tx, ty) => { const ux = tx - n.x, uy = ty - n.y, l = Math.hypot(ux, uy) || 1; let s; if (n.k === 'circle') s = n.w / 2 / l; else if (n.k === 'diamond') s = 1 / (Math.abs(ux) / (n.w / 2) + Math.abs(uy) / (n.h / 2)); else s = Math.min(ux ? n.w / 2 / Math.abs(ux) : 1e9, uy ? n.h / 2 / Math.abs(uy) : 1e9); s = Math.min(s + 2 / l, 1); return [n.x + ux * s, n.y + uy * s]; };
    if (A === B) { const x = A.x, y = A.y - A.h / 2; edges += `<path ${cls} d="M${x - 10} ${y + 3}C${x - 28} ${y - 34} ${x + 28} ${y - 34} ${x + 10} ${y + 1}" ${mk}/>`; if (strs[0]) top += label(x, y - 34, strs[0], 'sm el'); continue; }
    const cx = mx - dy / len * cv * 2, cy = my + dx / len * cv * 2;
    const p = clip(A, cv ? cx : B.x, cv ? cy : B.y), q = clip(B, cv ? cx : A.x, cv ? cy : A.y);
    edges += `<path ${cls} d="M${clean(p[0])} ${clean(p[1])}${cv ? `Q${clean(cx)} ${clean(cy)} ` : 'L'}${clean(q[0])} ${clean(q[1])}" ${mk} ${mb}/>`;
    if (strs[0]) { const lx = cv ? (p[0] + 2 * cx + q[0]) / 4 : (p[0] + q[0]) / 2, ly = cv ? (p[1] + 2 * cy + q[1]) / 4 : (p[1] + q[1]) / 2; top += label(lx, ly, strs[0], 'sm el', 14); }
  }
  const mkr = (s, o) => `<marker id="${id}${s}" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="8" markerHeight="8" orient="${o}"><path class="mk" d="M0 0L8 4L0 8Z"/></marker>`;
  return `<figure class="dia"><div class="dia-in"><svg viewBox="0 0 ${W} ${H}" style="max-width:${W}px" role="img" aria-label="${esc(caption)}"><defs>${mkr('e', 'auto')}${mkr('s', 'auto-start-reverse')}</defs>${groups}${shapes}${edges}${top}</svg></div><figcaption>${esc(caption)}</figcaption></figure>`;
}
module.exports = { diagram };
