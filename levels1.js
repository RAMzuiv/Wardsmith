// WARDSMITH levels, chapters 1-5. Markup: ~code~ inline, ~~~ fenced blocks ~~~, **bold**, blank line = paragraph.
var WHO = {
  odile:   { name: 'Odile Varga',      role: 'your second-in-command, sixty years ago', c: '#e8a45a' },
  tamsin:  { name: 'Tamsin Quell',     role: 'Quartermaster of the Lantern Wharf holdouts', c: '#7fd4a8' },
  ines:    { name: 'Capt. Ines Achterberg', role: 'Commander, the last lit tower', c: '#8fb4ff' },
  pell:    { name: 'Pell',             role: 'Runner for the holdouts', c: '#ffd76a' },
  marr:    { name: 'Dr. Ysolde Marr',  role: 'Keeper of the Drowned Archive', c: '#d39cff' },
  tenant:  { name: 'THE TENANT',       role: 'the Bloom, speaking', c: '#ff6b6b' },
  halloran:{ name: 'Br. Halloran',     role: 'Grand Inspector, Guild of Seals', c: '#c0c0c0' },
};
var CH = [];
var M = (at, t, v) => ({ at, t, v });
var str = s => Array.from(s).map(c => c.charCodeAt(0));
var I = x => x | 0;

