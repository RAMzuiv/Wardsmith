// WARDSMITH machines: every seal is a device in Ostmere with named sockets, a named output, a situation and an ask.
// [device, socket names, output name, story line, ask]  (ask null = keep the level's own exact spec)
var MACH = {
// ---- Lantern Wharf ----
1: ['The Harbour Ward', '', 'ward-stone', 'There is a cracked ward-stone in your hand. Coral is growing through it. "Make it answer."', 'The ward-stone must answer **61**: one for every year you slept.'],
2: ['Bellwater Tide Gauge', 'fore aft', 'depth dial', 'Three barges grounded last night. The gauge takes two readings, and the dial must show their total.', 'The **depth dial** must read ~fore~ + ~aft~.'],
3: ['Ballast Valve', 'load ballast', 'load after', 'The low bridge rises with the titan\'s breath. The barge must dump ballast to pass under it.', 'Report the **load after** dumping: ~load~ − ~ballast~.'],
4: ['Ferry Loader', 'crates weight', 'deck load', 'Every crate is blessed to the same weight. The loader must know what the deck is carrying.', '**Deck load** = ~crates~ × ~weight~.'],
5: ['Hull Sensors of the *Patience*', 'port keel starboard', 'hull total', 'The trimaran is built from a lesser titan\'s ribs. Three sensors, one reading.', '**Hull total** = ~port~ + ~keel~ + ~starboard~.'],
6: ['Freeboard Ward', 'draft swell rows', 'margin', '"You wrote this ward once. It keeps the ferries above the upward tide."', '**Margin** = (~draft~ + ~swell~) × ~rows~.'],
7: ['Mereline Fare-Box', 'riders carts', 'fare', '"The Bloom got into the fare-box. It\'s charging refugees everything they own. Fix the price before there\'s a riot."', 'The **fare** is 3 per rider and 7 per cart.'],
8: ['North Quay Sounder', 'depth', 'chart mark', 'The sounder reports depth as a positive number. The sky-pilots\' charts mark it as negative.', 'The **chart mark** is −~depth~.'],
9: ['Salvage Scale', 'haul divers', 'each share', 'Divers split their coral-free finds evenly. The remainder goes to the Guild, as is traditional and resented.', '**Each share** = ~haul~ ÷ ~divers~, rounded down. There is always at least one diver.'],
10: ['Narrows Flood Barrier', 'tide', 'barrier height', 'The barrier runs on a curve in your own handwriting, and the Bloom has been rewriting it a digit at a time.', '**Barrier height** = 3·~tide~² − 5·~tide~ + 2.'],
// ---- The East Canals ----
11: ['Cube-Hull Lighter', 'side', 'crates aboard', '"Nobody remembers why it was built as a cube. It just has to know how much it holds."', '**Crates aboard** = ~side~³.'],
12: ['Sallow Pump Governor', 'flow', 'pump setting', 'The governor works from a scratch value: the flow plus three. Compute it once, not three times.', 'With **t** = ~flow~ + 3, the **pump setting** is t×t − t.'],
13: ['Lock 4 Chamber Sensor', 'boats', 'gate signal', 'Lock 4 opens only when its chamber is empty. Right now the Bloom opens it whenever it likes.', '**Gate signal**: 1 if ~boats~ is 0, otherwise 0.'],
14: ['Single-File Arbiter', 'north south', 'north first', 'Two boats reach the narrow lock at once. The heavier goes first, by the old law and by mass.', '**North first**: 1 if ~north~ > ~south~, otherwise 0.'],
15: ['Gate Riser', 'upstream downstream', 'gate height', 'When the titan breathes, the sea rises upward through the canals. The gate must match whichever side is higher.', '**Gate height** = the larger of ~upstream~ and ~downstream~.'],
16: ['Sallow Cut Level-Meter', 'level', 'distance', 'The meter counts up and down from an old chalk line on the wall. The lockkeeper only cares how far from the line the water is.', '**Distance** = |~level~|.'],
17: ['Sluice Limiter', 'turns lo hi', 'turns allowed', 'A drunk lockkeeper once opened it 400 turns and the low ward fell into the sky for an afternoon. There is a plaque.', '**Turns allowed**: ~turns~, but never below ~lo~ or above ~hi~.'],
18: ['Current Vane', 'flow', 'direction', 'The vane only needs a direction: ebb, slack, or flood.', 'Point the vane by the ~flow~. Below 0 is ebb: answer −1. At 0 it is slack: answer 0. Above 0 is flood: answer 1.'],
19: ['Breath Calendar', 'year', 'long breath', 'The titan takes a long breath in leap years, by the old Empire calendar. Get it wrong and the locks open early.', 'Answer 1 for a **long breath**, otherwise 0. A ~year~ that divides evenly by 4 has one. But a year that divides by 100 does not, unless it divides by 400 too.'],
20: ['East Canal Toll-Gate', 'weight', 'toll', '"The Bloom holds the east canal through this gate. Refugee barges can\'t pay what it charges. Seal the real schedule and the canal is ours."', '**Toll** for cargo ~weight~ (0..5000): 0 if 0; 5 below 100; 12 below 500; otherwise 12 + (~weight~ − 500) ÷ 50.'],
// ---- St. Ambrose Spire ----
21: ['Peal Counter', 'hour', 'total rings', 'Every bell in Ostmere is ringing and won\'t stop. Start with the tower bell: one ring at one o\'clock, two at two.', '**Total rings** from hour 1 up to ~hour~: 1 + 2 + … + ~hour~.'],
22: ['Jetty Queue Oracle', 'ferries', 'orderings', 'The harbour oracle asks every year how many ways the ferries can queue. This year the answer decides who evacuates first.', '**Orderings** = ~ferries~! (0 ≤ ~ferries~ ≤ 12; 0! = 1).'],
23: ['Resonance Bell', 'base cycles', 'amplitude', 'Each peal multiplies the resonance in the Narrows. The flood-warden needs to know how bad it gets.', '**Amplitude** = ~base~ raised to ~cycles~ (wrapping at 32 bits).'],
24: ['Gear Realigner', 'teethA teethB', 'interval', 'Two gears in the tower clock have drifted. They realign every greatest-common-divisor teeth.', '**Interval** = the greatest common divisor of ~teethA~ and ~teethB~.'],
25: ['Tower Display', 'count', 'digits', 'The tower\'s brass display has only so many wheels. How many does this count need?', '**Digits** in ~count~ (≥ 0). Zero needs 1.'],
26: ['Token Warden', 'token', 'digit sum', 'Ferry tokens are warded: only their digit sum proves them real. Bloom forgeries always get it wrong.', '**Digit sum** of ~token~.'],
27: ['Shoal-Grower', 'year', 'sandbars', 'The sandbars off Shoalmouth grow in a famous pattern. The pilots need this year\'s count.', '**Sandbars**: 0, 1, 1, 2, 3, 5, …, term number ~year~ (≤ 45).'],
28: ['Bottle Drift Tracker', 'buoy', 'drifts', 'A bottle sealed by the Bloom drifts buoy to buoy: halving on even buoys, tripling-plus-one on odd. Pell bets you can\'t predict it.', '**Drifts** until it reaches buoy 1 (1 needs 0).'],
29: ['Buoy Painter', 'buoy', 'coral-proof', 'Coral never grows on prime-numbered buoys. Nobody knows why. The painters want to know which ones are safe.', '**Coral-proof**: 1 if ~buoy~ is prime, else 0 (0..30000).'],
30: ['Customs Ledger Mender', 'written', 'true figure', 'A Bloom-touched clerk wrote every number backwards for a year before anyone noticed the coral behind his eyes.', '**True figure** = the digits of ~written~ reversed (120 → 21).'],
// ---- The Harbour Wall ----
31: ['Harbour-Mouth Lamps', 'lamps', 'mouth lamps', 'Thirty-two lamps, one word. Only the bottom four face the harbour mouth, where the titan\'s eye lies under the water.', '**Mouth lamps** = the lowest 4 bits of ~lamps~.'],
32: ['Moon-Speaker\'s Switch', 'lamps lamp', 'new pattern', '"One lamp at a time. The moon hates being shouted at."', '**New pattern** = ~lamps~ with bit ~lamp~ flipped.'],
33: ['Lamp Reader', 'lamps lamp', 'lit', 'Read one lamp of the spire.', '**Lit** = bit ~lamp~ of ~lamps~ (0 or 1).'],
34: ['Lit-Lamp Counter', 'lamps', 'count', '"How many are burning?" Before you start counting, Odile coughs meaningfully.', '**Count** = how many bits of ~lamps~ are 1.'],
35: ['The Moon\'s Ear', 'lamps', 'highest', 'The moon only listens to the highest lit lamp.', '**Highest** = the number of the highest lamp lit in ~lamps~. The lowest lamp of all is number 0. At least one is lit.'],
36: ['Emergency-Word Detector', 'lamps', 'moon word', 'Patterns that are powers of two are the moon\'s own words. They mean danger.', '**Moon word**: 1 if ~lamps~ is a positive power of two, else 0.'],
37: ['Tide-Counter Divider', 'count parts', 'share', 'The spire\'s tide-counters never go negative. Their numbers run to four billion, and a signed divide ruins them.', '**Share** = ~count~ ÷ ~parts~, both read as unsigned.'],
38: ['Night Cipher Wheel', 'signal', 'cipher', 'The holdouts hide their night signals from the drowned spires across the water.', '**Cipher** = ~signal~ rotated left 5 lamps, then XOR 0x5A5A5A5A.'],
39: ['Moon-Glass Lamp', 'red green blue', 'lamp word', 'The new lamps take one word each: red, green, blue, eight bits apiece.', '**Lamp word** = (~red~ << 16) | (~green~ << 8) | ~blue~.'],
40: ['Mirror Spire', 'byte', 'mirrored', '"The harbour-side spire mirrors the sea-side one. Bit 0 becomes bit 7. Every night." Across the water, a drowned spire goes dark.', '**Mirrored** = the 8 bits of ~byte~ in reverse order.'],
// ---- The Singing Wire ----
41: ['Restrung Relay', '', 'song out', '"The Wire\'s singing, but nobody\'s singing into it!" First, make the relay pass the song through.', 'Sing back every value until the **0** that ends the song (don\'t sing the 0).'],
42: ['Marsh Amplifier', '', 'song out', 'The Wire loses half its voice crossing the coral marsh.', 'Sing each value **doubled**. The song ends at 0.'],
43: ['Silt Filter', '', 'song out', 'Coral on the Wire sings negative ghost-numbers.', 'Sing only the **positive** values. The song ends at 0.'],
44: ['Reeve\'s Tally', '', 'song out', 'Refugee boats keep arriving. The harbour-reeve needs the total after each one.', 'After each value, sing the **running total**. The song ends at 0.'],
45: ['Gull Damper', '', 'song out', 'Gulls sit on the Wire and make it stutter the same number again and again.', 'Drop any value **equal to the one just before it**. The song ends at 0.'],
46: ['Paired-Cargo Relay', '', 'song out', 'Ships report in pairs: cargo in, cargo out. The first value says how many pairs follow.', 'Hear **N**, then N pairs. Sing each pair\'s **sum**. No 0 at the end.'],
47: ['Fishmarket Scale', '', 'song out', 'The market wants one number from the whole morning\'s catch.', 'Hear **N**, then N weights. Sing only the **heaviest**.'],
48: ['Bell-Ringers\' Countdown', '', 'song out', 'The ringers count down to every toll. Send them a number; they want the whole countdown.', 'For each value v (the song ends at 0), sing **v, v−1, …, 1**.'],
49: ['Crossed Relay', '', 'song out', 'The Shoalmouth relay-bell has its threads crossed.', 'Hear **N**, then N pairs (a, b). Sing **b, then a**.'],
50: ['Tide-Change Reader', '', 'song out', '"The tide-readers want the changes, not the readings." Then the Wire sings your name.', 'Sing each value **minus the one before it**. The song ends at 0.'],
// ---- The Drowned Archive ----
51: ['The First Shelf', 'slot', 'tally', '"Your mind is on these shelves. You put it here." The first shelf is a row of 32-bit tallies.', 'The Page holds i32 tallies from address 0. Return **tally** number ~slot~.'],
52: ['The Catalogue', 'slot value', 'shelf', '"You read, and I will catalogue."', 'Write ~value~ into i32 slot ~slot~ of the shelf at address 0.'],
53: ['Shelf of Years', 'n', 'years', 'How many years does this shelf remember?', '**Years** = the sum of the ~n~ i32s at address 0.'],
54: ['The Coveted Volume', 'n', 'largest', 'The largest Page is the one the Bloom wants most. Find it first.', '**Largest** of the ~n~ i32s at address 0 (~n~ ≥ 1).'],
55: ['Square-Carver', 'n', 'table', 'An old ward needs a table carved into its Page. You remember carving it the first time. Just about.', 'Write ~i~×~i~ into i32 slot ~i~, for every i from 0 to ~n~−1.'],
56: ['Backwards Shelf', 'n', 'shelf', 'The Bloom wrote this shelf backwards. Turn it round, in place.', 'Reverse the ~n~ i32s at address 0.'],
57: ['Letter Counter', 'n', 'count', 'Words, at last: one byte per letter. Marr wants to know how often the fragment says "e".', '**Count** the bytes equal to 101 ("e") among the ~n~ bytes at address 0.'],
58: ['Silent Word', '', 'length', 'Some Pages don\'t say how long their words are. They just stop with a zero.', '**Length** of the word at address 0, which ends with a 0 byte.'],
59: ['Marr\'s Lantern', 'n', 'fragment', '"My moon-glass lantern can only read capitals."', 'Turn the lowercase letters (97–122) among the ~n~ bytes at 0 into capitals (subtract 32).'],
60: ['The Copyist\'s Desk', 'src dst n', 'copy', 'On the lowest shelf: a Page in your own hand, half grown over. Copy it before the coral takes the rest. As the bytes move, you begin to know the words.', 'Copy ~n~ bytes from address ~src~ to address ~dst~ (they don\'t overlap).'],
// ---- The Deep Stacks ----
61: ['Heartbeat Ledger', 'pulsesA pulsesB', 'pulses', 'The titan\'s heartbeat ledger counts in billions of billions. Thirty-two bits overflowed in the first century.', '**Pulses** = ~pulsesA~ + ~pulsesB~, as i64.'],
62: ['Scale-Order Engine', 'scales', 'orderings', 'An Empire astronomer asked how many ways the titan\'s scales could be ordered. The answer needed 64 bits.', '**Orderings** = ~scales~! as an i64 (~scales~ ≤ 20, an i32).'],
63: ['Twin Tide Counters', 'a b', 'product', 'Two 32-bit counters multiply into a number neither can hold.', '**Product** = ~a~ × ~b~ exactly, as an i64.'],
64: ['Ledger Splitter', 'ledger', 'high word', 'The ledger is read in two halves.', '**High word** = the upper 32 bits of ~ledger~.'],
65: ['Twin Telescopes', 'first second', 'position', 'Two observations of the same star. The star-chart takes their mean.', '**Position** = (~first~ + ~second~) ÷ 2, in f64.'],
66: ['Harbour Rangefinder', 'x1 y1 x2 y2', 'range', 'The titan\'s left eye and the lighthouse: how far apart?', '**Range** = the straight-line distance between (~x1~, ~y1~) and (~x2~, ~y2~).'],
67: ['Lantern Thermostat', 'celsius', 'empire degrees', 'Moon-glass lanterns are rated in the Empire\'s degrees. The holdouts\' thermometers aren\'t.', '**Empire degrees** = ~celsius~ × 9 ÷ 5 + 32, in **f32**.'],
68: ['Chart Engraver', 'coord', 'engraved', 'The engravers need whole numbers. Ties go to the even neighbour, as the Empire did it.', '**Engraved** = ~coord~ rounded to the nearest integer (ties to even), as an i32.'],
69: ['Star Dissector', 'star', 'exponent', 'The Tenant, through your whispers: *inside every fraction there is a whole number hiding. let me show you.*', '**Exponent** of the f32 ~star~: ((bits >> 23) & 255) − 127.'],
70: ['The Growth Ledger', 'seed rate years', 'size', 'The Bloom\'s growth ledger. The rate is yours: you set it, a lifetime ago, as a gardener. *you planted me,* the Tenant says. *you were proud.*', '**Size** = ~seed~ × (1 + ~rate~)^~years~, by repeated multiplication.'],
// ---- The Guildhall (from here on, you write the whole seal) ----
71: ['The First Trial', 'a b', 'verdict', null, null],
72: ['Ackermann\'s Spiral', 'm n', 'depth', null, null],
73: ['The Long Memory', 'x', 'balance', null, null],
74: ['The Two Answers', 'a b', 'quotient & remainder', null, null],
75: ['Three Witnesses', 'a b c', 'least & most', null, null],
76: ['The Table of Hands', 'op a b', 'result', null, null],
77: ['Seven Bells', 'day', 'rite', null, null],
78: ['Mirrored Hands', 'n', 'even', null, null],
79: ['The Three Pillars', 'rings', 'moves', null, null],
80: ['The Verdict', 'steps', 'ways', null, null],
// ---- The Coral Garden ----
81: ['Clearing', 'n b', 'ground', null, null], 82: ['The Disordered Branch', 'n', 'branch', null, null], 83: ['The Seeker', 'n key', 'slot', null, null],
84: ['True Names', 'n', 'name', null, null], 85: ['Census of Buds', 'n', 'census', null, null], 86: ['The Coral Chain', 'head', 'sum', null, null],
87: ['How Many Kinds', 'n', 'kinds', null, null], 88: ['The Reckoning Pile', 'n', 'value', null, null], 89: ['Room to Grow', 'k', 'pages', null, null], 90: ['Running Light', 'n', 'branch', null, null],
// ---- The Sealed Room ----
91: ['The Folding Loom', '', 'song out', null, null], 92: ['The Unfolding Loom', '', 'song out', null, null], 93: ['The Reading Eye', '', 'value', null, null],
94: ['The Writing Hand', 'x', 'digits', null, null], 95: ['Checksum Wards', 'n', 'ward', null, null], 96: ['Sieve of Stars', 'n', 'stars', null, null],
97: ['Balanced Arches', 'n', 'closed', null, null], 98: ['The Window', 'n', 'pane', null, null], 99: ['The Small Machine', 'n', 'top', null, null], 100: ['The Room', '', 'song out', null, null],
};
LEVELS.forEach(L => {
  const m = MACH[L.n]; if (!m) return;
  L.dev = m[0]; L.out = m[2]; if (m[3]) L.s = m[3]; if (m[4]) L.k = m[4];
  const ns = m[1] ? m[1].split(' ') : [];
  L.pn = (L.a || []).map((t, i) => ns[i] || 'abcdefgh'[i]);
});
// ---- what the devices really show: numbers that could happen in Ostmere (n: [how a strike is made, strikes that are always there]) ----
var SENSE = {
  2: [r => [r.i(0, 90), r.i(0, 90)], [[2, 3], [14, 0]]], 3: [r => { const l = r.i(50, 500); return [l, r.i(0, l)]; }, [[10, 3]]], 4: [r => [r.i(0, 400), r.i(1, 120)], [[6, 7], [0, 40]]],
  5: [r => [r.i(40, 900), r.i(40, 900), r.i(40, 900)]], 6: [r => [r.i(1, 30), r.i(0, 15), r.i(1, 40)]], 8: [r => [r.i(0, 9000)], [[0], [11]]], 10: [r => [r.i(0, 60)], [[0], [1], [2]]],
  11: [r => [r.i(1, 60)]], 12: [r => [r.i(0, 400)]], 13: [r => [r.p([0, 0, r.i(1, 9), r.i(1, 400)])], [[0], [1], [2]]], 14: [r => [r.i(1, 50), r.i(1, 50)], [[5, 5], [1, 2]]],
  15: [r => [r.i(-40, 200), r.i(-40, 200)], [[12, 12], [-9, -3]]], 16: [r => [r.i(-400, 400)], [[0], [-12]]], 17: [r => { const lo = r.i(2, 20); return [r.i(0, r.p([30, 400])), lo, lo + r.i(5, 90)]; }], 18: [r => [r.p([0, r.i(-9, 9), r.i(-90, 90)])], [[0], [5], [-5]]],
  21: [r => [r.i(0, 24)], [[0], [1], [12]]], 23: [r => [r.i(0, 9), r.i(0, 20)], [[2, 10], [7, 0], [3, 31]]], 24: [r => { const k = r.i(1, 12); return [k * r.i(1, 60), k * r.i(1, 60)]; }, [[12, 18], [17, 5]]],
  42: [r => [...r.a(r.i(1, 12), 1, 500), 0]], 46: [r => { const n = r.i(0, 8); return [n, ...r.a(2 * n, 0, 100)]; }, [[0]]], 47: [r => { const n = r.i(1, 12); return [n, ...r.a(n, 1, 900)]; }], 49: [r => { const n = r.i(1, 8); return [n, ...r.a(2 * n, 1, 60)]; }],
  51: [r => ({ mem: [M(0, 'i32', r.a(16, 0, 9999))], args: [r.i(0, 15)] })], 52: [r => { const base = r.a(8, 0, 99); return { base, mem: [M(0, 'i32', base)], args: [r.i(0, 7), r.i(100, 9999)] }; }],
  53: [r => { const n = r.i(0, 40); return { mem: [M(0, 'i32', r.a(n, 1, 400))], args: [n] }; }], 54: [r => { const n = r.i(1, 40); return { mem: [M(0, 'i32', r.a(n, 1, 9000))], args: [n] }; }], 56: [r => { const n = r.i(0, 30); return { mem: [M(0, 'i32', r.a(n, 1, 99))], args: [n] }; }],
  61: [r => [BigInt(r.i(1, 2e9)) * 1000003n, BigInt(r.i(1, 2e9)) * 999983n], [[4294967295n, 1n]]],
  71: [r => [r.i(0, 200), r.i(0, 200)]], 74: [r => [r.i(0, 1000), r.p([1, 2, 3, 7, 10, 12])]], 75: [r => [r.i(0, 99), r.i(0, 99), r.i(0, 99)]], 76: [r => [r.i(0, 3), r.i(0, 500), r.i(0, 500)]],
  82: [r => { const n = r.i(0, 40); return { mem: [M(0, 'i32', r.a(n, 0, 999))], args: [n] }; }],
  83: [r => { const n = r.i(1, 60), s = new Set(); while (s.size < n) s.add(r.i(0, 999)); const v = [...s].sort((a, b) => a - b); return { mem: [M(0, 'i32', v)], args: [n, r.p([r.p(v), r.i(0, 999)])] }; }],
  90: [r => { const n = r.i(0, 50); return { mem: [M(0, 'i32', r.a(n, 0, 100))], args: [n] }; }],
};
// ---- the big ones, one stair at a time: each of the first strikes needs one thing more than the last. n: [[what it needs, the strike], ...] ----
var prog = p => ({ mem: [M(0, 'i32', p)], args: [p.length] }), tape = (t, input) => ({ mem: [M(0, 'u8', [...t].map(c => c.charCodeAt(0)).concat(0))], input: input || [] }), arch = t => ({ mem: [M(0, 'u8', [...t].map(c => c.charCodeAt(0)))], args: [t.length] });
var STAIRS = {
  88: [['one number', prog([16])], ['a sum', prog([9, 5, -1])], ['a difference', prog([15, 6, -2])], ['a product', prog([7, 5, -3])], ['two in a row', prog([4, 3, 8, -1, -3])]],
  97: [['one arch', arch('()')], ['one left open', arch('(')], ['a closer first', arch(')(')], ['a wrong partner', arch('(]')], ['arches in arches', arch('{[()]}')], ['two that cross', arch('([)]')], ['side by side', arch('()[]{}')]],
  99: [['marks 1 and 8: put, and stop', prog([1, 7, 8])], ['two on the pile', prog([1, 3, 1, 9, 8])], ['mark 2: add', prog([1, 4, 1, 5, 2, 8])], ['mark 3: take away', prog([1, 12, 1, 5, 3, 8])], ['mark 4: multiply', prog([1, 6, 1, 8, 4, 8])],
    ['mark 5: copy', prog([1, 9, 5, 2, 8])], ['mark 6: swap', prog([1, 3, 1, 10, 6, 3, 8])], ['mark 9: one less', prog([1, 20, 9, 8])], ['mark 7, and it goes', prog([1, 5, 1, 1, 7, 8, 1, 99, 8])], ['mark 7, and it stays', prog([1, 5, 1, 0, 7, 8, 1, 99, 8])],
    ['a loop', prog([1, 1, 1, 3, 6, 1, 2, 4, 6, 9, 5, 7, 4, 6, 8])]],
  100: [['+ and .', tape('+++.')], ['the mark -', tape('+++--.')], ['below nothing', tape('-.')], ['the mark ,', tape(',.', [77])], ['> and <', tape(',>,.<.', [7, 9])], ['[ steps over', tape('[.]+++.')], ['] goes back', tape('+++[.-]')],
    ['[ in a [', tape('[[.]+.]+.')], ['] in a ]', tape('++[>++[>+<-]<-]>>.')], ['three letters', tape('++++++++[>++++++++<-]>+.+.+.')]],
};
for (const n in SENSE) { const L = LEVELS[n - 1]; L.g = SENSE[n][0]; L.x = SENSE[n][1]; }
for (const n in STAIRS) { const L = LEVELS[n - 1]; L.stages = STAIRS[n].map(x => x[0]); L.x = STAIRS[n].map(x => x[1]); L.reps = 7; }
// ---- seals that used to spell out their own sum: now they tell you what is needed, and the sum is yours to find ----
// n: [what is asked, what the answer is called (or null), the new working (or null), the new story line (or null)]
var NEED = {
  4: ['The deck takes ~crates~ crates of ~weight~ each, and the crew and their goat weigh another 90. Answer the whole **deck load**.', null, (c, w) => Math.imul(c, w) + 90 | 0],
  6: ['Each row of ferries is moored on its own chain, long enough for the ~draft~ and for the ~swell~ on top of it. Answer how much **chain** all the ~rows~ need.', 'chain'],
  10: ['The Narrows squeeze the ~tide~ until it stands as high as itself times itself. The **barrier** must be half as high again, rounded down, plus 2 for the spray.', null, t => (t * t + (t * t >> 1) + 2) | 0],
  11: ['She is ~side~ crates long, and just as wide, and just as deep. Answer how many **crates** she holds.'],
  12: ['The glass reads the ~flow~ 3 too low. There is one pump for each measure of the **true** flow, and every pump sends a chain to every other pump. Answer how many **chains** that is.', 'chains', null, 'The governor\'s glass is cracked, so it reads the flow three too low. Find the true flow once, and keep it by you.'],
  14: ['Signal **1** if ~north~ outweighs ~south~, otherwise 0. If they weigh the same, south goes first.'],
  16: ['The chalk line is 0, and below it the ~level~ is negative. Answer how far the water is from the line. A **distance** is never negative.'],
  20: ['**Toll** for a cargo of ~weight~. Nothing aboard pays nothing. Under 100 pays 5. Under 500 pays 12. From 500 up, pay 12, and 1 more for every full 50 above 500.'],
  22: ['Answer how many **different queues** ~ferries~ ferries can form. No ferries can queue just one way. There are never more than 12.'],
  23: ['The resonance starts at 1, and each of the ~cycles~ peals multiplies it by ~base~. Answer the **amplitude** at the end. If it grows too big for a stone, let it wrap.'],
  24: ['**Interval** = the largest number that goes into both ~teethA~ and ~teethB~ with nothing left over.'],
  39: ['Pack all three into one **lamp word**: ~blue~ in the lowest eight lamps, ~green~ in the eight above those, and ~red~ in the eight above those.'],
  70: ['It starts at ~seed~, and every year it grows by ~rate~ of its own size. Answer its **size** after ~years~ years.'],
  69: ['Read the bits of ~star~ as a whole number. Its **exponent** is the eight bits just above the lowest 23, less 127.'],
};
// asks that were a formula or a riddle, said plainly (the real terms stay)
Object.assign(NEED, {
  24: ['Answer the **greatest common divisor** of ~teethA~ and ~teethB~: the largest number that goes into both with nothing left over.', 'teeth', null, 'Two gears in the tower clock have lost the little one that ran between them. Its teeth must go evenly into both.'],
  25: ['Answer how many **digits** ~count~ has. 0 has one.'],
  26: ['Add up the digits of ~token~ and answer the **sum**. A token of 374 gives 14.'],
  27: ['Each year has as many **sandbars** as the two years before it put together. Year 0 had none and year 1 had one. Answer the count for ~year~.'],
  28: ['An even buoy sends it to half its number. An odd buoy sends it to three times its number, plus 1. Answer how many **drifts** bring it to buoy 1. If it starts there, that is 0.', null, null, 'A bottle sealed by the Bloom drifts from buoy to buoy by a rule of its own. Pell bets you can\'t predict it.'],
  29: ['Answer **1** if ~buoy~ is prime, otherwise 0. A prime is 2 or more, and nothing divides it evenly but 1 and itself.'],
  30: ['Answer the **true figure**: ~written~ with its digits in reverse. 120 becomes 21.'],
  31: ['Keep only the lowest 4 lamps of ~lamps~, its lowest four **bits**. All the others go dark.'],
  32: ['Flip lamp number ~lamp~ of ~lamps~, and answer the **new pattern**. If it was lit it goes dark, and if it was dark it lights. The lowest lamp is number 0.'],
  34: ['~lamps~ has 32 lamps, one for each bit. Answer **how many** are lit.'],
  36: ['Answer **1** if ~lamps~ is a power of two: 1, 2, 4, 8 and so on. Otherwise 0. Neither 0 nor any negative number is one.'],
  37: ['Answer each **share**: ~count~ ÷ ~parts~, rounded down, with both read as **unsigned**, so neither is ever negative.'],
  38: ['Rotate ~signal~ left by 5 lamps, then XOR it with **0x5A5A5A5A**. That is the cipher.'],
  51: ['The Page holds a row of i32 tallies, starting at address 0. Answer **tally** number ~slot~. The first is number 0.'],
  56: ['Turn the row of ~n~ i32s at address 0 **back to front**, there on the Page.'],
  58: ['The word at address 0 ends with a byte that is 0. Answer the **length** of the word, not counting the 0.'],
  59: ['Turn the small letters among the ~n~ bytes at address 0 into **capitals**. Small letters are 97 to 122, and a capital is 32 less. Leave every other byte alone.'],
  40: ['Answer ~byte~ **mirrored**: its 8 bits in reverse order. Bit 0 goes to bit 7, bit 1 to bit 6, and so on.'],
});
for (const n in NEED) { const L = LEVELS[n - 1], [k, out, f, s] = NEED[n]; L.k = k; if (out) L.out = out; if (f) L.f = f; if (s) L.s = s; }
// ---- the first shelves: five seals that were all the same walk along a shelf, each now a problem of its own ----
const row = (n, f) => Array.from({ length: n }, (_, i) => f(i));
Object.assign(LEVELS[51], { r: 'i32', out: 'old book', k: 'Put ~value~ into i32 slot ~slot~ of the shelf at address 0, and answer the **number that stood there before**.',
  l: '~i32.store~ takes a **value** off the Column, and then an **address** (so lay the address first). It leaves nothing behind. Read the old number before you write over it. It can wait on the Column while you store.',
  f: c => { const v = c.base.slice(), was = v[c.args[0]]; v[c.args[0]] = c.args[1]; return { ret: was, memOut: M(0, 'i32', v) }; }, g: r => { const base = r.a(8, 1, 99); return { base, mem: [M(0, 'i32', base)], args: [r.i(0, 7), r.i(100, 9999)] }; } });
