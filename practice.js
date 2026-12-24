// The practice slate (byte version only): learn which byte is which rune. No clock, no score, nothing to lose.
//   Practice.deck(taught)          the cards, in the order the seals teach them
//   Practice.mind(memory, now)     what to ask next. It brings back what was missed soon, and what is known after longer and longer gaps. The player is never told.
//   Practice.open({...})           the screen
(function (G) {
  'use strict';
  const Glass = G.Glass || require('./glass.js'), HX = G.HX || require('./hex.js') && G.HX;
  // ---- what each rune does, in a few words ----
  const POS = ', every stone taken as positive', WHAT = {
    add: 'adds the two stones', sub: 'the first stone minus the second', mul: 'multiplies the two stones', div: 'divides the first stone by the second', div_s: 'divides the first stone by the second', div_u: 'divides' + POS,
    rem_s: 'what is left over after dividing', rem_u: 'what is left over' + POS, and: 'keeps the bits that both stones have', or: 'keeps the bits that either stone has', xor: 'keeps the bits where the stones differ',
    shl: 'slides the bits to the left', shr_s: 'slides the bits right and keeps the minus sign', shr_u: 'slides the bits right and fills in 0', rotl: 'turns the bits left: what falls off comes back', rotr: 'turns the bits right: what falls off comes back',
    clz: 'counts the 0 bits at the front', ctz: 'counts the 0 bits at the end', popcnt: 'counts the 1 bits', eqz: 'is the stone 0?', eq: 'are the two stones the same?', ne: 'are the two stones different?',
    lt: 'is the first less than the second?', gt: 'is the first greater than the second?', le: 'is the first less, or the same?', ge: 'is the first greater, or the same?',
    const: 'lays a number on the Column', load: 'reads from the Page', store: 'writes to the Page', load8_u: 'reads one byte, never negative', load8_s: 'reads one byte, which may be negative', load16_u: 'reads two bytes, never negative', load32_u: 'reads four bytes, never negative', store8: 'writes one byte', store16: 'writes two bytes',
    extend8_s: 'reads the last byte with its minus sign', extend16_s: 'reads the last two bytes with their minus sign', sqrt: 'the square root', abs: 'drops the minus sign', neg: 'turns the sign around', nearest: 'the nearest whole number', floor: 'down to a whole number', ceil: 'up to a whole number', min: 'the smaller of the two', max: 'the larger of the two',
    'local.get': 'lifts a copy of a named stone', 'local.set': 'keeps the top stone under a name', 'local.tee': 'keeps it under a name and leaves it standing', 'global.get': 'lifts a name that lasts', 'global.set': 'keeps a name that lasts',
    drop: 'throws the top stone away', nop: 'does nothing', select: 'keeps one of two stones, by the third', if: 'opens a room if the top stone isn\u2019t 0', else: 'otherwise', block: 'opens a room you can step out of', loop: 'opens a room you can go round again', end: 'closes a room',
    br: 'leaves for a room', br_if: 'leaves for a room if the top stone isn\u2019t 0', br_table: 'a branch with many doors', return: 'answers at once', unreachable: 'breaks the seal on purpose', call: 'calls a hand', call_indirect: 'calls whoever stands at that number',
    'memory.size': 'how many Pages there are', 'memory.grow': 'asks for more Pages', 'memory.copy': 'copies one stretch of the Page to another', 'memory.fill': 'fills a stretch of the Page with one byte',
    'i64.extend_i32_s': 'widens an i32 and keeps the minus sign', 'i64.extend_i32_u': 'widens an i32, never negative', 'i32.wrap_i64': 'cuts an i64 down to an i32', 'i32.trunc_f64_s': 'an f64 to an i32: drops the fraction', 'f64.convert_i32_s': 'an i32 to an f64', 'f64.convert_i32_u': 'an i32 to an f64, never negative',
    'i32.reinterpret_f32': 'the same bits, read as an i32', 'f32.reinterpret_i32': 'the same bits, read as an f32', 'f64.promote_f32': 'an f32 to an f64', 'f32.demote_f64': 'an f64 to an f32' };
  const say = n => { if (WHAT[n]) return WHAT[n]; const op = n.split('.')[1] || ''; if (WHAT[op]) return WHAT[op]; const m = /^(lt|gt|le|ge)_([su])$/.exec(op); return m ? WHAT[m[1]].replace('?', '') + (m[2] === 'u' ? POS + '?' : '?') : ''; };
  const KINDS = [['7F', 'i32', 'the kind for a whole number', 12], ['40', 'nothing', 'the room leaves nothing behind', 16], ['7E', 'i64', 'the kind for a wide whole number', 61], ['7C', 'f64', 'the kind for a fine number with a point', 65], ['7D', 'f32', 'the kind for a number with a point', 67]];
  function deck(taught) {   // taught: rune -> the seal that first teaches it
    const d = []; for (const c in Glass.NAME) { const n = Glass.NAME[c], w = say(n); if (!w || c == 28 || !taught.has(n)) continue; d.push({ id: n, b: HX.bytesOf(+c), n, w, at: taught.get(n) }); }
    for (const [b, n, w, at] of KINDS) d.push({ id: 'kind ' + n, b, n, w, at, kind: 1 });
    return d.sort((a, b) => a.at - b.at || (a.b.length - b.b.length) || (a.b < b.b ? -1 : 1));
  }
  const MIN = 6e4, DAY = 864e5, GAP = [0, 0, 8 * MIN, 20 * 36e5, 3 * DAY, 8 * DAY, 21 * DAY, 60 * DAY], SOON = [3, 6, 14, 30, 60, 90, 120, 150];
  const stem = c => c.n.replace(/^[if]\d\d\./, '').replace(/_[su]$/, ''), flip = b => b.length === 2 ? b[1] + b[0] : '', byte = c => parseInt(c.b.replace(/ /g, ''), 16);
  // how easily two cards are taken for each other
  const alike = (a, b) => (a.b.length === b.b.length && Math.abs(byte(a) - byte(b)) <= 3 ? 3 : 0) + (stem(a) === stem(b) ? 3 : 0) + (flip(a.b) === b.b ? 2 : 0) + (a.b.slice(-1) === b.b.slice(-1) ? 1 : 0) + (a.n.split('.')[0] === b.n.split('.')[0] ? 1 : 0) + (!!a.kind === !!b.kind ? 0 : -3) + (a.kind && b.kind ? 4 : 0);
  function mind(mem, clock = Date.now, rnd = Math.random) {   // mem: id -> { s how well known, r how well it can be called up, d when next, t last change, w last taken for }
    let turn = 0; const due = {}, last = [];
    const card = id => mem[id] || { s: -1, r: 0, d: 0 };
    function pick(pool, not = []) {
      const now = clock(), ban = new Set([...not, ...last.slice(-Math.min(3, Math.max(0, pool.length - 1 - not.length)))]), free = pool.filter(c => !ban.has(c.id)); let learning = pool.filter(c => mem[c.id] && card(c.id).s < 2).length, fresh = false;
      const W = free.map(c => { const m = card(c.id); if (m.s < 0) { if (fresh || learning >= 6) return 0; fresh = true; return learning < 3 ? 8 : 3; } if (m.s < 2) return (due[c.id] || 0) <= turn ? 6 : .3; return m.d <= now && (due[c.id] || 0) <= turn ? 4 : .4 / (1 + m.s); });
      let x = rnd() * W.reduce((a, b) => a + b, 0); for (let i = 0; i < free.length; i++) if (W[i] && (x -= W[i]) <= 0) return free[i]; return free.find((c, i) => W[i]) || free[0] || pool[0];
    }
    function mark(c, ok, o = {}) {   // o.recall: they gave the byte itself; o.w: what they took it for
      const now = clock(), m = Object.assign({}, card(c.id)), ripe = m.s < 2 || m.d <= now; const known = m.s < 0 && ok; if (m.s < 0) m.s = 0;   // right the very first time: they knew it already
      if (ok) { if (ripe) m.s = Math.min(7, m.s + (known ? 2 : 1)); if (o.recall) m.r = Math.min(3, (m.r || 0) + 1); if (ripe) m.d = now + GAP[m.s] * (.85 + rnd() * .3); } else { m.s = Math.max(0, m.s - 2); if (o.recall) m.r = Math.max(0, (m.r || 0) - 1); m.d = now; if (o.w) m.w = o.w; }
      m.d = Math.round(m.d); m.t = now; mem[c.id] = m; due[c.id] = ++turn + SOON[m.s]; last.push(c.id); if (last.length > 6) last.shift(); return m;
    }
    // three others that are easy to take for it
    // (and not all like the answer: the last is chosen for its likeness to another wrong one, so the answer isn't simply the one the rest resemble)
    function others(c, pool, k = 3) { const m = card(c.id), seen = new Set([c.b]), out = [], lone = rnd() < .5 ? 1 : 2; while (out.length < k) { const to = out.length < lone ? c : out[Math.floor(rnd() * out.length)]; let best = null, b = -1e9; for (const x of pool) { if (seen.has(x.b)) continue; const v = alike(to, x) + rnd() * 3 + (to === c && m.w === x.id ? 4 : 0); if (v > b) { b = v; best = x; } } if (!best) break; seen.add(best.b); out.push(best); } return out; }
    function five(pool) { const out = []; for (let i = 0; i < 40 && out.length < 5; i++) { const c = pick(pool.filter(x => !out.some(o => o.b === x.b || o.id === x.id))); if (c && !out.includes(c)) out.push(c); } for (const c of pool) if (out.length < 5 && !out.some(o => o.b === c.b)) out.push(c); return out; }
    return { pick, mark, others, five, card, presses: c => (card(c.id).r || 0) >= 2 };
  }
  const shuffle = a => { a = a.slice(); for (let i = a.length; i-- > 1;) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

  // ---------------- the screen ----------------
  const CSS = `#ovPrac{padding:10px 8px;place-items:stretch center}#ovPrac .card{display:flex;flex-direction:column;gap:8px;width:min(620px,100%);max-height:calc(100dvh - 20px);padding:12px 12px 14px;margin:0;box-sizing:border-box;text-align:left;overflow:auto}
#ovPrac .ptop{display:flex;align-items:center;gap:8px}#ovPrac .ptop h2{flex:1;margin:0;font-size:clamp(20px,6.4vw,26px)}
#prTabs{display:grid;grid-template-columns:repeat(4,1fr);gap:5px}#prTabs button{padding:6px 2px;min-height:44px;font:16px/1.1 var(--f-note)}#prTabs .on{background:#bfeee6;color:#0a1a1b;box-shadow:none}
#prBody{flex:1 0 auto;display:flex;flex-direction:column;gap:10px;justify-content:center}
#prBody .ask{font:italic 18px/1.3 var(--f-note);text-align:center;margin:0;color:#d5e6e1}
.prq{align-self:center;text-align:center;min-width:128px;padding:12px 20px;border-radius:46% 54% 50% 50%/58% 48% 52% 42%;color:#16302f;background:radial-gradient(70% 90% at 28% 18%,#fff 0%,transparent 60%),#a9d8ce;box-shadow:inset 0 -4px 8px #0004,0 4px 10px #000a}
.prq b{display:block;font:700 42px/1.1 "Ward Figures","Almendra",serif}.prq.w{border-radius:14px 11px 15px 12px;padding:12px 18px;max-width:96%}.prq.w b{font:700 clamp(21px,6.6vw,28px)/1.15 var(--f-stone)}.prq small{display:block;font:italic 16px/1.25 var(--f-note)}
.propts{display:grid;gap:8px}.propts.by{grid-template-columns:1fr 1fr}.propts button{min-height:58px;text-align:left;padding:7px 13px}.propts.by button{text-align:center;font:700 28px "Ward Figures","Almendra",serif;min-height:66px}
.prm b{display:block;font:700 18px/1.15 var(--f-stone);color:#bfeee6;overflow-wrap:anywhere}.prm small{display:block;font:15.5px/1.2 var(--f-note);color:#dbe9e4}
#prBody .yes{outline:3px solid #7be0a6;outline-offset:-1px;opacity:1}#prBody .no{outline:3px dashed #ffb0a4;outline-offset:-1px;opacity:1}.propts.done button{cursor:default}.propts.done button:not(.yes):not(.no){opacity:.72}
@media (hover:none){#ovPrac button:hover{border-color:#060d0f}#ovPrac .prpair .joined:hover{border-color:#7be0a6}}#prSay,#prFoot{flex:none}#prSay{min-height:86px;display:flex;flex-direction:column;gap:8px;align-items:center;justify-content:flex-start;text-align:center;font:18px/1.35 var(--f-note)}#prSay.low{min-height:80px}#prBody:focus{outline:0}#prSay p{margin:0}#prSay .hx{color:#ffe3a6}
.prnear{display:flex;flex-wrap:wrap;justify-content:center;gap:5px}.prnear span{border:1px solid #45666a;border-radius:9px;padding:3px 8px;font:14.5px/1.15 var(--f-note);background:#0a171acc}.prnear b{display:block;font:700 18px/1.1 "Ward Figures","Almendra",serif;color:#ffe3a6}.prnear .me{border-color:#7be0a6}
.prbtn{display:flex;gap:8px;justify-content:center;align-items:center;flex-wrap:wrap}.prlink{font:italic 16px var(--f-note)!important}
.prslots{display:flex;gap:8px;justify-content:center}.prslots i{width:50px;height:58px;display:grid;place-items:center;border-radius:12px;border:2px dashed #6f9a94;font:700 38px "Ward Figures","Almendra",serif;font-style:normal;color:#ffe3a6;background:#081214}.prslots i[hidden]{display:none}.prslots i.on{border-style:solid}.prslots i:nth-child(2){margin-right:8px}.prslots i.yes{border:2px solid #7be0a6;outline:0!important}.prslots i.no{border:2px solid #ffb0a4;outline:0!important}
.prpad{display:grid;grid-template-columns:repeat(4,1fr);gap:6px;width:min(340px,100%);align-self:center}.prpad button{min-height:44px;padding:2px;font:700 24px "Ward Figures","Almendra",serif}
.prpair{display:grid;grid-template-columns:minmax(76px,.42fr) 1fr;gap:8px clamp(18px,8vw,60px);touch-action:none;user-select:none;-webkit-user-select:none;-webkit-touch-callout:none}
.prpair button{touch-action:none;cursor:grab;min-height:64px;padding:6px 11px;display:flex;align-items:center;gap:10px;text-align:left}.prpair .pb{justify-content:center;font:700 27px "Ward Figures","Almendra",serif;flex-direction:column;gap:0;padding:4px}
.prpair button.sel{outline:3px solid #f2c46d;outline-offset:1px}.prpair button.over{outline:3px dashed #f2c46d;outline-offset:1px}.prpair button.held{position:relative;z-index:5;cursor:grabbing;box-shadow:0 10px 22px #000c;pointer-events:none}
.prpair .gone{visibility:hidden}.prpair .joined{cursor:default;border-color:#7be0a6;animation:prjoin .45s}.prpair .joined>b{font:700 23px "Ward Figures","Almendra",serif;color:#ffe3a6;flex:none}.prpair .miss{animation:prmiss .4s}
@keyframes prjoin{40%{transform:scale(1.04);box-shadow:0 0 22px #7be0a688}}@keyframes prmiss{25%{transform:translateX(-6px)}60%{transform:translateX(5px)}}
#prFoot{display:flex;justify-content:center}#prFoot label{display:flex;align-items:center;gap:8px;font:italic 16px var(--f-note);min-height:40px;color:#d5e6e1}#prFoot input{width:20px;height:20px;accent-color:#f2c46d}
@media (max-width:372px),(max-height:640px){#ovPrac{padding:5px}#ovPrac .card{padding:8px 9px;gap:5px;max-height:calc(100dvh - 10px)}#prBody{gap:7px}.prq{padding:7px 16px}.prq b{font-size:33px}.propts{gap:6px}.propts button{min-height:50px;padding:5px 10px}.propts.by button{min-height:54px}.prpair{row-gap:6px}.prpair button{min-height:58px;padding:4px 8px;gap:7px}.prm b{font-size:16.5px}.prm small{font-size:14.5px}.prslots i{width:42px;height:46px;font-size:30px}.prpad{gap:4px}.prpad button{min-height:40px;font-size:21px}#prTabs button{font-size:14.5px;min-height:40px}#prSay{min-height:74px;font-size:16.5px;gap:6px}#prSay.low{min-height:72px}#prSay.ans+#prFoot{display:none}#prSay.low .prbtn button{min-height:36px;padding:4px 14px}#prBody .ask{font-size:16.5px}.prpair .prm small{font-size:14px;line-height:1.12}.prpair{row-gap:5px}.prpair button{min-height:55px}#prFoot label{min-height:32px;font-size:15px}}`;
  const MODES = [['mix', 'A bit of each'], ['pair', 'Pair them up'], ['read', 'What is it?'], ['call', 'Which byte?']], YES = ['Yes.', 'That\u2019s it.', 'Right.', 'Just so.'];
  const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;'), hx = b => `<span class="hx">${b}</span>`;
  let el = null;
  // o: { taught, reached, mem, save(), sfx, kept: {every, mode} }
  function open(o) {
    const $ = id => document.getElementById(id);
    if (!el) { const st = document.createElement('style'); st.textContent = CSS; document.head.append(st); el = $('ovPrac');
      el.innerHTML = `<div class="card"><div class="ptop"><h2 id="prHead">Practice slate</h2><button id="prClose">Close</button></div><div id="prTabs" role="group" aria-label="What to practise">${MODES.map(([k, n]) => `<button data-m="${k}">${n}</button>`).join('')}</div><div id="prBody" tabindex="-1"></div><div id="prSay" aria-live="polite"></div><div id="prFoot"><label><input type="checkbox" id="prAll">Include runes you haven\u2019t met yet</label></div></div>`; }
    const all = deck(o.taught), M = mind(o.mem), coarse = matchMedia('(pointer:coarse)').matches, body = $('prBody'), out = $('prSay'), pref = o.pref, snd = k => { try { o.sfx[k](0); } catch (e) {} };
    const pool = () => { if (pref.every) return all; const p = all.filter(c => c.at <= o.reached); return p.length >= 8 ? p : all.slice(0, 8); };
    let mode = MODES.some(m => m[0] === pref.mode) ? pref.mode : 'mix', n = 0, keys = null, yes = 0, few = null;
    const focus = e => { if (!coarse && e) e.focus({ preventScroll: true }); };
    const tail = (c, html, near) => { const i = all.filter(x => !x.kind && x.b.length === c.b.length).sort((a, b) => byte(a) - byte(b)), at = i.indexOf(c), row = near && at >= 0 ? i.slice(Math.max(0, at - 1), at + 2).filter(x => Math.abs(byte(x) - byte(c)) <= 3) : [];
      out.className = 'ans'; out.innerHTML = `<p>${html}</p>${row.length > 1 ? `<div class="prnear" aria-label="Its neighbours">${row.map(x => `<span class="${x === c ? 'me' : ''}"><b>${x.b}</b>${esc(x.n)}</span>`).join('')}</div>` : ''}<div class="prbtn"><button id="prNext">Go on</button></div>`; $('prNext').onclick = next; focus($('prNext')); $('prNext').scrollIntoView({ block: 'nearest' }); };
    const full = c => `${c.kind ? 'After a name or a room, ' : ''}${hx(c.b)} is <b>${esc(c.n)}</b>: ${esc(c.w)}`;
    function end(c, ok, x, recall) { M.mark(c, ok, { recall, w: x && x.id }); o.save(); keys = null; snd(ok ? 'hold' : 'tap'); tail(c, ok ? `${YES[yes++ % YES.length]} ${full(c)}${/[?.]$/.test(c.w) ? '' : '.'}` : `${x ? `${hx(x.b)} is ${esc(x.n)}. ` : ''}${full(c)}${/[?.]$/.test(c.w) ? '' : '.'}`, !ok); }
    const unsure = f => { out.className = ''; out.innerHTML = '<div class="prbtn"></div>'; const b = document.createElement('button'); b.className = 'prlink ghost'; b.textContent = 'Show me'; b.onclick = f; out.firstChild.append(b); return out.firstChild; };
    function choose(c, read) {   // read: byte -> meaning; otherwise meaning -> byte
      const opts = few && few.c === c ? few.opts : shuffle([c, ...M.others(c, pool().length > 5 ? pool() : all)]); few = { c, opts };   // the same few for as long as the question stands
      body.innerHTML = `<p class="ask">${read ? 'What is this byte?' : 'Which byte is this?'}</p>${read ? `<div class="prq"><b>${c.b}</b></div>` : `<div class="prq w"><b>${esc(c.n)}</b><small>${esc(c.w)}</small></div>`}<div class="propts ${read ? '' : 'by'}">${opts.map((x, i) => read ? `<button data-i="${i}" class="prm"><b>${esc(x.n)}</b><small>${esc(x.w)}</small></button>` : `<button data-i="${i}">${x.b}</button>`).join('')}</div>`;
      const box = body.querySelector('.propts'), done = i => { if (box.classList.contains('done')) return; box.classList.add('done'); const x = opts[i]; [...box.children].forEach((b, j) => { if (opts[j] === c) b.classList.add('yes'); else if (j === i) b.classList.add('no'); }); end(c, x === c, x === c ? null : x, !read); };
      box.onclick = e => { const b = e.target.closest('button'); if (b) done(+b.dataset.i); }; const bar = unsure(() => done(-1)); keys = k => { if (/^[1-4]$/.test(k) && opts[k - 1]) { done(k - 1); return true; } };
      if (!read) { const b = document.createElement('button'); b.className = 'prlink ghost'; b.textContent = 'Press it myself'; b.onclick = () => press(c); bar.append(b); }
      body.focus({ preventScroll: true });
    }
    function press(c) {   // meaning -> byte, one figure at a time
      const want = c.b.replace(/ /g, ''); let got = '', over = false; const room = () => got.startsWith('FC') ? 4 : 2;   // two boxes, and two more only once FC is pressed: their number says nothing
      body.innerHTML = `<p class="ask">Press its byte.</p><div class="prq w"><b>${esc(c.n)}</b><small>${esc(c.w)}</small></div><div class="prslots" role="status"><i></i><i></i><i hidden></i><i hidden></i></div><div class="prpad">${[...'0123456789ABCDEF'].map(d => `<button data-d="${d}">${d}</button>`).join('')}</div>`;
      const S = [...body.querySelectorAll('.prslots i')], bar = unsure(() => done(true)), ok = document.createElement('button'), bk = document.createElement('button'), some = document.createElement('button');
      ok.textContent = 'That\u2019s it'; bk.textContent = '\u232b'; bk.setAttribute('aria-label', 'Take the last figure away'); some.className = 'prlink ghost'; some.textContent = 'Give me a few'; some.onclick = () => choose(c); bar.prepend(bk, ok); bar.append(some);
      const draw = () => { S.forEach((s, i) => { s.textContent = got[i] || ''; s.classList.toggle('on', i < got.length); s.hidden = i >= room(); }); ok.disabled = got.length < room(); bk.disabled = !got; };
      const add = d => { if (over || got.length >= room()) return; got += d; snd('tick'); draw(); }, back = () => { if (!over) { got = got.slice(0, -1); draw(); } };
      const done = gave => { if (over || !gave && got.length < room()) return; over = true; const right = !gave && got === want, x = all.find(x => x.b.replace(/ /g, '') === got && !x.kind === !c.kind); S.forEach((s, i) => { s.hidden = i >= want.length; if (s.hidden) return; s.textContent = want[i]; s.classList.add(right || gave || got[i] === want[i] ? 'yes' : 'no'); }); body.querySelectorAll('.prpad button').forEach(b => { b.disabled = true; }); end(c, right, right || gave ? null : x || null, true); if (!right && !gave && !x) out.querySelector('p').insertAdjacentHTML('afterbegin', `You pressed ${hx(got)}. `); };
      body.querySelector('.prpad').onclick = e => { const b = e.target.closest('button'); if (b) add(b.dataset.d); }; bk.onclick = back; ok.onclick = () => done();
      keys = k => { if (/^[0-9a-f]$/i.test(k)) { add(k.toUpperCase()); return true; } if (k === 'Backspace') { back(); return true; } if (k === 'Enter' && got.length === room()) { done(); return true; } }; draw(); body.focus({ preventScroll: true });
    }
    function pairs() {   // two columns of five
      const five = M.five(pool().length > 5 ? pool() : all), L = shuffle(five), R = shuffle(five), missed = new Set(); let left = 5, sel = null, hold = null;
      body.innerHTML = `<p class="ask">Drag each byte to its meaning.</p><div class="prpair">${L.map((c, i) => `<button class="pb" data-s="0" data-i="${i}">${c.b}</button><button class="pm" data-s="1" data-i="${i}"><span class="prm"><b>${esc(R[i].n)}</b><small>${esc(R[i].w)}</small></span></button>`).join('')}</div>`; out.innerHTML = '';
      const box = body.querySelector('.prpair'), of = b => (b.dataset.s === '0' ? L : R)[+b.dataset.i], live = b => b && !b.classList.contains('gone') && !b.classList.contains('joined');
      body.focus({ preventScroll: true }); out.className = 'low'; const pickUp = b => { if (sel) sel.classList.remove('sel'); sel = b; if (b) b.classList.add('sel'); [...box.children].forEach(x => x.setAttribute('aria-pressed', String(x === sel))); };
      function meet(a, b) {   // true if they belong together
        pickUp(null); const c = of(a), d = of(b); if (c !== d) { missed.add(c); missed.add(d); M.mark(c, false, { w: d.id }); M.mark(d, false, { w: c.id }); o.save(); snd('tap'); for (const x of [a, b]) { x.classList.remove('miss'); void x.offsetWidth; x.classList.add('miss'); } out.innerHTML = '<p>Not those two. Try another.</p>'; return false; }
        const B = a.dataset.s === '0' ? a : b, W = B === a ? b : a; B.classList.add('gone'); B.tabIndex = -1; W.classList.add('joined'); W.insertAdjacentHTML('afterbegin', `<b>${c.b}</b>`); W.tabIndex = -1; if (!missed.has(c) && left > 1) M.mark(c, true);   // the last pair is left over: it shows nothing
        o.save(); snd('hold'); out.innerHTML = '';
        if (!--left) { out.innerHTML = `<p>${missed.size ? 'All five, home again.' : 'All five, first time.'}</p><div class="prbtn"><button id="prNext">Go on</button></div>`; $('prNext').onclick = next; focus($('prNext')); $('prNext').scrollIntoView({ block: 'nearest' }); } else focus([...box.children].find(x => live(x) && x.dataset.s === a.dataset.s)); return true;
      }
      const tap = b => { if (!live(b)) return; if (sel === b) pickUp(null); else if (sel && sel.dataset.s !== b.dataset.s) meet(sel, b); else { pickUp(b); snd('tick'); } };
      const under = (x, y, b) => { const r = b.getBoundingClientRect(), mx = r.left + r.width / 2, my = r.top + r.height / 2; let best = null, d = 1e9; for (const t of box.children) { if (t.dataset.s === b.dataset.s || !live(t)) continue; const q = t.getBoundingClientRect(); for (const [px, py] of [[x, y], [mx, my]]) if (px > q.left - 14 && px < q.right + 14 && py > q.top - 5 && py < q.bottom + 5) { const e = Math.abs(py - (q.top + q.height / 2)); if (e < d) { d = e; best = t; } } } return best; };
      const over = t => { for (const x of box.children) x.classList.toggle('over', x === t); };
      const letGo = (e, drop) => { if (!hold || e.pointerId !== hold.id) return; const h = hold, b = h.b; hold = null; over(null); if (!h.moved) return; h.b.dataset.drag = '1'; setTimeout(() => { delete b.dataset.drag; }, 60); const t = drop && under(e.clientX, e.clientY, b), was = b.style.transform; b.classList.remove('held'); b.style.transform = '';
        if (t && meet(b, t)) return; if (!matchMedia('(prefers-reduced-motion: reduce)').matches) b.animate([{ transform: was }, { transform: 'none' }], { duration: 240, easing: 'cubic-bezier(.2,.8,.3,1)' }); };
      box.addEventListener('pointerdown', e => { const b = e.target.closest('button'); if (hold || e.button || !live(b)) return; hold = { b, id: e.pointerId, x: e.clientX, y: e.clientY, moved: false }; try { b.setPointerCapture(e.pointerId); } catch (x) {} });
      box.addEventListener('pointermove', e => { if (!hold || e.pointerId !== hold.id) return; const dx = e.clientX - hold.x, dy = e.clientY - hold.y; if (!hold.moved && Math.hypot(dx, dy) < 7) return; if (!hold.moved) { hold.moved = true; pickUp(null); hold.b.classList.remove('miss'); hold.b.getAnimations().forEach(a => a.cancel()); hold.b.classList.add('held'); out.innerHTML = ''; snd('tick'); } hold.b.style.transform = `translate(${dx}px,${dy}px)`; over(under(e.clientX, e.clientY, hold.b)); });
      box.addEventListener('pointerup', e => letGo(e, true)); box.addEventListener('pointercancel', e => letGo(e, false));
      box.addEventListener('click', e => { const b = e.target.closest('button'); if (b && !b.dataset.drag) tap(b); }); keys = null;
    }
    function next() {
      n++; few = null; out.className = ''; el.querySelector('.card').scrollTop = 0; let m = mode; if (m === 'mix') m = n % 5 === 1 ? 'pair' : n % 2 ? 'call' : 'read';
      if (m === 'pair') return pairs(); const c = M.pick(pool()); if (m === 'read') choose(c, true); else if (M.presses(c)) press(c); else choose(c, false);
    }
    const tabs = () => { for (const b of $('prTabs').children) { b.classList.toggle('on', b.dataset.m === mode); b.setAttribute('aria-pressed', String(b.dataset.m === mode)); } };
    $('prTabs').onclick = e => { const b = e.target.closest('button'); if (!b) return; mode = pref.mode = b.dataset.m; n = 0; tabs(); o.save(); next(); };
    $('prAll').checked = !!pref.every; $('prAll').onchange = () => { pref.every = $('prAll').checked ? 1 : 0; o.save(); n = 0; next(); };
    el.onkeydown = e => { if (e.ctrlKey || e.metaKey || e.altKey || !keys) return; if (e.key === 'Enter' && e.target.closest('#prSay,.ptop,#prTabs')) return; if (keys(e.key)) { e.preventDefault(); e.stopPropagation(); } };
    $('prClose').onclick = () => { keys = null; el.classList.remove('on'); }; tabs(); el.classList.add('on'); next();
  }
  G.Practice = { deck, mind, open, alike, say };
  if (typeof module !== 'undefined') module.exports = G.Practice;
})(typeof window !== 'undefined' ? window : globalThis);
