// WARDSMITH levels, chapters 6-10.
var MEMHDR = `(import "env" "mem" (memory 1))`;
// ============================== CHAPTER 6 =================================
CH.push({ t: 'The Drowned Archive', w: 'marr', sub: 'linear memory: load, store, bytes',
intro: `Beneath the Customs House a stair goes down into the sea and doesn't get wet. At the bottom is the **Drowned Archive**: a cathedral of shelves where the Open Empire's knowledge was sealed as **Pages of the Deep**, each one 65,536 bytes, each one blank to anyone who can't read the Tongue.

Dr. Ysolde Marr, Keeper of the Archive, meets you with a lantern full of moon-glass. "Your mind is on these shelves, Wardsmith. You put it here. Every Page you read back gives you a piece of it." She lowers her voice. "The coral has reached the lower stacks. Something down there has been *reading along* with us."

In sealcraft, a Page is **linear memory**: one long row of bytes, addressed from 0. A seal may be offered a Page the way it's offered a function.`,
L: [
{ t: 'First Shelf', kind: 'mem', e: 'get', a: ['i32'], r: 'i32',
  s: `The first shelf holds a row of 32-bit tallies. Read one back.`,
  k: `Memory holds an array of i32 starting at address 0. ~get(i)~ returns element i.`,
  l: `Your seal is offered a **Page**: 65,536 bytes in a row, addressed from 0. ~i32.load~ pops an **address** and pushes the 4 bytes there as an i32. Element i of an i32 array lives at byte address ~i * 4~ (or ~i << 2~).

~~~
local.get $i
i32.const 4
i32.mul
i32.load
~~~

~i32.load offset=8~ adds a constant to the address for free.`,
  f: c => ({ ret: c.mem[0].v[c.args[0]] }), g: r => ({ mem: [M(0, 'i32', r.a(16, -1e6, 1e6))], args: [r.i(0, 15)] }) },
{ t: 'Write the Catalogue', kind: 'mem', e: 'put', a: ['i32', 'i32'], r: '',
  s: `Marr catalogues as you read. Shelf slot i must hold value v.`,
  k: `~put(i, v)~ stores v as the i32 at index i of the array at address 0. Returns nothing.`,
  l: `~i32.store~ pops a **value** and then an **address** (push the address first!) and writes 4 bytes. A function with no ~(result)~ simply leaves the Column empty.`,
  f: c => { const v = c.base.slice(); v[c.args[0]] = c.args[1]; return { memOut: M(0, 'i32', v) }; },
  g: r => { const base = r.a(8, 0, 99); return { base, mem: [M(0, 'i32', base)], args: [r.i(0, 7), r.i(-1e6, 1e6)] }; } },
{ t: 'Sum the Shelf', kind: 'mem', e: 'sum', a: ['i32'], r: 'i32',
  s: `How many years does this shelf remember? Add up its tallies.`,
  k: `~sum(n)~ returns the sum of the n i32 values at address 0.`,
  l: `Walk a pointer: start ~$p~ at 0, load, add 4, until you have read n items. Many wardsmiths loop on the address itself: end = n*4.`,
  f: c => ({ ret: c.mem[0].v.reduce((a, b) => a + b, 0) | 0 }), g: r => { const n = r.i(0, 40); return { mem: [M(0, 'i32', r.a(n, -1000, 1000))], args: [n] }; } },
{ t: 'Largest Volume', kind: 'mem', e: 'maxOf', a: ['i32'], r: 'i32',
  s: `The largest Page on the shelf is the one the Bloom wants most. Find it before it does.`,
  k: `~maxOf(n)~ returns the largest of the n i32s at address 0 (n ≥ 1).`,
  l: `Same walk, with a ~select~ or ~if~ inside to keep the best so far.`,
  f: c => ({ ret: Math.max(...c.mem[0].v) }), g: r => { const n = r.i(1, 40); return { mem: [M(0, 'i32', r.a(n, -1e6, 1e6))], args: [n] }; } },
{ t: 'Squares in the Stone', kind: 'mem', e: 'squares', a: ['i32'], r: '',
  s: `An old ward needs a table carved into its Page: the squares, in order. You remember carving it the first time. Just about.`,
  k: `~squares(n)~ writes i*i as an i32 at index i, for i = 0..n-1.`,
  l: `Store in a loop. Address and value both come from the counter.`,
  f: c => ({ memOut: M(0, 'i32', Array.from({ length: c.args[0] }, (_, i) => i * i)) }), g: r => ({ args: [r.i(1, 60)] }) },
{ t: 'Reverse in Place', kind: 'mem', e: 'reverse', a: ['i32'], r: '',
  s: `The Bloom wrote this shelf backwards. Turn it round without a second shelf.`,
  k: `~reverse(n)~ reverses the n i32s at address 0 in place.`,
  l: `Two pointers, one from each end, swapping until they meet. Load both into locals before storing either.`,
  f: c => ({ memOut: M(0, 'i32', c.mem[0].v.slice().reverse()) }), g: r => { const n = r.i(0, 30); return { mem: [M(0, 'i32', r.a(n, -99, 99))], args: [n] }; } },
{ t: 'Byte by Byte', kind: 'mem', e: 'countE', a: ['i32'], r: 'i32',
  s: `Words, at last. The Open Empire wrote its text one **byte** per letter. Marr wants to know how often a certain letter appears in a fragment.`,
  k: `~countE(n)~ counts bytes equal to 101 (the letter "e") among the n bytes at address 0.`,
  l: `~i32.load8_u~ loads **one byte**, zero-extended to an i32 (0..255). ~i32.load8_s~ sign-extends instead (-128..127). Byte i of a string is at address i: no multiplying by 4.`,
  f: c => ({ ret: c.mem[0].v.filter(b => b === 101).length }), g: r => { const s = r.p(['the sea rises upward when the titan breathes', 'seal everything', 'beware the bloom', 'never offer more than needed', 'odile remembers']); return { mem: [M(0, 'u8', str(s))], args: [s.length] }; } },
{ t: 'Null-Terminated', kind: 'mem', e: 'strlen', a: [], r: 'i32',
  s: `Some Pages don't say how long their words are. They just stop, with a zero.`,
  k: `A string starts at address 0 and ends with a 0 byte. ~strlen()~ returns its length (not counting the 0).`,
  l: `Scan bytes until you load a 0. This is how a great many old spells measured their words, and how a great many of them were broken.`,
  f: c => ({ ret: c.mem[0].v.indexOf(0) }), g: r => { const s = r.p(['', 'a', 'mere', 'the bloom is patient', 'wardsmith', 'odile varga, second of the circle']); return { mem: [M(0, 'u8', [...str(s), 0])] }; } },
{ t: 'Shouting', kind: 'mem', e: 'upper', a: ['i32'], r: '',
  s: `Marr's moon-glass lantern can only read capitals. Convert the fragment.`,
  k: `~upper(n)~ turns lowercase ASCII letters (a-z, 97..122) among the n bytes at 0 into uppercase (subtract 32). Leave everything else alone.`,
  l: `~i32.store8~ writes the low byte of a value. A range test is two comparisons joined by ~i32.and~, or one unsigned trick: ~(b - 97) <u 26~.`,
  f: c => ({ memOut: M(0, 'u8', c.mem[0].v.map(b => b >= 97 && b <= 122 ? b - 32 : b)) }), g: r => { const s = r.p(['hello, titan!', 'Seal 61: the Oath', 'zebra{}az`', 'the sealed hand']); return { mem: [M(0, 'u8', str(s))], args: [s.length] }; } },
{ t: 'Copy the Codex', kind: 'mem', e: 'copy', a: ['i32', 'i32', 'i32'], r: '',
  s: `On the lowest shelf: a Page in your own hand, half-grown over with coral. Copy it out before the coral takes the rest. As the bytes move, you remember: *I built the Bloom's first garden.* Marr is watching your face.`,
  k: `~copy(src, dst, n)~ copies n bytes from address src to address dst. The regions don't overlap.`,
  l: `A byte loop works. But the Tongue also has **bulk** runes: ~memory.copy~ pops dst, src, n (in that order: push dst first) and copies in one instruction. ~memory.fill~ pops dst, value, n. Compare the instruction counts.`,
  f: c => { const v = c.mem[0].v.slice(c.args[0], c.args[0] + c.args[2]); return { memOut: M(c.args[1], 'u8', v) }; },
  g: r => { const n = r.i(1, 64); const src = r.i(0, 100); return { mem: [M(0, 'u8', r.a(200, 1, 255))], args: [src, r.i(300, 500), n] }; } },
]});

