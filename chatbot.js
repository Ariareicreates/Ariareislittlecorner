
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