Object.assign(LEVELS[52], { pn: ['reigns'], k: 'Each reign on this shelf is two i32s: the year it began, then the year it ended. There are ~reigns~ of them from address 0. Answer how many **years** they lasted, all together.',
  l: 'Each reign takes 8 bytes, so reign number i begins at address i × 8, and its last year stands 4 bytes further on. ~i32.load offset=4~ reads 4 bytes past the address you give it.',
  f: c => ({ ret: c.mem[0].v.reduce((a, b, i) => i % 2 ? a + b : a - b, 0) }), g: r => { const n = r.i(0, 12), v = []; let y = r.i(100, 400); for (let i = 0; i < n; i++) { const e = y + r.i(1, 48); v.push(y, e); y = e + r.p([0, 0, r.i(1, 9)]); } return { mem: [M(0, 'i32', v)], args: [n] }; } });
Object.assign(LEVELS[53], { out: 'slot', k: 'There are ~n~ volumes on the shelf, one i32 each from address 0, and no two are the same size. Answer **which slot** holds the largest. The first slot is 0.',
  l: 'Keep the best slot so far, not the best size. When you need the size, the slot can always tell you: load it again.',
  f: c => ({ ret: c.mem[0].v.indexOf(Math.max(...c.mem[0].v)) }), g: r => { const n = r.i(1, 24), v = new Set(); while (v.size < n) v.add(r.i(1, 9000)); return { mem: [M(0, 'i32', [...v])], args: [n] }; } });
