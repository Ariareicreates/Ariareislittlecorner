
(function () {
  'use strict';

  const CONFIG = {
    botName: 'Ari',
    greeting: "yaho~ I'm Ari! you can ask me about: 'about', 'what im doing', 'contact' or just say hi! :)",

    suggestions: ['About', 'What you doing', 'Contact', 'Hi'],

    typingDelay: [450, 950],

    fallback: [
      "hmm, i didn't catch that. try 'about', 'what im doing' or 'contact'!",
      "i'm just a little bot, so i only know a few things.",
      "sorry, no idea! try asking in a different way?"
    ],

    topics: [
      {
        keywords: ['hi', 'hello', 'hey', 'yo', 'sup'],
        replies: ['hi there! :)', 'sup did you take a look around?', 'helauurrr :)))']
      },
      {
        keywords: ['about', 'who are you', 'yourself', 'who is this'],
        replies: [ 'im just a little guy. Jokes I do quite a bit of coding and design. I also like to play games and watch anime!']
      },
      {
        keywords: ['projects', 'project', 'portfolio', 'work', 'art', 'design'],
        replies: ['you can check out my work under personal!']
      },
      {
        keywords: ['contact', 'email', 'reach', 'message', 'social', 'socials'],
        replies: ['edit me: add your email or social links here, like https://reinsverse.canva.link/']
      },
      {
        keywords: ['microblog', 'blog', 'posts', 'updates'],
        replies: ['you can check my blog on the home page !']
      },
      {
        keywords: ['help', 'what can you do', 'commands'],
        replies: ["I can only tell you what im doing how you can contact the real me and about this page"]
      },
      {
        keywords: ['thanks', 'thank you', 'thx', 'ty'],
        replies: ['you\'re welcome!', 'anytime!']
      },
      {
        keywords: ['bye', 'goodbye', 'cya', 'see you'],
        replies: ['bye! come back soon!', 'see you later!']
      }
    ]
  };


  function el(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text != null) node.textContent = text;   // textContent = visitors can't inject HTML
    return node;
  }

  function pick(list) {
    return list[Math.floor(Math.random() * list.length)];
  }

  function escapeRegex(str) {
    return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  }

  // does the message contain this keyword as a whole word / phrase?
  function hasKeyword(message, keyword) {
    return new RegExp('\\b' + escapeRegex(keyword) + '\\b').test(message);
  }

  function getReply(rawMessage) {
    const message = rawMessage.toLowerCase().replace(/[^a-z0-9\s']/g, ' ');
    let best = null;
    let bestScore = 0;

    CONFIG.topics.forEach(function (topic) {
      const score = topic.keywords.filter(function (k) { return hasKeyword(message, k); }).length;
      if (score > bestScore) {
        best = topic;
        bestScore = score;
      }
    });

    return best ? pick(best.replies) : pick(CONFIG.fallback);
  }


  const root = el('div');
  root.id = 'chatbot';

  const toggle = el('button', 'cb-toggle', 'chat');
  toggle.type = 'button';
  toggle.setAttribute('aria-expanded', 'false');
  toggle.setAttribute('aria-controls', 'cb-panel');

  const panel = el('section', 'cb-panel');
  panel.id = 'cb-panel';
  panel.hidden = true;
  panel.setAttribute('aria-label', 'Chat with ' + CONFIG.botName);

  const head = el('div', 'cb-head');
  const title = el('span', 'cb-title', CONFIG.botName);
  const close = el('button', 'cb-close', 'x');
  close.type = 'button';
  close.setAttribute('aria-label', 'Close chat');
  head.append(title, close);

  const messages = el('div', 'cb-messages');
  messages.setAttribute('role', 'log');
  messages.setAttribute('aria-live', 'polite');

  const suggestions = el('div', 'cb-suggestions');
  CONFIG.suggestions.forEach(function (label) {
    const button = el('button', 'cb-chip', label);
    button.type = 'button';
    button.addEventListener('click', function () { send(label); });
    suggestions.append(button);
  });

  const form = el('form', 'cb-form');
  const input = el('input', 'cb-input');
  input.type = 'text';
  input.placeholder = 'type a message...';
  input.maxLength = 200;
  input.autocomplete = 'off';
  input.setAttribute('aria-label', 'Your message');
  const sendButton = el('button', 'cb-send', 'send');
  sendButton.type = 'submit';
  form.append(input, sendButton);

  panel.append(head, messages, suggestions, form);
  root.append(toggle, panel);
  document.body.append(root);


  function addMessage(text, who) {
    const bubble = el('div', 'cb-msg ' + (who === 'user' ? 'cb-user' : 'cb-bot'), text);
    messages.append(bubble);
    messages.scrollTop = messages.scrollHeight;
    return bubble;
  }

  function send(text) {
    const clean = text.trim();
    if (!clean) return;

    addMessage(clean, 'user');
    input.value = '';

    const typing = addMessage('...', 'bot');
    const delay = CONFIG.typingDelay[0] +
      Math.random() * (CONFIG.typingDelay[1] - CONFIG.typingDelay[0]);

    setTimeout(function () {
      typing.textContent = getReply(clean);
      messages.scrollTop = messages.scrollHeight;
    }, delay);
  }

  function openPanel() {
    panel.hidden = false;
    toggle.setAttribute('aria-expanded', 'true');
    if (!messages.children.length) addMessage(CONFIG.greeting, 'bot');
    input.focus();
  }

  function closePanel() {
    panel.hidden = true;
    toggle.setAttribute('aria-expanded', 'false');
    toggle.focus();
  }

  toggle.addEventListener('click', function () {
    if (panel.hidden) openPanel(); else closePanel();
  });
  close.addEventListener('click', closePanel);

  form.addEventListener('submit', function (event) {
    event.preventDefault();
    send(input.value);
  });

  document.addEventListener('keydown', function (event) {
    if (event.key === 'Escape' && !panel.hidden) closePanel();
  });
})();
//TAMAGOTCHI//
(function () {
    'use strict';

    var PET_NAME = 'bun';          // what the pet is called in messages
    var STORAGE_KEY = 'ariaGotchi.v1';
    var TICK_MS = 10000;           // one "game tick" = 10 seconds
    var MAX_CATCHUP = 60;          // when you come back, at most 10 min of time passes
    var HATCH_AT = 3;              // ticks until the egg hatches (3 = 30 seconds)
    var TEEN_AT = 60;              // 10 minutes old
    var ADULT_AT = 360;            // 1 hour old
    var DEATH_AT = 180;            // 30 minutes of serious neglect

    var COLORS = { K: '#32140a', W: '#ffebe9', P: '#f792b2', B: '#8a5a3c' };

    var BUNNY = [
        '................',
        '....KK....KK....',
        '...KWPK..KWPK...',
        '...KWPK..KWPK...',
        '...KWPK..KWPK...',
        '...KWWKKKKWWK...',
        '..KWWWWWWWWWWK..',
        '..KWWWWWWWWWWK..',
        '..KWWKWWWWKWWK..',   // 8: eyes
        '..KWWWWWWWWWWK..',
        '..KWPPWKKWPPWK..',   // 10: cheeks + mouth
        '..KWWWWWWWWWWK..',
        '...KWWWWWWWWK...',
        '....KKKKKKKK....'
    ];

    var EGG = [
        '................',
        '................',
        '.....KKKKKK.....',
        '....KWWWWWWK....',
        '...KWWWPWWWWK...',
        '...KWWPPWWWWK...',
        '..KWWWWWWPPWWK..',
        '..KWWWWWWPPWWK..',
        '..KWWWWWWWWWWK..',
        '..KWWPPWWWWWWK..',
        '..KWWPPWWWWWWK..',
        '...KWWWWWWWWK...',
        '...KWWWWWWWWK...',
        '....KKKKKKKK....'
    ];

    var POOP = [
        '...K...',
        '..KBK..',
        '.KBBBK.',
        'KBBBBBK'
    ];

    var EYES_NORMAL = '..KWWKWWWWKWWK..';
    var EYES_CLOSED = '..KWKKWWWWKKWK..';
    var EYES_HAPPY_LOW = '..KWKWKWWKWKWK..';  // ^ ^ (used with the normal row above it)
    var CHEEKS_ONLY = '..KWPPWWWWPPWK..';
    var MOUTH_FROWN = '..KWWWWKKWWWWK..';
    var MOUTH_OPEN = '..KWPPKKKKPPWK..';
    var BODY_ROW = '..KWWWWWWWWWWK..';

    function pad(rows) {
        var out = rows.slice();
        for (var i = 0; i < out.length; i++) out[i] = out[i].padEnd(16, '.');
        while (out.length < 16) out.push('................');
        return out;
    }

    function bunnyRows(face, adult) {
        var r = pad(BUNNY);
        if (face === 'happy') {
            r[7] = EYES_NORMAL; r[8] = EYES_HAPPY_LOW;
        } else if (face === 'dead') {
            r[7] = EYES_HAPPY_LOW; r[8] = EYES_NORMAL;
        } else if (face === 'blink' || face === 'sleep') {
            r[8] = EYES_CLOSED;
        } else if (face === 'sad') {
            r[10] = CHEEKS_ONLY; r[11] = MOUTH_FROWN;
        } else if (face === 'eat') {
            r[10] = MOUTH_OPEN;
        }
        if (adult) {
            r[5] = r[5].substring(0, 7) + 'PP' + r[5].substring(9);
        }
        return r;
    }

    function fresh() {
        return {
            v: 1,
            stage: 'egg',
            age: 0,            // in ticks
            fullness: 70,
            happy: 70,
            energy: 80,
            poop: 0,
            sleeping: false,
            neglect: 0,
            alive: true,
            last: Date.now()
        };
    }

    function load() {
        try {
            var raw = JSON.parse(localStorage.getItem(STORAGE_KEY));
            if (raw && raw.v === 1 && typeof raw.age === 'number') {
                return Object.assign(fresh(), raw);
            }
        } catch (e) { /* ignore and start fresh */ }
        return fresh();
    }

    var s = load();

    function save() {
        try { localStorage.setItem(STORAGE_KEY, JSON.stringify(s)); } catch (e) { /* storage blocked */ }
    }

    function clamp(n) { return Math.max(0, Math.min(100, n)); }

    function stageFor(age) {
        if (age >= ADULT_AT) return 'adult';
        if (age >= TEEN_AT) return 'teen';
        if (age >= HATCH_AT) return 'baby';
        return 'egg';
    }

    var msgText = '';
    var msgUntil = 0;
    function say(text, ms) {
        msgText = text;
        msgUntil = Date.now() + (ms || 4000);
    }

    function tick() {
        if (!s.alive) return;

        s.age++;
        var newStage = stageFor(s.age);
        if (newStage !== s.stage) {
            var was = s.stage;
            s.stage = newStage;
            if (was === 'egg') say('the egg hatched! hello ' + PET_NAME + '!', 8000);
            else say(PET_NAME + ' grew up into a ' + newStage + '!', 8000);
        }
        if (s.stage === 'egg') return;

        if (s.sleeping) {
            s.energy += 2;
            s.fullness -= 0.25;
            if (s.energy >= 100) {
                s.sleeping = false;
                say(PET_NAME + ' woke up feeling great!', 6000);
            }
        } else {
            s.fullness -= 0.5;
            s.happy -= 0.4 + s.poop * 0.4;
            s.energy -= 0.3;
            if (s.fullness > 40 && s.poop < 3 && Math.random() < 0.03) {
                s.poop++;
                say(PET_NAME + ' made a mess!', 5000);
            }
        }

        s.fullness = clamp(s.fullness);
        s.happy = clamp(s.happy);
        s.energy = clamp(s.energy);

        var bad = s.fullness <= 5 || s.energy <= 5 || s.poop >= 3;
        if (bad) s.neglect++;
        else s.neglect = Math.max(0, s.neglect - 2);

        if (s.neglect >= DEATH_AT) {
            s.alive = false;
            s.sleeping = false;
        }
    }

    function catchUp() {
        var raw = Math.floor((Date.now() - s.last) / TICK_MS);
        if (raw < 1) return;
        var n = Math.min(raw, MAX_CATCHUP);
        for (var i = 0; i < n; i++) tick();
        s.last = raw > MAX_CATCHUP ? Date.now() : s.last + raw * TICK_MS;
        save();
        render();
    }

    var root = document.createElement('div');
    root.id = 'tamagotchi';
    root.innerHTML =
        '<button type="button" class="tm-toggle" aria-expanded="false" aria-controls="tm-panel">pet \u2665</button>' +
        '<section class="tm-panel" id="tm-panel" aria-label="Virtual pet" hidden>' +
        '  <div class="tm-head"><span>ARIA-GOTCHI</span>' +
        '    <button type="button" class="tm-close" aria-label="Close pet">\u2715</button></div>' +
        '  <div class="tm-screen">' +
        '    <canvas class="tm-canvas" width="128" height="128" aria-label="Your pet. Click to pet it."></canvas>' +
        '    <span class="tm-bubble" hidden></span>' +
        '  </div>' +
        '  <p class="tm-msg" aria-live="polite"></p>' +
        '  <div class="tm-stats">' +
        '    <span>food</span><div class="tm-meter"><div class="tm-fill" data-stat="fullness"></div></div>' +
        '    <span>mood</span><div class="tm-meter"><div class="tm-fill" data-stat="happy"></div></div>' +
        '    <span>energy</span><div class="tm-meter"><div class="tm-fill" data-stat="energy"></div></div>' +
        '  </div>' +
        '  <p class="tm-info"></p>' +
        '  <div class="tm-actions" data-group="main">' +
        '    <button type="button" class="tm-btn" data-act="feed">Feed</button>' +
        '    <button type="button" class="tm-btn" data-act="play">Play</button>' +
        '    <button type="button" class="tm-btn" data-act="sleep">Sleep</button>' +
        '    <button type="button" class="tm-btn" data-act="clean">Clean</button>' +
        '  </div>' +
        '  <div class="tm-actions tm-actions-3" data-group="game" hidden>' +
        '    <button type="button" class="tm-btn" data-act="guess-l">&lt; left</button>' +
        '    <button type="button" class="tm-btn" data-act="guess-r">right &gt;</button>' +
        '    <button type="button" class="tm-btn" data-act="quit">Back</button>' +
        '  </div>' +
        '  <div class="tm-actions tm-actions-1" data-group="dead" hidden>' +
        '    <button type="button" class="tm-btn" data-act="reset">New egg</button>' +
        '  </div>' +
        '</section>';
    document.body.appendChild(root);

    var toggle = root.querySelector('.tm-toggle');
    var panel = root.querySelector('.tm-panel');
    var canvas = root.querySelector('.tm-canvas');
    var ctx = canvas.getContext('2d');
    var bubble = root.querySelector('.tm-bubble');
    var msgEl = root.querySelector('.tm-msg');
    var infoEl = root.querySelector('.tm-info');
    var fills = root.querySelectorAll('.tm-fill');
    var groups = {
        main: root.querySelector('[data-group="main"]'),
        game: root.querySelector('[data-group="game"]'),
        dead: root.querySelector('[data-group="dead"]')
    };
    var sleepBtn = root.querySelector('[data-act="sleep"]');
    var mainBtns = groups.main.querySelectorAll('.tm-btn');

    var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    /* ---------- state that is not saved ---------- */
    var frame = 0;
    var activity = null;     // { type: 'eat' | 'play' | 'pet' | 'clean', until: ms }
    var gameOpen = false;

    function act(type, ms) {
        activity = { type: type, until: Date.now() + ms };
    }
    function currentActivity() {
        if (activity && Date.now() < activity.until) return activity.type;
        return null;
    }

    /* ---------- mood ---------- */
    function needsAttention() {
        return s.fullness < 25 || s.poop >= 2 || s.energy < 20 || s.happy < 30;
    }

    function mood() {
        if (!s.alive) return 'dead';
        if (s.stage === 'egg') return 'egg';
        if (s.sleeping) return 'sleep';
        var a = currentActivity();
        if (a === 'eat') return 'eat';
        if (a === 'play' || a === 'pet') return 'happy';
        if (needsAttention()) return 'sad';
        if (s.happy > 75) return 'happy';
        return 'idle';
    }

    function defaultMessage(m) {
        if (m === 'dead') return PET_NAME + ' has gone to bunny heaven...';
        if (m === 'egg') return 'an egg! tap it to help it hatch.';
        if (m === 'sleep') return 'zzz...';
        if (s.fullness < 25) return 'tummy rumbling!';
        if (s.poop >= 2) return 'it\'s getting messy in here.';
        if (s.energy < 20) return 'so sleepy...';
        if (s.happy < 30) return PET_NAME + ' feels lonely.';
        if (s.happy > 75) return PET_NAME + ' feels great!';
        return PET_NAME + ' is just vibing.';
    }

    function bubbleText(m) {
        if (m === 'sleep') return 'z z z';
        if (m === 'eat') return 'nom';
        if (m === 'happy') return '\u2665';
        if (m === 'sad') {
            if (s.fullness < 25) return 'food?';
            if (s.poop >= 2) return '!';
            return '...';
        }
        if (currentActivity() === 'clean') return '\u2727';
        return '';
    }

    /* ---------- drawing ---------- */
    function drawSprite(rows, px, ox, oy) {
        for (var y = 0; y < rows.length; y++) {
            for (var x = 0; x < rows[y].length; x++) {
                var c = rows[y][x];
                if (c === '.') continue;
                ctx.fillStyle = COLORS[c];
                ctx.fillRect(ox + x * px, oy + y * px, px, px);
            }
        }
    }

    var POOP_SPOTS = [[96, 98], [4, 98], [96, 74]];

    function drawPoops() {
        for (var i = 0; i < s.poop && i < POOP_SPOTS.length; i++) {
            drawSprite(POOP, 4, POOP_SPOTS[i][0], POOP_SPOTS[i][1]);
        }
    }

    function render() {
        var m = mood();
        ctx.clearRect(0, 0, 128, 128);
        ctx.imageSmoothingEnabled = false;

        var px = { egg: 7, baby: 5, teen: 6, adult: 8 }[s.stage] || 7;
        var ox = Math.round((128 - 16 * px) / 2);
        var oy = 128 - 14 * px - 6;
        var step = Math.max(1, Math.round(px / 4));
        var odd = frame % 2 === 1;

        if (m === 'egg') {
            if (!reduceMotion && frame % 4 === 3) ox += odd ? 3 : -3;
            drawSprite(pad(EGG), px, ox, oy);
        } else if (m === 'dead') {
            ctx.globalAlpha = 0.55;
            if (!reduceMotion) oy -= odd ? step * 3 : step * 5;
            else oy -= step * 4;
            drawSprite(bunnyRows('dead', false), px, ox, oy);
            ctx.globalAlpha = 1;
        } else {
            var face = m;
            if (m === 'idle') face = (frame % 8 === 7) ? 'blink' : 'idle';
            if (m === 'sad' && frame % 10 === 9) face = 'blink';
            if (m === 'eat') face = odd ? 'eat' : 'idle';
            if (m === 'sleep') oy += step;
            else if (!reduceMotion && m !== 'sad') oy += odd ? step : 0;
            if (m === 'happy' && !reduceMotion) oy -= odd ? step * 2 : 0;
            drawSprite(bunnyRows(face, s.stage === 'adult'), px, ox, oy);
            drawPoops();
        }

        // bubble above the pet
        var bt = bubbleText(m);
        bubble.hidden = !bt;
        bubble.textContent = bt;

        // message line
        msgEl.textContent = (Date.now() < msgUntil) ? msgText : defaultMessage(m);

        // meters
        for (var i = 0; i < fills.length; i++) {
            var key = fills[i].getAttribute('data-stat');
            var val = Math.round(s[key]);
            fills[i].style.width = val + '%';
            fills[i].classList.toggle('low', val < 25 && s.alive && s.stage !== 'egg');
        }

        // info line
        if (s.stage === 'egg') {
            infoEl.textContent = 'egg';
        } else if (!s.alive) {
            infoEl.textContent = s.stage + ' \u00b7 ' + Math.floor(s.age / 6) + ' min old';
        } else {
            infoEl.textContent = s.stage + ' \u00b7 ' + Math.floor(s.age / 6) + ' min \u00b7 mess: ' + s.poop;
        }

        // which buttons to show
        var showDead = !s.alive;
        var showGame = s.alive && gameOpen;
        groups.dead.hidden = !showDead;
        groups.game.hidden = !showGame;
        groups.main.hidden = showDead || showGame;

        var isEgg = s.stage === 'egg';
        for (var b = 0; b < mainBtns.length; b++) {
            var a = mainBtns[b].getAttribute('data-act');
            var off = isEgg || (s.sleeping && (a === 'feed' || a === 'play'));
            mainBtns[b].disabled = off;
        }
        sleepBtn.textContent = s.sleeping ? 'Wake' : 'Sleep';
    }

    /* ---------- actions ---------- */
    function feed() {
        if (s.sleeping) return say(PET_NAME + ' is asleep.');
        if (s.fullness >= 95) return say(PET_NAME + ' is full!');
        s.fullness = clamp(s.fullness + 30);
        s.happy = clamp(s.happy + 3);
        act('eat', 1600);
        say('nom nom nom!');
    }

    function clean() {
        if (s.poop === 0) return say('already squeaky clean.');
        s.poop = 0;
        s.happy = clamp(s.happy + 6);
        act('clean', 1500);
        say('all clean!');
    }

    function toggleSleep() {
        if (s.sleeping) {
            s.sleeping = false;
            return say(PET_NAME + ' woke up.');
        }
        if (s.energy >= 95) return say(PET_NAME + ' isn\'t sleepy.');
        s.sleeping = true;
        gameOpen = false;
        say('night night...');
    }

    function openGame() {
        if (s.sleeping) return say(PET_NAME + ' is asleep.');
        if (s.fullness < 10) return say('too hungry to play!');
        if (s.energy < 10) return say('too sleepy to play!');
        gameOpen = true;
        say('guess which way ' + PET_NAME + ' is looking!', 8000);
    }

    function guess(choice) {
        var pick = Math.random() < 0.5 ? 'l' : 'r';
        var name = pick === 'l' ? 'left' : 'right';
        s.energy = clamp(s.energy - 8);
        s.fullness = clamp(s.fullness - 3);
        if (pick === choice) {
            s.happy = clamp(s.happy + 25);
            say('yay! ' + PET_NAME + ' looked ' + name + '!');
        } else {
            s.happy = clamp(s.happy + 10);
            say('so close! ' + PET_NAME + ' looked ' + name + '.');
        }
        act('play', 1600);
        gameOpen = false;
    }

    function petIt() {
        if (!s.alive) return;
        if (s.stage === 'egg') {
            s.age++;
            frame = 3;                       // forces a wobble
            if (stageFor(s.age) !== 'egg') {
                tick();                      // lets the normal hatch logic run
                s.age--;                     // tick() adds 1, so undo the double count
            } else {
                say('*crack*', 1200);
            }
            return;
        }
        if (s.sleeping) return;
        s.happy = clamp(s.happy + 3);
        act('pet', 1200);
        say(PET_NAME + ' likes that.', 2500);
    }

    function reset() {
        s = fresh();
        gameOpen = false;
        activity = null;
        say('a new egg appeared!', 5000);
    }

    /* ---------- events ---------- */
    root.addEventListener('click', function (e) {
        var btn = e.target.closest('[data-act]');
        if (!btn || btn.disabled) return;
        switch (btn.getAttribute('data-act')) {
            case 'feed': feed(); break;
            case 'play': openGame(); break;
            case 'sleep': toggleSleep(); break;
            case 'clean': clean(); break;
            case 'guess-l': guess('l'); break;
            case 'guess-r': guess('r'); break;
            case 'quit': gameOpen = false; break;
            case 'reset': reset(); break;
        }
        save();
        render();
    });

    canvas.addEventListener('click', function () {
        petIt();
        save();
        render();
    });

    function setOpen(open) {
        panel.hidden = !open;
        toggle.setAttribute('aria-expanded', String(open));
        if (open) { catchUp(); render(); }
    }
    toggle.addEventListener('click', function () { setOpen(panel.hidden); });
    root.querySelector('.tm-close').addEventListener('click', function () {
        setOpen(false);
        toggle.focus();
    });
    root.addEventListener('keydown', function (e) {
        if (e.key === 'Escape' && !panel.hidden) {
            setOpen(false);
            toggle.focus();
        }
    });

    document.addEventListener('visibilitychange', function () {
        if (!document.hidden) catchUp();
    });

    /* ---------- start ---------- */
    catchUp();                          // handles time away since the last visit
    setInterval(catchUp, 1000);         // real time -> game ticks
    setInterval(function () {           // animation frames
        frame++;
        if (!panel.hidden) render();
    }, 500);
    render();
})();