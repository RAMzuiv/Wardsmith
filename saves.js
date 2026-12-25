// Wardsmith saves (Dec 14): tester profiles, each with its own progress and a playthrough history, for playtests on one shared phone.
// Main-link copy (Dec 16, from the redesign's src/saves.js): the same profiles, with two options the main page uses:
//   history: false  keeps no playthrough history (nothing to read it on this page, and it saves the phone some work)
//   cloudDelay      how long a burst of saves waits before its one cloud write (ms)
//
// Layers, smallest first:
//   1. Local copy (localStorage), synchronous: the game reads and writes it at once, so nothing waits on a network.
//   2. A Remote, asynchronous and optional: today the artifact's own per-user database (it survives a cleared browser, a phone's
//      storage purge of a page in a frame, and lets Claude read the history); later a server. A Remote has four calls:
//        list(kind)            -> Promise<[{id, data}]>       kind: 'testers' | 'progress' | 'history'
//        put(kind, id, data)   -> Promise
//        legacy()              -> Promise<{lv, meta}|null>    the single save from before profiles (read once)
//        name                  -> short label for the record
//      A server backend only has to implement those (see Wardsmith/SAVES.md).
//   3. Merging: every record carries ts; testers and levels take the newer one, a solved level stays solved, the best record stays
//      the best, history chunks are append-only (the copy with more events wins). So two devices, or a device and a server, can
//      sync in any order without losing anything.
//
// Format version 2. Local keys, all under the page's own KEY (so each published copy keeps its own):
//   KEY.roster       { v:2, active, testers:{id:{id,name,created,ts}}, legacy:1 }
//   KEY.t.<id>       that tester's progress (the same shape the game always used: lv, seen, cold, pal, ...)
//   KEY.hx           list of history chunk ids kept on this device
//   KEY.h.<chunk>    { id, tid, sid, part, t0, dev, build, ev:[[ms since t0, type, level, ...detail]], up }
// The old single save (KEY and KEY.cold3) is read once to make the first profile(s) and is never written or deleted.
(function () {
  const VERSION = 2, CHUNK_EVENTS = 120, CHUNK_BYTES = 40000;
  const now = () => Date.now();
  const rid = () => (now().toString(36) + Math.random().toString(36).slice(2, 8));
  const clone = o => JSON.parse(JSON.stringify(o));
  const ls = {
    get(k) { try { const v = localStorage.getItem(k); return v == null ? null : JSON.parse(v); } catch (e) { return null; } },
    raw(k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch (e) { return false; } },
    del(k) { try { localStorage.removeItem(k); } catch (e) {} },
  };

  // ---------------- merging ----------------
  function mergeLevel(a, b) {   // two saves of one level: newer wins for the seal itself; solved, best and marks are kept from either
    if (!a) return b ? clone(b) : a; if (!b) return a;
    const out = (b.ts || 0) > (a.ts || 0) ? clone(b) : a;
    out.solved = !!(a.solved || b.solved); if (a.was || b.was) out.was = true; if (a.bare || b.bare) out.bare = true;
    if (a.hand || b.hand) out.hand = true; if (a.ownSeal || b.ownSeal) out.ownSeal = true;
    const best = [a.best, b.best].filter(Boolean).sort((x, y) => x.instr - y.instr || x.size - y.size)[0]; if (best) out.best = clone(best);
    if (a.marks || b.marks) { const m = {}, A = a.marks || {}, B = b.marks || {}; for (const k of new Set([...Object.keys(A), ...Object.keys(B)])) m[k] = A[k] === undefined ? B[k] : B[k] === undefined ? A[k] : k === 'margin' ? Math.max(A[k], B[k]) : Math.min(A[k], B[k]); out.marks = m; }
    return out;
  }
  function mergeProgress(a, b) {   // returns a (changed in place) and whether anything came from b
    if (!b) return false; let changed = false; a.lv = a.lv || {};
    for (const n in (b.lv || {})) { const before = JSON.stringify(a.lv[n] || null); a.lv[n] = mergeLevel(a.lv[n], b.lv[n]); if (JSON.stringify(a.lv[n]) !== before) changed = true; }
    for (const k of ['seen', 'seenStones']) if (b[k]) { a[k] = a[k] || {}; for (const x in b[k]) if (!a[k][x]) { a[k][x] = b[k][x]; changed = true; } }
    if (b.prac) { const p = a.prac = a.prac || {}, m = p.m = p.m || {}, q = b.prac.m || {}; for (const id in q) if (!m[id] || (q[id].t || 0) > (m[id].t || 0)) { m[id] = q[id]; changed = true; } }   // what the practice slate remembers: the newer of each
    for (const k of ['cold', 'cold3', 'ch1v4']) if (b[k] && !a[k]) { a[k] = b[k]; changed = true; }
    if ((b.surge || 0) > (a.surge || 0)) { a.surge = b.surge; changed = true; }
    if (b.pal && (b.ts || 0) > (a.ts || 0) && b.pal !== a.pal) { a.pal = b.pal; changed = true; }
    if ((b.ts || 0) > (a.ts || 0)) a.ts = b.ts;
    return changed;
  }
  const solvedCount = p => Object.values((p && p.lv) || {}).filter(x => x && x.solved).length;

  // ---------------- the artifact database as a Remote ----------------
  function artifactRemote(db, uid, own = '') {   // own: a second set of saves beside the first (the page in bytes)
    const base = 'data/users/' + uid, col = kind => base + '/lists/sw-' + own + kind;
    const inflight = {}, again = {};
    return {
      name: 'artifact-db',
      async list(kind) { const s = await db.collection(col(kind)).get(); return s.docs.map(d => ({ id: d.id, data: d.data() })); },
      put(kind, id, data) {   // one write at a time per document; a newer copy waits for the one in flight, then goes once
        const key = kind + '/' + id;
        if (inflight[key]) { again[key] = data; return inflight[key]; }
        const go = d => db.doc(col(kind) + '/' + id).set(clone(d)).catch(e => { console.warn('save: cloud write failed', key, e); throw e; });
        const p = inflight[key] = go(data).finally(() => { inflight[key] = null; if (again[key]) { const d = again[key]; again[key] = null; this.put(kind, id, d); } });
        return p;
      },
      async legacy() {
        if (own) return null;
        const s = await db.collection(base).get(); if (!s.docs.length) return null;
        const out = { lv: {}, meta: null };
        for (const d of s.docs) { const v = d.data(); if (d.id === 'meta') out.meta = v; else if (/^L\d+$/.test(d.id)) out.lv[+d.id.slice(1)] = v; }
        return out;
      },
    };
  }

  // ---------------- the store ----------------
  function make(KEY, opt) {
    opt = opt || {};
    const upgrade = opt.upgrade || (p => p), build = opt.build || '', HX = opt.history !== false;
    const listeners = [];
    const emit = what => listeners.forEach(f => { try { f(what); } catch (e) { console.warn(e); } });
    let remote = null;
    let roster = ls.get(KEY + '.roster');
    const blank = () => upgrade({ lv: {}, seen: {} });

    // ---- first run on this device: the old single save becomes profile(s) ----
    function legacySplit(old, cold3) {
      // Returns [{id, name, p}]. The old single save becomes its owner's profile, whole and unchanged (on the redesign page
      // that is the author's own save. opt.legacy can add testers who played earlier on this phone without a save of their
      // own: their finished seals are marked done (given: true, no seal text, since theirs was never kept), so they pick up where they
      // left off. Fixed ids (p1, p2, ...) make this the same on every device, so two devices folding in the same old save agree.
      const p0 = clone(old); p0.ch1v4 = 1; const p = upgrade(p0); if (cold3) p.cold3 = 1;   // the owner's save comes through whole: the old chapter-1 reset never runs on it 
      const L = opt.legacy || {}, out = [{ id: 'p1', name: L.owner || 'Player 1', p }];
      (L.extra || []).forEach((x, i) => { const q = upgrade({ lv: {}, seen: {}, cold: 1, cold3: 1 }); for (let n = 1; n <= x.through; n++) q.lv[n] = { code: null, solved: true, was: true, given: true, best: null, ts: 1 }; out.push({ id: 'p' + (i + 2), name: x.name, p: q }); });
      return out;
    }
    if (!roster || roster.v !== VERSION) {
      roster = { v: VERSION, active: null, testers: {}, legacy: 0 };
      const old = ls.get(KEY), cold3 = ls.raw(KEY + '.cold3');
      if (old && (Object.keys(old.lv || {}).length || old.cold || cold3)) {
        for (const t of legacySplit(old, cold3)) { roster.testers[t.id] = { id: t.id, name: t.name, created: now(), ts: now() }; ls.set(KEY + '.t.' + t.id, t.p); }
        roster.active = 'p1';
      } else if (opt.seed && opt.seed.length) {   // a copy that never kept saves (the testers page) starts with the testers the author named
        opt.seed.forEach((x, i) => { const id = 's' + (i + 1), q = upgrade({ lv: {}, seen: {}, cold: 1, cold3: 1 }); for (let n = 1; n <= x.through; n++) q.lv[n] = { code: null, solved: true, was: true, given: true, best: null, ts: 1 }; roster.testers[id] = { id, name: x.name, created: now(), ts: now() }; ls.set(KEY + '.t.' + id, q); roster.active = id; });
      }
      roster.legacy = 1; ls.set(KEY + '.roster', roster);
    }
    const saveRoster = () => ls.set(KEY + '.roster', roster);
    function pushTester(id) { if (remote && roster.testers[id] && !roster.testers[id].auto) remote.put('testers', id, roster.testers[id]).catch(() => {}); }
    function newTester(name, auto) {
      const id = 't' + rid(); roster.testers[id] = { id, name: (name || '').trim().slice(0, 40) || ('Player ' + (Object.keys(roster.testers).length + 1)), created: now(), ts: now(), auto: !!auto };
      ls.set(KEY + '.t.' + id, blank()); saveRoster(); pushTester(id); return id;
    }
    if (!roster.active || !roster.testers[roster.active]) { roster.active = newTester('', true); saveRoster(); }

    let active = roster.active, prog = upgrade(ls.get(KEY + '.t.' + active) || blank());
    // The players the author named with progress already made (Iben through seal 6, Dec 14) keep at least that much on every launch and
    // after every sync: a profile of that name that exists but came out blank on some device (Dec 15, Iben on the redesign page)
    // gets its seeded seals merged back in. Only seeded names are touched, never the owner's own save.
    const seeds = [...((opt.legacy || {}).extra || []), ...(opt.seed || [])];
    function applySeeds() {
      let activeChanged = false;
      for (const x of seeds) {
        const t = Object.values(roster.testers).find(t => (t.name || '').trim().toLowerCase() === x.name.toLowerCase()); if (!t) continue;
        const mine = t.id === active ? prog : upgrade(ls.get(KEY + '.t.' + t.id) || blank()); mine.lv = mine.lv || {}; let ch = false;
        for (let n = 1; n <= x.through; n++) { const l = mine.lv[n]; if (!l || !l.solved) { mine.lv[n] = Object.assign({ code: null, best: null }, l || {}, { solved: true, was: true, given: true, ts: now() }); ch = true; } }
        if (!mine.cold || !mine.cold3) { mine.cold = 1; mine.cold3 = 1; ch = true; }   // seeded players have seen the opening: the title card alone
        if (!ch) continue;
        ls.set(KEY + '.t.' + t.id, mine); if (remote && !t.auto) remote.put('progress', t.id, mine).catch(() => {});
        if (t.id === active) activeChanged = true;
      }
      return activeChanged;
    }
    applySeeds();
    let progT = null;
    function saveProgress(id, p) {   // local at once; the cloud gets the whole tester a moment later (a burst of saves is one write)
      p.ts = now(); ls.set(KEY + '.t.' + id, p);
      const t = roster.testers[id]; if (t) { t.ts = now(); if (t.auto && solvedCount(p)) { delete t.auto; pushTester(id); } saveRoster(); }
      clearTimeout(progT); progT = setTimeout(() => { if (remote && t && !t.auto) remote.put('progress', id, p).catch(() => {}); }, opt.cloudDelay || 1500);
    }

    // ---- history: the session being played is one chunk; it rolls over when it gets long ----
    const dev = (() => { let d = ls.raw('wardsmith.device'); if (!d) { d = 'd' + rid(); try { localStorage.setItem('wardsmith.device', d); } catch (e) {} } return d; })();
    let idx = ls.get(KEY + '.hx') || [], chunk = null, chunkT = null, upT = null, sid = null;
    function openChunk(part) {
      chunk = { id: active + '.' + sid + '.' + part, tid: active, sid, part, t0: now(), dev, build, ev: [], up: 0 };
      if (part === 0) chunk.screen = [innerWidth, innerHeight];
      idx.push(chunk.id); ls.set(KEY + '.hx', idx);
    }
    function newSession() { if (HX) { sid = rid(); openChunk(0); } }
    function writeChunk(soon) {
      if (!chunk) return;
      clearTimeout(chunkT); chunkT = setTimeout(() => {
        if (!ls.set(KEY + '.h.' + chunk.id, chunk)) {   // the phone's storage is full: drop the oldest chunks already in the cloud, then try again
          for (const id of idx.slice()) { if (id === chunk.id) continue; const c = ls.get(KEY + '.h.' + id); if (c && c.up >= c.ev.length) { ls.del(KEY + '.h.' + id); idx = idx.filter(x => x !== id); } }
          ls.set(KEY + '.hx', idx); ls.set(KEY + '.h.' + chunk.id, chunk);
        }
      }, soon ? 0 : 400);
      clearTimeout(upT); upT = setTimeout(upload, soon ? 0 : 4000);
    }
    function upload() {
      if (!remote || !chunk || chunk.up >= chunk.ev.length) return;
      const c = chunk, n = c.ev.length;
      remote.put('history', c.id, Object.assign({}, c, { up: n })).then(() => { c.up = Math.max(c.up, n); ls.set(KEY + '.h.' + c.id, c); }).catch(() => {});
    }
    async function uploadOld() {   // chunks from earlier sessions that never reached the cloud (played offline, or the tab closed first)
      if (!remote) return;
      for (const id of idx) { if (chunk && id === chunk.id) continue; const c = ls.get(KEY + '.h.' + id); if (c && c.up < c.ev.length) { const n = c.ev.length; try { await remote.put('history', id, Object.assign({}, c, { up: n })); c.up = n; ls.set(KEY + '.h.' + id, c); } catch (e) { return; } } }
    }
    let lastSeal = {};
    function log(type, n, ...rest) {
      if (!chunk) return;
      // a seal identical to the one in this level's previous attempt is written as "=" (it is the same seal cast again)
      if (rest.length && typeof rest[rest.length - 1] === 'string' && /^(fail|slip|win)$/.test(type)) { const s = rest[rest.length - 1]; if (lastSeal[n] === s) rest[rest.length - 1] = '='; else lastSeal[n] = s; }
      const e = [now() - chunk.t0, type]; if (n != null || rest.length) e.push(n == null ? null : n); while (rest.length && rest[rest.length - 1] === undefined) rest.pop(); e.push(...rest);
      chunk.ev.push(e);
      if (chunk.ev.length >= CHUNK_EVENTS || JSON.stringify(chunk.ev).length > CHUNK_BYTES) { writeChunk(true); upload(); openChunk(chunk.part + 1); lastSeal = {}; }
      writeChunk(/^(win|switch|hide)$/.test(type));
    }
    newSession();
    log('open', null, roster.testers[active].name);
    addEventListener('visibilitychange', () => { log(document.hidden ? 'hide' : 'show'); if (document.hidden) { writeChunk(true); clearTimeout(progT); if (remote && !roster.testers[active].auto) remote.put('progress', active, prog).catch(() => {}); } });
    addEventListener('pagehide', () => { writeChunk(true); });

    // ---- switching testers ----
    function setActive(id) {
      if (!roster.testers[id] || id === active) return prog;
      log('switch', null, roster.testers[id].name); writeChunk(true); upload();
      ls.set(KEY + '.t.' + active, prog);
      // a tester made automatically on a new device and never played is dropped once someone else is picked
      const was = roster.testers[active]; if (was && was.auto && !solvedCount(prog)) { delete roster.testers[active]; ls.del(KEY + '.t.' + active); }
      active = roster.active = id; roster.testers[id].ts = now(); saveRoster(); pushTester(id);
      prog = upgrade(ls.get(KEY + '.t.' + id) || blank()); lastSeal = {};
      newSession(); log('open', null, roster.testers[id].name);
      emit('switch'); return prog;
    }

    // ---- connecting the Remote: pull everything, merge, push back what the cloud lacks ----
    async function connect(r) {
      remote = r; if (!r) return;
      try {
        const [ts, ps] = await Promise.all([r.list('testers'), r.list('progress')]);
        let changedActive = false;
        const cloudP = {}; for (const d of ps) cloudP[d.id] = d.data;
        if (!ts.length) {   // this account has no profiles in the cloud yet: fold in its old single save, once
          const old = await r.legacy().catch(() => null);
          if (old && Object.keys(old.lv).length) {
            const o = { lv: old.lv, seen: (old.meta || {}).seen || {}, cold: (old.meta || {}).cold || 0, pal: (old.meta || {}).pal };
            for (const t of legacySplit(o, (old.meta || {}).cold ? 1 : 0)) {
              if (!roster.testers[t.id]) roster.testers[t.id] = { id: t.id, name: t.name, created: now(), ts: 1 };
              const mine = t.id === active ? prog : upgrade(ls.get(KEY + '.t.' + t.id) || blank());
              if (mergeProgress(mine, t.p) && t.id === active) changedActive = true;
              ls.set(KEY + '.t.' + t.id, mine);
            }
            const a = roster.testers[active]; if (a && a.auto && !solvedCount(prog)) { delete roster.testers[active]; ls.del(KEY + '.t.' + active); active = roster.active = 'p1'; prog = upgrade(ls.get(KEY + '.t.p1')); changedActive = true; newSession(); log('open', null, roster.testers.p1.name); }
          }
        }
        for (const d of ts) {
          const mine = roster.testers[d.id], v = d.data;
          if (!mine) roster.testers[d.id] = Object.assign({}, v);
          else if ((v.ts || 0) > (mine.ts || 0)) { mine.name = v.name; mine.ts = v.ts; }
        }
        // a brand-new device opened on an automatic, never-played tester: carry on as whoever played last instead
        const a = roster.testers[active];
        if (a && a.auto && !solvedCount(prog) && ts.length) {
          const last = ts.map(d => d.data).sort((x, y) => (y.ts || 0) - (x.ts || 0))[0];
          if (last) { delete roster.testers[active]; ls.del(KEY + '.t.' + active); active = roster.active = last.id; prog = upgrade(ls.get(KEY + '.t.' + last.id) || blank()); changedActive = true; newSession(); log('open', null, last.name); }
        }
        for (const id in roster.testers) {
          const t = roster.testers[id]; if (t.auto) continue;
          const mine = id === active ? prog : upgrade(ls.get(KEY + '.t.' + id) || blank());
          if (mergeProgress(mine, cloudP[id]) && id === active) changedActive = true;
          ls.set(KEY + '.t.' + id, mine);
          if (!cloudP[id] || JSON.stringify(cloudP[id].lv || {}) !== JSON.stringify(mine.lv || {})) r.put('progress', id, mine).catch(() => {});
          if (!ts.some(d => d.id === id && (d.data.ts || 0) >= (t.ts || 0))) r.put('testers', id, t).catch(() => {});
        }
        if (applySeeds()) changedActive = true;
        saveRoster(); upload(); uploadOld();
        emit(changedActive ? 'merged-active' : 'merged');
      } catch (e) { console.warn('save: could not reach the cloud copy', e); }
    }

    // ---- reading it all back (the notes screen and the export) ----
    async function allHistory() {
      const by = {};
      for (const id of idx) { const c = id === (chunk && chunk.id) ? chunk : ls.get(KEY + '.h.' + id); if (c) by[id] = c; }
      if (remote) { try { for (const d of await remote.list('history')) { const c = d.data; if (!by[d.id] || (c.ev || []).length > (by[d.id].ev || []).length) by[d.id] = c; } } catch (e) {} }
      return Object.values(by).sort((a, b) => a.t0 - b.t0);
    }
    function progressOf(id) { return id === active ? prog : upgrade(ls.get(KEY + '.t.' + id) || blank()); }
    // ---- a save carried from somewhere else (a file or pasted text) is merged in: it adds, it never takes away ----
    const played = p => Object.keys((p && p.lv) || {}).length > 0;
    function packAll() { return Object.values(roster.testers).map(t => ({ id: t.id, name: t.name, created: t.created, ts: t.ts, p: progressOf(t.id) })).filter(x => !roster.testers[x.id].auto || played(x.p)); }
    function takeIn(list) {
      let ok = true, newest = null;
      for (const x of list) {
        let t = roster.testers[x.id] || Object.values(roster.testers).find(t => !t.auto && t.name.toLowerCase() === x.name.toLowerCase());
        if (!t) t = roster.testers[x.id] = { id: x.id, name: x.name, created: x.created || now(), ts: x.ts || 1 };
        const mine = progressOf(t.id);
        mergeProgress(mine, x.p);
        for (const k in x.p) if (mine[k] === undefined) mine[k] = x.p[k];
        for (const n in x.p.lv) if (!mine.lv[n].code && x.p.lv[n].code) mine.lv[n].code = x.p.lv[n].code;   // an untouched seal here never blanks a written one
        if (t.auto) { t.name = x.name; delete t.auto; }
        t.ts = Math.max(t.ts || 0, x.ts || 0);
        ok = ls.set(KEY + '.t.' + t.id, mine) && ok;
        if (remote) { remote.put('testers', t.id, t).catch(() => {}); remote.put('progress', t.id, mine).catch(() => {}); }
        if (!newest || t.ts > newest.ts) newest = t;
      }
      // a fresh device still on its own untouched player carries on as whoever in the file played last
      const a = roster.testers[active];
      if (newest && a.auto && !played(prog)) { delete roster.testers[active]; ls.del(KEY + '.t.' + active); active = roster.active = newest.id; prog = upgrade(ls.get(KEY + '.t.' + active) || blank()); }
      ok = saveRoster() && ok; emit('merged-active');
      return ok;
    }
    return {
      VERSION,
      get active() { return active; }, get progress() { return prog; },
      testers: () => Object.values(roster.testers),
      tester: id => roster.testers[id || active],
      progressOf, solvedCount,
      save: () => saveProgress(active, prog),
      packAll, takeIn, setActive, log, connect, allHistory, onChange: f => listeners.push(f),
      add(name) { const id = newTester(name); return id; },
      rename(id, name) { const t = roster.testers[id]; if (!t || !(name || '').trim()) return; t.name = name.trim().slice(0, 40); t.ts = now(); delete t.auto; saveRoster(); pushTester(id); emit('roster'); },
      flush() { writeChunk(true); upload(); },
      remoteName: () => remote ? remote.name : '',
    };
  }
  // ---------------- the save as a file: both ways of writing, every player ----------------
  const WAYS = { words: 'wardsmith.v1', bytes: 'wardsmith0x.v1' };
  function pack(cur, curKey) {   // cur: the open store (its copy in memory is the newest)
    const out = { app: 'wardsmith', format: 1, made: new Date().toISOString(), ways: {} };
    for (const w in WAYS) if (WAYS[w] === curKey) out.ways[w] = cur.packAll(); else if (ls.get(WAYS[w] + '.roster') || ls.get(WAYS[w])) out.ways[w] = make(WAYS[w], { history: false }).packAll();
    try { out.surge = JSON.parse(ls.raw('wardsmith.surge')).best || 0; } catch (e) {}
    return JSON.stringify(out);
  }
  function read(text) {   // the text of a save -> the same, checked and tidied; throws if it is not one
    const d = JSON.parse(String(text).trim(), (k, v) => k === '__proto__' ? undefined : v), obj = v => v && typeof v === 'object' && !Array.isArray(v);
    if (!obj(d) || d.app !== 'wardsmith' || !obj(d.ways)) throw new Error('not a save');
    const ways = {}; let players = 0;
    for (const w in WAYS) {
      ways[w] = (Array.isArray(d.ways[w]) ? d.ways[w] : []).filter(x => obj(x) && /^[\w-]{1,40}$/.test(x.id) && obj(x.p)).map(x => {
        const p = x.p, lv = {};
        for (const n in (obj(p.lv) ? p.lv : {})) if (/^\d{1,3}$/.test(n) && obj(p.lv[n])) { const l = lv[n] = p.lv[n]; if (typeof l.code !== 'string') l.code = null; if (!obj(l.best) || typeof l.best.instr !== 'number' || typeof l.best.size !== 'number') l.best = null; }
        return { id: x.id, name: String(x.name || 'Player').slice(0, 40), created: +x.created || 0, ts: +x.ts || 0, p: Object.assign(p, { lv }) };
      });
      players += ways[w].length;
    }
    if (!players) throw new Error('empty');
    return { made: String(d.made || ''), surge: +d.surge || 0, ways };
  }
  function load(save, cur, curKey) {
    let ok = true;
    for (const w in WAYS) if (save.ways[w].length) ok = (WAYS[w] === curKey ? cur : make(WAYS[w], { history: false })).takeIn(save.ways[w]) && ok;
    let best = 0; try { best = JSON.parse(ls.raw('wardsmith.surge')).best || 0; } catch (e) {}
    if (save.surge > best) ls.set('wardsmith.surge', { best: save.surge });
    return ok;
  }
  window.SWSaves = { make, artifactRemote, mergeProgress, mergeLevel, pack, read, load };
})();
