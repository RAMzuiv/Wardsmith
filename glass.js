// The Glass: runs a compiled seal one rune at a time, so the game can show everything it does.
// It reads the binary the real compiler made, so what it shows is what the browser's own engine runs (tools/glass-test.js holds the
// two against each other). The live Column, the stepper, the breath count and the plain-words checker all come from here.
//
//   const M = Glass.read(bytes)              the module, decoded
//   Glass.place(M, text)                     ties every instruction to the word in the text that made it (M.placed = true if it could)
//   const bad = Glass.check(M)               null, or the first thing wrong, with stone counts: see check()
//   const g = Glass.start(M, spec, kase)     a run, ready to step: g.step(), g.to(breaths), g.done, g.crack, g.breaths, g.tall
//   Glass.result(g)                          the same shape SW.exec gives, for SW.judge
//
// Values: i32 = JS int32, i64 = signed BigInt, f32/f64 = JS number (f32 always Math.fround-exact). Kinds travel beside them.
(function (G) {
  const N64 = b => BigInt.asIntN(64, b), U64 = b => BigInt.asUintN(64, b), MIN64 = -(1n << 63n), fr = Math.fround;
  const PAGE = 65536;
  const dv = new DataView(new ArrayBuffer(8));
  class Crack { constructor(why, x) { this.why = why; this.x = x; } }
  const crack = (why, x) => { throw new Crack(why, x); };

  // ---------------- numbers ----------------
  const signNeg = (x, f) => { if (f === 32) { dv.setFloat32(0, x); return dv.getInt32(0) < 0; } dv.setFloat64(0, x); return dv.getInt32(0) < 0; };
  function nearest(x) { if (!Number.isFinite(x) || x === 0) return x; const t = Math.trunc(x), d = Math.abs(x - t); let r = d === .5 ? 2 * Math.round(x / 2) : d < .5 ? t : t + Math.sign(x); return r === 0 ? (x < 0 ? -0 : 0) : r; }
  function bigToF32(b) { const neg = b < 0n, m = neg ? -b : b, bits = m.toString(2).length; let r;
    if (bits <= 53) r = fr(Number(m)); else { const sh = BigInt(bits - 24); let q = m >> sh; const rem = m - (q << sh), half = 1n << (sh - 1n); if (rem > half || (rem === half && (q & 1n))) q++; r = fr(Number(q) * 2 ** Number(sh)); }
    return neg ? -r : r; }
  function truncI(x, big, sg) { if (Number.isNaN(x)) crack('nan'); const r = Math.trunc(x), lo = big ? (sg ? -(2 ** 63) : 0) : sg ? -2147483648 : 0, hi = big ? (sg ? 2 ** 63 : 2 ** 64) : sg ? 2147483648 : 4294967296;
    if (!(r >= lo && r < hi)) crack('range'); return big ? N64(BigInt(r)) : r | 0; }
  function truncSat(x, big, sg) { if (Number.isNaN(x)) return big ? 0n : 0; const r = Math.trunc(x);
    if (!big) return sg ? (r < -2147483648 ? -2147483648 : r > 2147483647 ? 2147483647 : r | 0) : r < 0 ? 0 : r > 4294967295 ? -1 : r | 0;
    return sg ? (r < -(2 ** 63) ? MIN64 : r >= 2 ** 63 ? (1n << 63n) - 1n : BigInt(r)) : r < 0 ? 0n : r >= 2 ** 64 ? -1n : N64(BigInt(r)); }
  const pop32 = a => { let c = 0; a >>>= 0; while (a) { a &= a - 1; c++; } return c; };

  // ---------------- every rune: NAME[code], and for plain ones SIG[code] = [kinds taken, kinds laid, what it works out] ----------------
  const NAME = [], SIG = [], CODE = {};
  const nm = (c, n) => { NAME[c] = n; CODE[n] = c; };
  const def = (c, n, ins, out, fn) => { nm(c, n); SIG[c] = [ins, out ? [out] : [], fn]; };
  [[0, 'unreachable'], [1, 'nop'], [2, 'block'], [3, 'loop'], [4, 'if'], [5, 'else'], [11, 'end'], [12, 'br'], [13, 'br_if'], [14, 'br_table'], [15, 'return'], [16, 'call'], [17, 'call_indirect'], [26, 'drop'], [27, 'select'], [28, 'select'],
   [32, 'local.get'], [33, 'local.set'], [34, 'local.tee'], [35, 'global.get'], [36, 'global.set'], [37, 'table.get'], [38, 'table.set'], [63, 'memory.size'], [64, 'memory.grow'], [65, 'i32.const'], [66, 'i64.const'], [67, 'f32.const'], [68, 'f64.const'],
   [0xd0, 'ref.null'], [0xd1, 'ref.is_null'], [0xd2, 'ref.func'], [0x108, 'memory.init'], [0x109, 'data.drop'], [0x10a, 'memory.copy'], [0x10b, 'memory.fill'], [0x10c, 'table.init'], [0x10d, 'elem.drop'], [0x10e, 'table.copy'], [0x10f, 'table.grow'], [0x110, 'table.size'], [0x111, 'table.fill']].forEach(x => nm(x[0], x[1]));
  { let c = 0x45;
    for (const t of ['i32', 'i64']) { const W = t === 'i32', U = W ? a => a >>> 0 : U64; def(c++, t + '.eqz', [t], 'i32', W ? a => +(a === 0) : a => +(a === 0n));
      for (const [n, f] of [['eq', (a, b) => a === b], ['ne', (a, b) => a !== b]]) def(c++, `${t}.${n}`, [t, t], 'i32', (a, b) => +f(a, b));
      for (const [n, f] of [['lt', (a, b) => a < b], ['gt', (a, b) => a > b], ['le', (a, b) => a <= b], ['ge', (a, b) => a >= b]]) { def(c++, `${t}.${n}_s`, [t, t], 'i32', (a, b) => +f(a, b)); def(c++, `${t}.${n}_u`, [t, t], 'i32', (a, b) => +f(U(a), U(b))); } }
    for (const t of ['f32', 'f64']) for (const [n, f] of [['eq', (a, b) => a === b], ['ne', (a, b) => a !== b], ['lt', (a, b) => a < b], ['gt', (a, b) => a > b], ['le', (a, b) => a <= b], ['ge', (a, b) => a >= b]]) def(c++, `${t}.${n}`, [t, t], 'i32', (a, b) => +f(a, b));
    const I = { clz: Math.clz32, ctz: a => a ? 31 - Math.clz32(a & -a) : 32, popcnt: pop32, add: (a, b) => a + b | 0, sub: (a, b) => a - b | 0, mul: Math.imul,
      div_s: (a, b) => { if (!b) crack('div0'); if (a === -2147483648 && b === -1) crack('over'); return a / b | 0; }, div_u: (a, b) => { if (!b) crack('div0'); return (a >>> 0) / (b >>> 0) | 0; }, rem_s: (a, b) => { if (!b) crack('div0'); return b === -1 ? 0 : a % b | 0; }, rem_u: (a, b) => { if (!b) crack('div0'); return (a >>> 0) % (b >>> 0) | 0; },
      and: (a, b) => a & b, or: (a, b) => a | b, xor: (a, b) => a ^ b, shl: (a, b) => a << b, shr_s: (a, b) => a >> b, shr_u: (a, b) => a >>> b | 0, rotl: (a, b) => a << b | a >>> (32 - b & 31) * +!!(b & 31) & (b & 31 ? -1 : 0), rotr: (a, b) => (b & 31) ? (a >>> b | a << 32 - (b & 31)) | 0 : a };
    I.rotl = (a, b) => (b & 31) ? (a << b | a >>> 32 - (b & 31)) | 0 : a;
    const J = { clz: a => { const u = U64(a); return u ? BigInt(64 - u.toString(2).length) : 64n; }, ctz: a => { let u = U64(a), k = 0n; if (!u) return 64n; while (!(u & 1n)) { u >>= 1n; k++; } return k; }, popcnt: a => { const u = U64(a); return BigInt(pop32(Number(u & 0xffffffffn)) + pop32(Number(u >> 32n))); },
      add: (a, b) => N64(a + b), sub: (a, b) => N64(a - b), mul: (a, b) => N64(a * b), div_s: (a, b) => { if (!b) crack('div0'); if (a === MIN64 && b === -1n) crack('over'); return a / b; }, div_u: (a, b) => { if (!b) crack('div0'); return N64(U64(a) / U64(b)); }, rem_s: (a, b) => { if (!b) crack('div0'); return a % b; }, rem_u: (a, b) => { if (!b) crack('div0'); return N64(U64(a) % U64(b)); },
      and: (a, b) => a & b, or: (a, b) => a | b, xor: (a, b) => a ^ b, shl: (a, b) => N64(a << (b & 63n)), shr_s: (a, b) => a >> (b & 63n), shr_u: (a, b) => N64(U64(a) >> (b & 63n)), rotl: (a, b) => { const k = b & 63n, u = U64(a); return N64(u << k | u >> 64n - k); }, rotr: (a, b) => { const k = b & 63n, u = U64(a); return N64(u >> k | u << 64n - k); } };
    for (const [t, O] of [['i32', I], ['i64', J]]) for (const n in O) def(c++, `${t}.${n}`, n === 'clz' || n === 'ctz' || n === 'popcnt' ? [t] : [t, t], t, O[n]);
    for (const [t, R, f] of [['f32', fr, 32], ['f64', x => x, 64]]) { const u = (n, g) => def(c++, `${t}.${n}`, [t], t, a => R(g(a))), b2 = (n, g) => def(c++, `${t}.${n}`, [t, t], t, (a, b) => R(g(a, b)));
      u('abs', Math.abs); u('neg', a => -a); u('ceil', Math.ceil); u('floor', Math.floor); u('trunc', Math.trunc); u('nearest', nearest); u('sqrt', Math.sqrt);
      b2('add', (a, b) => a + b); b2('sub', (a, b) => a - b); b2('mul', (a, b) => a * b); b2('div', (a, b) => a / b); b2('min', Math.min); b2('max', Math.max); b2('copysign', (a, b) => signNeg(b, f) ? -Math.abs(a) : Math.abs(a)); }
    def(c++, 'i32.wrap_i64', ['i64'], 'i32', a => Number(BigInt.asIntN(32, a)));
    const tr = it => { for (const ft of ['f32', 'f64']) for (const s of ['s', 'u']) def(c++, `${it}.trunc_${ft}_${s}`, [ft], it, a => truncI(a, it === 'i64', s === 's')); };
    const cv = ft => { for (const it of ['i32', 'i64']) for (const s of ['s', 'u']) def(c++, `${ft}.convert_${it}_${s}`, [it], ft, it === 'i32' ? (ft === 'f32' ? a => fr(s === 's' ? a : a >>> 0) : a => s === 's' ? a : a >>> 0) : ft === 'f64' ? a => Number(s === 's' ? a : U64(a)) : a => bigToF32(s === 's' ? a : U64(a))); };
    tr('i32'); def(c++, 'i64.extend_i32_s', ['i32'], 'i64', a => BigInt(a)); def(c++, 'i64.extend_i32_u', ['i32'], 'i64', a => BigInt(a >>> 0)); tr('i64');
    cv('f32'); def(c++, 'f32.demote_f64', ['f64'], 'f32', fr); cv('f64'); def(c++, 'f64.promote_f32', ['f32'], 'f64', a => a);
    def(c++, 'i32.reinterpret_f32', ['f32'], 'i32', a => { dv.setFloat32(0, a); return dv.getInt32(0); }); def(c++, 'i64.reinterpret_f64', ['f64'], 'i64', a => { dv.setFloat64(0, a); return dv.getBigInt64(0); });
    def(c++, 'f32.reinterpret_i32', ['i32'], 'f32', a => { dv.setInt32(0, a); return dv.getFloat32(0); }); def(c++, 'f64.reinterpret_i64', ['i64'], 'f64', a => { dv.setBigInt64(0, a); return dv.getFloat64(0); });
    def(c++, 'i32.extend8_s', ['i32'], 'i32', a => a << 24 >> 24); def(c++, 'i32.extend16_s', ['i32'], 'i32', a => a << 16 >> 16);
    for (const b of [8, 16, 32]) def(c++, `i64.extend${b}_s`, ['i64'], 'i64', a => BigInt.asIntN(b, a));
    let k = 0x100; for (const it of ['i32', 'i64']) for (const ft of ['f32', 'f64']) for (const s of ['s', 'u']) def(k++, `${it}.trunc_sat_${ft}_${s}`, [ft], it, a => truncSat(a, it === 'i64', s === 's'));
  }
  // the Page: MEM[code] = [name, kind, bytes, read or write]
  const MEM = []; { let c = 40; const r = (n, t, b, f) => { nm(c, n); MEM[c++] = [t, b, f, 0]; }, w = (n, t, b, f) => { nm(c, n); MEM[c++] = [t, b, f, 1]; };
    r('i32.load', 'i32', 4, (d, a) => d.getInt32(a, true)); r('i64.load', 'i64', 8, (d, a) => d.getBigInt64(a, true)); r('f32.load', 'f32', 4, (d, a) => d.getFloat32(a, true)); r('f64.load', 'f64', 8, (d, a) => d.getFloat64(a, true));
    r('i32.load8_s', 'i32', 1, (d, a) => d.getInt8(a)); r('i32.load8_u', 'i32', 1, (d, a) => d.getUint8(a)); r('i32.load16_s', 'i32', 2, (d, a) => d.getInt16(a, true)); r('i32.load16_u', 'i32', 2, (d, a) => d.getUint16(a, true));
    r('i64.load8_s', 'i64', 1, (d, a) => BigInt(d.getInt8(a))); r('i64.load8_u', 'i64', 1, (d, a) => BigInt(d.getUint8(a))); r('i64.load16_s', 'i64', 2, (d, a) => BigInt(d.getInt16(a, true))); r('i64.load16_u', 'i64', 2, (d, a) => BigInt(d.getUint16(a, true))); r('i64.load32_s', 'i64', 4, (d, a) => BigInt(d.getInt32(a, true))); r('i64.load32_u', 'i64', 4, (d, a) => BigInt(d.getUint32(a, true)));
    w('i32.store', 'i32', 4, (d, a, v) => d.setInt32(a, v, true)); w('i64.store', 'i64', 8, (d, a, v) => d.setBigInt64(a, v, true)); w('f32.store', 'f32', 4, (d, a, v) => d.setFloat32(a, v, true)); w('f64.store', 'f64', 8, (d, a, v) => d.setFloat64(a, v, true));
    w('i32.store8', 'i32', 1, (d, a, v) => d.setInt8(a, v)); w('i32.store16', 'i32', 2, (d, a, v) => d.setInt16(a, v, true)); w('i64.store8', 'i64', 1, (d, a, v) => d.setInt8(a, Number(v & 255n))); w('i64.store16', 'i64', 2, (d, a, v) => d.setInt16(a, Number(v & 65535n), true)); w('i64.store32', 'i64', 4, (d, a, v) => d.setInt32(a, Number(BigInt.asIntN(32, v)), true)); }
  const VT = { 0x7f: 'i32', 0x7e: 'i64', 0x7d: 'f32', 0x7c: 'f64', 0x70: 'funcref', 0x6f: 'externref' };
  const zero = t => t === 'i64' ? 0n : t === 'funcref' || t === 'externref' ? null : 0;
  const quiet = c => c === 2 || c === 3 || c === 5 || c === 11;   // block, loop, else and end only mark a place: they cost no breath

  // ---------------- reading the binary ----------------
  function read(bin) {
    const u8 = bin instanceof Uint8Array ? bin : new Uint8Array(bin), D = new DataView(u8.buffer, u8.byteOffset, u8.byteLength); let p = 8;
    const u = () => { let r = 0, s = 0, b; do { b = u8[p++]; r += (b & 127) * 2 ** s; s += 7; } while (b & 128); return r; };
    const s = () => { let r = 0n, sh = 0n, b; do { b = u8[p++]; r |= BigInt(b & 127) << sh; sh += 7n; } while (b & 128); return BigInt.asIntN(Number(sh), r); };
    const str = () => { const n = u(), t = new TextDecoder().decode(u8.subarray(p, p + n)); p += n; return t; };
    const vec = f => { const n = u(); if (n > u8.length * 8 + 64) throw new Error('a length past the end of the file'); return Array.from({ length: n }, f); }, vt = () => VT[u8[p++]];
    const M = { types: [], imports: [], funcs: [], tables: [], mems: [], globals: [], exports: {}, start: -1, elems: [], datas: [] };
    const lim = () => { const f = u(); return { min: u(), max: f & 1 ? u() : null }; };
    const bt = () => { const b = u8[p]; if (b === 0x40) { p++; return [[], []]; } if (VT[b]) { p++; return [[], [VT[b]]]; } const t = M.types[Number(s())]; if (!t) return null; return [t.p, t.r]; };
    function instr() { let c = u8[p++]; const at = p - 1; if (c === 0xfc) c = 0x100 + u(); const i = { c, at };
      if (c === 2 || c === 3 || c === 4) { i.bt = bt(); if (!i.bt) { i.bt = [[], []]; i.lost = 'shape'; } }
      else if (c === 12 || c === 13 || c === 16 || (c >= 32 && c <= 38) || c === 0xd2 || c === 0x109 || c === 0x10d || (c >= 0x10f && c <= 0x111)) i.a = u();
      else if (c === 14) { i.a = vec(u); i.d = u(); } else if (c === 17) { i.a = u(); i.d = u(); } else if (c === 28) i.a = vec(vt)[0];
      else if (MEM[c]) { u(); i.a = u(); } else if (c === 63 || c === 64 || c === 0x10b) p++; else if (c === 65) i.a = Number(s()) | 0; else if (c === 66) i.a = N64(s());
      else if (c === 67) { i.a = D.getFloat32(p, true); p += 4; } else if (c === 68) { i.a = D.getFloat64(p, true); p += 8; } else if (c === 0xd0) i.a = VT[u8[p++]];
      else if (c === 0x108) { i.a = u(); p++; } else if (c === 0x10a) p += 2; else if (c === 0x10c || c === 0x10e) { i.a = u(); i.d = u(); }
      if (NAME[c] === undefined) throw new Error('the Glass does not know code ' + c.toString(16)); return i; }
    const expr = () => { const o = []; for (;;) { const i = instr(); if (i.c === 11) return o; o.push(i); } };
    const nfi = () => M.imports.filter(x => x.kind === 0).length;
    while (p < u8.length) {
      const id = u8[p++], n = u(), end = p + n;
      if (id === 1) M.types = vec(() => { p++; return { p: vec(vt), r: vec(vt) }; });
      else if (id === 2) M.imports = vec(() => { const mod = str(), name = str(), kind = u8[p++], x = { mod, name, kind };
        if (kind === 0) { x.type = u(); M.funcs.push({ host: name, type: M.types[x.type] }); } else if (kind === 1) { x.t = vt(); M.tables.push(Object.assign(lim(), { host: name })); } else if (kind === 2) M.mems.push(Object.assign(lim(), { host: name })); else { x.t = vt(); x.mut = u8[p++]; M.globals.push({ t: x.t, mut: x.mut, host: name }); } return x; });
      else if (id === 3) vec(() => M.funcs.push({ type: M.types[u()] })); else if (id === 4) vec(() => { vt(); M.tables.push(lim()); }); else if (id === 5) vec(() => M.mems.push(lim()));
      else if (id === 6) vec(() => { const t = vt(), mut = u8[p++]; M.globals.push({ t, mut, init: expr() }); });
      else if (id === 7) vec(() => { const nme = str(), k = u8[p++]; M.exports[nme] = { k, i: u() }; }); else if (id === 8) M.start = u();
      else if (id === 9) M.elems = vec(() => { const f = u(), e = { passive: !!(f & 1), decl: (f & 3) === 3, table: 0 }; if (!(f & 1)) { if (f & 2) e.table = u(); e.off = expr(); } if (f & 3) p++; e.v = f & 4 ? vec(() => { const x = expr()[0]; return x.c === 0xd2 ? x.a : null; }) : vec(u); return e; });
      else if (id === 10) { let k = nfi(); vec(() => { u(); const F = M.funcs[k++]; F.locals = []; vec(() => { const c = u(), t = vt(); for (let j = 0; j < c; j++) F.locals.push(t); });
        F.code = []; const open = []; for (;;) { const i = instr(), pc = F.code.length; F.code.push(i); if (i.c >= 2 && i.c <= 4) open.push(i); else if (i.c === 5) { const o = open[open.length - 1]; if (!o || o.c !== 4 || o.els !== undefined) i.lost = 'else'; else { o.els = pc; i.head = o; } } else if (i.c === 11) { if (!open.length) break; const o = open.pop(); o.end = pc; i.of = o; } } }); }
      else if (id === 11) M.datas = vec(() => { const f = u(), d = { passive: f === 1 }; if (f === 2) u(); if (f !== 1) d.off = expr(); const m = u(); d.v = u8.slice(p, p + m); p += m; return d; });
      else if (id === 0) { const nme = str(); if (nme === 'name') while (p < end) { const sub = u8[p++], sz = u(), e2 = p + sz; if (sub === 1) vec(() => { const i = u(); M.funcs[i].name = str(); }); else if (sub === 2) vec(() => { const F = M.funcs[u()], N = []; vec(() => { const i = u(); N[i] = str(); }); F.names = N; }); else if (sub === 7) vec(() => { const i = u(); if (M.globals[i]) M.globals[i].name = str(); else str(); }); p = e2; } }
      p = end;
    }
    // a rune can point at something that is not there, when a seal is written in numbers: marked here, told by the checker, a crack in a run
    M.funcs.forEach(F => F.code && F.code.forEach(i => { const c = i.c, a = i.a, nl = F.type ? F.type.p.length + F.locals.length : 0;
      if ((c === 16 || c === 0xd2) && !(M.funcs[a] && M.funcs[a].type)) i.lost = 'hand'; else if (c >= 32 && c <= 34 && a >= nl || (c === 35 || c === 36) && !M.globals[a]) i.lost = 'name'; else if (c === 17 && (!M.types[a] || !M.tables[i.d])) i.lost = 'shape';
      else if ((c === 37 || c === 38 || c >= 0x10f && c <= 0x111) && !M.tables[a] || c === 0x10e && !(M.tables[a] && M.tables[i.d]) || c === 0x10c && !(M.elems[a] && M.tables[i.d]) || c === 0x10d && !M.elems[a]) i.lost = 'table'; else if ((c === 0x108 || c === 0x109) && !M.datas[a]) i.lost = 'words'; else if ((MEM[c] || c === 63 || c === 64 || c === 0x108 || c === 0x10a || c === 0x10b) && !M.mems.length) i.lost = 'page'; }));
    return M;
  }

  // ---------------- tying each instruction to its word in the text ----------------
  const WORD = new Set(NAME.filter(Boolean));
  function lex(src) {
    const out = [], re = /\(;[\s\S]*?;\)|;;[^\n]*|"(?:[^"\\]|\\.)*"|\(|\)|[^\s()";]+/g; let m;
    while ((m = re.exec(src))) if (!m[0].startsWith(';;') && !m[0].startsWith('(;')) out.push({ w: m[0], s: m.index, e: m.index + m[0].length });
    return out;
  }
  function place(M, src) {
    const tk = lex(src), funcs = []; let i = 0;
    function tree() { const o = { l: [], s: tk[i].s }; i++; while (i < tk.length && tk[i].w !== ')') o.l.push(tk[i].w === '(' ? tree() : tk[i++]); o.e = i < tk.length ? tk[i].s : src.length; o.c = tk[i]; i++; return o; }
    const roots = []; while (i < tk.length) { if (tk[i].w === '(') roots.push(tree()); else i++; }
    const SKIP = { param: 1, result: 1, local: 1, type: 1, export: 1, import: 1 };
    function seq(items, out) { for (const x of items) { if (x.l) node(x, out); else if (WORD.has(x.w)) out.push(x); } }
    function node(x, out) { const h = x.l[0]; if (!h || h.l || SKIP[h.w]) return; const rest = x.l.slice(1), shut = w => ({ w, s: x.e, e: x.e + 1 });
      if (h.w === 'block' || h.w === 'loop') { out.push(h); seq(rest, out); out.push(shut('end')); }
      else if (h.w === 'if') { const arm = n => rest.find(y => y.l && y.l[0] && y.l[0].w === n), t = arm('then'), e = arm('else'); for (const y of rest) if (y.l && y !== t && y !== e) node(y, out); out.push(h); if (t) seq(t.l.slice(1), out); if (e) { out.push(e.l[0]); seq(e.l.slice(1), out); } out.push(shut('end')); }
      else { for (const y of rest) if (y.l) node(y, out); if (WORD.has(h.w)) out.push(h); } }
    const top = roots.length && roots[0].l[0] && roots[0].l[0].w === 'module' ? roots[0].l : roots;
    for (const f of top) if (f.l && f.l[0] && f.l[0].w === 'func' && !f.l.some(y => y.l && y.l[0] && y.l[0].w === 'import')) { const o = []; seq(f.l.slice(1), o); funcs.push(o); }
    const own = M.funcs.filter(F => F.code); M.placed = own.length === funcs.length;
    own.forEach((F, k) => { const T = funcs[k] || []; let j = 0; F.code.forEach((ins, pc) => { if (pc === F.code.length - 1) return; const n = NAME[ins.c]; while (T[j] && T[j].w === 'else' && n !== 'else') j++; if (T[j] && T[j].w === n) { ins.s = T[j].s; ins.e = T[j].e; j++; } else M.placed = false; }); if (j < T.length && T.slice(j).some(t => t.w !== 'else')) M.placed = false; });
    return M;
  }

  // ---------------- the plain-words checker ----------------
  // Walks every function the way the real checker does. Returns null, or the first fault:
  //   { fn, pc, s, e, op, kind, need, have, below, want, got, room }
  // kind: 'few'   the rune takes `need` stones and only `have` are in reach (`below` = stones out of reach outside this block)
  //       'kind'  it wanted a `want` stone and found a `got` one
  //       'left'  a block, or the whole seal, closes holding `have` stones where `need` belong (few or many)
  //       'noname' it asks for a name by a number that nothing answers to
  //       'arm'   an if hands on stones but has no else
  // Every instruction also gets ins.after = kinds on the Column once it has run (null where nothing can reach).
  function check(M) { let bad = null; const KC = { 65: 'i32', 66: 'i64', 67: 'f32', 68: 'f64', 0xd0: 'funcref', 0xd2: 'funcref' };
    M.globals.forEach((g, k) => { if (!g.init || bad) return; const i = g.init[0], t = i && (i.c === 35 ? (M.globals[i.a] && M.globals[i.a].host && !M.globals[i.a].mut ? M.globals[i.a].t : null) : KC[i.c]); if (g.init.length !== 1 || t !== g.t) bad = { kind: 'init', global: k, want: g.t, got: t }; });
    if (bad) return bad; M.funcs.forEach((F, k) => { if (F.code && !bad) bad = checkFn(M, F, k); }); return bad; }
  function checkFn(M, F, fk) {
    const S = [], C = [], L = F.type.p.concat(F.locals); let pc = 0, I = null; const ANY = '?';
    class Bad { constructor(o) { this.o = o; } }
    const fail = o => { throw new Bad(Object.assign({ fn: fk, pc, s: I.s, e: I.e, op: NAME[I.c], room: C.length > 1 }, o)); };
    const top = () => C[C.length - 1];
    let need = 0, got0 = 0;   // so a shortfall can say how many the whole rune takes
    const pop = w => { const c = top(); if (S.length === c.h) { if (c.dead) return w || ANY; fail({ kind: 'few', need, have: got0, below: c.h }); } const g = S.pop(); if (w && w !== ANY && g !== ANY && g !== w) fail({ kind: 'kind', want: w, got: g }); return g; };
    const take = ts => { need = ts.length; got0 = S.length - top().h; for (let j = ts.length - 1; j >= 0; j--) pop(ts[j]); };
    const lay = ts => { for (const t of ts) S.push(t); };
    const dead = () => { S.length = top().h; top().dead = true; };
    const lab = n => { const c = C[C.length - 1 - n]; if (!c) fail({ kind: 'label' }); return c.c === 3 ? c.i : c.o; };
    const close = c => { const n = S.length - c.h; if (n > c.o.length || (n < c.o.length && !c.dead)) fail({ kind: 'left', need: c.o.length, have: n, whole: C.length === 1 }); take(c.o); };
    C.push({ c: 0, i: [], o: F.type.r, h: 0 });
    try {
      for (pc = 0; pc < F.code.length; pc++) {
        I = F.code[pc]; const c = I.c, sg = SIG[c]; if (I.lost && I.lost !== 'name') fail({ kind: 'lost', what: I.lost, want: I.a });
        if (c >= 32 && c <= 34 && I.a >= L.length || (c === 35 || c === 36) && I.a >= M.globals.length) fail({ kind: 'noname', want: I.a });
        if (sg) { take(sg[0]); lay(sg[1]); }
        else if (MEM[c]) { const m = MEM[c]; if (m[3]) take(['i32', m[0]]); else { take(['i32']); lay([m[0]]); } }
        else switch (c) {
          case 0: dead(); break; case 1: break;
          case 2: case 3: case 4: if (c === 4) take(['i32']); take(I.bt[0]); C.push({ c, i: I.bt[0], o: I.bt[1], h: S.length }); lay(I.bt[0]); break;
          case 5: { const k = top(); close(k); k.dead = false; k.els = true; lay(k.i); break; }
          case 11: { const k = top(); close(k); if (k.c === 4 && !k.els && k.i.join() !== k.o.join()) fail({ kind: 'arm', need: k.o.length }); C.pop(); if (C.length) lay(k.o); break; }
          case 12: take(lab(I.a)); dead(); break;
          case 13: take(['i32']); { const t = lab(I.a); take(t); lay(t); } break;
          case 14: take(['i32']); { for (const n of I.a) { const t = lab(n), keep = S.slice(); take(t); S.length = 0; S.push(...keep); } take(lab(I.d)); dead(); } break;
          case 15: take(F.type.r); dead(); break;
          case 16: { const t = M.funcs[I.a].type; take(t.p); lay(t.r); break; }
          case 17: { take(['i32']); const t = M.types[I.a]; take(t.p); lay(t.r); break; }
          case 26: take([ANY]); break;
          case 27: { need = 3; got0 = S.length - top().h; pop('i32'); const a = pop(), b = pop(a); S.push(a === ANY ? b : a); break; }
          case 28: take([I.a, I.a, 'i32']); lay([I.a]); break;
          case 32: lay([L[I.a]]); break; case 33: take([L[I.a]]); break; case 34: take([L[I.a]]); lay([L[I.a]]); break;
          case 35: lay([M.globals[I.a].t]); break; case 36: take([M.globals[I.a].t]); if (!M.globals[I.a].mut) fail({ kind: 'fixed' }); break;
          case 37: take(['i32']); lay(['funcref']); break; case 38: take(['i32', 'funcref']); break;
          case 63: lay(['i32']); break; case 64: take(['i32']); lay(['i32']); break;
          case 65: lay(['i32']); break; case 66: lay(['i64']); break; case 67: lay(['f32']); break; case 68: lay(['f64']); break;
          case 0xd0: lay([I.a]); break; case 0xd1: take([ANY]); lay(['i32']); break; case 0xd2: lay(['funcref']); break;
          case 0x108: case 0x10a: case 0x10b: case 0x10c: case 0x10e: take(['i32', 'i32', 'i32']); break; case 0x109: case 0x10d: break;
          case 0x10f: take(['funcref', 'i32']); lay(['i32']); break; case 0x110: lay(['i32']); break; case 0x111: take(['i32', 'funcref', 'i32']); break;
        }
        I.after = C.length && top().dead ? null : S.slice();
      }
      return null;
    } catch (e) { if (e instanceof Bad) return e.o; throw e; }
  }

  // ---------------- a run ----------------
  // Works on seals the real checker would refuse as well (the live Column shows a half-written seal), so every take is checked here too.
  class Run {
    constructor(M, spec, kase) {
      this.M = M; this.spec = spec || {}; this.kase = kase || { args: [] };
      this.V = []; this.T = []; this.fr = []; this.breaths = 0; this.tall = 0; this.done = false; this.crack = null; this.touch = null; this.last = null; this.moved = null;
      this.low = 0; this.ip = 0; this.out = [];   // low: how far down the Column the last step reached
      this.logs = []; this.input = this.kase.input || []; this.rets = []; this.ret = undefined; this.ci = 0;
      try { this.wake(); this.next(); } catch (e) { this.fall(e); }
    }
    fall(e) { if (!(e instanceof Crack)) throw e; this.done = true; this.crack = { why: e.why, x: e.x, ins: this.last }; }
    constant(ex) { let v = null; for (const i of ex) { if (i.c >= 65 && i.c <= 68) v = i.a; else if (i.c === 35) v = this.g[i.a]; else if (i.c === 0xd2) v = i.a; } return v; }
    wake() { const M = this.M; this.g = []; M.globals.forEach(x => this.g.push(x.init ? this.constant(x.init) : zero(x.t)));
      const m = M.mems[0]; if (m && m.host && m.min > 1) crack('bigpage', m.min); this.max = m && !m.host ? (m.max === null ? 64 : m.max) : 64; this.buf(new Uint8Array((m && !m.host ? m.min : 1) * PAGE));
      this.tab = M.tables.map(t => Array(t.min).fill(null)); this.gone = new Set(); this.egone = new Set();
      for (const e of M.elems) if (!e.passive && e.off) { const o = this.constant(e.off) >>> 0; if (o + e.v.length > this.tab[e.table].length) crack('table'); e.v.forEach((f, i) => { this.tab[e.table][o + i] = f; }); }
      M.datas.forEach(d => { if (!d.passive) { const o = this.constant(d.off) >>> 0; if (o + d.v.length > this.mem.length) crack('page', { at: o, n: d.v.length }); this.mem.set(d.v, o); } });
      if (M.start >= 0) { this.enter(M.start, []); while (this.fr.length && this.breaths < 1e6) this.one(); this.breaths = 0; }
      for (const w of this.kase.mem || []) { const sz = w.t === 'u8' ? 1 : w.t === 'f64' ? 8 : 4; w.v.forEach((v, i) => { const a = w.at + i * sz; if (sz === 1) this.dv.setUint8(a, v); else if (sz === 8) this.dv.setFloat64(a, v, true); else this.dv.setInt32(a, v, true); }); } }
    buf(m) { this.mem = m; this.dv = new DataView(m.buffer); }
    next() { const c = this.kase.calls ? this.kase.calls[this.ci] : [this.spec.e, this.kase.args || []]; if (!c || (!this.kase.calls && this.ci)) { this.done = true; return; }
      const x = this.M.exports[c[0]]; if (!x || x.k !== 0) crack('noname', c[0]); const F = this.M.funcs[x.i];
      this.cur = { fn: x.i, name: c[0] }; const a = F.type.p.map((t, i) => { const v = c[1][i]; return t === 'i64' ? N64(BigInt(v === undefined ? 0 : v)) : t === 'f32' ? fr(v) : t === 'f64' ? +v : v | 0; });
      this.base = F.type.r; if (F.host) crack('noname', c[0]); this.enter(x.i, a); }
    enter(fi, args) { const F = this.M.funcs[fi]; if (this.fr.length >= 5000) crack('deep'); this.fr.push({ F, fi, pc: 0, L: args.concat(F.locals.map(zero)), lb: [{ c: 0, h: this.V.length, n: F.type.r.length, k: F.type.r.length }] }); }
    put(v, t) { this.V.push(v); this.T.push(t); if (this.V.length > this.tall) this.tall = this.V.length; }
    grab(w) { const f = this.fr[this.fr.length - 1], h = f.lb[f.lb.length - 1].h; if (this.V.length <= h) crack('few', { op: NAME[this.last.c], below: h - f.lb[0].h }); const t = this.T.pop(), v = this.V.pop(); if (this.V.length < this.low) this.low = this.V.length; if (w && t !== w) crack('kind', { op: NAME[this.last.c], want: w, got: t }); return v; }
    leave() { const f = this.fr[this.fr.length - 1], r = f.F.type.r, n = this.V.length - f.lb[0].h; if (n !== r.length) crack('left', { have: n, need: r.length }); r.forEach((t, i) => { const g = this.T[this.V.length - r.length + i]; if (g !== t) crack('kind', { want: t, got: g }); }); this.fr.pop();
      if (!this.fr.length && this.cur) { const vs = this.V.splice(this.V.length - n, n); this.T.length = this.V.length; this.gave = vs; const v = n === 0 ? undefined : n === 1 ? vs[0] : vs; if (this.kase.calls) this.rets.push(v); else this.ret = v; this.ci++; this.next(); } }
    jump(n) { const f = this.fr[this.fr.length - 1], d = f.lb.length - 1 - n, l = f.lb[d]; if (!l) crack('label'); const k = l.k; const av = this.V.length - f.lb[f.lb.length - 1].h; if (av < k) crack('few', { op: NAME[this.last.c], below: 0 });
      const vs = this.V.splice(this.V.length - k, k), ts = this.T.splice(this.T.length - k, k); if (this.V.length > l.h && l.h < this.low) this.low = l.h; this.V.length = this.T.length = l.h; this.V.push(...vs); this.T.push(...ts);
      if (l.c === 0) { this.leave(); return; } if (l.c === 3) { f.lb.length = d + 1; f.pc = l.pc; } else { f.lb.length = d; f.pc = l.pc; } }
    span(a, n, w) { if (a + n > this.mem.length) crack('page', { at: a, n }); this.touch = { at: a, n, w }; }
    // one instruction, whatever it is
    one() {
      const f = this.fr[this.fr.length - 1], i = f.F.code[f.pc++], c = i.c; this.last = i; this.at = f; if (!quiet(c)) this.breaths++; if (i.lost) crack('lost', { what: i.lost, a: i.a });
      const s = SIG[c]; if (s) { if (s[0].length === 2) { const b = this.grab(s[0][1]), a = this.grab(s[0][0]); this.put(s[2](a, b), s[1][0]); } else this.put(s[2](this.grab(s[0][0])), s[1][0]); return; }
      const m = MEM[c]; if (m) { if (m[3]) { const v = this.grab(m[0]), a = (this.grab('i32') >>> 0) + i.a; this.span(a, m[1], 1); m[2](this.dv, a, v); } else { const a = (this.grab('i32') >>> 0) + i.a; this.span(a, m[1], 0); this.put(m[2](this.dv, a), m[0]); } return; }
      const M = this.M;
      switch (c) {
        case 0: crack('unreachable'); break; case 1: break;
        case 2: case 3: case 4: { const p = i.bt[0].length, r = i.bt[1].length; let yes = true; if (c === 4) yes = this.grab('i32') !== 0; const end = i.end === undefined ? f.F.code.length - 1 : i.end;
          const l = { c, h: this.V.length - p, n: r, k: c === 3 ? p : r, pc: c === 3 ? f.pc : end + 1 }; if (l.h < f.lb[f.lb.length - 1].h) crack('few', { op: NAME[c], below: 0 });
          if (yes) f.lb.push(l); else if (i.els !== undefined) { f.lb.push(l); f.pc = i.els + 1; } else f.pc = end + 1; break; }
        case 5: { const l = f.lb[f.lb.length - 1]; if (this.V.length - l.h !== l.n) crack('left', { have: this.V.length - l.h, need: l.n, room: 1 }); f.lb.pop(); f.pc = i.head.end + 1; break; }
        case 11: { if (f.lb.length === 1) { this.leave(); break; } const l = f.lb[f.lb.length - 1]; if (this.V.length - l.h !== l.n) crack('left', { have: this.V.length - l.h, need: l.n, room: 1 }); f.lb.pop(); break; }
        case 12: this.jump(i.a); break; case 13: if (this.grab('i32') !== 0) this.jump(i.a); break;
        case 14: { const n = this.grab('i32') >>> 0; this.jump(n < i.a.length ? i.a[n] : i.d); break; }
        case 15: this.jump(f.lb.length - 1); break;
        case 16: this.call(i.a); break;
        case 17: { const n = this.grab('i32') >>> 0, t = this.tab[i.d] || []; if (n >= t.length) crack('table', n); const g = t[n]; if (g === null) crack('hollow', n); const a = M.funcs[g].type, b = M.types[i.a]; if (a.p.join() + '>' + a.r.join() !== b.p.join() + '>' + b.r.join()) crack('shape', n); this.call(g); break; }
        case 26: this.grab(); break;
        case 27: case 28: { const k = this.grab('i32'), t = this.T[this.T.length - 1], b = this.grab(), a = this.grab(t); this.put(k !== 0 ? a : b, t); break; }
        case 32: this.put(f.L[i.a], this.lt(f.F, i.a)); break; case 33: f.L[i.a] = this.grab(this.lt(f.F, i.a)); break; case 34: { const t = this.lt(f.F, i.a), v = this.grab(t); f.L[i.a] = v; this.put(v, t); break; }
        case 35: this.put(this.g[i.a], M.globals[i.a].t); break; case 36: this.g[i.a] = this.grab(M.globals[i.a].t); break;
        case 37: { const n = this.grab('i32') >>> 0; if (n >= this.tab[i.a].length) crack('table', n); this.put(this.tab[i.a][n], 'funcref'); break; }
        case 38: { const v = this.grab(), n = this.grab('i32') >>> 0; if (n >= this.tab[i.a].length) crack('table', n); this.tab[i.a][n] = v; break; }
        case 63: this.put(this.mem.length / PAGE, 'i32'); break;
        case 64: { const n = this.grab('i32') >>> 0, was = this.mem.length / PAGE; if (was + n > this.max) this.put(-1, 'i32'); else { if (n) { const b = new Uint8Array((was + n) * PAGE); b.set(this.mem); this.buf(b); } this.put(was, 'i32'); } break; }
        case 65: this.put(i.a, 'i32'); break; case 66: this.put(i.a, 'i64'); break; case 67: this.put(i.a, 'f32'); break; case 68: this.put(i.a, 'f64'); break;
        case 0xd0: this.put(null, i.a); break; case 0xd1: this.put(+(this.grab() === null), 'i32'); break; case 0xd2: this.put(i.a, 'funcref'); break;
        case 0x108: { const n = this.grab('i32') >>> 0, s0 = this.grab('i32') >>> 0, d = this.grab('i32') >>> 0, v = this.gone.has(i.a) || !M.datas[i.a].passive ? new Uint8Array(0) : M.datas[i.a].v; if (s0 + n > v.length) crack('page', { at: d, n }); this.span(d, n, 1); this.mem.set(v.subarray(s0, s0 + n), d); break; }
        case 0x109: this.gone.add(i.a); break;
        case 0x10a: { const n = this.grab('i32') >>> 0, s0 = this.grab('i32') >>> 0, d = this.grab('i32') >>> 0; this.span(s0, n, 0); this.span(d, n, 1); this.mem.copyWithin(d, s0, s0 + n); break; }
        case 0x10b: { const n = this.grab('i32') >>> 0, v = this.grab('i32') & 255, d = this.grab('i32') >>> 0; this.span(d, n, 1); this.mem.fill(v, d, d + n); break; }
        case 0x10c: { const n = this.grab('i32') >>> 0, s0 = this.grab('i32') >>> 0, d = this.grab('i32') >>> 0, e = M.elems[i.a], v = this.egone.has(i.a) || !e.passive || e.decl ? [] : e.v, t = this.tab[i.d]; if (s0 + n > v.length || d + n > t.length) crack('table', d); for (let j = 0; j < n; j++) t[d + j] = v[s0 + j]; break; }
        case 0x10d: this.egone.add(i.a); break;
        case 0x10e: { const n = this.grab('i32') >>> 0, s0 = this.grab('i32') >>> 0, d = this.grab('i32') >>> 0, A = this.tab[i.a], B = this.tab[i.d]; if (s0 + n > B.length || d + n > A.length) crack('table', d); B.slice(s0, s0 + n).forEach((x, j) => { A[d + j] = x; }); break; }
        case 0x10f: { const n = this.grab('i32') >>> 0, v = this.grab(), t = this.tab[i.a], mx = M.tables[i.a].max; if (t.length + n > (mx === null ? 1e6 : mx)) this.put(-1, 'i32'); else { this.put(t.length, 'i32'); for (let j = 0; j < n; j++) t.push(v); } break; }
        case 0x110: this.put(this.tab[i.a].length, 'i32'); break;
        case 0x111: { const n = this.grab('i32') >>> 0, v = this.grab(), d = this.grab('i32') >>> 0, t = this.tab[i.a]; if (d + n > t.length) crack('table', d); t.fill(v, d, d + n); break; }
      }
    }
    lt(F, k) { return k < F.type.p.length ? F.type.p[k] : F.locals[k - F.type.p.length]; }
    call(k) { const F = this.M.funcs[k], a = []; for (let j = F.type.p.length - 1; j >= 0; j--) a.unshift(this.grab(F.type.p[j])); if (!F.host) { this.enter(k, a); return; }
      if (F.host === 'in') { if (this.ip >= this.input.length) crack('dry'); const v = this.input[this.ip++], t = F.type.r[0]; this.moved = { dir: 'in', v }; this.put(t === 'i64' ? N64(BigInt(v)) : t === 'f32' ? fr(v) : t === 'f64' ? +v : v | 0, t); }
      else if (F.host === 'out') { this.out.push(typeof a[0] === 'bigint' ? Number(a[0]) : a[0]); this.moved = { dir: 'out', v: a[0] }; if (this.out.length > 20000) crack('flood'); }
      else { if (this.logs.length < 60) this.logs.push(String(a[0])); for (const t of F.type.r) this.put(zero(t), t); } }
    // one breath: runs on past the marks (block, loop, end), which cost nothing, and stops after the next real rune
    step() { if (this.done) return false; this.low = this.V.length; this.touch = null; this.moved = null; this.gave = null; const b = this.breaths; try { while (!this.done && this.breaths === b) { this.one(); if (this.breaths !== b) this.hit = this.last; } while (!this.done && this.fr.length && quiet(this.peek().c) && !this.gave) this.one(); } catch (e) { this.fall(e); } return true; }
    peek() { const f = this.fr[this.fr.length - 1]; return f && f.F.code[f.pc]; }
    // run on to a breath count, or to the end
    to(n) { while (!this.done && this.breaths < n) this.step(); return this; }
    fast(cap) { try { while (!this.done && this.breaths < cap) this.one(); } catch (e) { this.fall(e); } if (!this.done) this.spin = true; return this; }
  }
  const SAY = { div0: 'divide by zero', over: 'integer overflow', nan: 'invalid conversion to integer', range: 'integer overflow', page: 'memory access out of bounds', unreachable: 'unreachable', bigpage: 'memory import is too small', deep: 'call stack exhausted', table: 'table index is out of bounds', hollow: 'null function', shape: 'function signature mismatch',
    dry: 'read past the end of the input stream', flood: 'output flood: more than 20000 values written' };
  function result(g) {
    const r = { logs: g.logs }; if (g.crack) { r.err = g.crack.why === 'noname' ? `your module has no exported function named "${g.crack.x}"` : SAY[g.crack.why] || g.crack.why; r.crack = g.crack; return r; }
    if (g.kase.calls) r.rets = g.rets; else r.ret = g.ret; r.out = g.out;
    const w = g.kase.memOut; if (w) { const m = g.mem, sz = w.t === 'u8' ? 1 : w.t === 'f64' ? 8 : 4; r.memOut = w.v.map((_, i) => { const a = w.at + i * sz; return sz === 1 ? m[a] : sz === 8 ? g.dv.getFloat64(a, true) : g.dv.getInt32(a, true); }); }
    return r;
  }
  // ---------------- what is worth watching ----------------
  // A long run is not shown rune by rune. What is shown is chosen by what is new, not by where it falls: the first time each rune runs, and the
  // first time the run goes a way it has not gone (a branch taken the other way, a loop left, a call returning). Repeats are leapt over.
  // `stops` is the list of breaths to halt at, in order; `trace` says which breaths were new.
  const LOOK = 20000;
  function trace(M, spec, kase, n) {
    const g = new Run(M, spec, kase), id = new Map(), rune = new Set(), way = new Set(), firsts = []; let prev = -1;
    for (let k = 1; k <= Math.min(n, LOOK) && !g.done; k++) { g.step(); let h = id.get(g.hit); if (h === undefined) { h = id.size; id.set(g.hit, h); }
      const e = prev + '>' + h, newRune = !rune.has(h), newWay = !way.has(e); if (newRune || newWay) firsts.push({ k, rune: newRune }); rune.add(h); way.add(e); prev = h; }
    return firsts;
  }
  function stops(M, spec, kase, n, most = 52) {
    if (n <= 20) return Array.from({ length: n }, (_, i) => i + 1);
    const ends = new Set(); for (let k = 1; k <= 8; k++) ends.add(k); for (let k = n - 4; k <= n; k++) ends.add(k);
    const firsts = trace(M, spec, kase, n).filter(f => !ends.has(f.k)), room = most - ends.size;
    // the new moments, the runes never yet seen first; then the one before each, so it is seen to happen and not merely to have happened
    const pick = new Set(), thin = (list, m) => list.slice(0, m);   // (when there is more new than room, the earlier ones: half a passage is easier to follow than every other rune)
    const take = list => { for (const k of thin(list.filter(k => k > 0 && k <= n && !ends.has(k) && !pick.has(k)), Math.max(0, room - pick.size))) pick.add(k); };
    take(firsts.filter(f => f.rune).map(f => f.k)); take(firsts.filter(f => !f.rune).map(f => f.k)); take(firsts.map(f => f.k - 1));
    const all = [...new Set([...ends, ...pick])].sort((a, b) => a - b);
    // and between them, a few quick looks, so the repeating is seen to go on
    const gaps = []; all.forEach((k, i) => { if (i && k - all[i - 1] > 6) gaps.push([all[i - 1], k]); });
    const span = gaps.reduce((t, [a, b]) => t + b - a, 0);
    for (const [a, b] of gaps) { const m = Math.max(1, Math.round(9 * (b - a) / span)); for (let j = 1; j <= m; j++) all.push(Math.round(a + (b - a) * j / (m + 1))); }
    return [...new Set(all)].sort((a, b) => a - b);
  }
  // ---------------- how long a strike may take ----------------
  // Nobody is made to sit through more than 45 seconds of one strike, and most stay within 16. How much a strike gets is set by how much happens
  // in it (its new moments), not by how long it runs. One that fits is left as it is. One that does not gives up halts first, then a little speed.
  const stepMs = (n, ks, nth) => { const slow = ks.filter((k, j) => k === (ks[j - 1] || 0) + 1).length; return Math.round((n <= 8 ? 1000 : n <= 14 ? 800 : slow > 36 ? 520 : slow > 24 ? 580 : 640) * (nth && slow > 20 ? .76 : 1)); };
  const WAIT = { early: 750, turn: 450, skim: 160, hold: 1100, answer: 900, leap: 220, brisk: [1900, 1100], gap: 420, beat: 420 };
  // What comes back is every wait of the cast, ready to use: full[0..2] the strikes shown rune by rune, then the rest.
  function plan(M, spec, cases, first = 0) {
    const order = [first, ...cases.map((_, i) => i).filter(i => i !== first)];
    const full = order.slice(0, 3).map((i, nth) => {
      const n = new Run(M, spec, cases[i]).fast(3e6).breaths, budget = 16 + 27 * Math.max(0, Math.min(1, (trace(M, spec, cases[i], n).length - 14) / 34));
      const make = most => { const ks = stops(M, spec, cases[i], n, most), q = { i, ks, ms: stepMs(n, ks, nth), leap: WAIT.leap, answer: WAIT.answer, turn: nth ? WAIT.turn : 0, wait: WAIT.early, budget };
        let at = 0, T = q.wait + q.turn + q.answer; for (const k of ks) { T += k === at + 1 ? q.ms : q.leap; at = k; } q.secs = T / 1000; return q; };
      let q; for (const most of [72, 64, 56, 48, 40, 32, 26, 20]) { q = make(most); if (q.secs * .8 <= budget) break; }
      const f = Math.min(1, budget / q.secs); for (const key of ['ms', 'leap', 'answer', 'turn', 'wait']) q[key] = Math.round(q[key] * f); q.speed = f; q.secs *= f; return q;
    });
    return { full, brisk: WAIT.brisk, skim: WAIT.skim, hold: WAIT.hold, gap: WAIT.gap, beat: WAIT.beat };
  }
  G.Glass = { plan, read, place, trace, stops, check, lex, start: (M, spec, kase) => new Run(M, spec, kase), result, NAME, CODE, SIG, MEM, WORD, quiet, VERSION: 1 };
})(typeof globalThis !== 'undefined' ? globalThis : this);
