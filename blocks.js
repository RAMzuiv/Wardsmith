// Blocks: which line opens a block, which one closes it, and where a line may go. No page, no state: text in, answers out (tools/blocks-test.js).
// Two ways to open: block, loop and if (closed by end), and a bracket left open at the end of its line (closed by a bracket on a later one).
const Blocks = (() => {
  const API = { words: null };   // words: for the page in bytes, a reader that says what each line opens and closes (hex.js)
  const TOK = /"(?:[^"\\]|\\.)*"?|;;.*|\(;|;\)|\(\s*[\w.$]*|\)|[^\s()";]+|;/g;
  // -> { lines, pairs: [{ a, b, kind, els }], open: [{ a, kind }], bad, ind }   a and b are line numbers; ind[i] is how far in line i belongs
  function read(text) {
    const lines = text.split('\n'), words = API.words ? API.words(lines) : lines, pairs = [], st = [], ind = []; let bad = 0, com = 0;
    const deep = () => { let n = 0, last = -1; for (const x of st) if (x.a !== last) { n++; last = x.a; } return n; };
    words.forEach((l, i) => { let lead = true, d = null;
      const pop = kw => { const x = st[st.length - 1]; if (!x || (x.kind !== '(') !== kw) { bad++; return; } st.pop(); if (x.a !== i) pairs.push({ a: x.a, b: i, kind: x.kind, els: x.els }); };
      for (const [w] of l.matchAll(TOK)) {
        if (w === '(;') { com++; continue; } if (w === ';)') { com = Math.max(0, com - 1); continue; } if (com || w.startsWith(';;')) continue;
        if (w === ')') { pop(false); continue; }
        if (w === 'end') { pop(true); continue; }
        if (w === 'else') { const x = st[st.length - 1]; if (!x || x.kind !== 'if' || x.els.length) bad++; else x.els.push(i); if (lead) d = Math.max(0, deep() - 1); lead = false; continue; }
        if (lead) { d = deep(); lead = false; }
        if (w[0] === '(') st.push({ kind: '(', a: i, els: [] });
        else if (w === 'block' || w === 'loop' || w === 'if') st.push({ kind: w, a: i, els: [] });
      }
      ind.push(d === null ? deep() : d); });
    return { lines, words, pairs, open: st, bad: bad + st.length, ind };
  }
  // Every line set in as far as its block says; the caret keeps its place in the line's own words.
  function tidy(text, caret = 0) {
    const R = read(text); let at = 0, c = 0, done = false; const out = [];
    let off = 0;
    R.lines.forEach((l, i) => { const w = l.length - l.trimStart().length, n = ' '.repeat(R.ind[i]) + l.trimStart();
      if (!done && caret <= at + l.length) { c = off + Math.max(0, caret - at - w) + R.ind[i]; done = true; }
      at += l.length + 1; off += n.length + 1; out.push(n); });
    return { text: out.join('\n'), caret: done ? c : off - 1 };
  }
  const shift = (lines, from, to) => { const L = lines.slice(), [x] = L.splice(from, 1); L.splice(to, 0, x); return L; };
  // May line `from` stand at place `to`? An opener stays above its own end, an end below its opener, an else between the two; and no other pair may come apart.
  function may(R, from, to) {
    if (from === to) return true;
    for (const p of R.pairs) {
      if (p.a === from && to > p.b - 1) return false;
      if (p.b === from && to < p.a + 1) return false;
      if (p.els.includes(from) && (to < p.a + 1 || to > p.b - 1)) return false;
    }
    return read(shift(R.lines, from, to).join('\n')).bad <= R.bad;
  }
  // The allowed place nearest to the one asked for.
  function near(R, from, want) { const n = R.lines.length; want = Math.max(0, Math.min(n - 1, want)); const s = want < from ? 1 : -1;
    for (let k = 0; k < n; k++) for (const t of [want + s * k, want - s * k]) if (t >= 0 && t < n && may(R, from, t)) return t; return from; }
  // The next allowed place one way or the other, or -1.
  function step(R, from, d) { for (let t = from + d; t >= 0 && t < R.lines.length; t += d) if (may(R, from, t)) return t; return -1; }
  // Set line `from` down at `to`. An empty line that only kept a block open gives way to it.
  function put(text, from, to) {
    const L = shift(text.split('\n'), from, to); let at = to; const R = read(L.join('\n')), blank = i => L[i] !== undefined && !L[i].trim(), hugs = (a, b) => R.pairs.some(p => p.a === a && p.b === b);
    if (!blank(to)) { if (blank(to - 1) && hugs(to - 2, to + 1)) { L.splice(to - 1, 1); at--; } else if (blank(to + 1) && hugs(to - 1, to + 2)) L.splice(to + 1, 1); }
    const t = L.join('\n'), e = L.slice(0, at + 1).join('\n').length, r = tidy(t, e); return { text: r.text, caret: r.caret, at };
  }
  // Take a line away. A block's opener and its end go together, and what was inside stays.
  function drop(text, i) {
    const R = read(text), own = R.pairs.find(p => p.kind !== '(' && (p.a === i || p.b === i)), gone = new Set([i]);
    if (own && /^(block|loop|if)\b/.test(R.words[own.a].trim()) && /^end(\s+\$\S+)?(\s*;;.*)?$/.test(R.words[own.b].trim())) [own.a, own.b, ...own.els].forEach(k => gone.add(k));
    if (own) for (const k of [...gone]) if (/\S\s+(block|loop|if|end|else)\b/.test(R.words[k].replace(/;;.*/, ''))) { gone.clear(); gone.add(i); break; }   // several things on one line: only the line asked for
    const L = R.lines.filter((_, k) => !gone.has(k)); let at = Math.max(0, Math.min(L.length - 1, i - [...gone].filter(k => k < i).length)); if (!L.length) L.push('');
    const r = tidy(L.join('\n'), L.slice(0, at + 1).join('\n').length); return { text: r.text, caret: r.caret };
  }
  return Object.assign(API, { read, tidy, may, near, step, put, drop, shift });
})();
if (typeof module !== 'undefined') module.exports = Blocks;