Object.assign(LEVELS[54], { dev: 'Table-Carver', out: 'table', k: 'Carve a **times table**, ~n~ across and ~n~ down, as i32s from address 0, one row after another. Each number is its row times its column, and both are counted from 1.',
  l: 'You can put a loop inside a loop: rows outside, columns inside. Or walk the slots once, and work out each one\'s row and column: ~i32.div_u~ by n gives the row, and ~i32.rem_u~ gives the column.',
  f: c => { const n = c.args[0]; return { memOut: M(0, 'i32', row(n * n, i => (1 + Math.floor(i / n)) * (1 + i % n))) }; }, g: r => ({ args: [r.i(1, 7)] }), x: [{ args: [1] }, { args: [3] }] });
Object.assign(LEVELS[56], { dev: 'Vowel Counter', out: 'vowels', s: '"Words, at last: one byte per letter. I want to know how many of the letters are vowels."', k: 'Count the **vowels** among the ~n~ bytes at address 0. They are a, e, i, o and u: bytes 97, 101, 105, 111 and 117.',
  l: '~i32.load8_u~ reads **one byte** (0 to 255). Byte i stands at address i, so there is no multiplying by 4. Five comparisons will do it. So will one word of thirty-two lamps, with a lamp lit for each vowel.',
  f: c => ({ ret: c.mem[0].v.filter(b => [97, 101, 105, 111, 117].includes(b)).length }) });
