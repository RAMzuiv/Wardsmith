// The Bloom Surge: a real-time counter-casting duel that trains instruction recall.
// The Bloom shows the Column before and after; you type the instruction that does it. Any instruction that
// produces the same result is accepted. Best streak kept in localStorage 'wardsmith.surge'.
(function () {
  'use strict';
  const I = x => x | 0, U = x => x >>> 0;
  const rotl = (a, k) => I((a << (k & 31)) | (a >>> ((32 - (k & 31)) & 31)));
  const OPS = [
    ['i32.add', 0, 2, (a, b) => I(a + b)], ['i32.sub', 0, 2, (a, b) => I(a - b)], ['i32.mul', 0, 2, (a, b) => Math.imul(a, b)],
    ['i32.div_s', 0, 2, (a, b) => b === 0 ? null : I(a / b)], ['i32.rem_s', 0, 2, (a, b) => b === 0 ? null : I(a % b)], ['drop', 0, 1, () => undefined],
    ['i32.eqz', 1, 1, a => +(a === 0)], ['i32.eq', 1, 2, (a, b) => +(a === b)], ['i32.ne', 1, 2, (a, b) => +(a !== b)],
    ['i32.lt_s', 1, 2, (a, b) => +(a < b)], ['i32.gt_s', 1, 2, (a, b) => +(a > b)], ['i32.le_s', 1, 2, (a, b) => +(a <= b)], ['i32.ge_s', 1, 2, (a, b) => +(a >= b)],
    ['select', 1, 3, (a, b, c) => c ? a : b],
    ['i32.div_u', 2, 2, (a, b) => b === 0 ? null : I(U(a) / U(b))], ['i32.rem_u', 2, 2, (a, b) => b === 0 ? null : I(U(a) % U(b))],
    ['i32.and', 3, 2, (a, b) => a & b], ['i32.or', 3, 2, (a, b) => a | b], ['i32.xor', 3, 2, (a, b) => a ^ b],
    ['i32.shl', 3, 2, (a, b) => a << b], ['i32.shr_s', 3, 2, (a, b) => a >> b], ['i32.shr_u', 3, 2, (a, b) => I(a >>> b)],
    ['i32.rotl', 3, 2, (a, b) => rotl(a, b)], ['i32.rotr', 3, 2, (a, b) => rotl(a, 32 - (b & 31))],
    ['i32.clz', 3, 1, a => Math.clz32(a)], ['i32.ctz', 3, 1, a => a === 0 ? 32 : 31 - Math.clz32(a & -a)], ['i32.popcnt', 3, 1, a => { let c = 0; a >>>= 0; while (a) { c += a & 1; a >>>= 1; } return c; }],
    ['i32.lt_u', 3, 2, (a, b) => +(U(a) < U(b))], ['i32.gt_u', 3, 2, (a, b) => +(U(a) > U(b))],
  ];
  const TEN = {
    start: ['oh. it\'s you. let\'s see what you remember.', 'i grew while you slept. did you?', 'the ward is thin here. hold it, if you can.'],
    hit: ['hm.', 'lucky.', 'that one you taught me.', 'faster, gardener.', 'you remember more than she told you.', 'again, then.', 'mm. the old hand.'],
    miss: ['no. that isn\'t it.', 'you used to be faster.', 'the coral likes that answer.', 'close. closer than she\'d like.', 'try remembering harder.'],
    end: ['the ward falls. it\'s all right. i\'ll be here when you come back.', 'that\'s enough for tonight. sleep. i won\'t.', 'you held longer than last time. i noticed.'],
  };
  const pick = a => a[Math.floor(Math.random() * a.length)];
  const rnd = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
  const norm = s => String(s).trim().replace(/\s+/g, ' ').toLowerCase();
  let best = 0; try { best = +(JSON.parse(localStorage.getItem('wardsmith.surge') || '{}').best || 0); } catch (e) { }
  function reached() {
    let m = 0;
    try { const s = JSON.parse(localStorage.getItem('wardsmith.v1') || '{}'); for (const k in (s.lv || {})) if (s.lv[k].solved && typeof LEVELS !== 'undefined' && LEVELS[k - 1]) m = Math.max(m, LEVELS[k - 1].ch); } catch (e) { }
    return m;
  }
  function operand(op, i) {
    const n = op[0];
    if (/shl|shr|rot/.test(n) && i === 1) return rnd(1, 6);
    if (/clz|ctz|popcnt/.test(n)) return rnd(1, 4096) << rnd(0, 6);
    if (/and|or|xor/.test(n)) return rnd(0, 31);
    if (/_u/.test(n) && Math.random() < 0.5) return -rnd(1, 9);
    if (n === 'select' && i === 2) return rnd(0, 1);
    if (/div|rem/.test(n) && i === 1) return rnd(2, 7) * (Math.random() < 0.2 ? -1 : 1);
    if (/eq|ne/.test(n) && Math.random() < 0.5) return 5;
    return rnd(-3, 24);
  }
  function make(ch) {
    const pool = OPS.filter(o => o[1] <= ch);
    for (let t = 0; t < 50; t++) {
      const op = pick(pool), args = Array.from({ length: op[2] }, (_, i) => operand(op, i));
      const r = op[3](...args); if (r === null) continue;
      const under = Math.random() < 0.45 ? [rnd(0, 99)] : [];
      const after = r === undefined ? under : [...under, r];
      // every available instruction of the same arity that gives the same Column is a valid counter
      const ok = pool.filter(o => o[2] === op[2] && (() => { const x = o[3](...args); return x !== null && x === r; })()).map(o => o[0]);
      return { before: [...under, ...args], after, ok, name: op[0] };
    }
    return make(0);
  }
  const el = (t, css, txt) => { const e = document.createElement(t); if (css) e.style.cssText = css; if (txt != null) e.textContent = txt; return e; };
  const CSS = `#surge{position:fixed;inset:0;z-index:30;overflow:auto;color:var(--ink);background:radial-gradient(ellipse at 50% 110%,#3a1715 0,#050b0c 62%)}
#surge .cor{position:fixed;left:0;right:0;bottom:0;height:20%;background:linear-gradient(0deg,#ff7a6bcc,#ff7a6b22 85%,transparent);transition:height .25s;pointer-events:none}
#surge .cor svg{position:absolute;bottom:0;left:0;width:100%;height:100%;opacity:.9}
#surge .in{position:relative;max-width:560px;margin:0 auto;padding:8px 10px;display:flex;flex-direction:column;gap:8px}
#surge .hd{display:flex;align-items:center;gap:10px}#surge h2{flex:1;margin:0;font:700 23px/1.1 var(--f-title);color:#ff9b8f}
#surge .slab{border:1px solid #4a6a6c;border-radius:10px;padding:10px 12px;background:var(--grain),linear-gradient(170deg,#1d3033 0%,#101f22 100%);box-shadow:0 3px 10px #000a}
#surge .say{min-height:1.35em;font:18px/1.35 var(--f-title);color:#ffb3a8}#surge .say.o{color:#f0b571}
#surge .hud{display:flex;justify-content:space-between;font:italic 16px var(--f-note);color:#ffe3a6}
#surge .stg{display:flex;justify-content:center;align-items:flex-end;gap:22px;min-height:146px;margin-top:4px}
#surge .c{display:flex;flex-direction:column;align-items:center;gap:3px;width:110px}#surge .c i{font:italic 15px var(--f-note);color:#c5dad6;margin-bottom:4px}
#surge .c .base{width:96px;height:7px;border-radius:3px;background:linear-gradient(#8d9c98,#4d5a57);box-shadow:0 2px 4px #000a}
#surge .c .stone{width:86px;height:29px;padding:0;display:flex;align-items:center;justify-content:center}#surge .c .none{height:29px;font:italic 15px/29px var(--f-note);color:#c5dad6}
#surge .c.want .stone.top{background:radial-gradient(70% 90% at 28% 18%,#fff6,transparent 60%),#ff9b8f;box-shadow:inset 0 -3px 5px #0004,0 0 14px #ff7a6b99,0 2px 4px #000a;color:#2a0d08}
#surge .ar{font:26px var(--f-title);color:#ff9b8f;padding-bottom:22px}
#surge .rw{display:flex;gap:8px;align-items:center}#surge input{flex:1;min-width:0;font:700 19px var(--f-stone);padding:11px 12px;background:#081214;color:var(--moon);border:1px solid #b8655c;border-radius:9px;outline:none}
#surge input:focus{border-color:#ffb3a8;box-shadow:0 0 0 2px #ff7a6b55}
#surge .fl{min-height:1.4em;font:17px/1.4 var(--f-note);color:#c5dad6}#surge .fl.ok{color:#8fe6b0}#surge .fl.bad{color:#ffb3a8}#surge .big{font:700 60px var(--f-title);color:var(--gold);align-self:center}
@media (max-width:639px){#surge .in{padding:5px 8px;gap:5px}#surge .hd button{min-height:36px;padding:4px 12px}#surge h2{font-size:21px}#surge .slab{padding:6px 10px}#surge .say{font-size:16px;line-height:1.25;min-height:2.5em}#surge .stg{min-height:128px;margin-top:0}#surge .c .stone{height:25px}#surge .c i{margin-bottom:1px}#surge .rw .pri{min-height:42px;padding:6px 18px}}`;
  const snd = k => { if (window.wardSfx) window.wardSfx[k](0); };
  function column(vals, label, cls) {
    const w = el('div'); w.className = 'c ' + cls; w.append(el('i', '', label));
    if (!vals.length) { const n = el('div', '', 'bare'); n.className = 'none'; w.append(n); }
    for (let i = vals.length - 1; i >= 0; i--) { const s = el('div', '', String(vals[i])); s.className = 'stone' + (i === vals.length - 1 ? ' top' : ''); w.append(s); }
    const b = el('div'); b.className = 'base'; w.append(b); return w;
  }
  let ov = null;
  function open() {
    if (ov) return;
    const ch = reached();
    let h = 20, streak = 0, breaches = 0, cur = null, last = performance.now(), alive = true, rate = 5.5, raf = 0, lock = 0;
    if (!document.getElementById('surgeCss')) { const c = el('style', '', CSS); c.id = 'surgeCss'; document.head.append(c); }
    const box = (c, ...k) => { const d = el('div'); d.className = c; d.append(...k); return d; };
    ov = box(''); ov.id = 'surge';
    const coral = box('cor');
    const svg = document.querySelector('#coralg'); if (svg) { const s = svg.closest('svg').cloneNode(true); s.removeAttribute('class'); coral.append(s); }
    const bFlee = el('button', '', 'Withdraw'); bFlee.className = 'ghost';
    const bCast = el('button', '', 'Cast'); bCast.className = 'pri'; bCast.id = 'surgeCast';
    const voice = box('say'), stage = box('stg'), flash = box('fl'), st = box('hud');
    const inp = el('input'); inp.placeholder = 'which rune did that?'; inp.setAttribute('aria-label', 'Name the rune'); inp.setAttribute('autocapitalize', 'off'); inp.setAttribute('autocorrect', 'off'); inp.setAttribute('autocomplete', 'off'); inp.spellcheck = false; inp.id = 'surgeIn';
    ov.append(coral, box('in', box('hd', el('h2', '', 'Bloom Surge'), bFlee), box('slab', voice, st, stage), box('slab', box('rw', inp, bCast), flash))); document.body.append(ov);
    const say = (who, t) => { voice.classList.toggle('o', who === 'odile'); voice.textContent = (who === 'odile' ? 'Odile: ' : '') + t; };
    const tell = (c, t) => { flash.className = 'fl ' + c; flash.textContent = t; };
    const hud = () => { st.textContent = ''; [`held ${streak}`, `wards ${'◆'.repeat(3 - breaches)}${'◇'.repeat(breaches)}`, `best ${best}`].forEach(t => st.append(el('span', '', t))); };
    function next() {
      cur = make(ch); stage.textContent = '';
      stage.append(column(cur.before, 'it was', ''), box('ar', '→'), column(cur.after, 'it became', 'want'));
      inp.value = ''; inp.focus(); hud();
    }
    function cast() {
      if (!alive || !cur) return; let g = norm(inp.value); if (!g) return; if (!/^(i32\.|drop$|select$)/.test(g)) g = 'i32.' + g;   // the short name will do
      if (cur.ok.includes(g)) {
        streak++; h = Math.max(0, h - 24); rate += 0.35; snd('hold'); tell('ok', `${g}. The coral recoils.`);
        if (streak === 5) say('odile', 'Keep going. It\'s slowing.'); else if (streak === 12) say('tenant', '...stop that.'); else if (Math.random() < 0.45) say('tenant', pick(TEN.hit));
        next();
      } else {
        h = Math.min(100, h + 18); snd('coral'); tell('bad', `It was ${cur.name}. The coral climbs.`);
        say('tenant', pick(TEN.miss)); if (h >= 100) breach(); else next();
      }
    }
    function breach() {
      breaches++; h = 35; hud(); snd('crack');
      if (breaches >= 3) return end();
      say('tenant', breaches === 1 ? 'a crack. just a small one.' : 'one ward left, gardener.'); next();
    }
    function end() {
      alive = false; cancelAnimationFrame(raf); const was = best; if (streak > best) { best = streak; try { localStorage.setItem('wardsmith.surge', JSON.stringify({ best })); } catch (e) { } }
      say('tenant', streak > was ? TEN.end[2] : pick(TEN.end.slice(0, 2))); stage.textContent = '';
      stage.append(box('big', String(streak)));
      tell('', `${streak === 1 ? 'working' : 'workings'} countered before the ward fell.`);
      inp.disabled = true; inp.style.display = 'none'; bCast.textContent = 'Stand again'; bCast.onclick = () => { close(); open(); }; hud();
    }
    function tick(t) {
      const dt = Math.min(0.2, (t - last) / 1000); last = t;
      if (alive && performance.now() > lock) { h += rate * dt; if (h >= 100) breach(); }
      coral.style.height = Math.max(8, h) + '%';
      if (alive) raf = requestAnimationFrame(tick);
    }
    function close() { if (!ov) return; alive = false; cancelAnimationFrame(raf); ov.remove(); ov = null; document.removeEventListener('keydown', key, true); }
    const key = e => { if (!ov) return; if (e.key === 'Escape') { e.preventDefault(); close(); } else if (e.key === 'Enter') { e.preventDefault(); e.stopPropagation(); if (alive) cast(); } };
    document.addEventListener('keydown', key, true);
    bCast.onclick = cast; bFlee.onclick = close;
    say('tenant', pick(TEN.start)); lock = performance.now() + 1500; next(); raf = requestAnimationFrame(tick);
  }
  function mount() {
    const row = document.querySelector('#map .top .row'); if (!row || document.getElementById('bDrill')) return;
    const b = el('button', '', 'Bloom Surge'); b.id = 'bDrill'; b.className = 'ghost'; b.style.color = '#ffb3a8'; b.onclick = open; row.insertBefore(b, row.firstChild);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mount); else mount();
})();