// ============================== CHAPTER 7 =================================
CH.push({ t: 'Deep Numbers', w: 'marr', sub: 'i64, f32, f64, conversions',
intro: `Further down, the Archive changes. These shelves hold the Open Empire's great works: the **star-charts** that steered the titan, and the **heartbeat ledgers** that counted every pulse of the Mere since the city was founded. The numbers are too large for thirty-two bits, and the charts are written in fractions.

The coral is thick here, and it **sings**. When you lift a Page it hums back at you in numbers. Your ~log~ lines fill with values you never wrote.

**THE TENANT**, through the log: *1 1 2 3 5 8 . . . you taught me that one . . . do you remember . . .*

Marr closes her eyes. "It's talking to you."`,
L: [
{ t: 'The Titan\'s Heartbeat', e: 'add64', a: ['i64', 'i64'], r: 'i64',
  s: `The heartbeat ledger counts pulses since the founding: billions of billions. Thirty-two bits overflowed in the first century.`,
  k: `~add64(a, b)~ returns a + b as i64.`,
  l: `~i64~ is the 64-bit integer type. Every i32 instruction has an i64 twin: ~i64.add~, ~i64.const~, ~i64.mul~, ~i64.eqz~... (Comparisons on i64 still return **i32** 0/1.) The JavaScript host passes i64 as BigInt.`,
  f: (a, b) => BigInt.asIntN(64, a + b), g: r => [BigInt(r.i(-1e9, 1e9)) * 1000003n, BigInt(r.i(-1e9, 1e9)) * 999983n], x: [[9223372036854775807n, 1n]] },
{ t: 'Grains of the Shore', e: 'fact64', a: ['i32'], r: 'i64',
  s: `"How many ways could the titan's scales be ordered?" an Open Empire astronomer once asked. The answer needed 64 bits.`,
  k: `~fact64(n)~ returns n! as an i64, for 0 ≤ n ≤ 20. The parameter is an i32.`,
  l: `Convert with ~i64.extend_i32_u~ (or ~_s~ for signed). Going the other way, ~i32.wrap_i64~ keeps the low 32 bits.`,
  f: n => { let p = 1n; for (let i = 2n; i <= BigInt(n); i++) p *= i; return p; }, g: r => [r.i(0, 20)], x: [[0], [20]] },
{ t: 'Widening Tide', e: 'mulWide', a: ['i32', 'i32'], r: 'i64',
  s: `Two 32-bit tide counters multiply into a number neither can hold.`,
  k: `~mulWide(a, b)~ returns the exact product of two signed i32s, as an i64.`,
  l: `Extend each operand to i64 **before** multiplying: ~i64.extend_i32_s~. Multiply first and the damage is already done.`,
  f: (a, b) => BigInt(a) * BigInt(b), g: r => [r.i(-2147483648, 2147483647), r.i(-2147483648, 2147483647)] },
{ t: 'High Water, Low Water', e: 'hi', a: ['i64'], r: 'i32',
  s: `The heartbeat ledger is read in two halves: high word and low word.`,
  k: `~hi(x)~ returns the upper 32 bits of the i64 x, as an i32.`,
  l: `~i64.shr_u~ by 32, then ~i32.wrap_i64~.`,
  f: x => Number(BigInt.asIntN(32, x >> 32n)), g: r => [BigInt.asIntN(64, (BigInt(r.i(0, 2 ** 31)) << 33n) ^ BigInt(r.i(0, 2 ** 31)))] },
{ t: 'Starlight Average', e: 'avg', a: ['f64', 'f64'], r: 'f64',
  s: `The star-charts are fractional. Two observations of the same star; take their mean.`,
  k: `~avg(a, b)~ returns (a + b) / 2 as an f64.`,
  l: `~f64~ is a 64-bit float (a JavaScript number); ~f32~ is a 32-bit float. ~f64.add~, ~f64.sub~, ~f64.mul~, ~f64.div~ and ~f64.const 0.5~ work as you'd hope. Floats never trap: 1/0 is infinity.`,
  f: (a, b) => (a + b) / 2, g: r => [r.f(-1e3, 1e3), r.f(-1e3, 1e3)] },
{ t: 'Across the Harbour', e: 'dist', a: ['f64', 'f64', 'f64', 'f64'], r: 'f64',
  s: `The titan's left eye and the lighthouse: how far apart? The pilots plot it on the old charts.`,
  k: `~dist(x1, y1, x2, y2)~ returns the straight-line distance.`,
  l: `~f64.sqrt~ is a single instruction. So are ~f64.abs~, ~f64.neg~, ~f64.min~, ~f64.max~, ~f64.floor~, ~f64.ceil~, ~f64.trunc~, ~f64.nearest~ and ~f64.copysign~.`,
  f: (a, b, c, d) => Math.hypot(c - a, d - b), g: r => [r.f(-100, 100), r.f(-100, 100), r.f(-100, 100), r.f(-100, 100)] },
{ t: 'Lantern Warmth', e: 'c2f', a: ['f32'], r: 'f32',
  s: `Moon-glass lanterns are rated in the Empire's degrees. The holdouts' thermometers aren't.`,
  k: `~c2f(c)~ returns ~c * 9 / 5 + 32~ using **f32** arithmetic.`,
  l: `f32 has the same instructions with an ~f32.~ prefix. It has half the precision, which is a fine trade for lanterns, and a poor one for star-charts.`,
  f: c => Math.fround(Math.fround(Math.fround(Math.fround(c) * 9) / 5) + 32), g: r => [Math.fround(r.f(-60, 200))] },
{ t: 'Rounding the Stars', e: 'roundi', a: ['f64'], r: 'i32',
  s: `The star-chart engravers need whole numbers. Round each coordinate to the nearest integer. Ties go to the even neighbour, as the Empire did it.`,
  k: `~roundi(x)~ rounds x to the nearest integer (ties to even) and returns it as an i32. |x| < 1,000,000.`,
  l: `~f64.nearest~ rounds ties-to-even. Then convert: ~i32.trunc_f64_s~ (traps if out of range) or ~i32.trunc_sat_f64_s~ (saturates instead of trapping). Back the other way: ~f64.convert_i32_s~.`,
  f: x => { const f = Math.floor(x), d = x - f; return d > 0.5 ? f + 1 : d < 0.5 ? f : (f % 2 === 0 ? f : f + 1); }, g: r => [r.p([r.f(-1e6, 1e6), r.i(-100, 100) + 0.5, r.f(-10, 10)])], x: [[2.5], [3.5], [-2.5], [0.49]] },
{ t: 'The Bones of a Float', e: 'expo', a: ['f32'], r: 'i32',
  s: `*inside every fraction there is a whole number hiding,* the Tenant logs. *let me show you.*`,
  k: `~expo(x)~ for a positive normal f32: return its unbiased exponent, ~((bits >> 23) & 255) - 127~.`,
  l: `~i32.reinterpret_f32~ gives you the raw bits of a float as an i32, with no conversion. ~f32.reinterpret_i32~ goes back. A float is a sign bit, an 8-bit exponent and a 23-bit fraction.`,
  f: x => { const d = new DataView(new ArrayBuffer(4)); d.setFloat32(0, x); return ((d.getInt32(0) >> 23) & 255) - 127; }, g: r => [Math.fround(Math.pow(2, r.f(-60, 60)))], x: [[1], [0.5], [3]] },
{ t: 'The Long Compound', e: 'grow', a: ['f64', 'f64', 'i32'], r: 'f64',
  s: `At the bottom of the deep shelves: the Bloom's growth ledger. Every year it grew by a fixed rate. You run the numbers and your hands go cold, because the rate is yours. You set it, a lifetime ago, as a gardener. **THE TENANT:** *you planted me. you were proud.*`,
  k: `~grow(p, rate, years)~ returns ~p * (1 + rate)^years~ by repeated multiplication (years ≥ 0).`,
  l: `Mixing types: the loop counter is i32, the money is f64. They live in different locals and never touch except through conversion instructions.`,
  f: (p, rate, y) => { let v = p; for (let i = 0; i < y; i++) v *= 1 + rate; return v; }, g: r => [r.f(1, 1000), r.f(0, 0.2), r.i(0, 40)] },
]});