// ============================== CHAPTER 1 =================================
CH.push({ t: 'Wet Ink', w: 'odile', sub: 'the Column',
intro: `Ostmere, the city on the back of the sleeping titan. Year 61 of the Sealed Hand.

In the Age of Open Hands, a spell could reach anything. Mages wove workings that touched every lamp and every tide at once, and something learned to grow *through* them: the **Bloom**, a luminous coral of wild magic that roots in whatever a spell can reach. It consumed the Open Empire in eleven days.

You ended it. You gave the world **sealcraft**: magic written in the **Plain Tongue** and closed inside a **seal**, a working that sees nothing and can touch nothing except what its caster **offers** it. You swore the **Oath of the Sealed Hand**. Then you bound the Bloom beneath the Mere, the titan whose shell Ostmere is built on. The only binding strong enough had to be made of a mind, so you made it of your own: your mastery of the Tongue, locked in a seal under the Drowned Archive. And you slept.

**The seals are failing.** Lock gates open on their own. Lamp-spires flash patterns no one lit. Pale coral is growing in the canals. Beneath the city, the titan is beginning to stir.

Odile Varga, last of your old circle and silver-haired now, has broken your sleep. "You don't remember the Tongue," she says, pressing a stylus of whalebone into your hand. "Then learn it again, faster than anyone has ever learned anything. Every seal you write gives a piece of you back, and takes a piece of the city back from *it*."`,
L: [
{ t: 'First Seal', e: 'answer', a: [], r: 'i32',
  s: `Odile presses a cracked ward-stone into your hand. Coral is growing through it. "Make it answer."`,
  k: `Make the seal answer **61**.`,
  l: `Everything a seal does happens on the **Column**: a pile of stones, newest on top. ~i32.const 61~ puts the number 61 on it as a stone. Whatever stands on the Column when the seal closes is its answer.`,
  f: () => 61, x: [[]], reps: 0 },
{ t: 'Tide Gauge', e: 'add', a: ['i32', 'i32'], r: 'i32',
  s: `The tide gauge at Bellwater Lock has two floats. The lockkeeper wants their readings added. Its seal cracked last night, and three barges have run aground on coral that wasn't there yesterday. Re-seal it.`,
  k: `~add(a, b)~ returns ~a + b~.`,
  l: `Parameters are declared with ~(param i32 i32)~ and read with ~local.get 0~, ~local.get 1~ (they are numbered from 0). ~i32.add~ takes the **top two stones** off the Column and puts their sum back as one stone. (The Tongue's own words for this are **pop** and **push**.) Each offering has a name, like ~$fore~: ~local.get $fore~ lifts it onto the Column.

~~~
local.get 0   ;; Column: a
local.get 1   ;; Column: a b
i32.add       ;; Column: a+b
~~~

Arithmetic wraps around at 32 bits. There is no overflow error; 2147483647 + 1 is -2147483648.`,
  f: (a, b) => I(a + b), g: r => [r.i(-1000, 1000), r.i(-1000, 1000)], x: [[2, 3], [2147483647, 1]] },
{ t: 'Ballast', e: 'sub', a: ['i32', 'i32'], r: 'i32',
  s: `A barge carries ~a~ tonnes and must dump ~b~ tonnes of ballast before the low bridge rises with the titan's breath. How much is left?`,
  k: `~sub(a, b)~ returns ~a - b~. Order matters.`,
  l: `~i32.sub~ takes the **top** stone as the number to subtract, from the stone beneath it. So ~local.get 0~, ~local.get 1~, ~i32.sub~ computes ~a - b~. Swap the gets and you compute ~b - a~. The order on the Column is the first thing that bites every wardsmith.`,
  f: (a, b) => I(a - b), g: r => [r.i(-500, 500), r.i(-500, 500)], x: [[10, 3]] },
{ t: 'Cargo Weight', e: 'mul', a: ['i32', 'i32'], r: 'i32',
  s: `Every crate on the Mereline ferry is blessed to the same weight. Count times weight gives the load. Simple, until it isn't.`,
  k: `~mul(a, b)~ returns ~a * b~ (wrapping at 32 bits).`,
  l: `~i32.mul~ multiplies the two top values. Like ~add~ it wraps silently: only the low 32 bits of the product survive.`,
  f: (a, b) => Math.imul(a, b), g: r => [r.i(-3000, 3000), r.i(-3000, 3000)], x: [[6, 7], [65536, 65536]] },
{ t: 'Three Hulls', e: 'sum3', a: ['i32', 'i32', 'i32'], r: 'i32',
  s: `The trimaran *Patience* is built from the ribs of a lesser titan, and it reports three hull readings at once. Sum them.`,
  k: `~sum3(a, b, c)~ returns ~a + b + c~.`,
  l: `A seal can keep as many stones waiting on the Column as it likes. Three sensors means three stones: lift all three, fuse the top two, then fuse that result with the last. ~local.get $port~, ~local.get $keel~, ~local.get $starboard~, ~i32.add~, ~i32.add~ adds keel and starboard first, then port. Or fuse as you go: lift two, ~i32.add~, lift the third, ~i32.add~. The sum is the same. The Column is your workbench: you choose what stays on it, and in what order.

There is also a **folded** form that some wardsmiths prefer: ~(i32.add (local.get 0) (local.get 1))~ means exactly the same as the flat form.`,
  f: (a, b, c) => I(a + b + c), g: r => [r.i(-999, 999), r.i(-999, 999), r.i(-999, 999)] },
{ t: 'Freeboard', e: 'freeboard', a: ['i32', 'i32', 'i32'], r: 'i32',
  s: `Odile chalks a formula on the bench: ~(a + b) * c~. "Freeboard ward. Keeps the ferries above the upward tide. You wrote it, once."`,
  k: `~freeboard(a, b, c)~ returns ~(a + b) * c~.`,
  l: `Order of operations is order of instructions. Compute ~a + b~ first and leave it on the Column, then lift ~c~ and multiply.`,
  f: (a, b, c) => Math.imul(a + b, c), g: r => [r.i(-200, 200), r.i(-200, 200), r.i(-200, 200)] },
{ t: 'Ferry Fare', w: 'tamsin', e: 'fare', a: ['i32', 'i32'], r: 'i32',
  s: `"The Mereline ferry is evacuating the low wards," Tamsin says, "and the Bloom got into the fare-seal and started charging everyone everything they own. 3 bits a passenger, 7 a cart. Fix it before there's a riot."`,
  k: `~fare(p, c)~ returns ~3*p + 7*c~.`,
  l: `Constants mix freely with parameters: ~i32.const 3~ then ~local.get 0~ then ~i32.mul~ gives 3p. Then build 7c the same way and add.`,
  f: (p, c) => 3 * p + 7 * c, g: r => [r.i(0, 400), r.i(0, 100)] },
{ t: 'Negative Draft', e: 'neg', a: ['i32'], r: 'i32',
  s: `The depth-seal on the north quay reports how far down the water goes as a positive number. The harbour charts, drawn by sky-pilots, want it negative.`,
  k: `~neg(x)~ returns ~-x~.`,
  l: `There is **no** ~i32.neg~. The Tongue keeps its words few, on purpose. Negation is ~0 - x~: push ~i32.const 0~, push x, then ~i32.sub~.

(Floats do have ~f64.neg~. You'll meet those later.)`,
  f: x => I(-x), g: r => [r.i(-100000, 100000)], x: [[0], [2147483647]] },
{ t: 'Half Shares', e: 'share', a: ['i32', 'i32'], r: 'i32',
  s: `Salvage divers split their coral-free finds evenly. Whatever doesn't divide goes back to the Guild of Seals, as is traditional and as is resented.`,
  k: `~share(total, crew)~ returns ~total / crew~, rounded down. ~total~ is never negative, and there is always at least one diver in the ~crew~.`,
  l: `~i32.div_s~ divides and drops whatever doesn't divide: 7 / 2 = 3, and the 1 left over is the Guild's. ~i32.rem_s~ gives that remainder. Division by zero is a **trap**: the seal halts and the machine reports a fault. There are also ~div_u~ and ~rem_u~ for unsigned numbers; you'll need those at the signal corps.`,
  f: (a, b) => I(a / b), g: r => [r.i(0, 10000), r.p([1, 2, 3, 4, 5, 7, 10, 13])], x: [[7, 2], [0, 3], [5, 1]] },
{ t: 'Tide Polynomial', e: 'tide', a: ['i32'], r: 'i32',
  s: `Odile slides over a tide table in your own handwriting, from before the Unbinding. You don't remember writing it. "You modelled the Narrows with ~3x² - 5x + 2~. The flood barrier runs on it, and the Bloom has been rewriting it a digit at a time."`,
  k: `~tide(x)~ returns ~3*x*x - 5*x + 2~.`,
  l: `You may ~local.get~ the same parameter as many times as you like. Plan the Column so each multiplication finds its operands waiting. Try to keep the instruction count low: wardsmiths are judged by **size** (bytes of the compiled seal) and **instructions** (words in your code). Both are shown when the Guild accepts your seal.`,
  f: x => I(3 * x * x - 5 * x + 2), g: r => [r.i(-1000, 1000)], x: [[0], [1], [2]] },
]});