// ---- seven more that were only a formula to copy out ----
Object.assign(LEVELS[32], { dev: 'The Paired Lamps', a: ['i32', 'i32', 'i32'], pn: ['lamps', 'first', 'second'], out: 'disagree', s: '"I hang my lamps in pairs. When a pair disagrees, somebody has touched one."',
  k: 'Answer **1** if lamps ~first~ and ~second~ of ~lamps~ disagree: one lit, the other dark. Otherwise 0.',
  l: 'Right shifts come in two kinds. ~i32.shr_u~ fills from the left with zeros. ~i32.shr_s~ fills with copies of the top lamp. Shift a lamp down to place 0, and ~i32.and~ with 1 reads it alone. XOR lights a lamp wherever two words disagree.',
  f: (w, a, b) => (w >>> a ^ w >>> b) & 1, g: r => [r.i(-2147483648, 2147483647), r.i(0, 31), r.i(0, 31)], x: [[-1, 31, 0], [1, 0, 31], [-2147483648, 30, 31]] });
Object.assign(LEVELS[48], { s: 'The Shoalmouth relay-bell has its threads crossed. Not all of them, which is worse.', k: 'Hear **N**, then N pairs. Some pairs are crossed: their larger number comes first. Sing every pair with the **smaller first**.',
  l: 'Hold both numbers in locals. You can choose with an ~if~, or ask ~select~ twice: once for the smaller, once for the larger.',
  f: v => { const o = []; for (let i = 0; i < v[0]; i++) { const a = v[1 + 2 * i], b = v[2 + 2 * i]; o.push(Math.min(a, b), Math.max(a, b)); } return o; }, g: r => { const n = r.i(1, 8); return [n, ...r.a(2 * n, 1, 60)]; }, x: [[0], [2, 9, 4, 4, 9]] });