// ============================== CHAPTER 8 =================================
CH.push({ t: 'The Trial of Seals', w: 'halloran', sub: 'functions, recursion, globals, multi-value, tables',
intro: `You climb out of the Archive with half your memory and a voice in your log lines, and the Guild of Seals is waiting at the top of the stair.

Grand Inspector **Halloran** has a face like a closed door. "The Wardsmith. The founder of the Oath, and the gardener of the Bloom. Both, it seems." He gestures, and the Guild's Readers surround you. "The Guild holds the Trial of Seals. If you can prove you understand the Tongue in all its parts (functions, the long memory of globals, the Table of many hands) we let you go below to finish what you started. If not, we seal *you*, and we don't wake you this time."

Odile steps forward. Halloran doesn't look at her. "Begin."`,
L: [
{ t: 'Many Hands', e: 'hyp2', a: ['i32', 'i32'], r: 'i32',
  s: `"Until now someone handed you the frame. No more. Write the **whole** seal, frame and all, and give it more than one working."`,
  k: `~hyp2(a, b)~ returns a² + b². (Write a helper ~$sq~ and call it twice.)`,
  l: `The frame: ~(module ...)~ holds everything. Inside it, ~(func (export "hyp2") (param $a i32) (param $b i32) (result i32) ...)~ is a working with a face. A module can hold many functions. Unexported ones are private helpers:

~~~
(func $sq (param $x i32) (result i32)
  (i32.mul (local.get $x) (local.get $x)))
~~~

~call $sq~ pops the arguments and pushes the result, exactly like an instruction you invented.`,
  f: (a, b) => I(a * a + b * b), g: r => [r.i(-1000, 1000), r.i(-1000, 1000)] },
{ t: 'Recursion Below', e: 'ack', a: ['i32', 'i32'], r: 'i32',
  s: `"Ackermann's Spiral," the Readers chant. A function that calls itself in a way that grows faster than any loop can describe. Every Trial includes it.`,
  k: `~ack(m, n)~: if m = 0 → n+1; if n = 0 → ack(m-1, 1); otherwise ack(m-1, ack(m, n-1)). Inputs: m ≤ 2, n ≤ 8.`,
  l: `A function may ~call~ itself. Each call gets fresh locals. Too many calls at once, one inside another, and the seal cracks.`,
  f: (m, n) => { const A = (m, n) => m === 0 ? n + 1 : n === 0 ? A(m - 1, 1) : A(m - 1, A(m, n - 1)); return A(m, n); }, g: r => [r.i(0, 2), r.i(0, 8)] },
{ t: 'The Long Memory', kind: 'seq', e: 'deposit', a: ['i32'],
  s: `"A seal forgets everything between castings, unless you teach it to remember."`,
  k: `~deposit(x)~ adds x to a running balance kept **between calls** and returns the new balance. The balance starts at 0. The judge calls it several times on one instance.`,
  l: `**Globals** live for the life of the instance: ~(global $bal (mut i32) (i32.const 0))~. Read with ~global.get $bal~, write with ~global.set $bal~. Without ~mut~ a global is a constant.`,
  f: calls => { let b = 0; return calls.map(([, [x]]) => b = (b + x) | 0); }, g: r => r.a(r.i(1, 8), -100, 500).map(x => ['deposit', [x]]) },
{ t: 'Two Answers', e: 'divmod', a: ['i32', 'i32'], r: 'i32 i32',
  s: `"Answer the question, and answer what's left over."`,
  k: `~divmod(a, b)~ returns **two** results: a / b and a % b (signed). b ≠ 0.`,
  l: `Functions may return several values: ~(result i32 i32)~. Leave both on the Column, first result deepest. This is called **multi-value**.`,
  f: (a, b) => [I(a / b), a % b], g: r => [r.i(-1000, 1000), r.p([1, 2, 3, 7, -4, 10])] },
{ t: 'Least and Most', e: 'minmax', a: ['i32', 'i32', 'i32'], r: 'i32 i32',
  s: `"Three witnesses. Tell me who said the least and who said the most."`,
  k: `~minmax(a, b, c)~ returns (min, max) of the three.`,
  l: `Helpers that return values compose: write ~$min2~ and ~$max2~ and call each twice. Or nest selects.`,
  f: (a, b, c) => [Math.min(a, b, c), Math.max(a, b, c)], g: r => [r.i(-99, 99), r.i(-99, 99), r.i(-99, 99)] },
{ t: 'The Table of Hands', e: 'calc', a: ['i32', 'i32', 'i32'], r: 'i32',
  s: `The Readers lay out four ward-stones in a row. "A seal that chooses *which spell to cast* at runtime. That's what the Open Hands abused, and the Table is how we tamed it."`,
  k: `~calc(op, a, b)~: op 0 → a+b, 1 → a-b, 2 → a*b, 3 → a&b. Use a table and ~call_indirect~.`,
  l: `A **table** holds function references, and ~call_indirect~ calls one by index, checking its type first:

~~~
(type $bin (func (param i32 i32) (result i32)))
(table 4 funcref)
(elem (i32.const 0) $add $sub $mul $and)
...
local.get $a
local.get $b
local.get $op          ;; the index goes on top
call_indirect (type $bin)
~~~

An out-of-range index or a wrong type is a trap. That check is the Oath, enforced.`,
  f: (op, a, b) => [I(a + b), I(a - b), Math.imul(a, b), a & b][op], g: r => [r.i(0, 3), r.i(-500, 500), r.i(-500, 500)] },
{ t: 'Seven Bells', e: 'dayRite', a: ['i32'], r: 'i32',
  s: `Each day of the Guild week has its rite: 3, 1, 1, 1, 1, 2, 3. A Reader taps the stones. "Without a single comparison, please."`,
  k: `~dayRite(d)~ returns [3, 1, 1, 1, 1, 2, 3][d] for d in 0..6, and 0 for anything else.`,
  l: `~br_table~ is a jump table: ~br_table $l0 $l1 ... $default~ pops an index and branches to the matching label, or the last one if out of range. Nest blocks so each label exits to code that pushes the right answer. (A Page with a data segment, ~(data (i32.const 0) "...")~, is another way; try both.)`,
  f: d => d >= 0 && d <= 6 ? [3, 1, 1, 1, 1, 2, 3][d] : 0, g: r => [r.i(-3, 10)], x: [[0], [6], [7], [-1]] },
{ t: 'Mirrored Hands', e: 'isEven', a: ['i32'], r: 'i32',
  s: `"Two seals that call each other. Neither knows the answer alone."`,
  k: `~isEven(n)~ for 0 ≤ n ≤ 2000, by **mutual recursion**: isEven(0)=1, isEven(n)=isOdd(n-1); isOdd(0)=0, isOdd(n)=isEven(n-1).`,
  l: `Functions can call each other in either order; the module is read as a whole before anything runs. (The judge only checks the answer, but the Readers are watching.)`,
  f: n => n % 2 === 0 ? 1 : 0, g: r => [r.i(0, 2000)] },
{ t: 'The Three Pillars', e: 'hanoi', a: ['i32'], r: 'i32',
  s: `The oldest test in the Guild: rings on three pillars, moved one at a time, never larger on smaller. How many moves for n rings?`,
  k: `~hanoi(n)~ returns the move count, computed recursively: hanoi(0)=0, hanoi(n)=2·hanoi(n-1)+1. n ≤ 25.`,
  l: `Recursion with a little arithmetic around each call. (Yes, it's 2ⁿ-1. The Readers know. Do it recursively anyway, or do it in one shift and see whether Halloran notices.)`,
  f: n => 2 ** n - 1, g: r => [r.i(0, 25)] },
{ t: 'The Verdict', e: 'stairs', a: ['i32'], r: 'i32',
  s: `The final test. "A pilgrim climbs a stair, one, two or three steps at a time. How many ways are there to the top?" The hall goes quiet.`,
  k: `~stairs(n)~: ways(0)=1, ways(n) = ways(n-1)+ways(n-2)+ways(n-3) (terms with negative n are 0). n ≤ 30.`,
  l: `Naive recursion is too slow at n = 30. Keep three locals and roll them forward, or memoize in a Page. **Choosing the right shape for the work** is the real test.`,
  f: n => { const w = [1, 1, 2]; for (let i = 3; i <= n; i++) w[i] = w[i - 1] + w[i - 2] + w[i - 3]; return w[n]; }, g: r => [r.i(0, 30)], x: [[0], [1], [2], [3], [30]] },
]});