// ============================== CHAPTER 2 =================================
CH.push({ t: 'Lock & Key', w: 'tamsin', sub: 'locals, comparisons, if, select',
intro: `The wharf holds. Word runs through the low wards on rooftops and in bell-rope code: *the Wardsmith is awake.*

Tamsin Quell, quartermaster of the holdouts, unrolls a map of the canals. There are forty locks, and coral is blooming in half of them. Ostmere's locks don't just hold water. When the titan breathes, the sea rises *upward* through the city, and the locks are all that keep the low wards from becoming sky. "Every lock is a gate, and every gate is a choice," she says. "Right now the Bloom is making the choices."

Odile, from under a workbench: "You used to say choosing was the whole art. Everything else is arithmetic."`,
L: [
{ t: 'Cube Hull', e: 'cube', a: ['i32'], r: 'i32',
  s: `A cube-hulled lighter holds x³ crates. Nobody remembers why it was built that way.`,
  k: `~cube(x)~ returns ~x*x*x~.`,
  l: `Parameters can be **named**: ~(param $x i32)~ and then ~local.get $x~. Names are only for you; the compiled seal still uses numbers. Name everything you can: you'll thank yourself in chapter 9.`,
  st: `(module
  (func (export "cube") (param $x i32) (result i32)
    local.get $x
  )
)`, f: x => Math.imul(Math.imul(x, x), x), g: r => [r.i(-1200, 1200)] },
{ t: 'Scratch Slate', e: 'slate', a: ['i32'], r: 'i32',
  s: `The pump schedule needs ~t*t - t~, where ~t = x + 3~. You could compute x+3 three times. Odile will look at you if you do.`,
  k: `~slate(x)~ returns ~t*t - t~ where ~t = x + 3~.`,
  l: `Declare scratch variables right after the params and result: ~(local $t i32)~. Locals start at 0.

~local.set $t~ takes the top stone off the Column and stores it in ~$t~. ~local.tee $t~ stores it **and** leaves a copy on the Column: handy when you want to keep working with the value.

~~~
local.get $x
i32.const 3
i32.add
local.tee $t   ;; $t = x+3, and x+3 stays on the Column
~~~`,
  f: x => { const t = x + 3; return I(t * t - t); }, g: r => [r.i(-2000, 2000)] },
{ t: 'Is It Empty?', e: 'empty', a: ['i32'], r: 'i32',
  s: `Lock gate 4 opens only when the chamber count reads zero.`,
  k: `~empty(x)~ returns 1 if ~x == 0~, otherwise 0.`,
  l: `**Comparisons** in the Tongue push an i32 that is 1 (true) or 0 (false). There's no boolean type. ~i32.eqz~ pops one value and pushes 1 if it was zero. Its relatives: ~i32.eq~, ~i32.ne~.`,
  f: x => x === 0 ? 1 : 0, g: r => [r.p([0, 0, r.i(-5, 5), r.i(-1e6, 1e6)])], x: [[0], [1], [-1]] },
{ t: 'Bigger Boat', e: 'bigger', a: ['i32', 'i32'], r: 'i32',
  s: `Two boats reach the single-file lock at once. The bigger one goes first, by the old law and by mass.`,
  k: `~bigger(a, b)~ returns 1 if ~a > b~ (signed), else 0.`,
  l: `Ordered comparisons come in **signed** and **unsigned** flavours: ~i32.gt_s~, ~i32.lt_s~, ~i32.ge_s~, ~i32.le_s~ and the ~_u~ versions. The bits of -1 are the same as the bits of 4294967295; ~_s~ or ~_u~ is how you tell the machine which one you meant.`,
  f: (a, b) => a > b ? 1 : 0, g: r => [r.i(-50, 50), r.i(-50, 50)], x: [[5, 5], [-1, 1]] },
{ t: 'Lock Gate', e: 'max', a: ['i32', 'i32'], r: 'i32',
  s: `The gate rises to whichever water level is higher: upstream or down.`,
  k: `~max(a, b)~ returns the larger of a and b.`,
  l: `~select~ is a branch-free choice. It pops a **condition** and two values beneath it: ~v1 v2 cond select~ gives v1 if cond is non-zero, else v2.

~~~
local.get $a
local.get $b
local.get $a
local.get $b
i32.gt_s
select
~~~`,
  f: (a, b) => Math.max(a, b), g: r => [r.i(-1e5, 1e5), r.i(-1e5, 1e5)] },
{ t: 'Water Level', e: 'abs', a: ['i32'], r: 'i32',
  s: `The level-meter on Sallow Cut reads below datum as negative. The lockkeeper only wants the distance from datum.`,
  k: `~abs(x)~ returns |x|.`,
  l: `~if~ takes a condition from the Column. With a ~(result i32)~ both arms must leave one i32:

~~~
local.get $x
i32.const 0
i32.lt_s
if (result i32)
  i32.const 0
  local.get $x
  i32.sub
else
  local.get $x
end
~~~

Folded form: ~(if (result i32) (cond...) (then ...) (else ...))~.`,
  f: x => I(Math.abs(x)), g: r => [r.i(-1e6, 1e6)], x: [[0], [-2147483647]] },
{ t: 'Clamp the Sluice', e: 'clamp', a: ['i32', 'i32', 'i32'], r: 'i32',
  s: `The sluice may open between ~lo~ and ~hi~ turns, never outside. A drunk lockkeeper once opened it 400 turns and the low ward fell into the sky for an afternoon. There is a plaque.`,
  k: `~clamp(x, lo, hi)~ returns lo if x < lo, hi if x > hi, else x. (lo ≤ hi always.)`,
  l: `Chain two decisions. You can nest ~if~s, or use two ~select~s: first take max(x, lo), then min(that, hi). A local helps keep the intermediate.`,
  f: (x, lo, hi) => Math.min(Math.max(x, lo), hi), g: r => { const lo = r.i(-100, 50); return [r.i(-200, 200), lo, lo + r.i(0, 100)]; } },
{ t: 'Sign of the Current', e: 'sign', a: ['i32'], r: 'i32',
  s: `The current meter needs just a direction: -1 for ebb, 0 for slack, 1 for flood.`,
  k: `~sign(x)~ returns -1, 0, or 1.`,
  l: `Comparisons are numbers, and numbers can be subtracted. ~(x > 0) - (x < 0)~ is a classic wardsmith trick that uses no branches at all.`,
  f: x => Math.sign(x), g: r => [r.p([0, r.i(-9, 9), r.i(-1e6, 1e6)])], x: [[0], [5], [-5]] },
{ t: 'Leap Tide', e: 'leap', a: ['i32'], r: 'i32',
  s: `The titan's long breaths follow the old calendar of the Open Empire, which nobody has dared to argue with.`,
  k: `~leap(y)~ returns 1 if y is a leap year: divisible by 4, except centuries, except every 400th year.`,
  l: `~i32.rem_u~ / ~i32.rem_s~ give remainders. Combine truth values with ~i32.and~ and ~i32.or~ (they are bitwise, but on 0/1 values they act as logic). ~i32.eqz~ turns "remainder" into "divisible".`,
  f: y => ((y % 4 === 0 && y % 100 !== 0) || y % 400 === 0) ? 1 : 0, g: r => [r.p([r.i(1, 3000), r.i(1, 30) * 100, r.i(1, 700) * 4])], x: [[1900], [2000], [2024], [2023]] },
{ t: 'Lock Fee Schedule', e: 'fee', a: ['i32'], r: 'i32',
  s: `Tamsin, grim: "The Bloom is holding the east canal by its fee schedule. Every gate charges what the Bloom says, and the barges full of refugees can't pay. Re-seal the whole schedule and the east canal is ours."`,
  k: `~fee(w)~ for cargo weight w (0..5000): w == 0 → 0; w < 100 → 5; w < 500 → 12; otherwise 12 + (w - 500) / 50.`,
  l: `Nested ~if/else~ blocks, each with ~(result i32)~, form a decision ladder. Alternatively use a ~block~ and ~return~ early: ~return~ ends the function immediately with whatever result is on the Column.`,
  f: w => w === 0 ? 0 : w < 100 ? 5 : w < 500 ? 12 : 12 + ((w - 500) / 50 | 0), g: r => [r.p([r.i(0, 120), r.i(0, 600), r.i(0, 5000)])], x: [[0], [99], [100], [499], [500], [549], [550]] },
]});