Object.assign(LEVELS[60], { kind: 'mem', a: ['i32'], pn: ['n'], r: 'i64', s: 'The titan\'s heartbeat ledger has a number for every century. Added up in thirty-two bits, it overflowed by the second century.',
  k: 'There are ~n~ centuries on the Page, one i32 each from address 0. Answer all their **pulses** together. The total is too big for an i32, so answer an **i64**.',
  l: '~i64~ is a stone twice as wide. Nearly every i32 rune has an i64 twin: ~i64.add~, ~i64.const~, ~i64.mul~. ~i64.extend_i32_u~ widens an ordinary stone, and ~i64.load32_u~ reads one from the Page already widened. Widen **before** you add.',
  f: c => ({ ret: c.mem[0].v.reduce((a, b) => a + BigInt(b), 0n) }), g: r => { const n = r.i(0, 16); return { mem: [M(0, 'i32', r.a(n, 1200000000, 2147483647))], args: [n] }; }, x: undefined });
Object.assign(LEVELS[62], { a: ['i32', 'i32', 'i32'], pn: ['a', 'b', 'gates'], r: 'i32', out: 'share', s: 'Two tide counters multiply into a number neither can hold. The gates have to share it out all the same.',
  k: 'Answer each gate\'s **share**: ~a~ × ~b~ ÷ ~gates~, rounded down. The share always fits in an i32. What you make on the way there may not.',
  l: 'Widen both numbers **before** you multiply: ~i64.extend_i32_s~. Multiply first and the damage is already done. When the answer is small enough again, ~i32.wrap_i64~ brings it back.',
  f: (a, b, c) => Number(BigInt(a) * BigInt(b) / BigInt(c)), g: r => { const a = r.i(1000, 2000000000), b = r.i(1000, 2000000000), lo = Math.ceil(a * b / 2147483000); return [a, b, r.i(Math.max(1, lo), Math.min(2147483647, Math.max(1, lo) * 50))]; }, x: [[2147483647, 2147483647, 2147483647], [6, 7, 4]] });
