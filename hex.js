// The Tongue in bytes (the page opened at #0x). Everything the byte version knows that the word version does not is in this file.
// The page, the seals, the Glass, the strikes and the saves are the same code for both; index.html asks HX where the two part ways.
//
// How a seal is written in bytes
//   one rune to a line, as its real bytes in pairs of figures:   41 3D     6A     28 02 00
//   (01 7F)    at the head of a seal: one more name kept, of kind 7F. The frame counts these lines.
//   [ ... ]    in a whole file: writes its own length first, then what is inside
//   ;; words   are for people
// A seal that begins 00 61 73 6D is a whole file. Any other is the work inside a frame the game writes, just as in words.
(function (G) {
  const Glass = G.Glass || require('./glass.js'), NAME = Glass.NAME, CODE = Glass.CODE, MEM = Glass.MEM;
  const h2 = b => (b & 255).toString(16).toUpperCase().padStart(2, '0'), hex = a => Array.from(a, h2).join(' ');
  const KIND = { 0x7f: 'i32', 0x7e: 'i64', 0x7d: 'f32', 0x7c: 'f64', 0x70: 'funcref', 0x6f: 'externref' }, KB = Object.fromEntries(Object.entries(KIND).map(([k, v]) => [v, +k]));
  // ---------------- numbers ----------------
  const uleb = n => { const o = []; n = Number(n); do { let b = n % 128; n = Math.floor(n / 128); if (n) b |= 128; o.push(b); } while (n); return o; };
  const sleb = v => { v = BigInt(v); const o = []; for (;;) { const b = Number(v & 127n); v >>= 7n; if (v === 0n && !(b & 64) || v === -1n && b & 64) { o.push(b); return o; } o.push(b | 128); } };
  const fbytes = (x, n) => { const d = new DataView(new ArrayBuffer(n)); n === 4 ? d.setFloat32(0, x, true) : d.setFloat64(0, x, true); return [...new Uint8Array(d.buffer)]; };
  // the bytes of a number for the rune that lays it, or null when it does not fit
  function number(c, t) { t = String(t).trim(); if (c === 67 || c === 68) return t !== '' && Number.isFinite(+t) ? fbytes(+t, c === 67 ? 4 : 8) : null;
    if (!/^-?(\d+|0x[0-9a-f]+)$/i.test(t)) return null; let v = t[0] === '-' ? -BigInt(t.slice(1)) : BigInt(t); const w = c === 66 ? 64n : 32n; if (v < -(1n << w - 1n) || v >= 1n << w) return null; return sleb(BigInt.asIntN(Number(w), v)); }

  // ---------------- one rune: how many bytes it takes, and what they say ----------------
  // read(b, p) -> { c, len, need, a, b... } where need says what is missing when the bytes stop too soon
  function rune(b, p = 0) {
    const s = p; let short = false; const u8 = () => { if (p >= b.length) { short = true; return 0; } return b[p++]; };
    const leb = signed => { let r = 0n, sh = 0n, x, k = 0; do { x = u8(); if (short) return 0n; r |= BigInt(x & 127) << sh; sh += 7n; } while (x & 128 && ++k < 10); return signed ? BigInt.asIntN(Number(sh), r) : r; }, u = () => Number(leb());
    let c = u8(), op = 1; if (c === 0xfc) { const x = u(); if (short) return { c: null, len: p - s, op: p - s, short: 'op', fc: true }; c = 0x100 + x; op = p - s; }
    const i = { c, op }; if (NAME[c] === undefined) return { c: null, len: p - s, op, bad: true, byte: b[s] };
    if (c === 2 || c === 3 || c === 4) { const t = b[p]; i.kind = 'shape'; if (t === undefined) short = true; else if (t === 0x40 || KIND[t]) { p++; i.bt = KIND[t] || ''; } else i.type = Number(leb(1)); }
    else if (c === 12 || c === 13) { i.a = u(); i.kind = 'label'; } else if (c === 14) { const n = u(); i.kind = 'labels'; i.v = []; for (let k = 0; k <= n && !short && k < 5000; k++) i.v.push(u()); i.n = n; }
    else if (c === 16 || c === 0xd2) { i.a = u(); i.kind = 'func'; } else if (c === 17) { i.a = u(); i.d = u(); i.kind = 'type'; } else if (c === 28) { const n = u(); i.v = []; for (let k = 0; k < n && !short; k++) i.v.push(KIND[u8()]); i.kind = 'kinds'; }
    else if (c >= 32 && c <= 34) { i.a = u(); i.kind = 'local'; } else if (c === 35 || c === 36) { i.a = u(); i.kind = 'global'; } else if (c === 37 || c === 38 || c === 0x109 || c === 0x10d || c >= 0x10f && c <= 0x111) { i.a = u(); i.kind = 'index'; }
    else if (MEM[c]) { i.al = u(); i.a = u(); i.kind = 'page'; } else if (c === 63 || c === 64 || c === 0x10b || c === 0xd0) { i.a = u8(); i.kind = 'zero'; } else if (c === 0x10a) { u8(); u8(); i.kind = 'zero'; }
    else if (c === 0x108 || c === 0x10c || c === 0x10e) { i.a = u(); i.d = u(); i.kind = 'index'; }
    else if (c === 65 || c === 66) { i.kind = 'num'; const v = leb(1); i.v = c === 65 ? Number(BigInt.asIntN(32, v)) : BigInt.asIntN(64, v); }
    else if (c === 67 || c === 68) { i.kind = 'num'; const n = c === 67 ? 4 : 8, d = new DataView(new ArrayBuffer(8)); for (let k = 0; k < n; k++) d.setUint8(k, u8()); i.v = c === 67 ? d.getFloat32(0, true) : d.getFloat64(0, true); }
    i.len = p - s; if (short) i.short = i.kind; return i;
  }

  // ---------------- the text ----------------
  const TOK = /;;.*|[\[\]()]|[^\s\[\]();]+|;/g, PAIR = /^(?:[0-9a-f]{2})+$/i, MAGIC = /^\s*(?:;;[^\n]*\n\s*)*00\s+61\s+73\s+6D/i, whole = t => MAGIC.test(t);
  // toks of one line: { w, s, e, ti } with s and e in the whole text and ti the word's place among the line's words, as the page counts its stones
  function toks(l, off = 0) { const o = []; let ti = -1, end = -1; for (const m of l.matchAll(TOK)) { if (m[0].startsWith(';;')) break; if (m.index !== end) ti++; end = m.index + m[0].length;
    if (PAIR.test(m[0]) && m[0].length > 2) { for (let k = 0; k < m[0].length; k += 2) o.push({ w: m[0].slice(k, k + 2), s: off + m.index + k, e: off + m.index + k + 2, ti }); } else o.push({ w: m[0], s: off + m.index, e: off + end, ti }); } return o; }
  const isB = t => /^[0-9a-f]{2}$/i.test(t.w), val = t => parseInt(t.w, 16);
  // one line of work, read alone: a rune never runs over into the next line
  function line(l, off = 0) {
    const T = toks(l, off), o = { T, ins: [], kept: null, half: null, junk: null }; if (!T.length) return o;
    if (T[0].w === '(') { const B = T.slice(1).filter(isB).map(val); o.kept = { n: B[0], t: KIND[B[1]], ok: B.length === 2 && B[0] > 0 && B[0] < 128 && !!KIND[B[1]] && T[T.length - 1].w === ')' && T.length === 4 }; return o; }
    let k = T.findIndex(t => !isB(t)); if (k < 0) k = T.length; else if (k === T.length - 1 && /^[0-9a-f]$/i.test(T[k].w)) o.half = T[k]; else o.junk = T[k];
    const B = T.slice(0, k).map(val); let p = 0;
    while (p < B.length) { const i = rune(B, p); Object.assign(i, { t0: p, s: T[p].s, e: T[p + i.op - 1].e, end: T[p + i.len - 1].e, ti: T[p].ti, n: T[p + i.len - 1].ti - T[p].ti + 1 }); o.ins.push(i); p += i.len; if (i.bad) break; }
    return o;
  }
  const lines = text => { let off = 0; return text.split('\n').map(l => { const r = line(l, off); off += l.length + 1; return r; }); };

  // ---------------- the text, told to the block code (blocks.js) in the words it knows: which lines open, close and divide ----------------
  function blockWords(L) {
    const text = L.join('\n'); if (!whole(text)) return L.map(l => { const r = line(l); return r.kept ? '(kept)' : r.ins.map(i => i.c === 2 ? 'block' : i.c === 3 ? 'loop' : i.c === 4 ? 'if' : i.c === 5 ? 'else' : i.c === 11 ? 'end' : 'nop').join(' ') || (l.trim() ? 'nop' : ''); });
    const W = walk(text), out = L.map(() => []); for (const x of W.marks) out[x.li].push(x.w); return out.map((w, i) => w.join(' ') || (L[i].trim() ? ';;' : ''));
  }

  // ---------------- a whole file ----------------
  // Follows the brackets: a section, then in the work section each hand's own bracket, where the bytes are runes.
  function walk(text) {
    const marks = [], work = [], st = []; let sec = null, off = 0, body = null, last = null, bad = null; const root = { b: [], at: [] };
    const top = () => st[st.length - 1] || root;
    text.split('\n').forEach((l, li) => { const T = toks(l, off); off += l.length + 1;
      for (let k = 0; k < T.length; k++) { const t = T[k];
        if (t.w === '[') { if (!st.length) sec = last; const n = { kids: [], b: [], at: [], s: t.s, li }; st.push(n); marks.push({ li, w: '(' }); if (st.length === 2 && sec === 10) { body = n; n.body = true; n.state = 'names'; n.left = -1; } continue; }
        if (t.w === ']') { marks.push({ li, w: ')' }); const n = st.pop(); if (!n) { bad = bad || { s: t.s, e: t.e, why: 'This bracket closes nothing.' }; continue; } const P = top(), len = uleb(n.b.length); P.b.push(...len, ...n.b); P.at.push(...len.map(() => n.s), ...n.at); if (n === body) body = null; continue; }
        if (!isB(t)) { bad = bad || { s: t.s, e: t.e, half: /^[0-9a-f]$/i.test(t.w) && k === T.length - 1, why: `<code>${t.w.replace(/[<&]/g, '')}</code> is no byte. A byte is two figures, each 0 to 9 or A to F.` }; continue; }
        const v = val(t), n = top();
        if (n.body && n.state === 'names') { n.b.push(v); n.at.push(t.s); const c = n.b; let p = 0, r; const u = () => { let x = 0, s = 0, b; do { if (p >= c.length) throw 0; b = c[p++]; x += (b & 127) * 2 ** s; s += 7; } while (b & 128); return x; };
          try { r = u(); for (let j = 0; j < r; j++) { u(); if (p >= c.length) throw 0; p++; } n.state = 'work'; } catch (e) { } last = v; continue; }
        if (n.body) { const rest = []; let q = k; while (q < T.length && isB(T[q])) rest.push(T[q++]); const i = rune(rest.map(val)); const use = rest.slice(0, i.len); Object.assign(i, { li, s: t.s, e: use[i.op - 1].e, end: use[use.length - 1].e, ti: t.ti, n: use[use.length - 1].ti - t.ti + 1, whole: true }); work.push(i);
          if (i.bad && !bad) bad = { s: i.s, e: i.e, why: noRune(i) }; if (i.short && !bad) bad = { s: i.s, e: i.end, why: lacks(i) };
          marks.push({ li, w: i.c === 2 ? 'block' : i.c === 3 ? 'loop' : i.c === 4 ? 'if' : i.c === 5 ? 'else' : i.c === 11 ? 'end' : 'nop' }); for (const x of use) { n.b.push(val(x)); n.at.push(x.s); } k += use.length - 1; continue; }
        n.b.push(v); n.at.push(t.s); if (!st.length) last = v; } });
    // each hand ends with an 0B of its own: to the block code that one is part of the frame, not the end of a room
    let deep = 0; for (const m of marks) { if (/^(block|loop|if)$/.test(m.w)) deep++; else if (m.w === 'end') { if (deep) deep--; else m.w = 'nop'; } }
    return { bytes: root.b, at: root.at, marks, work, bad: bad || (st.length ? { s: st[st.length - 1].s, e: st[st.length - 1].s + 1, why: 'This bracket is never closed.', open: st.length } : null) };
  }

  // ---------------- what is missing, in plain words ----------------
  const LACK = { num: 'a number', local: 'the number of a name', global: 'the number of a name', label: 'how many rooms out to go', labels: 'how many doors, and where each leads', func: 'the number of a hand', shape: 'what the room leaves: <b>40</b> for nothing, <b>7F</b> for one i32', page: 'two bytes more: how it is lined up, and how far past the address', zero: 'a <b>00</b> after it', type: 'the number of a shape, then <b>00</b>', op: 'its second byte' };
  const lacks = i => `<code>${i.fc ? 'FC' : bytesOf(i.c)}</code> needs ${LACK[i.short] || 'more'} after it.`, noRune = i => `There is no rune <code>${h2(i.byte)}</code>.`;
  const bytesOf = c => c >= 0x100 ? 'FC ' + hex(uleb(c - 0x100)) : h2(c);
  // the first thing wrong with how the seal is written, or null: { s, e, why }
  function fault(text, strict) {
    if (whole(text)) { const b = walk(text).bad; return b && (strict || !b.half) ? b : null; }
    let first = true; for (const r of lines(text)) { if (!r.T.length) continue;
      if (r.kept) { if (!first) return { s: r.T[0].s, e: r.T[0].e, why: 'Names are kept at the head of a seal, before the first rune.' }; if (!r.kept.ok && (strict || r.T[r.T.length - 1].w === ')')) return { s: r.T[0].s, e: r.T[0].e, why: 'A kept name is written <b>(01 7F)</b>: one, of kind i32.' }; continue; }
      first = false; if (r.junk) return { s: r.junk.s, e: r.junk.e, why: `<code>${r.junk.w.replace(/[<&]/g, '')}</code> is no byte. A byte is two figures, each 0 to 9 or A to F.` };
      for (const i of r.ins) { if (i.bad) return { s: i.s, e: i.e, why: noRune(i) }; if (i.short && strict) return { s: i.s, e: i.end, why: lacks(i) }; } if (r.half && strict) return { s: r.half.s, e: r.half.e, why: `<code>${r.half.w}</code> is half a byte. A byte is two figures.` }; }
    return null;
  }

  // ---------------- the file the machine reads ----------------
  function sections(u) { const out = []; let p = 8; while (p < u.length) { const id = u[p], s = p++; let n = 0, k = 0, b; do { b = u[p++]; n += (b & 127) * 2 ** k; k += 7; } while (b & 128); out.push({ id, s, from: p, to: p + n }); p += n; } return out; }
  // frame: the bytes of the seal's frame around an empty work. strict: nothing is mended (a cast). -> { bin, at: byte offset -> the rune in the text }
  function build(text, frame, strict) {
    if (whole(text)) { const W = walk(text), at = new Map(), by = new Map(W.work.map(i => [i.s, i])); W.at.forEach((s, p) => { const i = by.get(s); if (i) at.set(p, i); }); return { bin: new Uint8Array(W.bytes), at }; }
    const kept = [], code = [], from = [], open = []; let more = 0;
    for (const r of lines(text)) { if (r.kept) { if (r.kept.ok) kept.push(r.kept); continue; }
      for (const i of r.ins) { if (i.bad || i.short && !strict) continue; if (i.c >= 2 && i.c <= 4) open.push(i); else if (i.c === 11) { if (!open.length && !strict) continue; open.pop(); } else if (i.c === 5 && !strict && !open.length) continue;
        from.push([code.length, i]); for (let k = i.t0; k < i.t0 + i.len; k++) code.push(val(r.T[k])); } }
    if (!strict) more = open.length; for (let k = 0; k < more; k++) code.push(11); code.push(11);
    const head = [...uleb(kept.length)]; for (const k of kept) head.push(...uleb(k.n), KB[k.t]); const body = [...head, ...code], sz = uleb(body.length), sec = [1, ...sz, ...body], ln = uleb(sec.length), at = new Map(), S = sections(frame), x = S.find(q => q.id === 10);
    const base = x.s + 1 + ln.length + 1 + sz.length + head.length; for (const [p, i] of from) at.set(base + p, i);
    const bin = new Uint8Array(x.s + 1 + ln.length + sec.length + frame.length - x.to); bin.set(frame.subarray(0, x.s)); bin.set([10, ...ln, ...sec], x.s); bin.set(frame.subarray(x.to), x.s + 1 + ln.length + sec.length); return { bin, at };
  }
  // ties what the Glass read to the runes in the text, as Glass.place does for words
  function place(M, at) { M.funcs.forEach(F => F.code && F.code.forEach(i => { const t = at.get(i.at); if (t) { i.s = t.s; i.e = t.e; i.n = t.n; i.te = t.end; } })); M.placed = true; return M; }
  // a whole file counts what it carves outside its hands too (a kept name's first number), as the word version does
  const outside = text => { try { const M = Glass.read(new Uint8Array(walk(text).bytes)); return [...M.globals.map(g => g.init), ...M.elems.map(e => e.off), ...M.datas.map(d => d.off)].reduce((n, x) => n + (x ? x.length : 0), 0); } catch (e) { return 0; } };
  const count = text => whole(text) ? outside(text) + walk(text).work.filter(i => i.c !== 11 && i.c !== 5).length : lines(text).reduce((n, r) => n + r.ins.filter(i => i.c !== 11 && i.c !== 5).length, 0);

  // ---------------- bytes and words, beside each other ----------------
  // ---------------- numbers for people ----------------
  // In the byte version every number is counted in sixteens and written the way a person would: 12C, or -12C, never the way the code spells it, and with no 0x
  // (that is understood). An invisible mark (U+2060) goes before each figure from ten up,
  // so that a number is never turned twice, and so the tests can find one that was missed.
  // a number with a fraction, to six figures: the first figure after the point counts sixteenths, so two and a half is 2.8. Very large and very small ones get x10^n, and that 10 is sixteen too.
  const frac = v => { if (!Number.isFinite(v)) return String(v); if (Object.is(v, -0)) return '-0'; if (!v) return '0'; const neg = v < 0 ? '-' : ''; let a = Math.abs(v), e = 0; while (a >= 16) { a /= 16; e++; } while (a < 1) { a *= 16; e--; }
    let n = Math.round(a * 16 ** 5); if (n >= 16 ** 6) { n = 16 ** 5; e++; } const d = n.toString(16).toUpperCase(), cut = (w, f) => { f = f.replace(/0+$/, ''); return w + (f ? '.' + f : ''); };
    const out = e > 9 || e < -5 ? cut(d[0], d.slice(1)) + '\u00d7\u206010^' + (e < 0 ? '-' : '') + (Math.abs(e) > 9 ? '\u2060' : '') + Math.abs(e).toString(16).toUpperCase() : e < 0 ? cut('0', '0'.repeat(-e - 1) + d) : cut(d.slice(0, e + 1).padEnd(e + 1, '0'), d.slice(e + 1)); return neg + (/^\d$/.test(out) ? '' : '\u2060') + out; };
  const num = (v, t) => { if (typeof v === 'number' && (!Number.isInteger(v) || t === 'f32' || t === 'f64')) return frac(v);
    if (typeof v !== 'number' && typeof v !== 'bigint') return String(v); const neg = v < 0, a = neg ? -v : v; return (neg ? '-' : '') + (a < 10 ? String(a) : '\u2060' + a.toString(16).toUpperCase()); };
  // the same for writing: every counted number in a text or a page of HTML. Runes and bytes (between ~ marks, in <code> or <pre>, or with a reading beside them) are left alone. both: the seals about a number's figures in tens show those too.
  const SKIP = /~~~[\s\S]*?~~~|~[^~\n]+~|<pre[\s\S]*?<\/pre>|<code[\s\S]*?<\/code>|<b>[^<]*<small class="xw">[\s\S]*?<\/small><\/b>|<style[\s\S]*?<\/style>|<[^>]*>|&#?\w+;|\u2060[0-9A-F]+(?:\.[0-9A-F]+)?|0x([0-9A-Fa-f]+(?:\.[0-9A-Fa-f]+)?)|(?<![\w.$])(\d+\.\d+)(?![\w.]*\w)|(?<![\w.$])([1-9]\d{0,2}(?:,\d{3})+|[1-9]\d+)(?!(?!s\b)[\w\u00b2\u00b3]|\.\d|,\d{3})/g;
  const sixteen = (s, both) => String(s).replace(SKIP, (all, x, f, n) => x ? (x.includes('.') ? '\u2060' + x : num(BigInt('0x' + x))) : f ? num(+f) : n ? num(BigInt(n.replace(/,/g, ''))) + (both ? ` (\u2060${n})` : '') : all);
  // in a page of HTML, those numbers are set in the carved figures, or "divide by A" reads as half a sentence
  const carve = s => s.replace(/<[^>]*>|(\u2060[0-9A-F]+(?:\.[0-9A-F]+)?)/g, (all, n) => n ? `<span class="hx">${n}</span>` : all);
  // a number as a player types it: in sixteens, with or without the 0x, a fraction too: 2.8 is two and a half.
  const typed = (c, t) => { t = String(t).replace(/\u2060/g, '').trim().replace(/^[\u2212\u2013]/, '-').replace(/\s+/g, ''); if (c === 67 || c === 68) { const f = /^([-+]?)(?:0x)?([0-9a-f]*)(?:\.([0-9a-f]*))?$/i.exec(t); return !f || !(f[2] || f[3]) ? /^[-+]?(inf(inity)?|nan)$/i.test(t) ? number(c, t.replace(/inf(inity)?/i, 'Infinity')) : null : number(c, String((f[1] === '-' ? -1 : 1) * (parseInt(f[2] || '0', 16) + (f[3] ? parseInt(f[3], 16) / 16 ** f[3].length : 0)))); } const m = /^([-+]?)(?:0x)?([0-9a-f]+)$/i.exec(t); return m ? number(c, (m[1] === '-' ? '-' : '') + '0x' + m[2]) : null; };
  // what a rune's bytes say, for the small reading beside it. X = { local:[names], func:[names], global:[names] }
  function say(i, X = {}) { if (i.c === null) return i.bad ? 'no such rune' : '…'; const n = NAME[i.c], of = (k, a) => X[k] && X[k][a] ? '$' + X[k][a] : a; if (i.short) return n + ' …';
    switch (i.kind) { case 'shape': return n + (i.bt ? ` (result ${i.bt})` : i.type !== undefined ? ` (type ${i.type})` : ''); case 'local': case 'global': case 'func': return `${n} ${typeof of(i.kind, i.a) === 'string' ? of(i.kind, i.a) : num(i.a)}`; case 'label': return `${n} ${num(i.a)}`; case 'labels': return `${n} ${i.v.map(x => num(x)).join(' ')}`;
      case 'num': return `${n} ${num(i.v, n.slice(0, 3))}`; case 'page': return n + (i.a ? ` offset=${num(i.a)}` : ''); case 'type': return `${n} (type ${i.a})`; case 'index': return `${n} ${i.a}`; default: return n; } }
  const ALIGN = n => { const b = { 8: 0, 16: 1, 32: 2 }[(/(?:load|store)(\d+)/.exec(n) || [])[1]]; return b !== undefined ? b : /^.64/.test(n) ? 3 : 2; };
  // the bytes for a rune written in words, or null. The palette, the notes and the coach are written in words once, for both versions.
  function bytes(w, X = {}) {
    w = w.trim(); let m; const idx = (k, t) => { if (/^\d+$/.test(t)) return +t; const a = (X[k] || []).indexOf(t.slice(1)); return a < 0 ? null : a; };
    if ((m = /^\(local(?:\s+\$[\w.]+)?\s+(\w+)\)$/.exec(w))) return KB[m[1]] ? `(01 ${h2(KB[m[1]])})` : null;
    if ((m = /^(block|loop|if)(?:\s+\$[\w.]+)?(?:\s+\(result (\w+)\))?$/.exec(w))) return `${h2(CODE[m[1]])} ${m[2] ? h2(KB[m[2]]) : '40'}`;
    const [n, ...r] = w.split(/\s+/), c = n === 'select' ? 27 : CODE[n]; if (c === undefined) return null; const b = bytesOf(c);
    if (c >= 65 && c <= 68) { if (!r.length) return b; const v = number(c, r[0]); return v ? b + ' ' + hex(v) : null; }
    if (MEM[c]) { const o = /offset=(\d+)/.exec(w), a = /align=(\d+)/.exec(w); return `${b} ${h2(a ? Math.log2(+a[1]) : ALIGN(n))} ${hex(uleb(o ? +o[1] : 0))}`; }
    if (c === 63 || c === 64 || c === 0x10b || c === 0x110 && !r.length) return b + ' 00'; if (c === 0x10a || c === 0x10e && !r.length) return b + ' 00 00'; if (c === 0xd0 && r.length === 1 && /^(func|extern)(ref)?$/.test(r[0])) return b + (r[0][0] === 'f' ? ' 70' : ' 6F'); if (c === 17) return b + ' ' + (/^\d+$/.test(r[0]) ? hex(uleb(+r[0])) : '00') + ' 00'; if (c === 14 && !r.length) return b;
    const k = c >= 32 && c <= 34 ? 'local' : c === 35 || c === 36 ? 'global' : c === 16 ? 'func' : c === 12 || c === 13 ? 'label' : ''; if (k) { if (!r.length) return b; if (r.length > 1) return null; const a = idx(k, r[0]); return a === null ? null : b + ' ' + hex(uleb(a)); }
    return r.length ? null : b;
  }
  // text for people that names runes in words: each one becomes its bytes, with the word kept small beside it
  const RW = /^\(?(?:[if](?:32|64)\.\w+|local\.\w+|global\.\w+|memory\.\w+|local|block|loop|if|else|end|br|br_if|br_table|return|call|call_indirect|drop|select|nop|unreachable)\b/;
  const gloss = (b, w) => `${b}<small class="xw">${sixteen(w)}</small>`;
  function dress(html, X = {}) { return html.replace(/<(code|b)>([^<]+)<\/\1>/g, (all, t, w) => { const u = w.replace(/&quot;/g, '"'); if (t === 'code' && /^\$\w+$/.test(u)) { const a = (X.local || []).indexOf(u.slice(1)); return a < 0 ? all : `<${t}>${gloss(h2(a), u.slice(1))}</${t}>`; }
    if (!RW.test(u)) return all; let b = bytes(u, X); if (!b) { const n = u.split(/\s+/)[0]; b = CODE[n] !== undefined && !/^\(/.test(u) ? bytesOf(CODE[n]) + (/^(br|br_if|local\.|global\.|call$)/.test(n) ? '' : '') : null; } return b ? `<${t}>${gloss(b, w)}</${t}>` : all; }); }

  // ---------------- from a file to a seal's text ----------------
  // The work of one hand out of a decoded file, a rune to a line. fix(i) may return other bytes for a rune (the tests move hands to the frame's numbers).
  function textOf(u, F, end, fix = () => null, kept = true) { const L = kept ? F.locals.map(t => `(01 ${h2(KB[t])})`) : []; F.code.forEach((i, k) => { if (k === F.code.length - 1) return; const to = F.code[k + 1].at; L.push(fix(i) || hex(u.subarray(i.at, to))); }); return L.join('\n'); }
  // a whole file written out with brackets for the lengths and a word beside each part
  function wholeText(u, work, faces = '') {
    const own = Glass.read(u).funcs.filter(F => F.code), S = sections(u).filter(s => s.id), out = ['00 61 73 6D 01 00 00 00']; let p;
    const v = () => { let r = 0, s = 0, b; do { b = u[p++]; r += (b & 127) * 2 ** s; s += 7; } while (b & 128); return r; }, str = () => { const n = v(), b = u.subarray(p, p + n); p += n; return `[ ${hex(b)} ]`; }, raw = f => { const a = p; f(); return hex(u.subarray(a, p)); };
    for (const s of S) { p = s.from; const n = v(); out.push(`${h2(s.id)} [ ${hex(uleb(n))}`);
      for (let k = 0; k < n; k++) {
        if (s.id === 10) { const len = v(), e = p + len; if (work && k === n - 1) out.push(...work); else { const F = own[k]; out.push('[ ' + hex(u.subarray(p, F.code[0].at)), ...textOf(u, F, 0, undefined, false).split('\n').filter(Boolean), '0B ]'); } p = e; }
        else if (s.id === 1) out.push(raw(() => { p++; for (let j = 0; j < 2; j++) { const q = v(); p += q; } })); else if (s.id === 2) { const a = str(), b = str(); out.push(`${a} ${b} ${raw(() => { const t = u[p++]; if (t === 2) { const f = v(); v(); if (f & 1) v(); } else v(); })}`); }
        else if (s.id === 7) { const a = str(); out.push(`${a} ${raw(() => { p++; v(); })}`); } else if (s.id === 3) out.push(raw(v)); else { out.push(hex(u.subarray(p, s.to))); break; } }
      out.push(']'); }
    return out.join('\n');
  }
  // what each line of a whole file is, for the reading beside it (the runes inside the hands are read by say)
  const PART = { 0: 'a note', 1: 'shapes', 2: 'lent by the ward', 3: 'our hands, by shape', 4: 'tables', 5: 'our own Page', 6: 'names that last', 7: 'faces', 8: 'the first to wake', 9: 'who stands where', 10: 'the work', 11: 'words on the Page', 12: 'how many words' };
  function wholeSay(text) { let sec = null, deep = 0; const T = b => new TextDecoder().decode(new Uint8Array(b)), k = a => a.map(x => KIND[x] || '?').join(' ') || 'nothing';
    return text.split('\n').map((l, li) => { const t = toks(l), B = t.filter(isB).map(val), was = deep; let out = ''; if (!t.length) return ''; if (!li && B[1] === 0x61) return 'a file begins';
      if (!was && t[1] && t[1].w === '[') { sec = B[0]; out = PART[sec] || 'no such part'; } else if (was === 1 && sec === 1 && B[0] === 0x60) { const n = B[1] || 0, r = B[2 + n] || 0; out = `takes ${k(B.slice(2, 2 + n))}, leaves ${k(B.slice(3 + n, 3 + n + r))}`; }
      else if (was === 1 && (sec === 2 || sec === 7) && t[0].w === '[') { const g = [[]]; let d = 0; for (const x of t) { if (x.w === '[') { d++; g.push([]); } else if (x.w === ']') d--; else if (d && isB(x)) g[g.length - 1].push(val(x)); } out = g.slice(1).map(T).join(' '); }
      else if (was === 1 && sec === 3 && t[0].w !== ']') out = `a hand of shape ${B.join(', ')}`; else if (was === 1 && sec === 6 && KIND[B[0]]) out = `${KIND[B[0]]}${B[1] ? ', may change' : ', fixed'}`; else if (was === 1 && sec === 10 && t[0].w === '[') out = B[0] ? 'a hand, keeping names' : 'a hand';
      for (const x of t) deep += x.w === '[' ? 1 : x.w === ']' ? -1 : 0; if (deep < 0) deep = 0; return out; }); }
  // an example in a note, a rune to a line: its labels become the number of rooms to go out
  function pre(t) { const st = []; return t.split('\n').map(l => { const w = l.trim(), ind = l.slice(0, l.length - l.trimStart().length); if (!w || w[0] === '(' && !/^\(local/.test(w)) return l; let m = /^(br|br_if) (\$\w+)$/.exec(w), x = w; if (m) { const i = st.lastIndexOf(m[2]); if (i >= 0) x = `${m[1]} ${st.length - 1 - i}`; }
      if ((m = /^(?:block|loop|if)(?:\s+(\$\w+))?/.exec(w))) st.push(m[1] || ''); else if (w === 'end') st.pop(); const b = bytes(x); return b ? `${ind}<span class="hx">${b}</span>${' '.repeat(Math.max(0, 9 - b.length))}${carve(sixteen(w))}` : l.replace(/^\s*[0-9A-F]{2}(?: [0-9A-F]{2})*(?= |$)/, x => `<span class="hx">${x}</span>`); }).join('\n'); }
  // What a player of the byte version is told, above the seal's own note, at the seal that first needs it. (~marks~ are bytes or runes, as in notes.js)
  G.XNOTES = {
    1: 'Here the Tongue is written the way the machine hears it: in **bytes**. A byte is two figures, and each figure counts to fifteen: 0 to 9, then A is ten, B eleven, up to F, fifteen. The first figure counts sixteens.\n\nYou slept for sixty-one years. People say **sixty-one**, and the Tongue writes 0x3D: three sixteens and thirteen. Every number written in figures here is the Tongue\u2019s. Where a seal is about the figures that people write, it says so.\n\n~41~ lays a number, and the byte after it is the number: ~41 3D~.',
    2: 'Names are for people. The machine only counts: the first thing you are offered is ~00~, the next is ~01~. ~20~ lifts one, and the byte after it says which.',
    3: 'Most runes are a single byte and carry nothing. ~6A~ adds, ~6B~ takes away, ~6C~ multiplies: they stand next to each other on purpose.',
    4: 'One byte can carry a number up to 0x3F. A bigger one spills over. A byte of ~80~ or more says **there is another byte after me**, and seven of its eight bits belong to the number. So 0x40 is ~C0 00~, and 0x64 is ~E4 00~.\n\nFrom ~40~ to ~7F~, a last byte counts down from nothing: ~7F~ is \u22121, and ~7E~ is \u22122.\n\nNobody does this in their head for long. While ~41~ waits for its number, tap **say a number**, write it plainly as 0x64 or \u22120x64, and the bytes are written for you.',
    12: 'A name you keep has no letters here, only the next number. ~(01 7F)~ at the head of the seal keeps one more, and ~7F~ is the byte for the kind i32. With one thing offered as ~00~, the first you keep is ~01~.\n\n~21~ keeps the top stone, ~22~ keeps it and leaves it standing, ~20~ lifts it again.',
    16: '~04~ opens a room, and the byte after it says what the room leaves behind: ~40~ for nothing, ~7F~ for one i32. ~05~ divides it, and ~0B~ closes it.',
    21: '~02~ and ~03~ open rooms as well. A branch has no label to aim at, so it **counts outward**: ~0C 00~ goes to the room you stand in, ~0C 01~ to the one around that. ~0D~ is the same, but only if the top stone isn\u2019t 0.\n\nAt a ~03~ you go round again. At a ~02~ you step out past its end.',
    38: 'A very large number takes five bytes and no more. Tap **say a number** and let the rune do the carrying.',
    41: 'What the ward lends you comes before your own work, so it has the first numbers: ~10 00~ listens to the Wire, and ~10 01~ sings back.',
    51: 'A rune for the Page carries two bytes. The first says how evenly the address is lined up: ~02~ for four bytes at a time, ~00~ for one. It is only a promise about speed. The second is how far past the address to reach, and is nearly always ~00~.',
    53: 'The second byte after a Page rune reaches further on without any sum: ~28 02 04~ reads four bytes past the address.',
    60: 'There were more runes than one byte could name. ~FC~ means **look at the next byte too**: ~FC 0A~ copies, ~FC 0B~ fills. The zeros after them say which Page, and there is only one.',
    61: 'The kinds have bytes of their own: ~7F~ is i32, ~7E~ is i64, ~7D~ is f32, ~7C~ is f64. To keep a wide name, write ~(01 7E)~.',
    62: '~42~ lays a wide number, written the same way as after ~41~, with as many bytes as it needs: ten at the most.',
    65: 'After a point, the first figure counts **sixteenths**. A half is eight sixteenths, so two and a half is written 0x2.8, and a quarter is 0x0.4. A tenth never comes out even, and runs on: 0x0.1999. What you see is rounded to six figures, but the stone holds all of it.\n\n~(01 7C)~ keeps a name for one.',
    67: 'A number with a fraction is not packed. ~43~ always takes four bytes and ~44~ always takes eight, with the smallest part first. Tap **say a number**.',
    71: 'A seal is a file, and until now you have written only its heart. Under **More**, **Open the whole file** shows the rest: the shapes, the hands, the faces, and your work at the end.\n\nEvery part begins with its own length. A square bracket counts that for you, so ~[ 61 62 63 ]~ is ~03 61 62 63~. The other counts are yours to keep: add a second hand, and three of them change.',
    73: 'This one opens as a whole file, because something in it must last from one call to the next. A name like that lives in a part of its own, part ~06~, between the hands (~03~) and the faces (~07~).\n\n~7F 01~ is an i32 that may change. ~41 00 0B~ works out what it starts as. ~23~ lifts it, and ~24~ keeps it.',
    76: 'A table is part ~04~, and who stands in it is part ~09~. ~11~ calls whoever stands at the number on top of the Column. The byte after it is the shape you expect, and the last ~00~ is the table.',
    77: '~0E~ is a branch with many doors: how many, then where each leads, then where everyone else goes. ~0E 02 00 01 02~ has two doors and a way out.',
  };
  G.HX = { h2, hex, uleb, sleb, number, num, sixteen, carve, typed, rune, line, lines, toks, whole, walk, build, place, fault, lacks, count, say, bytes, bytesOf, dress, gloss, blockWords, textOf, wholeText, wholeSay, pre, sections, KIND, KB };
  if (typeof module !== 'undefined') module.exports = G.HX;
})(typeof window !== 'undefined' ? window : globalThis);