// ============================== CHAPTER 3 =================================
CH.push({ t: 'The Long Loop', w: 'odile', sub: 'block, loop, br, br_if',
intro: `The canals are yours again. The Bloom noticed.

At midnight every bell in Ostmere rings at once, and does not stop. The bell-seals are *looping*, and with every peal the titan's breathing slows toward waking. Odile takes you up St. Ambrose Without, the tallest spire in the city, where the bells are rung by a seal older than the Oath.

"A gate chooses once," she says. "A bell chooses again and again. That's a loop, and loops are where the Bloom lives: a working that never ends is a door that never closes. You taught me that." She hesitates. "Before the Oath, you were the greatest of the Open Hands. Half of what the Bloom knows, it learned from your spells."`,
L: [
{ t: 'Bell Count', e: 'sumTo', a: ['i32'], r: 'i32',
  s: `The bell of St. Ambrose rings 1 time at one o'clock, 2 at two... The bellwright wants the total rings from 1 up to hour n.`,
  k: `~sumTo(n)~ returns 1 + 2 + ... + n (0 for n = 0).`,
  l: `The Tongue has no wild jumps; only **shaped** flow. A ~loop~ is a label you can branch **back** to; a ~block~ is a label you can branch **out** of.

~~~
(local $sum i32)
block $done
  loop $again
    local.get $n
    i32.eqz
    br_if $done          ;; exit when n == 0
    local.get $sum
    local.get $n
    i32.add
    local.set $sum
    local.get $n
    i32.const 1
    i32.sub
    local.set $n         ;; params are locals too!
    br $again            ;; jump back to the loop top
  end
end
local.get $sum
~~~

~br L~ always branches; ~br_if L~ pops a condition and branches if it's non-zero. Branching to a ~loop~ restarts it; branching to a ~block~ jumps past its ~end~.

**A room is walled.** ~block~, ~loop~ and ~if~ each begin with a Column of their own. Stones laid before the room opened can't be reached from inside it, and stones left inside are lost unless the room promises them. That is why the running total lives in a held place (~$sum~), not on the Column.`,
  f: n => n * (n + 1) / 2, g: r => [r.i(0, 3000)], x: [[0], [1], [10]] },
{ t: 'Ferry Factorial', e: 'fact', a: ['i32'], r: 'i32',
  s: `How many ways can n ferries queue at the Mereline jetty? The harbour oracle asks every year, and won't say why.`,
  k: `~fact(n)~ returns n! for 0 ≤ n ≤ 12.`,
  l: `A loop that runs ~while n > 1~. You can put the test at the bottom: do the work, decrement, then ~br_if $loop~ to go round again. A loop with no branch at its end simply falls out.`,
  f: n => { let p = 1; for (let i = 2; i <= n; i++) p *= i; return p; }, g: r => [r.i(0, 12)], x: [[0], [1], [12]] },
{ t: 'Power of the Tide', e: 'pow', a: ['i32', 'i32'], r: 'i32',
  s: `Tidal resonance in the Narrows grows by a factor each cycle. The flood-warden wants base^exp.`,
  k: `~pow(b, e)~ returns b raised to e (e ≥ 0), wrapping at 32 bits.`,
  l: `Repeated multiplication works. For extra credit: **exponentiation by squaring** checks the low bit of e (~i32.and~ with 1), squares the base, and halves e (~i32.shr_u~ by 1). Far fewer steps.`,
  f: (b, e) => { let p = 1; for (let i = 0; i < e; i++) p = Math.imul(p, b); return p; }, g: r => [r.i(-9, 9), r.i(0, 20)], x: [[2, 10], [7, 0], [3, 31]] },
{ t: 'Common Measure', e: 'gcd', a: ['i32', 'i32'], r: 'i32',
  s: `Two gears in the tower clock: one with a teeth, one with b. The clockwright needs their greatest common divisor to know when they realign.`,
  k: `~gcd(a, b)~ for positive a, b.`,
  l: `Euclid's algorithm: while b ≠ 0, set (a, b) ← (b, a mod b). You'll need a temporary local to shuffle the pair.`,
  f: (a, b) => { while (b) [a, b] = [b, a % b]; return a; }, g: r => { const k = r.i(1, 50); return [k * r.i(1, 500), k * r.i(1, 500)]; }, x: [[12, 18], [17, 5]] },
{ t: 'Count the Digits', e: 'digits', a: ['i32'], r: 'i32',
  s: `The tower's display has limited room. How many decimal digits does n need?`,
  k: `~digits(n)~ for n ≥ 0. digits(0) = 1.`,
  l: `Divide by 10 until nothing is left, counting as you go. A loop whose test is at the bottom naturally gives digits(0) = 1.`,
  f: n => String(n).length, g: r => [r.p([r.i(0, 9), r.i(0, 99999), r.i(0, 2147483647)])], x: [[0], [9], [10], [2147483647]] },
{ t: 'Digit Sum', e: 'digitSum', a: ['i32'], r: 'i32',
  s: `Ostmere's ferry tokens are warded: they are valid only if their digit sum matches the stub. Bloom-touched forgeries always get it wrong.`,
  k: `~digitSum(n)~ for n ≥ 0: the sum of its decimal digits.`,
  l: `~i32.rem_u~ by 10 gives the last digit; ~i32.div_u~ by 10 drops it.`,
  f: n => String(n).split('').reduce((s, c) => s + +c, 0), g: r => [r.i(0, 2147483647)], x: [[0], [999]] },
{ t: 'Fibonacci Shoals', e: 'fib', a: ['i32'], r: 'i32',
  s: `The sandbars off Shoalmouth grow in a famous pattern. The pilots' guild wants the nth term.`,
  k: `~fib(n)~ with fib(0)=0, fib(1)=1, fib(n)=fib(n-1)+fib(n-2). n ≤ 45.`,
  l: `Keep two locals, ~$a~ and ~$b~, and step them forward n times. ~local.tee~ can save an instruction or two when you shuffle.`,
  f: n => { let a = 0, b = 1; for (let i = 0; i < n; i++) [a, b] = [b, a + b]; return a; }, g: r => [r.i(0, 45)], x: [[0], [1], [2], [45]] },
{ t: 'Collatz Drift', e: 'steps', a: ['i32'], r: 'i32',
  s: `A message-bottle sealed by the Bloom, drifting the harbour, moves by an odd rule: if its buoy number is even it halves; if odd it becomes 3n+1. Pell bets you can't predict when it reaches buoy 1.`,
  k: `~steps(n)~: how many steps until n reaches 1 (n ≥ 1; steps(1) = 0).`,
  l: `Combine a loop with an ~if/else~ inside. ~if~ without a result type is fine when both arms just ~local.set~ something.`,
  f: n => { let s = 0; while (n !== 1) { n = n % 2 ? 3 * n + 1 : n / 2; s++; } return s; }, g: r => [r.i(1, 10000)], x: [[1], [27]] },
{ t: 'Prime Buoys', e: 'isPrime', a: ['i32'], r: 'i32',
  s: `Coral will not grow on prime-numbered buoys. Nobody knows why, but the buoy-wardens would like to know which ones are safe.`,
  k: `~isPrime(n)~ returns 1 if n is prime, else 0. 0 ≤ n ≤ 30000.`,
  l: `Trial division: try every d from 2 while d*d ≤ n. Early exit with ~return~ the moment you find a divisor. Remember 0 and 1 are not prime.`,
  f: n => { if (n < 2) return 0; for (let d = 2; d * d <= n; d++) if (n % d === 0) return 0; return 1; }, g: r => [r.p([r.i(0, 30), r.i(0, 30000), r.p([7919, 29989, 25, 49, 9409])])], x: [[0], [1], [2], [4], [9]] },
{ t: 'Reverse the Ledger', e: 'rev', a: ['i32'], r: 'i32',
  s: `A Bloom-touched clerk at the Customs House wrote every number backwards for a year before anyone noticed the coral behind his eyes. The ledger must be fixed.`,
  k: `~rev(n)~ reverses the decimal digits of n (0 ≤ n ≤ 99999). rev(120) = 21.`,
  l: `Peel digits off the bottom of n and push them onto the bottom of the result: ~r = r*10 + n%10~, ~n = n/10~.`,
  f: n => +String(n).split('').reverse().join(''), g: r => [r.i(0, 99999)], x: [[0], [120], [12345]] },
]});