Object.assign(LEVELS[63], { dev: 'The Binder\'s Mistake', r: 'i64', out: 'mended', s: 'The binder sewed this ledger with its two halves the wrong way round.', k: 'Answer the **mended ledger**: the upper 32 bits of ~ledger~ and the lower 32 bits, exchanged.',
  l: 'Move each half to where it belongs, then join them: ~i64.shl~, ~i64.shr_u~, ~i64.or~. There is also a way to do it in one turn.',
  f: v => BigInt.asIntN(64, (v << 32n) | (BigInt.asUintN(64, v) >> 32n)), g: r => [BigInt.asIntN(64, (BigInt(r.i(0, 2 ** 31 - 1)) << 33n) ^ BigInt(r.i(0, 2 ** 31 - 1)))], x: [[1n], [4294967296n], [-4294967296n]] });
Object.assign(LEVELS[64], { dev: 'A Night of Sightings', kind: 'mem', a: ['i32'], pn: ['n'], s: 'One star, sighted all night by every telescope on the spire. The star-chart takes the middle of them all.',
  k: 'There are ~n~ sightings on the Page, one **f64** each from address 0, and always at least one. Answer their **mean**: all of them added together, then divided by how many there are.',
  l: '~f64~ is a stone that can hold fractions, and it takes 8 bytes. ~f32~ is the smaller kind. ~f64.load~, ~f64.add~ and ~f64.div~ work as you\'d hope. But ~n~ is an i32, and the two never mix: ~f64.convert_i32_s~ makes an f64 of it first.',
  f: c => ({ ret: c.mem[0].v.reduce((a, b) => a + b, 0) / c.mem[0].v.length }), g: r => { const n = r.i(1, 10), at = r.i(-300, 300); return { mem: [M(0, 'f64', Array.from({ length: n }, () => at + r.i(-40, 40) / 8))], args: [n] }; } });
