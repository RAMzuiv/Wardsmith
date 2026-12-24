// WARDSMITH harness: test-case generation, sandboxed execution, judging. Shared by browser and node.
(function (G) {
  function rng(seed) {
    let s = (seed >>> 0) || 1;
    const f = () => { s ^= s << 13; s >>>= 0; s ^= s >>> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; };
    f.i = (a, b) => a + Math.floor(f() * (b - a + 1));
    f.a = (n, a, b) => Array.from({ length: n }, () => f.i(a, b));
    f.p = arr => arr[Math.floor(f() * arr.length)];
    f.f = (a, b) => a + f() * (b - a);
    return f;
  }
  // Which strikes go first, for the seals where the plain order would not do. The first three are the ones watched in full, so they are picked to
  // differ: in the way the run goes, in what goes in and what comes out; and the first is short. (Numbers are places in the plain order.
  // tools/strikes-pick.js proposes them, tools/strikes-test.js holds them to it.)
  const FIRST = {
    2: [0,2,13], 3: [0,2,1], 4: [0,3,13], 5: [0,1,5], 6: [0,10,1], 7: [0,1,10], 8: [0,13,2], 9: [1,14,5], 10: [0,4,2], 11: [0,2,1], 13: [0,1,6],
    14: [1,9,8], 15: [0,1,3], 16: [1,0,13], 17: [0,3,1], 18: [0,3,10], 19: [0,11,9], 20: [13,18,0], 21: [1,11,2], 22: [1,2,6], 23: [0,12,2],
    24: [0,5,2], 25: [5,0,6], 26: [0,13,1], 27: [1,14,2], 28: [1,13,3], 29: [1,5,12], 30: [0,14,1], 31: [0,7,10], 32: [0,4,2], 33: [3,14,0],
    34: [0,13,1], 35: [0,4,15], 36: [1,6,2], 37: [0,12,2], 38: [0,2,1], 39: [0,2,1], 40: [0,2,1], 41: [0,13,10], 42: [3,11,5], 43: [1,3,5], 44: [4,0,3],
    45: [2,11,0], 46: [0,9,2], 47: [7,1,11], 48: [8,11,9], 49: [0,3,13], 50: [1,11,0], 51: [0,2,6], 52: [3,2,10], 53: [0,2,1], 54: [1,10,0],
    55: [1,0,2], 56: [0,4,3], 57: [0,1,3], 58: [1,5,2], 59: [0,3,1], 60: [1,8,0], 61: [4,11,5], 62: [1,7,0], 63: [0,2,1], 65: [8,9,10], 67: [0,3,4],
    68: [0,2,8], 69: [0,2,11], 70: [0,10,11], 71: [1,2,0], 72: [0,1,6], 73: [3,1,6], 74: [0,10,1], 75: [0,1,11], 76: [1,0,11], 77: [1,7,5], 78: [0,1,8],
    79: [1,0,2], 80: [1,12,2], 82: [1,0,2], 83: [2,11,6], 84: [4,2,5], 86: [6,10,0], 87: [0,3,5], 89: [0,6,1], 91: [0,11,1], 92: [0,4,9], 93: [0,1,7],
    94: [0,9,1], 95: [1,0,2], 96: [0,1,8], 98: [1,0,2]
  };
  function cases(L, plainly) {
    const r = rng(L.n * 7919 + 13), out = [];
    const raw = [...(L.x || []).map(v => ({ v })), ...Array.from({ length: L.reps ?? 12 }, () => ({}))];
    for (const c of raw) {
      const v = c.v !== undefined ? c.v : L.g(r);
      if (L.kind === 'fn') out.push({ args: v, ret: L.f(...v) });
      else if (L.kind === 'io') out.push({ args: [], input: v, out: L.f(v) });
      else if (L.kind === 'seq') out.push({ calls: v, rets: L.f(v) });
      else out.push(Object.assign({ args: [] }, v, L.f(v)));
    }
    // no strike twice, and the plainest first, so the first one that gets through is the easiest to understand (a staged seal has its own order)
    const seen = new Set(), key = c => JSON.stringify(c, (k, v) => typeof v === 'bigint' ? v + 'n' : Object.is(v, -0) ? '-0' : typeof v === 'number' && !isFinite(v) ? String(v) : v);
    const once = out.filter(c => { const k = key(c); return seen.has(k) ? false : seen.add(k); });
    if (L.stages) return once;
    const sorted = once.map((c, i) => [plain(c), i, c]).sort((a, b) => a[0] - b[0] || a[1] - b[1]).map(x => x[2]), first = !plainly && FIRST[L.n] || [];
    return [...first.map(i => sorted[i]), ...sorted.filter((_, i) => !first.includes(i))];
  }
  // how plain a strike is: small, but not empty. Nothing at all and the biggest number there is come late
  function plain(c) {
    const size = v => typeof v === 'number' || typeof v === 'bigint' ? (Number(v) === 0 ? 40 : Math.log2(2 + Math.abs(Number(v))) || 60) : 0, n = (c.input || []).length;
    const want = c.ret === undefined ? 0 : (Array.isArray(c.ret) ? c.ret : [c.ret]).reduce((a, x) => a + size(x), 0);
    return (c.args || []).reduce((a, x) => a + size(x), 0) + want + (c.input ? (n < 3 ? 60 : Math.abs(n - 6) * 3) + (c.out && !c.out.length ? 50 : 0) : 0)
      + (c.mem ? c.mem.reduce((a, m) => a + (m.v.length < 2 ? 40 : Math.abs(m.v.length - 8)), 0) : 0);
  }
  // ---- executed inside the worker (kept self-contained: serialized with toString) ----
  async function exec(bin, spec, cs) {
    const conv = (t, a) => t === 'i64' ? BigInt(a) : a;
    const W = (M, w) => {
      const b = M.buffer;
      const A = w.t === 'u8' ? new Uint8Array(b) : w.t === 'f64' ? new Float64Array(b) : new Int32Array(b);
      const sz = w.t === 'u8' ? 1 : w.t === 'f64' ? 8 : 4;
      A.set(w.v, w.at / sz);
    };
    const R = (M, w) => {
      const b = M.buffer;
      const A = w.t === 'u8' ? new Uint8Array(b) : w.t === 'f64' ? new Float64Array(b) : new Int32Array(b);
      const sz = w.t === 'u8' ? 1 : w.t === 'f64' ? 8 : 4;
      return Array.from(A.slice(w.at / sz, w.at / sz + w.v.length));
    };
    const mod = await WebAssembly.compile(bin);
    const res = [];
    for (const c of cs) {
      const r = { logs: [] };
      try {
        const mem = new WebAssembly.Memory({ initial: 1, maximum: 64 });
        let ip = 0; const out = []; const input = c.input || [];
        const env = {
          mem,
          in: () => { if (ip >= input.length) throw new Error('read past the end of the input stream'); return input[ip++]; },
          out: v => { out.push(typeof v === 'bigint' ? Number(v) : v); if (out.length > 20000) throw new Error('output flood: more than 20000 values written'); },
          log: v => { if (r.logs.length < 60) r.logs.push(String(v)); },
        };
        const inst = await WebAssembly.instantiate(mod, { env });
        const ex = inst.exports, M = ex.mem || ex.memory || mem;
        for (const w of c.mem || []) W(M, w);
        const call = (name, args) => {
          const fn = ex[name];
          if (typeof fn !== 'function') throw new Error('your module has no exported function named "' + name + '"');
          return fn(...args.map((a, i) => conv((spec.a || [])[i], a)));
        };
        if (c.calls) r.rets = c.calls.map(([n, a]) => call(n, a));
        else r.ret = call(spec.e, c.args);
        r.out = out;
        if (c.memOut) r.memOut = R(M, c.memOut);
      } catch (e) { r.err = (e && e.message) || String(e); }
      res.push(r);
    }
    return res;
  }
  function norm(t, v) {
    if (v === undefined || v === null) return v;
    if (t === 'i64') return BigInt.asIntN(64, BigInt(v));
    if (t === 'f32') return Math.fround(v);
    if (t === 'f64') return +v;
    return v | 0;
  }
  function eq(t, a, b) {
    if (a === undefined) return false;
    if (t === 'f32' || t === 'f64') {
      if (Number.isNaN(b)) return Number.isNaN(a);
      return Math.abs(a - b) <= 1e-5 * Math.max(1, Math.abs(b));
    }
    return norm(t, a) === norm(t, b);
  }
  const show = (v, t) => Array.isArray(v) ? '[' + v.map((x, i) => show(x, Array.isArray(t) ? t[i] : t)).join(', ') + ']' : show.as ? show.as(v, t) : typeof v === 'bigint' ? v.toString() : typeof v === 'number' && !Number.isInteger(v) ? (+v.toPrecision(10)).toString() : String(v);
  function judge(L, c, r) {
    if (r.err) return { ok: false, why: 'trap: ' + r.err };
    const ts = (L.r || 'i32').split(' ');
    if (c.calls) {
      for (let i = 0; i < c.calls.length; i++)
        if (!eq('i32', r.rets[i], c.rets[i])) return { ok: false, why: `Call ${i + 1}, ${c.calls[i][0]} ${c.calls[i][1].join(', ')}, answered ${show(r.rets[i])}. It owed ${show(c.rets[i])}.` };
      return { ok: true };
    }
    if (c.ret !== undefined) {
      if (ts.length > 1) {
        const got = Array.isArray(r.ret) ? r.ret : [r.ret];
        for (let i = 0; i < ts.length; i++) if (!eq(ts[i], got[i], c.ret[i])) return { ok: false, why: `It answered ${show(got, ts)}. The ward needed ${show(c.ret, ts)}.` };
      } else if (!eq(ts[0], r.ret, c.ret)) return { ok: false, why: `It answered ${show(r.ret, ts[0])}. The ward needed ${show(c.ret, ts[0])}.` };
    }
    if (c.out) {
      const ot = L.ot || 'i32';
      for (let i = 0; i < Math.max(c.out.length, r.out.length); i++) {
        if (i >= r.out.length) return { ok: false, why: r.out.length ? `It sang ${r.out.length} and fell silent. Next it owed ${show(c.out[i])}.` : `It never sang. It owed ${show(c.out[i])} first.` };
        if (i >= c.out.length) return { ok: false, why: `It should have stopped, and it sang ${show(r.out[i])}.` };
        if (!eq(ot, r.out[i], c.out[i])) return { ok: false, why: `Note ${i + 1} came out as ${show(r.out[i])}. It should have been ${show(c.out[i])}.` };
      }
    }
    if (c.memOut) {
      const t = c.memOut.t === 'u8' ? 'i32' : c.memOut.t;
      for (let i = 0; i < c.memOut.v.length; i++)
        if (!eq(t, r.memOut[i], c.memOut.v[i])) {
          const sz = c.memOut.t === 'u8' ? 1 : c.memOut.t === 'f64' ? 8 : 4;
          return { ok: false, why: `The Page at ${c.memOut.at + i * sz} reads ${show(r.memOut[i], c.memOut.t)}. It should read ${show(c.memOut.v[i], c.memOut.t)}.` };
        }
    }
    return { ok: true };
  }
  const OPS = /(?:^|[\s(])((?:[if](?:32|64)\.[a-z0-9_]+)|local\.(?:get|set|tee)|global\.(?:get|set)|memory\.(?:size|grow|fill|copy)|call_indirect|call|br_table|br_if|br|return|drop|select|nop|unreachable|block|loop|if)(?=[\s)]|$)/g;
  function countInstr(src) {
    const s = src.replace(/\(;[\s\S]*?;\)/g, ' ').replace(/;;.*$/gm, ' ').replace(/"[^"]*"/g, '""');
    let n = 0; for (const _ of s.matchAll(OPS)) n++;
    return n;
  }
  G.SW = { rng, cases, exec, judge, eq, show, countInstr };
})(typeof globalThis !== 'undefined' ? globalThis : this);