// ============================== CHAPTER 4 =================================
CH.push({ t: 'Bitwork', w: 'ines', sub: 'and, or, xor, shifts, rotl, clz, popcnt, unsigned',
intro: `Captain Ines Achterberg holds the last lit spire on the harbour wall. Every night she speaks to the moon in thirty-two lamps, because the moon's pull is what keeps the titan's tides in rhythm.

"Thirty-two lamps," she says, dropping a crate of lamp-seals on your bench. "Thirty-two bits in a word. The Bloom flashes its own patterns back at us from the drowned spires across the water, and my last wardsmith thought ~i32.shr_s~ and ~i32.shr_u~ were the same thing. He answered one of its patterns." She doesn't say what became of him. There's coral on the crate.

Odile, after she leaves: "She doesn't know it was you who taught the Bloom to speak in bits. Let's keep it that way."`,
L: [
{ t: 'Low Lamps', e: 'low4', a: ['i32'], r: 'i32',
  s: `Only the bottom four lamps face the harbour mouth, where the titan's eye lies under the water. Extract their state.`,
  k: `~low4(x)~ returns the lowest 4 bits of x (x & 15).`,
  l: `Bitwise operators: ~i32.and~, ~i32.or~, ~i32.xor~. AND with a **mask** keeps only the bits that are 1 in the mask. You can write masks in hex: ~i32.const 0xf~.`,
  f: x => x & 15, g: r => [r.i(-2147483648, 2147483647)] },
{ t: 'Flip a Lamp', e: 'flip', a: ['i32', 'i32'], r: 'i32',
  s: `The moon-speakers toggle one lamp at a time. Lamp k, flip it.`,
  k: `~flip(x, k)~ returns x with bit k toggled (0 ≤ k ≤ 31).`,
  l: `~i32.shl~ shifts left: ~1 << k~ builds a mask with only bit k set. XOR with that mask toggles exactly that bit. Shift amounts are taken modulo 32.`,
  f: (x, k) => x ^ (1 << k), g: r => [r.i(-1e9, 1e9), r.i(0, 31)] },
{ t: 'Is the Lamp Lit?', e: 'bit', a: ['i32', 'i32'], r: 'i32',
  s: `Read lamp k on the spire: 1 if lit, 0 if dark.`,
  k: `~bit(x, k)~ returns bit k of x (0 or 1).`,
  l: `Right shifts come in two kinds. ~i32.shr_u~ fills from the left with zeros. ~i32.shr_s~ copies the **sign bit**, so -8 >> 1 is -4. For extracting bits you almost always want ~shr_u~ followed by ~and 1~.`,
  f: (x, k) => (x >>> k) & 1, g: r => [r.i(-2147483648, 2147483647), r.i(0, 31)], x: [[-1, 31], [-2147483648, 31]] },
{ t: 'Count the Lights', e: 'lights', a: ['i32'], r: 'i32',
  s: `"How many lamps are lit?" Ines asks. Before you write a loop, Odile coughs meaningfully.`,
  k: `~lights(x)~ returns the number of 1 bits in x.`,
  l: `The Tongue has bit-counting built in: ~i32.popcnt~ (count ones), ~i32.clz~ (count leading zeros), ~i32.ctz~ (count trailing zeros). Each is one instruction. Know your instruction set.`,
  f: x => { let c = 0; x >>>= 0; while (x) { c += x & 1; x >>>= 1; } return c; }, g: r => [r.i(-2147483648, 2147483647)], x: [[0], [-1]] },
{ t: 'Highest Signal', e: 'log2', a: ['i32'], r: 'i32',
  s: `The moon answers only to the highest lit lamp.`,
  k: `~log2(x)~ for x > 0: the index of the highest set bit (floor of log₂ x).`,
  l: `~i32.clz~ counts zeros above the highest set bit. 31 minus that is the bit's index.`,
  f: x => 31 - Math.clz32(x), g: r => [r.p([r.i(1, 100), r.i(1, 2147483647)])], x: [[1], [2], [1024], [2147483647]] },
{ t: 'Power of Two Hull', e: 'isPow2', a: ['i32'], r: 'i32',
  s: `Patterns that are powers of two are the moon's own words, reserved for emergencies.`,
  k: `~isPow2(x)~ returns 1 if x is a positive power of two (1, 2, 4, ...), else 0.`,
  l: `~x & (x - 1)~ clears the lowest set bit. If that leaves zero, x had at most one bit set. Mind zero and negatives.`,
  f: x => (x > 0 && (x & (x - 1)) === 0) ? 1 : 0, g: r => [r.p([1 << r.i(0, 30), r.i(-100, 100), r.i(0, 1e9)])], x: [[0], [-2147483648], [1], [6]] },
{ t: 'Unsigned Cargo', e: 'udiv', u: 1, a: ['i32', 'i32'], r: 'i32',
  s: `The spire's tide-counters never go negative: their numbers run 0 to 4294967295. Treat the bits as unsigned.`,
  k: `~udiv(a, b)~ divides a by b treating both as unsigned 32-bit numbers. b ≠ 0. (Return the bits; the result is judged as a 32-bit pattern.)`,
  l: `~i32.div_u~ and ~i32.rem_u~ interpret bits as unsigned. -2 as unsigned is 4294967294, so ~udiv(-2, 2)~ is 2147483647. A JavaScript host sees an i32 result as signed, but the bits are the same.`,
  f: (a, b) => I((a >>> 0) / (b >>> 0)), g: r => [r.i(-2147483648, 2147483647), r.p([r.i(1, 100), r.i(-100, -1), r.i(1, 1e6)])], x: [[-2, 2], [-1, -1]] },
{ t: 'Cipher Wheel', e: 'cipher', a: ['i32'], r: 'i32',
  s: `The holdouts hide their night signals from the Bloom with a wheel: rotate the pattern left 5 lamps, then XOR with the night key 0x5A5A5A5A.`,
  k: `~cipher(x)~ returns ~rotl(x, 5) ^ 0x5A5A5A5A~.`,
  l: `~i32.rotl~ and ~i32.rotr~ rotate: bits shifted off one end come back on the other. No information is lost, which is why ciphers love them.`,
  f: x => ((x << 5) | (x >>> 27)) ^ 0x5A5A5A5A, g: r => [r.i(-2147483648, 2147483647)] },
{ t: 'Pack the Colours', e: 'pack', a: ['i32', 'i32', 'i32'], r: 'i32',
  s: `The new moon-glass lamps take one word per lamp: red, green, blue, 8 bits each.`,
  k: `~pack(r, g, b)~ returns ~(r << 16) | (g << 8) | b~. Each channel is 0..255.`,
  l: `Shift each field into position, then OR them together. Unpacking is the reverse: shift right, AND with 0xff.`,
  f: (a, b, c) => (a << 16) | (b << 8) | c, g: r => [r.i(0, 255), r.i(0, 255), r.i(0, 255)] },
{ t: 'Mirror Byte', e: 'mirror', a: ['i32'], r: 'i32',
  s: `"The harbour-side spire is a mirror of the sea-side spire," Ines says. "Bit 0 becomes bit 7. Every night." Across the water, for the first time, the Bloom's tower goes dark.`,
  k: `~mirror(x)~ for 0 ≤ x ≤ 255: reverse the order of the 8 bits.`,
  l: `Loop 8 times: shift the result left by one, OR in the low bit of x, shift x right by one. (There are also branch-free tricks with masks like 0xF0 and 0xCC; try them for a smaller seal.)`,
  f: x => { let y = 0; for (let i = 0; i < 8; i++) { y = (y << 1) | (x & 1); x >>= 1; } return y; }, g: r => [r.i(0, 255)], x: [[1], [128], [0b10110000]] },
]});