Object.assign(LEVELS[66], { k: '**Empire degrees** = ~celsius~ × 9 ÷ 5 + 32, in **f32**. But a lantern cracks outside its range: never answer less than 40, nor more than 300.',
  l: 'f32 has the same runes as f64, with half the precision: a fine trade for lanterns, and a poor one for star-charts. ~f32.min~ keeps the smaller of two and ~f32.max~ the larger. A limit is no more than that.',
  f: c => Math.min(300, Math.max(40, Math.fround(Math.fround(Math.fround(Math.fround(c) * 9) / 5) + 32))), g: r => [r.i(-120, 440) / 2], x: [[-40], [180], [20]] });
// hints that spoke of a world outside Ostmere
for (const [n, a, b] of [[24, 'Euclid\'s algorithm', 'The old gear-cutters\' way'], [37, 'A JavaScript host sees an i32 result as signed, but the bits are the same.', 'The strikes show every answer as signed, but the bits are the same.'], [73, 'the life of the instance', 'as long as the seal does'], [84, ' (wabt accepts it and stores the bit pattern)', ''], [85, 'a thousand algorithms', 'a thousand workings']]) { const L = LEVELS[n - 1]; L.l = L.l.replace(a, b); }
// ---- the later seals, told in the game's own words: [what the offerings are called, what is asked] ----
var ASK = {
  71: ['mast keel', 'Answer ~mast~ times itself, plus ~keel~ times itself. Write the **squaring** once, as a working of its own called ~$sq~, and call it twice.'],
  72: ['m n', '**The Spiral** at (~m~, ~n~). If ~m~ is 0, it is ~n~ + 1. If ~n~ is 0, it is the Spiral at (~m~ − 1, 1). Otherwise, find the Spiral at (~m~, ~n~ − 1), call it k, and answer the Spiral at (~m~ − 1, k). ~m~ goes up to 2, ~n~ up to 8.'],
  73: ['coins', 'Add ~coins~ to a **balance the seal keeps** from one casting to the next, and answer the new balance. It starts at 0. Each strike casts you several times in a row.'],
  74: ['loaves hands', 'Give **two answers**: ~loaves~ ÷ ~hands~, then how many are left over. There is always at least one hand.'],
  75: ['first second third', 'Give **two answers**: the smallest of the three, then the largest.'],
  76: ['spell a b', '~spell~ picks the working: 0 adds ~a~ and ~b~, 1 subtracts, 2 multiplies, 3 keeps only the lamps lit in both. Lay the four in a table and reach them with ~call_indirect~.'],
  77: ['day', '**Rite** for ~day~ 0 to 6: 3, 1, 1, 1, 1, 2, 3. Any other day has none, so answer 0.'],
  78: ['n', '**1** if ~n~ is even, otherwise 0. Write two workings that call each other: Even asks Odd about ~n~ − 1, and Odd asks Even. At 0, Even says 1 and Odd says 0. ~n~ is 0 to 2000.'],
  79: ['rings', '**Moves**: none for no rings. Otherwise, twice the moves for one ring fewer, plus 1. Let the working call itself. Up to 25 rings.'],
  80: ['steps', 'Answer how many **ways** there are up ~steps~ steps: the ways up one step fewer, two fewer and three fewer, all added together. No steps at all is 1 way. Fewer than none is 0. Up to 30 steps.'],
  81: ['size shade', 'Set the ~size~ bytes from address 0 to ~shade~.'],
  82: ['n', 'Put the ~n~ i32s at address 0 **in order**, smallest first, where they stand.'],
  83: ['n key', 'The ~n~ i32s at address 0 run from smallest to largest, no two alike. Answer the **slot** that holds ~key~, or −1 if none does.'],
  84: ['n', '**True name** of the ~n~ bytes at address 0. Start from 2166136261. For each byte, XOR it in, then multiply by 16777619 and let it wrap.'],
  85: ['n', 'The ~n~ bytes at address 0 are kinds, 0 to 9. Write **how many of each** as ten i32s from address 1024. That part of the Page starts empty.'],
  86: ['head', 'Each bud is 8 bytes: an i32 **value**, then an i32 **address of the next bud**, which is 0 at the end of the chain. Add up the values, starting from the bud at ~head~.'],
  87: ['n', 'Answer how many **different** i32s there are among the ~n~ at address 0. If 7 is there five times, it counts once. ~n~ is at most 60.'],
  88: ['n', 'Read ~n~ i32s from address 0 and keep a pile of your own on the Page. Zero or more goes on the pile. −1 adds the top two, −2 takes the top from the one beneath it, −3 multiplies them. Answer the **last one standing**.'],
  89: ['more', 'Grow the Page by ~more~ pages and answer its **new size** in pages. It starts at 1.'],
  90: ['n', 'Replace each of the ~n~ i32s at address 0 with the **sum of everything up to and including it**.'],
  91: ['', 'For each run of the same value, sing **how many**, then **the value**. The song ends at 0 (don\'t sing the 0).'],
  92: ['', 'Hear pairs: **how many**, then **a value**. Sing the value that many times. A count of 0 ends the song.'],
  93: ['', 'A number is written in letters from address 0, one byte per digit, ending with a 0 byte. The digit 0 is byte 48, and there may be a minus sign (45) in front. Answer its **value**.'],
  94: ['number', 'Write the digits of ~number~ (never negative) from address 0, one byte each, and answer **how many** there are. The digit 0 is byte 48.'],
  95: ['n', '**Ward** of the ~n~ bytes at address 0. Start with a = 1 and b = 0. For each byte, add it to a, then add a to b, and each time keep only the remainder after dividing by 65521 (**modulo** 65521). Answer b × 65536 + a.'],
  96: ['n', 'Answer how many **stars** to paint: one for each prime up to ~n~, which is at most 60000. The Page is blank, and all yours.'],
  97: ['n', 'The ~n~ bytes at address 0 are arches: ~(~ 40 and ~)~ 41, ~[~ 91 and ~]~ 93, ~{~ 123 and ~}~ 125. Answer 1 if every opening is **closed by its own kind, in order**, otherwise 0.'],
  98: ['n', 'Turn every letter among the ~n~ bytes at address 0 **13 places** round the alphabet. Capitals (65 to 90) stay capitals, small letters (97 to 122) stay small, and nothing else changes.'],
  99: ['n', 'The ~n~ i32s from address 0 are a list of marks, one to a cell, and the first cell is number 0. Your machine reads them in order and keeps a pile. **1 v** puts v on it. **2** adds the top two. **3** takes the top from the one beneath. **4** multiplies. **5** copies the top. **6** swaps the top two. **7 t** takes the top and, unless it is 0, goes to cell t. **9** takes 1 from the top. **8** stops: answer the top.'],
};
for (const n in ASK) { const L = LEVELS[n - 1], ns = ASK[n][0] ? ASK[n][0].split(' ') : []; L.k = ASK[n][1]; if ((L.a || []).length) L.pn = L.a.map((t, i) => ns[i]); }
const LATE = {
  62: ['Answer how many different **orders** ~scales~ scales can be put in. No scales have just one order. There are never more than 20, and the answer is an **i64**.'],
  63: ['Answer each gate\'s **share**: ~a~ × ~b~, then divided by ~gates~, rounded down. The share always fits in an i32. What you make on the way there may not.'],
  64: ['Answer the **mended ledger**, an **i64** like the one you are given: its upper 32 bits and its lower 32 bits, exchanged.'],
  65: ['There are ~n~ sightings on the Page, one **f64** each from address 0, and always at least one. Answer their **mean**, the average: add them all together, then divide by how many there are.', null, null, 'One star, sighted all night by every telescope on the spire, and no two agree. The star-chart will take the average.'],
  66: ['Answer the **range**: the straight-line distance from the point (~x1~, ~y1~) to the point (~x2~, ~y2~). Everything here is an **f64**.'],
  67: ['Turn ~celsius~ into **Empire degrees**: times 9, divided by 5, plus 32, all in **f32**. But a lantern cracks outside its range: never answer less than 40, nor more than 300.'],
  68: ['Round ~coord~, an **f64**, to the nearest whole number, and answer it as an **i32**. A tie goes to the even one, so 2.5 becomes 2 and 3.5 becomes 4.'],
  69: ['Read the bits of ~star~, an **f32**, as a whole number. Its **exponent** is the eight bits just above the lowest 23, less 127.'],
  70: ['It starts at ~seed~, and every year it grows by ~rate~ of its own size. Both are **f64**. Answer its **size** after ~years~ years.'],
};
for (const n in LATE) { const L = LEVELS[n - 1]; L.k = LATE[n][0]; if (LATE[n][3]) L.s = LATE[n][3]; }
for (const L of CH[10].L) { L.pn = L.in.split(' '); L.out = 'comes out'; }
// the frame (module, offerings, working header) is supplied until the Guildhall, where writing it is the trial
LEVELS.forEach(L => {
  L.full = L.ch >= 7 && L.ch < 10;   // a letter is about the rule, not the frame
  const ps = (L.a || []).map((t, i) => `(param $${L.pn[i]} ${t})`).join(' ');
  const rs = L.r ? ` (result ${L.r})` : '';
  const imp = [];
  if (L.kind === 'io' || L.kind === 'mem') imp.push('(import "env" "in" (func $in (result i32)))', '(import "env" "out" (func $out (param i32)))');
  imp.push('(import "env" "log" (func $log (param i32)))');
  if (L.kind === 'mem') imp.push('(import "env" "mem" (memory 1))');
  const head = `(module\n  ${imp.join('\n  ')}\n  (func (export "${L.kind === 'io' ? 'main' : L.e}") ${ps}${rs}\n`;
  L.bodyLine = head.split('\n').length;
  L.wrap = body => /\(module\b/.test(body) ? body : head + body + '\n  )\n)';
  if (L.full && !/\(param \$[a-h] /.test(L.st) === false) L.st = L.st.replace(/\(param \$([a-h]) /g, (x, c) => `(param $${L.pn['abcdefgh'.indexOf(c)] || c} `);
  L.bs = L.full ? L.st : '';
});
if (typeof module !== 'undefined') module.exports = { LEVELS, CH, WHO, MACH };