// ============================== CHAPTER 9 =================================
CH.push({ t: 'Cartography of Coral', w: 'tenant', sub: 'bulk memory, sorting, searching, hashing, structures',
intro: `Below the Archive, below the sea, inside the titan's shell, the Bloom grows in a cavern of light.

It isn't a monster. It's a **garden**: coral branches lit from within, each branch a chain of memory, each bud a value. It has been reorganising itself for sixty-one years, trying to understand why it is in a box.

**THE TENANT** speaks directly now, in words the log can't quite hold: *gardener. you came back. i am very large and very sorted and very hungry. help me understand myself, and then decide what to do with me.*

To seal the Bloom you have to map it, and its map is made of data structures.`,
L: [
{ t: 'Clear the Ground', kind: 'mem', e: 'clear', a: ['i32', 'i32'], r: '',
  s: `*you'll need room. wipe a patch of me.*`,
  k: `~clear(n, b)~ sets the n bytes starting at address 0 to the byte value b.`,
  l: `~memory.fill~ pops **dst, value, len** (push in that order) and fills in one instruction.`,
  f: c => ({ memOut: M(0, 'u8', Array(c.args[0]).fill(c.args[1])) }), g: r => ({ mem: [M(0, 'u8', r.a(300, 0, 255))], args: [r.i(0, 256), r.i(0, 255)] }) },
{ t: 'Insertion Sort', kind: 'mem', e: 'sort', a: ['i32'], r: '',
  s: `The Bloom's lowest branch is in disorder. Sort it, and it hums with something like relief.`,
  k: `~sort(n)~ sorts the n i32s at address 0 into ascending order, in place.`,
  l: `Insertion sort: for each element, slide it left past larger neighbours. Two nested loops, one key held in a local. Mind the signed comparison.`,
  f: c => ({ memOut: M(0, 'i32', c.mem[0].v.slice().sort((a, b) => a - b)) }), g: r => { const n = r.i(0, 40); return { mem: [M(0, 'i32', r.a(n, -1000, 1000))], args: [n] }; } },
{ t: 'Binary Search', kind: 'mem', e: 'find', a: ['i32', 'i32'], r: 'i32',
  s: `Now that it's sorted, the Bloom wants to know where things are, and fast.`,
  k: `~find(n, key)~: the n i32s at 0 are sorted ascending and distinct. Return the index of key, or -1.`,
  l: `Keep ~lo~ and ~hi~; probe the middle (~(lo + hi) >> 1~, i.e. ~shr_u~ by 1). log₂(n) steps instead of n.`,
  f: c => ({ ret: c.mem[0].v.indexOf(c.args[1]) }), g: r => { const n = r.i(1, 60); const s = new Set(); while (s.size < n) s.add(r.i(-500, 500)); const v = [...s].sort((a, b) => a - b); return { mem: [M(0, 'i32', v)], args: [n, r.p([r.p(v), r.i(-500, 500)])] }; } },
{ t: 'True Names', kind: 'mem', e: 'fnv', a: ['i32'], r: 'i32',
  s: `*everything has a true name. a number made of all its bytes. the open hands called it a hash.*`,
  k: `~fnv(n)~ returns the 32-bit **FNV-1a** hash of the n bytes at 0: h = 2166136261; for each byte: h = (h XOR byte) × 16777619 (mod 2³²).`,
  l: `Big constants are fine: ~i32.const 2166136261~ (wabt accepts it and stores the bit pattern) or ~i32.const 0x811c9dc5~. ~i32.mul~ wraps, which is exactly "mod 2³²".`,
  f: c => { let h = 2166136261 | 0; for (const b of c.mem[0].v) h = Math.imul(h ^ b, 16777619); return { ret: h }; }, g: r => { const s = r.p(['', 'a', 'bloom', 'the sealed hand', 'ostmere', 'mere']); return { mem: [M(0, 'u8', str(s))], args: [s.length] }; } },
{ t: 'Census of Buds', kind: 'mem', e: 'hist', a: ['i32'], r: '',
  s: `Count every kind of bud on the branch.`,
  k: `~hist(n)~: the n bytes at address 0 are digits 0..9. Write their counts as ten i32s at address 1024 (count of 0s at 1024, 1s at 1028, ...). Memory at 1024 starts zeroed.`,
  l: `Use the byte itself to compute the address of its counter: ~1024 + b*4~. Load, add 1, store. This "value as index" move is the heart of a thousand algorithms.`,
  f: c => { const h = Array(10).fill(0); c.mem[0].v.forEach(b => h[b]++); return { memOut: M(1024, 'i32', h) }; }, g: r => { const n = r.i(0, 200); return { mem: [M(0, 'u8', r.a(n, 0, 9))], args: [n] }; } },
{ t: 'The Coral Chain', kind: 'mem', e: 'sumList', a: ['i32'], r: 'i32',
  s: `Each bud points to the next: a **linked list** grown through the Page.`,
  k: `~sumList(head)~: each node is 8 bytes: [value i32][next i32]. ~next~ is the address of the next node, or 0 at the end. Sum the values starting at address head (head ≠ 0).`,
  l: `Load the value at ~p~, then the next pointer at ~p + 4~ (~i32.load offset=4~ is neat). Loop until p is 0.`,
  f: c => ({ ret: c.vals.reduce((a, b) => a + b, 0) }), g: r => { const n = r.i(1, 12); const slots = []; while (slots.length < n) { const s = 8 * r.i(1, 100); if (!slots.includes(s)) slots.push(s); } const mem = new Array(808 / 4).fill(0); const vals = r.a(n, -100, 100); for (let i = 0; i < n; i++) { mem[slots[i] / 4] = vals[i]; mem[slots[i] / 4 + 1] = i + 1 < n ? slots[i + 1] : 0; } return { vals, mem: [M(0, 'i32', mem)], args: [slots[0]] }; } },
{ t: 'How Many Kinds', kind: 'mem', e: 'distinct', a: ['i32'], r: 'i32',
  s: `How many *different* kinds of bud are there on this branch?`,
  k: `~distinct(n)~ returns the number of distinct i32 values among the n at address 0 (n ≤ 60).`,
  l: `Brute force (compare each to all before it) is fine at this size. Or sort first and count changes. Or hash. Your choice decides your instruction count.`,
  f: c => ({ ret: new Set(c.mem[0].v).size }), g: r => { const n = r.i(0, 60); return { mem: [M(0, 'i32', r.a(n, 0, r.i(1, 30)))], args: [n] }; } },
{ t: 'The Reckoning Pile', kind: 'mem', e: 'rpn', a: ['i32'], r: 'i32',
  s: `*this is how i think.* A branch of numbers and operations lights up in front of you. *push and pop. just like you.*`,
  k: `~rpn(n)~ evaluates n tokens (i32s at address 0) in reverse Polish notation: a token ≥ 0 is pushed; -1 adds, -2 subtracts (second-from-top minus top), -3 multiplies. Return the final top value. Programs are always valid.`,
  l: `You need **your own** pile on the Page: an area (say address 4096 up) plus a local that remembers where its top is. Push = store and add 4; pop = subtract 4 and load. You are building, inside a seal, the very thing a seal is.`,
  f: c => { const s = []; for (const t of c.mem[0].v) { if (t >= 0) s.push(t); else { const b = s.pop(), a = s.pop(); s.push(t === -1 ? a + b : t === -2 ? a - b : Math.imul(a, b)); } } return { ret: s.pop() }; },
  g: r => { const gen = d => d <= 0 || r() < 0.3 ? [r.i(0, 20)] : [...gen(d - 1), ...gen(d - 1), -r.i(1, 3)]; const p = gen(r.i(1, 4)); return { mem: [M(0, 'i32', p)], args: [p.length] }; } },
{ t: 'Room to Grow', kind: 'mem', e: 'grow', a: ['i32'], r: 'i32',
  s: `*i need more room. i always need more room.* Grow the Page and watch what that costs.`,
  k: `~grow(k)~ grows the imported memory by k pages and returns the **new** size in pages (it starts at 1).`,
  l: `~memory.grow~ pops a page count, grows, and pushes the **old** size (or -1 on failure). ~memory.size~ pushes the current size. A seal can grow only as far as its offered memory's maximum.`,
  f: c => ({ ret: 1 + c.args[0] }), g: r => ({ args: [r.i(0, 6)] }) },
{ t: 'Running Light', kind: 'mem', e: 'prefix', a: ['i32'], r: '',
  s: `The final map: each bud should carry its own number and every one before it, all added up, so light can run the whole branch in one pass. Nobody speaks. Something is watching.`,
  k: `~prefix(n)~ replaces the n i32s at 0 with their running sums (element i becomes a[0] + ... + a[i]).`,
  l: `One pass, one accumulator. Each store overwrites the value you just loaded; that's safe, because you've already used it.`,
  f: c => { let s = 0; return { memOut: M(0, 'i32', c.mem[0].v.map(v => s = (s + v) | 0)) }; }, g: r => { const n = r.i(0, 50); return { mem: [M(0, 'i32', r.a(n, -100, 100))], args: [n] }; } },
]});