// ============================== CHAPTER 5 =================================
CH.push({ t: 'Running Water', w: 'pell', sub: 'imports, call, streams',
intro: `Pell, the holdouts' runner, comes in soaked, carrying a coil of silver thread. "The Singing Wire! It's singing, but nobody's singing *into* it!"

The **Singing Wire** is a silver thread strung between every bell tower in Ostmere. The tide hums numbers into it, and the city has read the sea that way for three hundred years. Under the Oath, a seal can never reach out and touch the Wire. The Wire must be **offered** to it, through an **import**.

"So you give it two hands," Odile says, binding the thread to a ward-stone. "One to listen, one to sing. That's all. As far as the seal knows, that is the whole world." Down the Wire, faintly, something listens back.`,
L: [
{ t: 'Echo Line', kind: 'io', e: 'main',
  s: `First test of the restrung Wire: whatever comes in, send it straight back out.`,
  k: `Read values with ~$in~ and write them with ~$out~. The stream ends with a **0** (do not echo the 0). All other values are non-zero.`,
  l: `The Wire is **offered** to your seal as two hands. ~call $in~ pushes the next value from the Wire onto the Column. ~call $out~ pops a value and sings it down the line. Listening past the end of the song is a crack. There is a third hand, ~call $log~, that whispers a value to you without the ward hearing.`,
  f: a => a.slice(0, a.indexOf(0)), g: r => [...r.a(r.i(1, 12), 1, 99), 0], x: [[0], [5, 0]] },
{ t: 'Doubling Relay', kind: 'io', e: 'main',
  s: `The Wire loses half its voice crossing the coral marsh. Double everything going through the relay-bell.`,
  k: `Output each value times 2. The stream ends with 0 (don't output it).`,
  l: `The pattern of a stream seal: ~loop~ → read → test for the end → work → write → branch back. Use a local to hold the value you read, since you need it twice (test, then use).`,
  f: a => a.slice(0, a.indexOf(0)).map(v => v * 2), g: r => [...r.a(r.i(1, 12), -500, 500).map(v => v || 1), 0] },
{ t: 'Filter the Silt', kind: 'io', e: 'main',
  s: `Coral on the Wire sings negative ghost-numbers. Drop them.`,
  k: `Output only the positive values, in order. The stream ends with 0.`,
  l: `An ~if~ with no result: ~(if (i32.gt_s (local.get $v) (i32.const 0)) (then (call $out (local.get $v))))~.`,
  f: a => a.slice(0, a.indexOf(0)).filter(v => v > 0), g: r => [...r.a(r.i(1, 15), -50, 50).map(v => v || 7), 0] },
{ t: 'Running Tally', kind: 'io', e: 'main',
  s: `The harbour-reeve wants the total tonnage of refugee boats after every arrival.`,
  k: `After each value, output the running total so far. The stream ends with 0.`,
  l: `Keep the total in a local that lives across iterations of the loop.`,
  f: a => { let s = 0; return a.slice(0, a.indexOf(0)).map(v => s += v); }, g: r => [...r.a(r.i(1, 15), 1, 1000), 0] },
{ t: 'Duplicate Gulls', kind: 'io', e: 'main',
  s: `Gulls sit on the Wire and make it stutter: the same value repeated. Remove repeats.`,
  k: `Output each value unless it equals the previous value read. The stream ends with 0.`,
  l: `Remember the last value in a local. Start it at 0: since 0 is never a real value, the first value always differs.`,
  f: a => { const s = a.slice(0, a.indexOf(0)); return s.filter((v, i) => i === 0 || v !== s[i - 1]); }, g: r => { const o = []; for (let n = r.i(1, 10); n--;) { const v = r.i(1, 5); for (let k = r.i(1, 3); k--;) o.push(v); } return [...o, 0]; } },
{ t: 'Pairs', kind: 'io', e: 'main',
  s: `Ships report in pairs: cargo in, cargo out. The first value on the wire says how many pairs follow.`,
  k: `Read N, then N pairs (a, b). For each pair output a + b. There is no 0 terminator here.`,
  l: `A counted loop: keep N in a local, decrement it each pass, exit when it reaches zero. Values may now be zero or negative, so you can't use 0 as a stop signal.`,
  f: a => { const o = []; for (let i = 0; i < a[0]; i++) o.push(a[1 + 2 * i] + a[2 + 2 * i]); return o; }, g: r => { const n = r.i(0, 8); return [n, ...r.a(2 * n, -100, 100)]; }, x: [[0]] },
{ t: 'The Biggest Fish', kind: 'io', e: 'main',
  s: `The fishmarket wants only the weight of the biggest fish of the morning.`,
  k: `Read N (N ≥ 1), then N values. Output only the maximum.`,
  l: `Initialise your max to the first value, not to 0: fish can't weigh less than nothing, but readings from a broken scale can. (Or start at -2147483648, the smallest i32.)`,
  f: a => [Math.max(...a.slice(1, 1 + a[0]))], g: r => { const n = r.i(1, 12); return [n, ...r.a(n, -1000, 1000)]; } },
{ t: 'Countdown Bells', kind: 'io', e: 'main',
  s: `The bell-ringers count down to each toll. Send them a number and they want the countdown back.`,
  k: `For each value v read (1..6), output v, v-1, ..., 1. The stream ends with 0.`,
  l: `A loop inside a loop. Each ~loop~ gets its own label; ~br $inner~ and ~br $outer~ are explicit about where they go. Labels also have numeric depths: ~br 0~ is the innermost enclosing label.`,
  f: a => a.slice(0, a.indexOf(0)).flatMap(v => Array.from({ length: v }, (_, i) => v - i)), g: r => [...r.a(r.i(1, 6), 1, 6), 0] },
{ t: 'Swap Pairs', kind: 'io', e: 'main',
  s: `The Shoalmouth relay-bell has its threads crossed. Every pair arrives back to front.`,
  k: `Read N, then N pairs (a, b). For each, output b then a.`,
  l: `The Column can hold the first value while you read the second, but ~$out~ needs them in the other order. A local is the simplest swap.`,
  f: a => { const o = []; for (let i = 0; i < a[0]; i++) o.push(a[2 + 2 * i], a[1 + 2 * i]); return o; }, g: r => { const n = r.i(1, 8); return [n, ...r.a(2 * n, -50, 50)]; } },
{ t: 'Signal Differences', kind: 'io', e: 'main',
  s: `"The Wire is clean," Pell says, "but the tide-readers want the *changes*, not the readings." Then the Wire goes quiet, and a single value arrives that nobody sent: your name, spelled out in character codes. Odile reads it over your shoulder and goes pale. "The Archive. Tonight. It knows you're awake."`,
  k: `Output the difference between each value and the one before it (x1-x0, x2-x1, ...). The stream ends with 0. A stream with one value produces no output.`,
  l: `You need the previous value and a way to know whether one exists yet. Read the first value before the loop.`,
  f: a => { const s = a.slice(0, a.indexOf(0)); return s.slice(1).map((v, i) => v - s[i]); }, g: r => [...r.a(r.i(1, 12), 1, 300), 0], x: [[7, 0]] },
]});
