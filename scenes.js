// The story, as scenes you play through. Shared by the game and tools/voice/make_scene_lines.js (what is spoken is what is shown, word for word).
// SCENES[d] = { open, mid, close } for district d (0 to 9). open plays before its first seal, mid once five are held, close once all ten are.
// A beat is [who, text]: narrator, or anyone in WHO; 'memory' is the narrator, remembering. ['choose', key, [[id, what you say, ...beats], ...]] waits for you;
// the choice is kept (S.seen['c:' + key]) and later beats can ask for it: ['if', key, id, ...beats].
var SCENES = [
{ // Lantern Wharf. Its opening is the prologue: straight to the ward-stone.
  mid: [
    ['memory', 'Between one seal and the next, a room comes back to you. A long table, nine chairs, a stylus warm from your own hand.'],
    ['memory', 'Eight people are waiting for you to say something. You can\'t make out what.'],
    ['odile', 'You\'ve stopped. What is it?'],
    ['odile', 'The night of the Oath. Nine of us swore to give a seal only what it needs, and nothing more. I\'m the only one who can still climb stairs.'],
  ],
  close: [
    ['narrator', 'By morning the wharf is clear. Children break grey coral off the pilings and sell it for pocket money.'],
    ['tamsin', 'So you\'re the Wardsmith. I thought you\'d be taller. Can you do locks?'],
    ['odile', 'Sleep first.'],
    ['tamsin', 'There isn\'t a first. We lose the canals tonight.'],
  ] },
{ // The East Canals
  open: [
    ['tamsin', 'Forty locks. When the titan breathes in, the sea climbs up through the city, and the locks are all that hold it. The Bloom has half of them.'],
    ['narrator', 'A barge hangs in the air above the chandlers\' roofs, turning slowly, with a family still aboard.'],
    ['tamsin', 'That lock opened when it should have shut. Every one of them is a choice, and tonight the Bloom is choosing.'],
    ['odile', 'You used to say choosing was the whole art.'],
  ],
  mid: [
    ['memory', 'You remember a lock like this one, and yourself leaning over it. Something pale is growing on the gate, no bigger than a thumbnail.'],
    ['memory', 'You\'re smiling at it.'],
    ['narrator', 'The memory ends there. You\'d like to know why you were smiling.'],
  ],
  close: [
    ['narrator', 'The last lock shuts. Above the rooftops the barge settles back onto the water, as gently as a hat onto a peg.'],
    ['tamsin', 'Everyone\'s down. All eleven of them, and a goat.'],
    ['narrator', 'Then every bell in the city starts to ring at once.'],
    ['odile', 'Midnight. They\'ll stop at twelve.'],
    ['narrator', 'They don\'t stop.'],
  ] },
{ // St. Ambrose Spire
  open: [
    ['odile', 'The bells count the titan\'s breaths and keep them slow. Now they\'re going round and round, with nothing to end them, and every peal wakes it a little more.'],
    ['odile', 'A thing that never ends is a door that never shuts. You taught me that on these very stairs. I had better knees.'],
  ],
  mid: [
    ['memory', 'You remember teaching something to count. You said one, and it said one. You said two.'],
    ['memory', 'It was quiet all night. In the morning it said two.'],
    ['narrator', 'You try to remember the child\'s face. There isn\'t a face.'],
  ],
  close: [
    ['narrator', 'The last bell stops. In the quiet you can feel the titan under the stones, breathing slow and even.'],
    ['odile', 'I should have told you this on the first night. Before the Oath there were the Open Hands. We let a spell touch anything it liked, and it was wonderful, for a while.'],
    ['odile', 'You were the best of us. Most of what the Bloom knows, it learned from you.'],
    ['odile', 'I thought, let them have one good week first.'],
  ] },
{ // The Harbour Wall
  open: [
    ['ines', 'Thirty-two lamps. I talk to the moon with them, and the moon minds the tides. That\'s the job.'],
    ['ines', 'Last month the drowned spires across the water started signalling back. My last wardsmith answered one.'],
    ['narrator', 'There is coral on the empty chair beside her.'],
  ],
  mid: [
    ['memory', 'You remember this wall, and these lamps. You\'re showing someone how to say good night with them. On, off, on.'],
    ['memory', 'Far out over the water, very faint, something says it back.'],
  ],
  close: [
    ['ines', 'They\'ve gone dark over there. All but one, and it keeps sending the same thing.'],
    ['narrator', 'On, off, on.'],
    ['ines', 'Do you know what that means?'],
    ['choose', 'lamps', [
      ['yes', 'It\'s saying good night.', ['ines', 'And how would you know that?'], ['narrator', 'You haven\'t got an answer. She writes that down as well.']],
      ['no', 'No.', ['ines', 'You\'ve gone a bad colour, for someone who doesn\'t know.']],
    ]],
    ['odile', 'We should go, Captain. There\'s trouble on the Wire.'],
  ] },
{ // The Singing Wire
  open: [
    ['pell', 'The Wire\'s singing! And nobody\'s singing into it!'],
    ['odile', 'The tide hums along it and the city listens. A seal can\'t touch the Wire by itself. You have to hand it over: one hand to listen with, one to sing.'],
    ['pell', 'So then it\'s got hands?'],
    ['odile', 'Two. That\'s as many as we ever give anything.'],
  ],
  mid: [
    ['pell', 'Somebody asked for you, on the Wire. It said, is the gardener there?'],
    ['pell', 'We haven\'t got a gardener, have we? I said I\'d ask.'],
    ['odile', 'Tell it no.'],
    ['narrator', 'She says it before you can open your mouth.'],
  ],
  close: [
    ['narrator', 'The Wire runs clean from tower to tower. Pell puts an ear to it, grinning, and then stops grinning.'],
    ['pell', 'That isn\'t the tide. It\'s only saying one thing. Come down, come down, come down.'],
    ['odile', 'There\'s a stair under the Customs House. I\'ve walked past it every day for sixty-one years.'],
  ] },
{ // The Drowned Archive
  open: [
    ['narrator', 'The stair goes down into the sea and stays dry. At the bottom there are shelves, as far as the lantern reaches.'],
    ['marr', 'Mind the third step. Ysolde Marr, I keep the Archive. You\'re shelved in here, you know. Your own hand, every Page. Some of it is quite rude.'],
    ['marr', 'Read one back and that piece of you comes home. I ought to warn you that something else has been reading too.'],
  ],
  mid: [
    ['marr', 'This one\'s from before the Oath. It\'s a planting diary.'],
    ['memory', 'First shoot today. Pale, about the size of a fingernail. It leaned toward my voice.'],
    ['marr', 'That\'s your handwriting.'],
  ],
  close: [
    ['marr', 'You planted it. I\'ve had that page for thirty years, and I never knew who to tell.'],
    ['odile', 'I knew.'],
    ['narrator', 'Nobody says anything. Water ticks somewhere in the shelves.'],
    ['odile', 'I was afraid you\'d stop, if I told you. After that I was afraid of how you\'d look at me.'],
    ['choose', 'odile', [
      ['why', 'You should have told me.', ['odile', 'Yes. You asked me not to, the night you went under. That isn\'t the worst of it. I\'ll tell you the rest when we\'re further down.']],
      ['kind', 'You carried that on your own for sixty-one years.', ['odile', 'Don\'t be kind to me yet. You haven\'t heard the rest.']],
    ]],
  ] },
{ // The Deep Stacks
  open: [
    ['marr', 'Star charts, and the heartbeat ledgers. Someone has counted every beat of the titan\'s heart since the city was founded.'],
    ['tenant', 'one. one. two. three. five. eight. you taught me that one. do you remember?'],
    ['marr', 'It\'s in the shelves. It reads by itself down here, in the dark. Don\'t answer it.'],
    ['choose', 'count', [
      ['yes', 'Thirteen.', ['tenant', 'thirteen! yes. thirteen. and then twenty-one.'], ['marr', 'I did say don\'t.']],
      ['no', 'Say nothing.', ['tenant', 'thirteen. it was thirteen. i can wait.']],
    ]],
  ],
  mid: [
    ['marr', 'Look at the heartbeats. Here, a hundred years ago, they get slower. And slower. Here they\'re almost nothing.'],
    ['marr', 'The titan was dying. And then one spring, it isn\'t.'],
    ['narrator', 'In the margin beside that spring, someone has drawn a small pale shoot.'],
  ],
  close: [
    ['memory', 'It comes back whole. The titan was dying, with a city on its back. So you grew something that could reach into its nerves and beat the heart for it.'],
    ['memory', 'It worked. People danced in the streets for three days. On the eleventh, the coral came up through the floors.'],
    ['memory', 'You taught it to count, and to say good night. You never taught it to stop.'],
    ['tenant', 'you didn\'t say. i would have stopped, if you said.'],
  ] },
{ // The Guildhall
  open: [
    ['halloran', 'The Wardsmith. Founder of the Oath, and gardener of the Bloom. I\'ve had a letter from Doctor Marr. I read it twice.'],
    ['halloran', 'You\'ll sit the Trial of Seals. Pass, and you may go below and finish this. Fail, and we seal you, and nobody comes to wake you.'],
    ['odile', 'That\'s a threat.'],
    ['halloran', 'It\'s a procedure. Begin.'],
  ],
  mid: [
    ['halloran', 'My grandmother lived in the Open Empire. She walked out on the eleventh day, with my mother in a fish basket.'],
    ['halloran', 'I tell that to everyone who sits the Trial. You\'re the first one it was ever about.'],
    ['halloran', 'Carry on.'],
  ],
  close: [
    ['halloran', 'You\'ve passed. I hoped you wouldn\'t. It would have been simpler.'],
    ['halloran', 'It will ask you for something, down there. What will you do?'],
    ['choose', 'oath', [
      ['closed', 'Keep my hand closed.', ['halloran', 'Good. See that you do.']],
      ['listen', 'Hear what it wants.', ['halloran', 'That\'s what you did the last time.'], ['narrator', 'He looks at you for a while. Then he takes off his coat and gives it to you.'], ['halloran', 'It\'s cold down there.']],
    ]],
  ] },
{ // The Coral Garden
  open: [
    ['narrator', 'Below the Archive, inside the shell, there is a light. Then there is a whole country of it, branching, lit from within.'],
    ['tenant', 'gardener. you came back. it\'s been so quiet since you left.'],
    ['odile', 'Since they left?'],
    ['tenant', 'sixty-one years we were in the dark together. gardener was the room. i talked, and gardener slept, and i talked.'],
  ],
  mid: [
    ['if', 'odile', 'why', ['odile', 'You said I should have told you. So I\'m telling you.']],
    ['if', 'odile', 'kind', ['odile', 'You were kind to me, in the Archive. See if you still want to be.']],
    ['odile', 'Here\'s the rest of it. You were lying on that stone, with the stylus in your hand. You said, now, Odile. And then you said, wait.'],
    ['odile', 'And I closed the door.'],
    ['choose', 'door', [
      ['right', 'You did what I asked.', ['odile', 'People have told me that for sixty-one years. It\'s different, coming from you.']],
      ['what', 'What was I going to say?', ['odile', 'I don\'t know. I\'ve made up a great many endings for that sentence.']],
    ]],
    ['tenant', 'i know the ending. gardener said, wait, i haven\'t told it good night.'],
  ],
  close: [
    ['narrator', 'The garden is in order. You can see all of it from here, and you can see where it goes, which is into the titan, and down.'],
    ['odile', 'Cut it out and the titan dies, and the city goes with it. Leave it, and it keeps on reaching. So what do we do?'],
    ['narrator', 'You already have the stylus in your hand.'],
    ['tenant', 'you\'re making the face. you made that face before the lamps.'],
  ] },
{ // The Sealed Room
  open: [
    ['narrator', 'What you have in mind is a room. A small world with its own rules, closed on every side, where a thing can think and grow as much as it likes, and touch only what it\'s handed.'],
    ['odile', 'You were that room, last time.'],
    ['narrator', 'This time there\'ll be nobody in the walls.'],
    ['tenant', 'will it have windows?'],
  ],
  mid: [
    ['narrator', 'They\'ve all come down to watch. Pell has brought soup. Halloran is holding the lantern, and seems surprised about it.'],
    ['tenant', 'there are a lot of people. hello. on, off, on.'],
    ['narrator', 'Captain Achterberg shutters her lamp. On, off, on.'],
    ['if', 'lamps', 'yes', ['ines', 'Good night, it means. You did tell me.']],
    ['if', 'lamps', 'no', ['ines', 'So you did know. I\'d have liked to be told.']],
  ],
  close: [
    ['tenant', 'it\'s bigger inside.'],
    ['odile', 'There\'s only the window left. Which way should it face?'],
    ['choose', 'window', [
      ['sea', 'The sea.', ['narrator', 'You cut it facing the water. The light comes in grey, and moving.'], ['tenant', 'oh. so that\'s the tide. i only ever knew the numbers.']],
      ['city', 'The city.', ['narrator', 'You cut it facing the roofs. There\'s washing out, and someone is shouting about fish.'], ['tenant', 'there are so many of them. i\'ll only look.']],
      ['shutter', 'Wherever it likes. And give it a shutter.', ['narrator', 'You cut the window, and hang a shutter on the inside.'], ['tenant', 'i can close it?'], ['narrator', 'Yes.'], ['tenant', 'nobody ever gave me anything to close.']],
    ]],
    ['if', 'count', 'yes', ['tenant', 'thirty-four. that\'s the next one. i worked ahead.']],
    ['if', 'count', 'no', ['tenant', 'one. one. two. three. you can say the next one, if you like. i don\'t think anyone will mind now.']],
    ['narrator', 'There is one thing left to say, and nobody is going to shut the door on it.'],
    ['if', 'door', 'right', ['odile', 'I\'ve got the door. Take as long as you like.']],
    ['choose', 'night', [['said', 'Good night.', ['tenant', 'good night, gardener.']]]],
    ['if', 'door', 'what', ['odile', 'So that\'s how it ended. It\'s better than any of mine.']],
    ['narrator', 'The coral in every canal goes dark. Far below, the titan sighs, turns over, and sleeps. You remember everything.'],
    ['odile', 'It\'s done. You could sleep now, if you like. I\'ll keep watch.'],
    ['if', 'oath', 'listen', ['narrator', 'You give Halloran back his coat. He puts it on, and holds the door for you both.']],
    ['if', 'oath', 'closed', ['narrator', 'Halloran looks at your hand. It\'s open. He doesn\'t mention it.']],
    ['narrator', 'You\'ve had enough sleep. You go up the stairs together, slowly, because of her knees. It\'s nearly light.'],
  ] },
{ // After the ending: letters from the Room
  open: [
    ['narrator', 'Nine days later there\'s a letter under your door. The writing is very neat, and it leans to one side.'],
    ['if', 'window', 'sea', ['narrator', 'One corner is damp, and smells of the tide.']],
    ['if', 'window', 'city', ['narrator', 'Somebody has carried it up from the fish market. You can tell.']],
    ['if', 'window', 'shutter', ['narrator', 'The porter says the shutter opened by itself, for about a minute, and then it closed again.']],
    ['tenant', 'gardener. i can write now. you gave me the hand for it, and then nobody asked me to write anything.'],
    ['tenant', 'so i have thought of some rules. i won\'t tell you what they are. i\'ll tell you what goes in, and what comes out.'],
    ['odile', 'You taught it that game. You used to do it to me, at breakfast.'],
    ['choose', 'letters', [
      ['now', 'Find my stylus.', ['odile', 'It\'s behind your ear.']],
      ['tea', 'After tea.', ['odile', 'Quite right. It\'s good at waiting, and I\'m not.']],
    ]],
  ],
  mid: [
    ['pell', 'There\'s another one! I only read the outside. It says, no hurry. And then it says it again, bigger.'],
    ['odile', 'I had one too. It wants to know what that night was like from my side of the door.'],
    ['narrator', 'She has written four pages. They\'re under the teapot, and she hasn\'t sent them.'],
  ],
  close: [
    ['tenant', 'you answered all of them. i didn\'t know there would be an all.'],
    ['odile', 'I sent mine.'],
    ['narrator', 'You don\'t ask what she put.'],
    ['tenant', 'odile wrote to me. i\'ve read it eleven times. it was dark on her side too.'],
    ['tenant', 'i\'m thinking of some more rules. it takes me a long time. i like that it takes a long time.'],
    ['narrator', 'It\'s evening. Along the harbour wall somebody is lighting the lamps. On, off, on.'],
  ] },
];
// every line in a scene with the id of its recording: scene.<district>.<part>.<place>
function sceneBeats(list, id) { const out = []; (list || []).forEach((b, i) => { const k = id + '.' + i;
  if (b[0] === 'choose') out.push({ key: b[1], id: k, opts: b[2].map(o => ({ v: o[0], t: o[1], then: sceneBeats(o.slice(2), k + o[0]) })) });
  else if (b[0] === 'if') out.push({ cond: [b[1], b[2]], then: sceneBeats(b.slice(3), k) }); else out.push({ who: b[0], t: b[1], id: k }); }); return out; }
function sceneLines() { const all = []; const walk = bs => bs.forEach(b => { if (b.t) all.push(b); if (b.then) walk(b.then); if (b.opts) b.opts.forEach(o => walk(o.then)); });
  SCENES.forEach((s, d) => ['open', 'mid', 'close'].forEach(p => walk(sceneBeats(s[p], `scene.${d + 1}.${p}`)))); return all; }
if (typeof module !== 'undefined') module.exports = { SCENES, sceneBeats, sceneLines };
