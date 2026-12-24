// Spoken and shown story text, shared by the game and tools/voice/make_lines.js (voice must match the screen word for word).
var DIST = [
  { n: 'Lantern Wharf', d: 'Where you woke. The holdouts\' last foothold.', x: 400, y: 520 },
  { n: 'The East Canals', d: 'Forty locks between the low wards and the sky.', x: 590, y: 470 },
  { n: 'St. Ambrose Spire', d: 'The bells that keep the titan asleep.', x: 650, y: 330 },
  { n: 'The Harbour Wall', d: 'The last lit lamp-spire, speaking to the moon.', x: 560, y: 200 },
  { n: 'The Singing Wire', d: 'Silver thread between the towers, humming with the tide.', x: 400, y: 140 },
  { n: 'The Drowned Archive', d: 'A stair into the sea that never gets wet.', x: 240, y: 200 },
  { n: 'The Deep Stacks', d: 'Star-charts and heartbeat ledgers of the Open Empire.', x: 150, y: 330 },
  { n: 'The Guildhall', d: 'Where the Guild of Seals decides who keeps their power.', x: 210, y: 470 },
  { n: 'The Coral Garden', d: 'Inside the titan\'s shell. The Bloom\'s own country.', x: 330, y: 380 },
  { n: 'The Sealed Room', d: 'The last working. A world inside a seal.', x: 440, y: 320 },
  { n: 'Letters from the Room', m: 'The Letters', d: 'It can write now. It has thought of some rules.', x: 520, y: 395 },
];
var COLD = [['Sixty-one years you have slept.'], ['The seal you made of your own mind is cracking.'], ['Something is growing through it.'], ['Wake up. Wake up. It\'s in the harbour ward.', 'odile'], ['Make it answer.', 'odile'], ['Wardsmith', 'title']];
var COACH = {
  c1a: 'Tap the glowing rune. It puts a number on the Column, as a stone.', c1b: 'Now the number. Six, then one.', x1b: 'Now the number. Sixty-one is three sixteens and thirteen. Three, then D.',
  c1c: 'A stone on the Column. Whatever stands there when the seal ends is its answer. Cast it.',
  c2a: 'The gauge offers two readings, fore and aft. Tap the glowing rune to lift one onto the Column.', c2b: 'Which reading? Tap the glowing name.',
  c2c: 'One stone waits on the Column. Lift the other reading on top of it.',
  c2d: 'Two stones, one on the other. A rune works on the top stones. This one fuses them into their sum.', c2e: 'One stone left: the sum. Cast it.',
  c3: 'Order matters. The top stone is taken away from the one beneath it, so lift them in the right order.',
  c5a: 'Three sensors, three stones. Lift all three onto the Column before you fuse any.', c5b: 'Stones can wait on the Column while you lift the rest.',
  c5n: 'Which sensor? Tap a glowing name.', c5c: 'Three stones waiting. A rune works on the top two. Fuse them.',
  c5d: 'Two left. Fuse them too.', c5e: 'One stone left: the total. Cast it.',
};
// One ending per seal: what changes in Ostmere (narrator) and what the seal's speaker says. Written for each level, so no ending repeats.
var ENDS = {
  1: ['The cracked ward-stone warms in your palm, and the coral inside it stops growing.', 'There. It answered you. It remembers whose hand this is.'],
  2: ['The gauge needle swings true, and the three grounded barges lift off the mud.', 'Two readings, one answer. You always did like sums at dawn.'],
  3: ['The barge spits its ballast in a long grey plume and slides under the low bridge.', 'Lighter. Good. Everything floats if you\'re willing to let go.'],
  4: ['The ferry loader stops groaning, and the deck settles level under its blessed crates.', 'Every crate the same. If only the passengers were that easy.'],
  5: ['The Patience rights herself on all three ribs, and her old bones stop creaking.', 'She was a titan once, you know. Be gentle with what\'s left.'],
  6: ['The ferries ride a hand\'s width higher, safe above the upward tide.', 'Your ward, your chalk, your hand. Sixty years, and it still fits.'],
  7: ['The fare-box drops back to a fair coin, and the queue on the quay breathes out.', 'No riot tonight. I\'ll take it. Barely.'],
  8: ['The sky-pilots\' charts and the sounder finally agree on which way is down.', 'Down is down. Write it on your wrist if you must.'],
  9: ['The divers split their finds clean, and the Guild\'s grudging cut lands on the remainder tray.', 'Even shares. The Guild will complain. The Guild always complains.'],
  10: ['The flood barrier locks to your own handwriting, and the Narrows fall quiet.', 'That curve was yours before the Bloom ever touched it. Now it\'s yours again.'],
  11: ['The cube-hull lighter knows its own belly at last and takes on a full load of grain.', 'Still ugly. Still a cube. But it\'s carrying grain, so I love it.'],
  12: ['The pump governor stops stuttering, and the Sallow pumps fall into one steady rhythm.', 'Once, not three times. You\'d make a good quartermaster.'],
  13: ['Lock 4 waits for an empty chamber now, and the Bloom loses its favourite door.', 'Lock 4 is ours. Nobody opens it but us.'],
  14: ['The heavier boat glides first through the narrow lock, and the lighter one waits without a scrape.', 'Old law and good mass. Nobody even shouted.'],
  15: ['The gate rises with the higher water, and the canal stops trying to pour into the sky.', 'When the titan breathes, the gate breathes with it. That\'s how it should be.'],
  16: ['The level-meter shows a plain distance, and the lockkeeper finally stops squinting.', 'Above, below, who cares. How far. That\'s all anyone wanted.'],
  17: ['The sluice wheel stops at a safe turn, and no ward falls into the sky this afternoon.', 'Tell the plaque it can retire.'],
  18: ['The current vane settles on one clean word: ebb, slack, or flood.', 'Three answers. The barges only ever needed three.'],
  19: ['The breath calendar turns over the leap year, and the locks stay shut through the titan\'s long breath.', 'The Empire\'s calendar, fixed by a holdout. Somebody frame that.'],
  20: ['The east toll-gate lifts for every refugee barge, and the canal belongs to the holdouts.', 'The east canal is ours. Ours. I\'m going to say it all night.'],
  21: ['The tower bell rings once at one o\'clock, and the other bells of Ostmere begin to listen.', 'One at one. Listen to that. The city can tell the time again.'],
  22: ['The harbour oracle reads out the count, and the first ferry casts off for safety.', 'Every way they could line up, and you counted them all.'],
  23: ['The flood-warden sees how high the resonance climbs and raises the Narrows wall in time.', 'Now they know how bad it gets. Knowing is half the wall.'],
  24: ['The two tower gears bite together again, and the clock\'s hands stop arguing.', 'Teeth that agree. Rarer than you\'d think in this city.'],
  25: ['The brass display rolls out exactly the wheels it needs, and not one more.', 'Just enough wheels. You never did waste brass.'],
  26: ['A forged Bloom token crumbles to chalk at the ferry turnstile.', 'Let them forge all they like. The sum gives them away.'],
  27: ['The pilots mark this year\'s sandbars, and the ferries thread the Shoalmouth without grounding.', 'The sea counts the same way the shells do. It always has.'],
  28: ['Pell\'s bottle bobs up at the last buoy, exactly where you said it would.', 'Pell owes you a coin. Don\'t let him tell you otherwise.'],
  29: ['The painters mark the prime buoys in white, the only safe moorings in the bay.', 'Prime buoys stay clean. Remember that. It will matter later.'],
  30: ['The customs ledger reads forwards again, and the old clerk blinks as if waking up.', 'A year of backwards numbers. Poor man. At least his ledger\'s straight.'],
  31: ['The four lamps facing the harbour mouth glow, and the eye under the water turns away.', 'The bottom four are lit. The eye doesn\'t like being watched back.'],
  32: ['One lamp turns to its other face, quiet as a hand on a shoulder.', 'One lamp. Softly. See? The moon didn\'t flinch.'],
  33: ['Ines leans out from the spire and calls out the pair, and you were right.', 'Good. Now you can read my spire as well as I can.'],
  34: ['The spire\'s burning lamps are tallied, and Odile\'s cough turns into a satisfied grunt.', 'Count them like that again and I\'ll put you on night watch.'],
  35: ['The highest lamp burns alone at the top of the spire, and the moon tilts toward it.', 'The moon only hears the top. Now it hears us.'],
  36: ['The night watch catches the moon\'s danger word before the drowned spires do.', 'One lamp alone means danger. Now we\'ll see it coming.'],
  37: ['The tide-counters climb past two billion without tipping into nonsense.', 'Four billion and never once below zero. Like my patience, some days.'],
  38: ['The holdouts\' night signal crosses the water, and the drowned spires read nothing but noise.', 'Let them stare. They\'ll never read a word of it.'],
  39: ['The first moon-glass lamp burns red, green and blue in a single word of light.', 'Colour. On my spire. The moon won\'t know what to make of it.'],
  40: ['The harbour spire mirrors the sea spire bit for bit, and the far lamp goes dark for good.', 'The wall is lit end to end. My last wardsmith would have wept.'],
  41: ['The relay passes the song through, and the Wire hums from tower to tower.', 'It\'s singing back! It\'s actually singing back!'],
  42: ['The Wire crosses the coral marsh at full voice for the first time in years.', 'Twice as loud! The marsh can\'t swallow it now!'],
  43: ['The coral\'s ghost-numbers drop out of the Wire, and only honest numbers sing.', 'No more ghosts! I hated the ghosts!'],
  44: ['The harbour-reeve chalks up a new total as each refugee boat ties up.', 'Every boat counted. Nobody gets lost in the sum.'],
  45: ['The Wire stops stuttering, and the gulls get bored and fly off.', 'Shoo, gulls! Go stutter somewhere else!'],
  46: ['Cargo in, cargo out: the ships\' reports line up in tidy pairs.', 'Pairs! Neat little pairs! The harbourmaster\'s going to cry.'],
  47: ['The fishmarket chalks up the morning\'s biggest catch, and a cheer goes round the stalls.', 'That fish is bigger than me. I checked.'],
  48: ['The ringers count down in perfect order, and every toll lands on time.', 'Three, two, one, bong! Do it again!'],
  49: ['The Shoalmouth relay-bell untangles, and its song comes out the right way round.', 'Crossed threads, uncrossed! I\'m a genius by association!'],
  50: ['The tide-readers get their changes, and the Wire carries your name across the city.', 'It\'s singing your name! Everyone can hear it! Everyone!'],
  51: ['The first shelf of tallies shakes off its coral, and a cold blue glow runs along the spines.', 'Hello again. This shelf has been waiting for you.'],
  52: ['Marr\'s catalogue grows a new page in her neat, impatient hand.', 'Catalogued. Your name goes first. It always did.'],
  53: ['The shelf of years adds up, and the Archive remembers a stretch of time it had lost.', 'That many years. And you were here for all of them.'],
  54: ['The coveted volume is pulled to safety just before a coral tendril closes on its shelf.', 'Got it first. The Bloom can sulk.'],
  55: ['The table stands carved in the Page, clean as the first time.', 'Your carving. Steadier than I remember it.'],
  56: ['The backwards shelf turns itself around without a single Page leaving its place.', 'In place. Not one Page dropped. I\'m almost impressed.'],
  57: ['The fragment\'s words come into focus, one letter at a time.', 'So many of them. The old Empire did love its vowels.'],
  58: ['A silent word ends exactly where its zero says, and the next Page opens clean.', 'It knew where to stop. More than most scholars.'],
  59: ['Marr\'s lantern catches every capital, and the stacks light up in bold.', 'Now it can read. Now it shouts. Lovely.'],
  60: ['Your own Page is copied whole, and the coral loses its last hold on the lowest shelf.', 'That\'s your hand. I think you had better sit down.'],
  61: ['The heartbeat ledger stops overflowing, and the titan\'s centuries line up in one long column.', 'Sixty-four bits. Room enough for every beat it has left.'],
  62: ['The scale-order engine rings out an answer too vast to say aloud.', 'Don\'t try to read it out. I did once, and I missed supper.'],
  63: ['The twin counters pour into one wide sum, and nothing spills.', 'Neither could hold it alone. That\'s most of history, really.'],
  64: ['The ledger opens with its halves the right way round, readable at last.', 'Somebody sewed that at three in the morning. I know the feeling.'],
  65: ['The star-chart sets the star at the average of the whole night\'s sightings.', 'Everyone a little wrong, and the lot of them nearly right.'],
  66: ['The rangefinder draws a line from the titan\'s left eye to the lighthouse.', 'Now we know how close it is. I\'d rather not.'],
  67: ['The holdouts\' thermometers and the moon-glass lanterns finally agree, and not one of them cracks.', 'Empire degrees, holdout degrees. Same fire, different arithmetic.'],
  68: ['The engravers cut every star at its nearest whole number, as the Empire did.', 'Ties to even. The Empire was fussy, and right.'],
  69: ['A fraction opens like a shell, and a whole number sits inside it, waiting.', 'It\'s whispering through you again. Keep your hands busy.'],
  70: ['The growth ledger closes, and the Bloom\'s rate is written down where everyone can see it.', 'You set that rate. Now you know what it grew into.'],
  71: ['The whole seal stands on its own frame, and the Trial chamber takes it without a frown.', 'Frame and all. Hm. You\'ve done this before.'],
  72: ['The spiral turns below the floor, deeper than any loop, and comes back up with its answer.', 'Most candidates fall in the Spiral. You climbed out.'],
  73: ['Your seal remembers between castings, and a Reader checks his notes twice.', 'It remembers. Good. So will the Guild.'],
  74: ['The question and its remainder come back together, side by side on the slate.', 'Both answers. Nobody gives me both.'],
  75: ['The least and the most of the three witnesses are named, and the Readers mutter.', 'Three witnesses, two verdicts. Efficient.'],
  76: ['The four ward-stones on the Table light in turn, each spell chosen and none abused.', 'The Open Hands would have abused that. You didn\'t.'],
  77: ['Seven bells ring through the Guild week, and not one comparison is spoken.', 'Without a single comparison. The Reader is sulking. I am not.'],
  78: ['Two seals call each other back and forth and settle on an answer neither knew alone.', 'Two hands, one answer. Don\'t make a habit of needing each other.'],
  79: ['The rings settle on the last pillar, each one smaller than the one below it.', 'The oldest test. Passed. I\'ll write the number down myself.'],
  80: ['The pilgrim\'s stair is counted. Halloran is quiet for a long time, and then the Guild\'s doors to the deep open.', 'Go below. Finish it. And Wardsmith, whatever you find, don\'t open your hand.'],
  81: ['A patch of the garden wipes itself bare, and the coral leans back to give you room.', 'there. room for you. room for both of us.'],
  82: ['The lowest branch settles into order, smallest bud to largest, and hums.', 'oh. that feels like breathing out.'],
  83: ['The Bloom finds a bud in a handful of glances instead of a hundred.', 'halfway, halfway, halfway. there you are.'],
  84: ['Every bud on the branch whispers its true name, and no two are the same.', 'now you know my names. do you know yours?'],
  85: ['Every kind of bud is counted, and the branch stands a little straighter.', 'so many of me. and you counted every one.'],
  86: ['You follow the chain from bud to bud through the Page, all the way to its end.', 'follow me. you always find the end.'],
  87: ['The branch shows how many different buds it holds, and it\'s fewer than it feared.', 'fewer kinds than i thought. is that lonely?'],
  88: ['The Tenant\'s branch pushes and pops until a single number is left on top.', 'push and pop. we think the same way, you and i.'],
  89: ['The Page grows, and you feel exactly what the growing costs.', 'it always costs something. you feel it too now.'],
  90: ['Light runs the whole branch in one pass, and the Tenant falls quiet.', 'oh. so that\'s what i look like.'],
  91: ['The Bloom\'s vast memories fold small enough to fit through the Room\'s door.', 'Small enough to carry. Careful. It\'s still everything it was.'],
  92: ['Inside the Room, the memories open again, exactly as they were.', 'Nothing lost. It would know if anything were lost.'],
  93: ['The Room reads its first written number aloud, slow and careful as a child.', 'It can read. Gods help us, it can read.'],
  94: ['The Room writes its first number on its own wall, steady and plain.', 'It writes now. Make sure it only writes what you allow.'],
  95: ['Every wall of the Room takes its ward, and the wards hum when you touch them.', 'If anything tampers with a wall, we\'ll know. Good.'],
  96: ['The Room\'s ceiling fills with stars, one for every prime the Bloom could never grow on.', 'A sky it can\'t grow on. It will think it\'s beautiful.'],
  97: ['Every arch in the Room closes on its partner, and the vaults hold.', 'Every opening matched. The Room won\'t fall in on it.'],
  98: ['A window opens in the Room\'s wall, and the world outside turns half-way round the alphabet.', 'It asked for a window. You gave it one it can\'t be read through. That\'s kind.'],
  99: ['The small machine at the Room\'s heart ticks, and you can see every part of it.', 'Small enough to understand completely. That\'s the only safe size.'],
  101: ['You send the slate back. On the quay that evening, the Room is heard saying numbers, and then saying them again.', 'yes! you heard it too.'],
  102: ['The quay clock strikes four. Somewhere below, somebody is thinking about ten.', 'yes. it is always there, even when nobody is looking at it.'],
  103: ['You write your answer on the same line as the question. It seems polite.', 'you did it too. next to mine.'],
  104: ['Tamsin says she has never once let it win.', 'yes. that is who won. don\'t tell tamsin i can write it down now.'],
  105: ['You had to count on your fingers for the last one, and you were glad to.', 'thirty-four was my favourite. it was the first one i said on my own.'],
  106: ['Ines moves one more lamp than usual that night, to see if anybody notices.', 'one. she moved one. i noticed.'],
  107: ['You catch yourself looking at the numbers over the shop doors.', 'eight has two. i would like to be an eight.'],
  108: ['Doctor Marr puts a dictionary through the window. It\'s gone by morning.', 'four is the only one that knows its own name. i like four.'],
  109: ['You say good night to a number or two, to see what happens. They change.', 'say it twice and they change back. i tried it. i tried it on all of them.'],
  110: ['You read it again, and there\'s nothing hidden in it. You put it with the others.', 'see. what you put in is what comes out. it was only a letter.'],
  100: ['The last wall closes. The seal holds, and nobody is inside it but the one who lives there.', 'Look at that. Go on, then. It\'s waiting for you.'],
};