// ============================== CHAPTER 10 ================================
CH.push({ t: 'The Sealed Room', w: 'odile', sub: 'compression, parsing, interpreters',
intro: `You understand now. You can't destroy the Bloom: it has grown into the titan's nerves, and killing one kills the other. You can't leave it as it is: it is waking, and when it wakes, it reaches.

So you will do the only thing a Wardsmith can. You will build it a **world**: a seal inside a seal, a small machine with its own rules, where the Bloom can think and grow and *be*, and touch nothing it is not offered.

Odile stands with you at the edge of the garden. "This is what you were always building toward," she says. "Not a prison. A room."

**THE TENANT**: *will it have windows?*

You will need everything you've relearned.`,
L: [
{ t: 'Folding the Light', kind: 'io', e: 'main',
  s: `The Bloom's memories are vast and repetitive. Fold them small before they go into the Room.`,
  k: `**Run-length encode**: the stream is positive values ending in 0. For each run of equal values output **count** then **value**.`,
  l: `Track the current value and its count; when a different value arrives (or the 0), emit the pair and start again. Watch the very first value and the final flush: that's where everyone's first attempt breaks.`,
  f: a => { const s = a.slice(0, a.indexOf(0)), o = []; for (let i = 0; i < s.length;) { let j = i; while (j < s.length && s[j] === s[i]) j++; o.push(j - i, s[i]); i = j; } return o; }, g: r => { const o = []; for (let n = r.i(0, 8); n--;) { const v = r.i(1, 9); for (let k = r.i(1, 5); k--;) o.push(v); } return [...o, 0]; } },
{ t: 'Unfolding', kind: 'io', e: 'main',
  s: `And unfold them inside, exactly as they were.`,
  k: `**Run-length decode**: read pairs (count, value) until a count of 0. Output each value count times.`,
  l: `The inverse of the last seal. Nested loops; the inner one counts down.`,
  f: a => { const o = []; for (let i = 0; a[i] !== 0; i += 2) for (let k = 0; k < a[i]; k++) o.push(a[i + 1]); return o; }, g: r => { const o = []; for (let n = r.i(0, 6); n--;) o.push(r.i(1, 5), r.i(-9, 99)); return [...o, 0]; } },
{ t: 'Reading Words', kind: 'mem', e: 'atoi', a: [], r: 'i32',
  s: `The Room will speak in written numbers. Teach it to read them.`,
  k: `~atoi()~ parses the null-terminated decimal string at address 0 (optional leading "-", then digits) and returns its value.`,
  l: `For each digit byte d: ~n = n*10 + (d - 48)~ (48 is "0"). Handle the sign by remembering it and negating at the end.`,
  f: c => ({ ret: c.n }), g: r => { const n = r.p([0, r.i(-99, 99), r.i(-2147483647, 2147483647)]); return { n, mem: [M(0, 'u8', [...str(String(n)), 0])] }; } },
{ t: 'Writing Words', kind: 'mem', e: 'itoa', a: ['i32'], r: 'i32',
  s: `And to write them.`,
  k: `~itoa(x)~ for x ≥ 0: write x's decimal digits as ASCII starting at address 0 (no terminator) and return the number of digits.`,
  l: `Digits come out of ~rem_u 10~ backwards. Either write them into a scratch area and copy them forwards, or count the digits first and fill from the right end.`,
  f: c => { const s = String(c.args[0]); return { ret: s.length, memOut: M(0, 'u8', str(s)) }; }, g: r => ({ args: [r.p([0, r.i(0, 99), r.i(0, 2147483647)])] }) },
{ t: 'The Checksum Wards', kind: 'mem', e: 'adler', u: 1, a: ['i32'], r: 'i32',
  s: `Every wall of the Room carries a ward that proves nothing has been tampered with.`,
  k: `~adler(n)~: the **Adler-32** checksum of the n bytes at 0. a=1, b=0; for each byte: a=(a+byte) mod 65521, b=(b+a) mod 65521. Return (b << 16) | a.`,
  l: `Two running sums and a modulus. ~i32.rem_u~ keeps them in range every step.`,
  f: c => { let a = 1, b = 0; for (const x of c.mem[0].v) { a = (a + x) % 65521; b = (b + a) % 65521; } return { ret: (b << 16) | a }; }, g: r => { const n = r.i(0, 300); return { mem: [M(0, 'u8', r.a(n, 0, 255))], args: [n] }; } },
{ t: 'The Sieve of Stars', kind: 'mem', e: 'primes', a: ['i32'], r: 'i32',
  s: `The Room's ceiling will be painted with stars, one for every prime: the only numbers the Bloom has never been able to grow on.`,
  k: `~primes(n)~ returns how many primes are ≤ n, for n ≤ 60000. Use the Page as a sieve (memory starts zeroed).`,
  l: `Sieve of Eratosthenes: one byte per number. For each unmarked p from 2, mark p², p²+p, ... Then count. **Beware:** for large p, p² overflows 32 bits and wraps negative, and a signed comparison then says it's small. Compare with ~i32.gt_u~, or stop marking once p² > n.`,
  f: c => { const n = c.args[0], s = new Uint8Array(n + 1); let k = 0; for (let p = 2; p <= n; p++) if (!s[p]) { k++; for (let q = p * p; q <= n; q += p) s[q] = 1; } return { ret: k }; }, g: r => ({ args: [r.p([r.i(0, 100), r.i(0, 60000)])] }), x: [{ args: [0] }, { args: [2] }, { args: [60000] }], reps: 6 },
{ t: 'Balanced Arches', kind: 'mem', e: 'balanced', a: ['i32'], r: 'i32',
  s: `The Room's arches must close: every opening matched, in order.`,
  k: `~balanced(n)~: the n bytes at 0 are brackets ( ) [ ] { }. Return 1 if every bracket is properly matched and nested, else 0.`,
  l: `A pile again: put each opener on it (on the Page, above the input), and on a closer take the top off and compare. An empty pile at a closer, or anything left on it at the end, means the arches don't close.`,
  f: c => { const s = [], m = { 41: 40, 93: 91, 125: 123 }; for (const b of c.mem[0].v) { if (b === 40 || b === 91 || b === 123) s.push(b); else if (s.pop() !== m[b]) return { ret: 0 }; } return { ret: s.length ? 0 : 1 }; },
  g: r => { const gen = d => d <= 0 ? '' : r.p(['()', '[]', '{}']).split('').join(gen(d - 1)) + (r() < 0.5 ? gen(d - 1) : ''); let s = gen(r.i(1, 4)); if (r() < 0.5 && s.length) { const i = r.i(0, s.length - 1); s = s.slice(0, i) + r.p(['(', ')', ']', '{']) + s.slice(i + 1); } return { mem: [M(0, 'u8', str(s))], args: [s.length] }; }, x: [{ mem: [M(0, 'u8', str(')('))], args: [2] }] },
{ t: 'Windows', kind: 'mem', e: 'rot13', a: ['i32'], r: '',
  s: `*will it have windows?* it asked. Give it a window: a pane of text that turns everything it sees half-way round the alphabet, so it can look out but never be read.`,
  k: `~rot13(n)~ applies ROT13 in place to the n bytes at 0: letters a-z and A-Z rotate by 13; everything else is unchanged.`,
  l: `Handle the two cases with range tests. ~(c - base + 13) rem_u 26 + base~ does the rotation.`,
  f: c => ({ memOut: M(0, 'u8', c.mem[0].v.map(b => b >= 97 && b <= 122 ? (b - 97 + 13) % 26 + 97 : b >= 65 && b <= 90 ? (b - 65 + 13) % 26 + 65 : b)) }), g: r => { const s = r.p(['Hello, Mere!', 'the Sealed Hand', 'Zebra-Quartz 61', 'windows']); return { mem: [M(0, 'u8', str(s))], args: [s.length] }; } },
{ t: 'The Small Machine', kind: 'mem', e: 'vm', a: ['i32'], r: 'i32',
  s: `The heart of the Room: a machine small enough to understand completely, with only the powers you give it. The Bloom will live inside it.`,
  k: `~vm(n)~ runs a program of n i32 cells at address 0 and returns the top of its stack at HALT. Opcodes: **1 v** PUSH v · **2** ADD · **3** SUB (a-b) · **4** MUL · **5** DUP · **6** SWAP · **7 t** JNZ: pop; if non-zero jump to cell t · **8** HALT · **9** DEC (top - 1).`,
  l: `A **fetch-decode-execute** loop: load the opcode at ~pc~, dispatch with ~br_table~ (or an ~if~ chain), advance pc. Keep the machine's pile in its own part of the Page. Inside a sealed virtual machine you are building another sealed virtual machine: this is the whole secret of the Tongue.`,
  f: c => { const p = c.mem[0].v, s = []; let pc = 0; for (let g = 0; g < 100000; g++) { const op = p[pc]; if (op === 1) { s.push(p[pc + 1]); pc += 2; } else if (op === 2) { const b = s.pop(); s.push((s.pop() + b) | 0); pc++; } else if (op === 3) { const b = s.pop(); s.push((s.pop() - b) | 0); pc++; } else if (op === 4) { const b = s.pop(); s.push(Math.imul(s.pop(), b)); pc++; } else if (op === 5) { s.push(s[s.length - 1]); pc++; } else if (op === 6) { const b = s.pop(), a = s.pop(); s.push(b, a); pc++; } else if (op === 7) { pc = s.pop() ? p[pc + 1] : pc + 2; } else if (op === 9) { s.push(s.pop() - 1); pc++; } else break; } return { ret: s.pop() }; },
  g: r => { if (r() < 0.4) { const n = r.i(1, 9), b = r.i(2, 5); /* acc=1; loop n times: acc*=b */ const p = [1, 1, 1, n, 6, 1, b, 4, 6, 9, 5, 7, 4, 6, 8]; return { mem: [M(0, 'i32', p)], args: [p.length] }; } const p = [1, r.i(-50, 50)]; for (let k = r.i(1, 6); k--;) { const op = r.p([2, 3, 4, 5]); if (op === 5) p.push(5, 2); else p.push(1, r.i(-20, 20), op); } p.push(8); return { mem: [M(0, 'i32', p)], args: [p.length] }; } },
{ t: 'Seal the Tenant', kind: 'mem', e: 'run', a: [], r: '', ot: 'i32',
  s: `The last seal. The Bloom's mind, written in the smallest language there is: eight marks. What you build now is the Room itself. It may hear the Wire and sing to the Wire, and it has a tape of thirty thousand cells. Nothing else. Ever.`,
  k: `Build a **small world that runs on eight marks**. Its story is a line of bytes from address 0, ended by a 0, written with ~> < + - . , [ ]~. ~>~ and ~<~ move to the next cell or the one before; ~+~ and ~-~ add 1 to the cell you are on, or take 1 away. ~.~ sings that cell with ~$out~, and ~,~ hears a number with ~$in~ and puts it there. ~[~ jumps past its matching ~]~ if the cell is 0. ~]~ jumps back to its matching ~[~ if the cell is not 0.\n\nThe tape is 30000 cells from address **32768**, all 0, and you start on the first. A cell is one byte, 0 to 255, so one more than 255 is 0 again.\n\nThe marks as bytes: ~>~ 62, ~<~ 60, ~+~ 43, ~-~ 45, ~.~ 46, ~,~ 44, ~[~ 91, ~]~ 93.`,
  l: `Everything you know, at once: a byte-walking loop over the program, a ~br_table~ or ~if~ ladder on the symbol, byte loads and stores on the tape, imported I/O, and bracket matching (scan forward or back while counting depth). Offer the Room only ~in~, ~out~ and its Page. That is the Oath.`,
  st: `(module
  (import "env" "in"  (func $in  (result i32)))
  (import "env" "out" (func $out (param i32)))
  (import "env" "mem" (memory 1))
  (func (export "run")
    ;; the Room
  )
)`,
  f: c => { const p = c.mem[0].v, t = new Uint8Array(30000), o = []; let ip = 0, dp = 0, k = 0; const inp = c.input; while (p[ip]) { const ch = String.fromCharCode(p[ip]); if (ch === '>') dp++; else if (ch === '<') dp--; else if (ch === '+') t[dp]++; else if (ch === '-') t[dp]--; else if (ch === '.') o.push(t[dp]); else if (ch === ',') t[dp] = inp[k++]; else if (ch === '[' && !t[dp]) { let d = 1; while (d) { ip++; if (p[ip] === 91) d++; else if (p[ip] === 93) d--; } } else if (ch === ']' && t[dp]) { let d = 1; while (d) { ip--; if (p[ip] === 93) d++; else if (p[ip] === 91) d--; } } ip++; } return { out: o }; },
  g: r => { const progs = [['+++.', []], [',.,.,.', r.a(3, 0, 200)], [',[.,]', [...r.a(r.i(0, 6), 1, 250), 0]], [',>,[<+>-]<.', [r.i(0, 100), r.i(0, 100)]], [',>,<[>[>+>+<<-]>>[<<+>>-]<<<-]>>.', [r.i(0, 12), r.i(0, 12)]], ['++++++++[>++++++++<-]>+.+.+.', []], [',[>+>+<<-]>[-<+>]>.<<.', [r.i(0, 99)]], ['-.', []], ['++++[>+++++<-]>[<+>-]<[.-]', []]]; const [s, input] = r.p(progs); return { mem: [M(0, 'u8', [...str(s), 0])], input }; }, reps: 14 },
]});
// ---- after the ending: letters from the Room. Each hides a rule. Nobody says what it is: you see what goes in and what comes out (x, the first `pairs` of them
// in the letter itself), work it out, and write it. in: the names of what goes in. ----
var LETTER_LEN = [4, 3, 3, 5, 4, 4, 3, 5, 5, 4, 3, 6, 6], isFib = n => { let a = 0, b = 1; do { [a, b] = [b, a + b]; } while (b < n); return +(b === n); };
CH.push({ t: 'Letters', w: 'tenant', sub: 'work out the rule, then write it', L: [
  { t: 'The Echo', in: 'n', a: ['i32'], s: `gardener. i say a number to my wall, and this is what the wall says back.`, f: n => n * 11, g: r => [r.i(1, 200)], x: [[3], [7], [10], [12], [25], [40]] },
  { t: 'The Other Side', in: 'hour', a: ['i32'], s: `there is a clock on the quay. i can see it from here. i like to look at the number on the other side.`, f: h => (h + 5) % 12 + 1, x: [[12], [3], [10], [1], [6], [8], [2], [4], [5], [7], [9], [11]], reps: 0 },
  { t: 'Side by Side', in: 'a b', a: ['i32', 'i32'], s: `i put two numbers next to each other. i think they like it.`, f: (a, b) => +(String(a) + b), g: r => [r.i(1, 999), r.i(0, r.p([9, 99, 9999]))], x: [[3, 4], [12, 5], [4, 20], [7, 7], [31, 12], [1, 100], [5, 0], [8, 10]] },
  { t: 'Stone, Net, Knife', in: 'mine theirs', a: ['i32', 'i32'], s: `tamsin taught me a game through the window. stone, net, knife. those are 0, 1 and 2. i lose a lot. it is wonderful.`, f: (a, b) => (a - b + 3) % 3, x: [[0, 0], [1, 0], [0, 1], [0, 2], [2, 0], [1, 1], [2, 1], [1, 2], [2, 2]], reps: 0 },
  { t: 'Do You Remember', in: 'n', a: ['i32'], s: `some numbers are ours, and some aren't. you'll know which. we counted them together, in the dark.`, f: isFib, g: r => { let a = 0, b = 1; for (let k = r.i(2, 28); k--;) [a, b] = [b, a + b]; return [b + r.p([0, 0, 1, 2])]; }, x: [[5], [6], [8], [9], [13], [20], [1], [4], [21], [55]] },
  { t: 'What Has Changed', in: 'before after', a: ['i32', 'i32'], s: `ines shows me her lamps every night. i like to see how much has changed since the last time.`, f: (a, b) => { let n = 0; for (let v = a ^ b; v; v >>>= 1) n += v & 1; return n; }, g: r => [r.i(0, 255), r.i(0, 4095)], x: [[5, 5], [5, 4], [8, 0], [7, 0], [6, 9], [12, 10], [0, 255]] },
  { t: 'Windows', in: 'n', a: ['i32'], s: `i have been looking at how you write your numbers. some of them have windows. i counted.`, f: n => [...String(n)].reduce((t, d) => t + [1, 0, 0, 0, 1, 0, 1, 0, 2, 1][d], 0), g: r => [r.i(0, r.p([99, 9999, 999999]))], x: [[8], [6], [17], [10], [44], [806], [0], [9], [2357], [888]] },
  { t: 'Their Names', in: 'n', a: ['i32'], s: `i can write words now, so i wrote down the names of the numbers. some of them are longer than others. i only did the first few.`, f: n => LETTER_LEN[n], x: [[1], [3], [4], [7], [10], [11], [0], [2], [5], [6], [8], [9], [12]], reps: 0 },
  { t: 'Every One of Them', in: 'n', a: ['i32'], s: `i said good night to all the numbers. on, off, on. they changed when i said it.`, f: n => n ^ 5, g: r => [r.i(0, 5000)], x: [[0], [5], [1], [2], [8], [10], [61]] },
  { t: 'No Trick', in: 'n', a: ['i32'], s: `this one isn't difficult. i only wanted to write to you.`, f: n => n, g: r => [r.i(-9999, 9999)], x: [[7], [61], [100], [9], [12], [0]] },
] });
CH[10].L.forEach(L => { L.r = 'i32'; L.pairs = 6; L.stages = []; L.e = 'letter'; L.k = ''; L.reps = L.reps ?? 8; });
// number the levels and generate starters
var LEVELS = [];
CH.forEach((ch, ci) => ch.L.forEach(L => { L.ch = ci; L.n = LEVELS.length + 1; L.kind = L.kind || 'fn'; L.w = L.w || ch.w; LEVELS.push(L); }));
LEVELS.forEach(L => {
  if (L.st) return;
  const nm = 'abcdefgh';
  const ps = (L.a || []).map((t, i) => `(param $${nm[i]} ${t})`).join(' ');
  const rs = L.r ? ` (result ${L.r})` : '';
  if (L.kind === 'io') L.st = `(module\n  (import "env" "in"  (func $in  (result i32)))\n  (import "env" "out" (func $out (param i32)))\n  (func (export "main")\n    \n  )\n)`;
  else if (L.kind === 'mem') L.st = `(module\n  ${MEMHDR}\n  (func (export "${L.e}") ${ps}${rs}\n    \n  )\n)`;
  else if (L.kind === 'seq') L.st = `(module\n  (global $bal (mut i32) (i32.const 0))\n  (func (export "${L.e}") (param $coins i32) (result i32)\n    \n  )\n)`;
  else L.st = `(module\n  (func (export "${L.e}") ${ps}${rs}\n    \n  )\n)`.replace('"answer") ', '"answer")');
});
if (typeof module !== 'undefined') module.exports = { LEVELS, CH, WHO };
