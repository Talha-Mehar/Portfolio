/* "Ask AI About Me" floating assistant.
   Add  <script src="chatbot.js"></script>  just before </body> on every page. */
(function () {
  // safety: never create the chat twice (e.g. if loaded by theme.js and by a <script> tag)
  if (window.__portfolioChat) return;
  window.__portfolioChat = true;

  // ---- settings ----------------------------------------------------------
  // Leave aiEndpoint empty to use the built-in answers (free, no key needed).
  // To use a real AI model, point it at YOUR OWN server/proxy that returns {"reply": "..."}.
  // Never put an API key in this file: anyone can read it in the browser.
  var CONFIG = { aiEndpoint: '' };

  var EMAIL = 'talhamehar494@gmail.com';
  var LINKEDIN = 'https://www.linkedin.com/in/talha-mehar-a31007364/';

  // ---- what the assistant knows (taken from the portfolio pages) -----------
  var INTENTS = [
    { keys: ['hello', 'hi', 'hey', 'salam', 'assalam', 'aoa'],
      reply: 'Hi! I\'m Talha\'s portfolio assistant. Ask me about his skills, projects, experience, certificates, or how to contact him.' },
    { keys: ['who', 'about', 'introduce', 'yourself', 'talha', 'summary', 'profile'],
      reply: 'Talha is a Java Full Stack Developer based in Gujranwala, Pakistan. He focuses on backend work, clean architecture, OOP and data structures, and is open to remote work.' },
    { keys: ['hotel', 'booking', 'billing', 'guest'],
      reply: '<b>Hotel Management System</b>: a modular Java application built around data structures and algorithms. Modules: Booking, Billing, Guest, Navigation and Staff. <a href="https://github.com/Talha-Mehar/Hotel-Management-System" target="_blank" rel="noopener noreferrer">View code</a>' },
    { keys: ['police', 'crime', 'criminal', 'officer', 'investigation'],
      reply: '<b>Police Station Management System</b>: built with OOP concepts such as encapsulation and inheritance. It covers police stations, officers, criminals and cases, with case investigation tracking and record management. <a href="https://github.com/Talha-Mehar/Police-Station-Management-System" target="_blank" rel="noopener noreferrer">View code</a>' },
    { keys: ['project', 'projects', 'built', 'build', 'github', 'code', 'made'],
      reply: 'Talha has two Java projects:<ul><li><b>Hotel Management System</b> (DSA, modular design)</li><li><b>Police Station Management System</b> (OOP)</li></ul>See details on the <a href="project.html">Projects page</a>.' },
    { keys: ['skill', 'skills', 'tech', 'technology', 'technologies', 'stack', 'language', 'languages', 'java', 'sql', 'mysql', 'postgres', 'postgresql', 'database', 'frontend', 'tools', 'know'],
      reply: '<ul><li><b>Languages:</b> Java, SQL, HTML, CSS, JavaScript</li><li><b>Databases:</b> MySQL, PostgreSQL</li><li><b>Tools:</b> VS Code, Git, GitHub</li></ul>More on the <a href="skills.html">Skills page</a>.' },
    { keys: ['experience', 'job', 'work', 'role', 'responsibility', 'responsibilities', 'intern', 'working'],
      reply: 'Talha works as a <b>Java Software Developer</b> on academic and independent projects (2026 to present). He designs modular systems, applies OOP and DSA concepts, writes clean code, and uses Git and GitHub for version control. See the <a href="experience.html">Experience page</a>.' },
    { keys: ['certificate', 'certificates', 'certification', 'certifications', 'certified', 'course', 'udemy', 'coursera', 'freecodecamp'],
      reply: 'Certifications (all 2024):<ul><li>Java Programming (HackerRank / Udemy)</li><li>Data Structures &amp; Algorithms (Coursera)</li><li>Front-end (freeCodeCamp)</li><li>Git &amp; GitHub (GitHub Academy)</li></ul>' },
    { keys: ['contact', 'email', 'mail', 'reach', 'linkedin', 'hire', 'hiring', 'connect', 'message', 'available', 'availability', 'freelance', 'remote'],
      reply: 'Talha is available for work and remote roles.<ul><li>Email: <a href="mailto:' + EMAIL + '">' + EMAIL + '</a></li><li><a href="' + LINKEDIN + '" target="_blank" rel="noopener noreferrer">LinkedIn profile</a></li></ul>Or use the <a href="contact.html">Contact page</a>.' },
    { keys: ['where', 'location', 'city', 'based', 'live', 'country', 'gujranwala', 'pakistan'],
      reply: 'Talha is based in Gujranwala, Pakistan, and is available for remote work.' },
    { keys: ['cv', 'resume'],
      reply: 'A downloadable CV is not on this site yet. You can email Talha at <a href="mailto:' + EMAIL + '">' + EMAIL + '</a> and ask for one.' },
    { keys: ['thanks', 'thank', 'shukriya', 'bye'],
      reply: 'You\'re welcome! Ask me anything else about Talha\'s work.' }
  ];
  var FALLBACK = 'I can only answer questions about Talha\'s portfolio. Try asking about his <b>skills</b>, <b>projects</b>, <b>experience</b>, <b>certificates</b> or <b>contact</b> details.';

  function localReply(text) {
    var words = text.toLowerCase().replace(/[^a-z0-9+#\s]/g, ' ').split(/\s+/);
    var best = null, bestScore = 0;
    INTENTS.forEach(function (it) {
      var score = 0;
      it.keys.forEach(function (k) { if (words.indexOf(k) !== -1) score++; });
      if (score > bestScore) { best = it; bestScore = score; }
    });
    return best ? best.reply : FALLBACK;
  }

  // ---- UI ------------------------------------------------------------------
  var ICON = {
    chat: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12z"/></svg>',
    close: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>',
    send: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M22 2L11 13M22 2l-7 20-4-9-9-4 20-7z"/></svg>',
    bot: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="4" y="8" width="16" height="11" rx="3"/><path d="M12 8V4M9 13h.01M15 13h.01"/></svg>'
  };

  function init() {
    var wrap = document.createElement('div');
    wrap.innerHTML =
      '<section class="chat-panel" id="chat-panel" role="dialog" aria-label="Portfolio assistant">' +
        '<header class="chat-head">' +
          '<span class="chat-avatar">' + ICON.bot + '</span>' +
          '<div><div class="chat-title">Talha\'s AI Assistant</div><div class="chat-sub">Ask about skills, projects, contact</div></div>' +
          '<button type="button" class="chat-close" aria-label="Close chat">' + ICON.close + '</button>' +
        '</header>' +
        '<div class="chat-body" role="log" aria-live="polite"></div>' +
        '<div class="chat-chips"></div>' +
        '<form class="chat-form">' +
          '<input type="text" placeholder="Ask about my skills, projects..." aria-label="Your question" autocomplete="off" maxlength="300">' +
          '<button type="submit" aria-label="Send">' + ICON.send + '</button>' +
        '</form>' +
      '</section>' +
      '<button type="button" class="chat-fab" aria-expanded="false" aria-controls="chat-panel">' +
        '<span class="icon-open">' + ICON.chat + '</span><span class="icon-shut">' + ICON.close + '</span>' +
        '<span class="label">Ask AI About Me</span>' +
      '</button>';
    while (wrap.firstChild) document.body.appendChild(wrap.firstChild);

    var panel = document.getElementById('chat-panel');
    var fab = document.querySelector('.chat-fab');
    var closeBtn = panel.querySelector('.chat-close');
    var body = panel.querySelector('.chat-body');
    var chips = panel.querySelector('.chat-chips');
    var form = panel.querySelector('.chat-form');
    var input = form.querySelector('input');
    var history = [];
    var busy = false;

    function toggle(open) {
      panel.classList.toggle('open', open);
      fab.setAttribute('aria-expanded', open);
      if (open) input.focus(); else fab.focus();
    }
    fab.addEventListener('click', function () { toggle(!panel.classList.contains('open')); });
    closeBtn.addEventListener('click', function () { toggle(false); });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && panel.classList.contains('open')) toggle(false);
    });

    function add(cls, content, isHtml) {
      var m = document.createElement('div');
      m.className = 'msg ' + cls;
      if (isHtml) m.innerHTML = content; else m.textContent = content;
      body.appendChild(m);
      body.scrollTop = body.scrollHeight;
      return m;
    }

    function ask(text) {
      text = text.trim();
      if (!text || busy) return;
      busy = true;
      add('user', text, false);
      history.push({ role: 'user', text: text });
      var typing = add('bot typing', '<span></span><span></span><span></span>', true);

      var done = function (html, isHtml) {
        typing.remove();
        add('bot', html, isHtml);
        history.push({ role: 'bot', text: html });
        busy = false;
      };

      if (CONFIG.aiEndpoint) {
        fetch(CONFIG.aiEndpoint, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ message: text, history: history.slice(-6) })
        })
          .then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); })
          .then(function (d) { done(String(d.reply || FALLBACK), !d.reply); })
          .catch(function () { done(localReply(text), true); });
      } else {
        setTimeout(function () { done(localReply(text), true); }, 550);
      }
    }

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var v = input.value;
      input.value = '';
      ask(v);
    });

    ['Skills', 'Projects', 'Experience', 'Contact'].forEach(function (label) {
      var b = document.createElement('button');
      b.type = 'button';
      b.textContent = label;
      b.addEventListener('click', function () { ask(label); });
      chips.appendChild(b);
    });

    add('bot', 'Hi! I\'m Talha\'s portfolio assistant. Ask me anything about his skills, projects, certificates or how to reach him.', false);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();