// ---- "Did you mean...?" : a word the Tongue doesn't know, when it is one of the easily mixed-up names, gets Odile's
// suggestion of the real one(s), on screen and voiced. HINT(word) gives { text, say } or null: text names the full words
// (i32.div_s), say is how Odile reads it aloud (div S), and say is also the voice line's text (voice id: hint.<slug of say>).
var HINT = (function () {
  const I = ['i32', 'i64'], F = ['f32', 'f64'];
  const ops = new Set(['unreachable', 'nop', 'block', 'loop', 'if', 'else', 'end', 'br', 'br_if', 'br_table', 'return', 'call', 'call_indirect', 'drop', 'select',
    'local.get', 'local.set', 'local.tee', 'global.get', 'global.set', 'memory.size', 'memory.grow', 'memory.copy', 'memory.fill', 'ref.null', 'ref.is_null', 'ref.func']);
  const iOps = ['const', 'load', 'store', 'store8', 'store16', 'clz', 'ctz', 'popcnt', 'add', 'sub', 'mul', 'div_s', 'div_u', 'rem_s', 'rem_u', 'and', 'or', 'xor', 'shl', 'shr_s', 'shr_u', 'rotl', 'rotr',
    'eqz', 'eq', 'ne', 'lt_s', 'lt_u', 'gt_s', 'gt_u', 'le_s', 'le_u', 'ge_s', 'ge_u', 'load8_s', 'load8_u', 'load16_s', 'load16_u', 'extend8_s', 'extend16_s',
    'trunc_f32_s', 'trunc_f32_u', 'trunc_f64_s', 'trunc_f64_u', 'trunc_sat_f32_s', 'trunc_sat_f32_u', 'trunc_sat_f64_s', 'trunc_sat_f64_u'];
  const fOps = ['const', 'load', 'store', 'abs', 'neg', 'ceil', 'floor', 'trunc', 'nearest', 'sqrt', 'add', 'sub', 'mul', 'div', 'min', 'max', 'copysign', 'eq', 'ne', 'lt', 'gt', 'le', 'ge',
    'convert_i32_s', 'convert_i32_u', 'convert_i64_s', 'convert_i64_u'];
  I.forEach(t => iOps.forEach(o => ops.add(t + '.' + o))); F.forEach(t => fOps.forEach(o => ops.add(t + '.' + o)));
  ['store32', 'load32_s', 'load32_u', 'extend32_s', 'extend_i32_s', 'extend_i32_u', 'reinterpret_f64'].forEach(o => ops.add('i64.' + o));
  ['wrap_i64', 'reinterpret_f32'].forEach(o => ops.add('i32.' + o));
  ops.add('f32.demote_f64'); ops.add('f64.promote_f32'); ops.add('f32.reinterpret_i32'); ops.add('f64.reinterpret_i64');
  // other names people reach for (type-free), and what the Tongue calls them
  const ALIAS = { mod: ['rem'], modulo: ['rem'], remainder: ['rem'], divide: ['div'], lte: ['le'], gte: ['ge'], equal: ['eq'], equals: ['eq'], eql: ['eq'],
    neq: ['ne'], noteq: ['ne'], not_equal: ['ne'], notequal: ['ne'], not: ['eqz'], iszero: ['eqz'], is_zero: ['eqz'], mult: ['mul'], multiply: ['mul'], times: ['mul'],
    plus: ['add'], sum: ['add'], minus: ['sub'], subtract: ['sub'], shift_left: ['shl'], lshift: ['shl'], shift_right: ['shr'], rshift: ['shr'], extend: ['extend_i32'],
    wrap: ['wrap_i64'], convert: ['convert_i32'] };
  const OLD = { get_local: 'local.get', set_local: 'local.set', tee_local: 'local.tee', get_global: 'global.get', set_global: 'global.set', current_memory: 'memory.size', grow_memory: 'memory.grow' };
  const WORD = { break: 'br', jump: 'br', break_if: 'br_if', brif: 'br_if' };
  const SEP = { local_get: 'local.get', local_set: 'local.set', local_tee: 'local.tee', global_get: 'global.get', global_set: 'global.set', 'br.if': 'br_if', 'br.table': 'br_table' };
  // how Odile reads a word aloud: no type in front, letters spelled where people spell them
  const SAY = { lt: 'L T', gt: 'G T', le: 'L E', ge: 'G E', eq: 'E Q', ne: 'N E', eqz: 'E Q Z', shr: 'shift right', shl: 'shift left', br: 'B R', br_if: 'B R if',
    s: 'S', u: 'U', lte: 'L T E', gte: 'G T E', neq: 'N E Q', eql: 'E Q L', noteq: 'not E Q', notequal: 'not equal', iszero: 'is zero', clz: 'C L Z', ctz: 'C T Z', popcnt: 'pop count', rotl: 'rotate left', rotr: 'rotate right', i32: 'I 32', i64: 'I 64', f32: 'F 32', f64: 'F 64' };
  const sayWord = w => w.replace(/^[if](32|64)\./, '').split(/[._]/).map(p => SAY[p] || p.replace(/^(load|store|extend)(\d+)$/, '$1 $2')).join(' ');
  const both = (t, base) => [t + '.' + base + '_s', t + '.' + base + '_u'].filter(o => ops.has(o));
  function find(w) {   // -> [kind, suggestions]
    if (ops.has(w)) return null;
    const lw = w.toLowerCase(); if (lw !== w && ops.has(lw)) return ['case', [lw]];
    if (OLD[lw]) return ['old', [OLD[lw]]]; if (WORD[lw]) return ['other', [WORD[lw]]]; if (SEP[lw]) return [SEP[lw].includes('.') ? 'dot' : 'under', [SEP[lw]]];
    const m = /^([if](?:32|64))\.(.+)$/.exec(lw);
    if (!m) { const t = ['i32.' + lw].filter(o => ops.has(o)); if (t.length) return ['type', t]; return null; }
    const [, t, op] = m, fl = t[0] === 'f';
    if (!fl) { const s = both(t, op); if (s.length) return ['sign', s]; }
    if (fl) { const s = both(t, op); if (s.length) return ['sign', s]; }
    if (fl && /_[su]$/.test(op) && ops.has(t + '.' + op.slice(0, -2))) return ['float', [t + '.' + op.slice(0, -2)]];
    if (t === 'i64' && op === 'extend') return ['other', both('i64', 'extend_i32')];
    if (ALIAS[op]) { const out = []; for (const a of ALIAS[op]) { if (ops.has(t + '.' + a)) out.push(t + '.' + a); else out.push(...both(t, a)); } if (out.length) return ['other', out]; }
    const alt = t + '.' + op.replace(/\./g, '_'); if (alt !== lw && ops.has(alt)) return ['other', [alt]];
    return null;
  }
  const hint = function (word) {
    const w = String(word || '').replace(/[()]+$/, ''); if (!/^[A-Za-z][\w.]*$/.test(w)) return null; const f = find(w); if (!f) return null;
    const [kind, sug] = f, or = (a, b) => b ? `${a}, or perhaps ${b}?` : `${a}?`, sw = sayWord;
    const lead = { case: ['The Tongue is written in small letters.'], dot: ['The Tongue writes that one with a dot.'], under: ['The Tongue writes that one with an underscore.'],   // these two are voiced by their first sentence alone
      type: ['Every rune here starts with its kind, like i32.', 'Every rune here starts with its kind, like I 32.'],
      old: [`${w} is the old way of writing it.`, `${sw(w.toLowerCase())} is the old way of writing it.`],
      sign: [`There's no plain ${w} in the Tongue.`, `There's no plain ${sw(w)} in the Tongue.`],
      float: [`There's only one way to read a fraction, so there's no ${w}.`, `There's only one way to read a fraction, so there's no ${sw(w)}.`],
      other: [`There's no ${w} in the Tongue.`, `There's no ${sw(w)} in the Tongue.`] }[kind];
    const same = !sug[1] && sw(w) === sw(sug[0]);   // shift_left and shl both read "shift left": spell the short one out instead
    return { text: `${lead[0]} Did you mean ${or(sug[0], sug[1])}`, say: lead.length === 1 || kind === 'type' ? (lead[1] || lead[0]) : same ? `The Tongue writes ${sw(w)} as ${sug[0].replace(/^[if](32|64)\./, '').toUpperCase().split('').join(' ')}.` : `${lead[1]} Did you mean ${or(sw(sug[0]), sug[1] && sw(sug[1]))}`, kind, sug };
  };
  hint.ops = ops; hint.slug = say => 'hint.' + say.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  // every line Odile can say (for the voice bake): each mixed-up word in each kind
  hint.all = () => { const words = new Set(), bases = ['div', 'rem', 'shr', 'lt', 'gt', 'le', 'ge', 'load8', 'load16', 'load32', 'extend8', 'extend16', 'extend32', 'trunc_f32', 'trunc_f64',
      'trunc_sat_f32', 'trunc_sat_f64', 'extend_i32', 'convert_i32', 'convert_i64', 'extend', ...Object.keys(ALIAS)];
    for (const t of [...I, ...F]) { bases.forEach(b => words.add(t + '.' + b)); fOps.filter(o => !/_[su]$/.test(o)).forEach(o => words.add(t + '.' + o + '_s')); }
    Object.keys(OLD).concat(Object.keys(WORD), Object.keys(SEP), ['ADD', 'add']).forEach(w => words.add(w));
    const out = {}; for (const w of words) { const h = hint(w); if (h) out[hint.slug(h.say)] = h.say; } hint.words = [...words].filter(w => hint(w)); return out; };
  return hint;
})();
if (typeof module !== 'undefined') module.exports = { DIST, COLD, COACH, ENDS, HINT };
