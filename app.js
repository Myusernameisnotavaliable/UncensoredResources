/* Shared behaviour for every page: theme, OS switcher, fill-in fields, copy buttons. */
(function () {
  'use strict';

  /* ---------- theme ---------- */
  var root = document.documentElement;
  var tbtn = document.getElementById('theme');
  var mq = window.matchMedia ? window.matchMedia('(prefers-color-scheme: dark)') : null;

  function sysDark() { return mq ? mq.matches : false; }

  function applyTheme(t) {
    if (t) { root.setAttribute('data-theme', t); } else { root.removeAttribute('data-theme'); }
    if (!tbtn) { return; }
    var dark = t ? t === 'dark' : sysDark();
    tbtn.setAttribute('aria-pressed', dark ? 'true' : 'false');
    tbtn.setAttribute('aria-label', dark ? 'Switch to light theme' : 'Switch to dark theme');
  }

  if (tbtn) {
    var stored = null;
    try { stored = localStorage.getItem('ur-theme'); } catch (e) {}
    applyTheme(stored);

    tbtn.addEventListener('click', function () {
      var now = root.getAttribute('data-theme');
      var next = now === 'dark' ? 'light' : now === 'light' ? 'dark' : (sysDark() ? 'light' : 'dark');
      applyTheme(next);
      try { localStorage.setItem('ur-theme', next); } catch (e) {}
    });

    /* with no explicit choice, keep following the system while the page is open */
    if (mq) {
      var onScheme = function () {
        if (!root.getAttribute('data-theme')) { applyTheme(null); }
      };
      if (mq.addEventListener) { mq.addEventListener('change', onScheme); }
      else if (mq.addListener) { mq.addListener(onScheme); }
    }
  }

  /* ---------- OS switcher (guide 01 only) ---------- */
  var tabs = document.querySelectorAll('.ostab');
  if (tabs.length) {
    var paths = { mac: '/Users/', linux: '/home/', win: 'C:/Users/' };
    var setOS = function (o) {
      document.body.className = 'os-' + o;
      tabs.forEach(function (b) {
        b.setAttribute('aria-pressed', b.getAttribute('data-os') === o ? 'true' : 'false');
      });
      document.querySelectorAll('.pfx').forEach(function (e) { e.textContent = paths[o]; });
      document.querySelectorAll('.mod').forEach(function (e) {
        e.textContent = o === 'mac' ? 'Cmd' : 'Ctrl';
      });
    };
    tabs.forEach(function (b) {
      b.addEventListener('click', function () { setOS(b.getAttribute('data-os')); });
    });
    var ua = navigator.userAgent || '';
    setOS(/Windows/.test(ua) ? 'win' : (/Linux|X11/.test(ua) && !/Android/.test(ua)) ? 'linux' : 'mac');
  }

  /* ---------- fill-in fields ---------- */
  var un = document.getElementById('un');
  var ky = document.getElementById('ky');
  if (un && ky) {
    var fill = function () {
      var u = un.value.trim() || 'YOURNAME';
      var k = ky.value.trim() || 'PASTE-YOUR-KEY-HERE';
      document.querySelectorAll('.u').forEach(function (e) { e.textContent = u; });
      document.querySelectorAll('.k').forEach(function (e) { e.textContent = k; });
    };
    un.addEventListener('input', fill);
    ky.addEventListener('input', fill);
  }

  /* ---------- copy buttons ---------- */
  document.querySelectorAll('.cp').forEach(function (b) {
    b.addEventListener('click', function () {
      var pre = b.parentNode.querySelector('pre');
      if (!pre) { return; }
      var text = pre.innerText;

      function done() {
        b.classList.add('is-copied');
        var label = b.textContent;
        b.textContent = 'Copied';
        setTimeout(function () { b.textContent = label; b.classList.remove('is-copied'); }, 1400);
      }

      function fallback() {
        var a = document.createElement('textarea');
        a.value = text;
        a.style.position = 'fixed';
        a.style.opacity = '0';
        document.body.appendChild(a);
        a.select();
        try { document.execCommand('copy'); done(); } catch (e) {}
        document.body.removeChild(a);
      }

      try { navigator.clipboard.writeText(text).then(done, fallback); } catch (e) { fallback(); }
    });
  });
})();

/* ---------- first-visit splash ----------
   A real iPhone frame — the MIT-licensed iPhone 12 Pro Max from
   fredyshox/ScreenFramer, assets/iphone-frame.png (1432 x 2902) — with the
   provider marks flipping through its screen full-bleed, one line of copy, then
   the page. Shown once per browser, like the terms notice: bump VERSION to ask
   everyone again. Built here, so with no script the page is simply the page,
   and it runs before the notice (which waits for ur-splash-done). */
(function () {
  'use strict';

  var VERSION = '1';
  var KEY = 'ur-splash-seen';
  var PER = 760;                 /* ms per mark — slower than the first pass */
  var OUTRO = 1500;               /* the line of copy at the end */
  var STEP = 190;                 /* how long a mark takes to turn in or out */
  /* the colour marks, straight from the repo: vector, brand colours */
  var MARKS = [
    ['assets/vendors/openai.svg', 'OpenAI'],
    ['assets/vendors/anthropic.svg', 'Anthropic'],
    ['assets/vendors/deepseek-color.svg', 'DeepSeek'],
    ['assets/vendors/google.svg', 'Google'],
    ['assets/vendors/qwen-color.svg', 'Qwen'],
    ['assets/vendors/zai.svg', 'Z.ai'],
    ['assets/vendors/kimi.svg', 'Kimi'],
    ['assets/vendors/grok.svg', 'xAI']
  ];

  /* the home page only, and never when the URL already points at a section */
  if (!/\/$|\/index\.html?$/i.test(location.pathname) || location.hash) { return; }
  try { if (localStorage.getItem(KEY) === VERSION) { return; } } catch (e) {}
  if (document.querySelector('.splash')) { return; }
  /* with reduced motion the page is simply the page */
  if (!window.requestAnimationFrame) { return; }
  if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) { return; }

  var lastFocus = document.activeElement;
  var total = MARKS.length * PER + OUTRO;

  var wrap = document.createElement('div');
  wrap.className = 'splash';
  wrap.setAttribute('role', 'dialog');
  wrap.setAttribute('aria-modal', 'true');
  wrap.setAttribute('aria-label', 'UncensoredResources — the best free AI tools');

  var phone = document.createElement('div');
  phone.className = 'phone';

  var screen = document.createElement('div');
  screen.className = 'phone-screen';

  var reel = document.createElement('div');
  reel.className = 'reel';
  reel.setAttribute('aria-hidden', 'true');

  var slides = MARKS.map(function (m) {
    var s = document.createElement('div');
    s.className = 'slide';
    var img = document.createElement('img');
    img.src = m[0];
    img.alt = '';
    img.decoding = 'async';
    var cap = document.createElement('span');
    cap.textContent = m[1];
    s.appendChild(img);
    s.appendChild(cap);
    reel.appendChild(s);
    return s;
  });

  var title = document.createElement('p');
  title.className = 'splash-title';
  title.appendChild(document.createTextNode('The best free '));
  var accent = document.createElement('span');
  accent.textContent = 'AI tools';
  title.appendChild(accent);

  /* the picture of the phone sits on top of the screen, like a real one */
  var frame = document.createElement('img');
  frame.className = 'phone-shot';
  frame.src = 'assets/iphone-frame.png';
  frame.alt = '';
  frame.width = 1432;
  frame.height = 2902;
  frame.decoding = 'async';

  var skip = document.createElement('button');
  skip.type = 'button';
  skip.className = 'splash-skip';
  skip.textContent = 'Skip';

  screen.appendChild(reel);
  screen.appendChild(title);
  phone.appendChild(screen);
  phone.appendChild(frame);
  wrap.appendChild(phone);
  wrap.appendChild(skip);
  document.body.appendChild(wrap);
  document.body.classList.add('splash-open');

  var raf = 0, t0 = 0, elapsed = 0, done = false, started = false;

  function clamp01(v) { return v < 0 ? 0 : v > 1 ? 1 : v; }
  function ease(t) { return 1 - Math.pow(1 - t, 3); }

  /* one mark at a time, full-bleed in the screen: turns in from the left,
     holds, turns out to the right. The line of copy comes after the last. */
  function draw(t) {
    for (var j = 0; j < slides.length; j++) {
      var dt = t - j * PER;
      var s = slides[j];
      if (dt < 0 || dt > PER) { s.style.opacity = 0; continue; }
      if (dt < STEP) {
        var a = ease(dt / STEP);
        s.style.opacity = a;
        s.style.transform = 'rotateY(' + (-62 * (1 - a)) + 'deg) scale(' + (0.86 + 0.14 * a) + ')';
      } else if (dt > PER - STEP) {
        var b = ease((dt - (PER - STEP)) / STEP);
        s.style.opacity = 1 - b;
        s.style.transform = 'rotateY(' + (62 * b) + 'deg) scale(' + (1 - 0.08 * b) + ')';
      } else {
        s.style.opacity = 1;
        s.style.transform = '';
      }
    }
    var base = slides.length * PER;
    if (t < base) {
      title.style.opacity = 0;
      title.style.transform = 'scale(.94)';
    } else {
      var a2 = ease(clamp01((t - base) / 520));
      title.style.opacity = a2;
      title.style.transform = 'scale(' + (0.94 + 0.06 * a2) + ')';
    }
  }

  function tick(now) {
    if (done) { return; }
    if (!t0) { t0 = now - elapsed; }
    elapsed = now - t0;
    if (elapsed >= total) { draw(total); finish(); return; }
    draw(elapsed);
    raf = window.requestAnimationFrame(tick);
  }

  function finish() {
    if (done) { return; }
    done = true;
    window.cancelAnimationFrame(raf);
    document.removeEventListener('keydown', onKey);
    try { localStorage.setItem(KEY, VERSION); } catch (e) {}
    wrap.classList.add('is-out');
    document.body.classList.remove('splash-open');
    window.setTimeout(function () {
      if (wrap.parentNode) { wrap.parentNode.removeChild(wrap); }
    }, 420);
    if (lastFocus && lastFocus.focus && document.contains(lastFocus)) { lastFocus.focus(); }
    document.dispatchEvent(new Event('ur-splash-done'));
  }

  function onKey(e) {
    if (e.key === 'Escape') { e.preventDefault(); finish(); return; }
    if (e.key === 'Tab') { e.preventDefault(); skip.focus(); }
  }

  function begin() {
    if (started || done) { return; }
    started = true;
    raf = window.requestAnimationFrame(tick);
  }

  skip.addEventListener('click', finish);
  document.addEventListener('keydown', onKey);
  document.addEventListener('visibilitychange', function () {
    if (document.hidden) { window.cancelAnimationFrame(raf); raf = 0; }
    else if (started && !done && !raf) { t0 = 0; raf = window.requestAnimationFrame(tick); }
  });

  draw(0);
  skip.focus();
  /* start once the phone picture is decoded, so it never flashes in bare */
  if (frame.decode) {
    frame.decode().then(begin, begin);
    window.setTimeout(begin, 900);
  } else {
    frame.addEventListener('load', begin);
    frame.addEventListener('error', begin);
    window.setTimeout(begin, 900);
  }
})();

/* ---------- TOS notice on first visit ----------
   Shown once per browser. "Read the full terms" pulls the real text from
   terms.html into the same card instead of navigating, so nobody has to
   accept anything before they can read it. Bump TERMS_VERSION to ask again. */
(function () {
  'use strict';
  var TERMS_VERSION = '1';
  var KEY = 'ur-terms-ok';
  var SESSION = 'ur-terms-session';

  /* the terms page itself never gets the notice */
  if (/\/terms\.html$/.test(location.pathname)) { return; }

  var accepted = null, quiet = null;
  try { accepted = localStorage.getItem(KEY); } catch (e) {}
  try { quiet = sessionStorage.getItem(SESSION); } catch (e) {}
  if (accepted === TERMS_VERSION || quiet === TERMS_VERSION) { return; }
  if (document.querySelector('.tos')) { return; }

  /* the splash plays first on the home page; the notice waits for it to finish */
  if (document.body.classList.contains('splash-open')) {
    document.addEventListener('ur-splash-done', boot, { once: true });
    return;
  }
  boot();

  function boot() {

  var lastFocus = document.activeElement;

  var wrap = document.createElement('div');
  wrap.className = 'tos';
  wrap.setAttribute('role', 'dialog');
  wrap.setAttribute('aria-modal', 'true');
  wrap.setAttribute('aria-labelledby', 'tos-title');
  wrap.setAttribute('aria-describedby', 'tos-body');

  var card = document.createElement('div');
  card.className = 'tos-card';

  var tag = document.createElement('p');
  tag.className = 'tos-tag';
  tag.textContent = 'TOS';

  var h = document.createElement('h2');
  h.id = 'tos-title';
  h.className = 'tos-title';
  h.textContent = 'Use at your own risk.';

  var body = document.createElement('p');
  body.id = 'tos-body';
  body.className = 'tos-text';
  body.textContent = 'These guides point at third-party services. We are not affiliated with any of them, we do not run them, and we cannot guarantee anything they do. If you follow a guide and an account gets restricted, a balance disappears or a key leaks, that is not on this site. Some of these relays may also breach the official provider\u2019s terms, which can put your own account at risk.';

  var small = document.createElement('p');
  small.className = 'tos-note';
  small.textContent = 'Nothing here is legal or financial advice.';

  var more = document.createElement('div');
  more.className = 'tos-more';
  more.hidden = true;
  more.setAttribute('tabindex', '-1');

  var actions = document.createElement('div');
  actions.className = 'tos-actions';

  var agree = document.createElement('button');
  agree.type = 'button';
  agree.className = 'tos-agree';
  agree.textContent = 'I understand';

  var read = document.createElement('button');
  read.type = 'button';
  read.className = 'tos-link';
  read.setAttribute('aria-expanded', 'false');
  read.setAttribute('aria-controls', 'tos-more');
  read.textContent = 'Read the full terms';

  more.id = 'tos-more';

  actions.appendChild(agree);
  actions.appendChild(read);

  card.appendChild(tag);
  card.appendChild(h);
  card.appendChild(body);
  card.appendChild(small);
  card.appendChild(more);
  card.appendChild(actions);
  wrap.appendChild(card);
  document.body.appendChild(wrap);
  document.body.classList.add('tos-open');

  function close(record) {
    document.body.classList.remove('tos-open');
    wrap.classList.add('is-out');
    window.setTimeout(function () {
      if (wrap.parentNode) { wrap.parentNode.removeChild(wrap); }
    }, 180);
    try {
      if (record) { localStorage.setItem(KEY, TERMS_VERSION); }
      else { sessionStorage.setItem(SESSION, TERMS_VERSION); }
    } catch (e) {}
    if (lastFocus && lastFocus.focus) { lastFocus.focus(); }
  }

  agree.addEventListener('click', function () { close(true); });

  /* pull the long form in from terms.html, once */
  function expand() {
    if (more.getAttribute('data-loaded') === '1') {
      more.hidden = false;
      card.classList.add('is-expanded');
      read.textContent = 'Show less';
      read.setAttribute('aria-expanded', 'true');
      more.focus();
      return;
    }
    read.disabled = true;
    read.textContent = 'Loading\u2026';

    fetch('terms.html', { credentials: 'same-origin' })
      .then(function (r) {
        if (!r.ok) { throw new Error('HTTP ' + r.status); }
        return r.text();
      })
      .then(function (html) {
        var doc = new DOMParser().parseFromString(html, 'text/html');
        var sections = doc.querySelectorAll('main > section');
        var source = sections.length ? sections[sections.length - 1] : null;
        if (!source) { throw new Error('no content'); }
        source.querySelectorAll('.nextguide, footer').forEach(function (n) { n.remove(); });
        var holder = document.createElement('div');
        holder.className = 'tos-doc';
        while (source.firstChild) { holder.appendChild(source.firstChild); }
        more.appendChild(holder);
        more.setAttribute('data-loaded', '1');
        more.hidden = false;
        card.classList.add('is-expanded');
        read.disabled = false;
        read.textContent = 'Show less';
        read.setAttribute('aria-expanded', 'true');
        more.focus();
      })
      .catch(function () {
        /* if the fetch is blocked, fall back to the normal link */
        read.disabled = false;
        read.textContent = 'Read the full terms';
        window.location.href = 'terms.html';
      });
  }

  read.addEventListener('click', function () {
    if (read.getAttribute('aria-expanded') === 'true') {
      more.hidden = true;
      card.classList.remove('is-expanded');
      read.textContent = 'Read the full terms';
      read.setAttribute('aria-expanded', 'false');
      return;
    }
    expand();
  });

  wrap.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') { close(false); return; }
    if (e.key !== 'Tab') { return; }
    var f = wrap.querySelectorAll('button, a[href]');
    if (!f.length) { return; }
    var first = f[0], last = f[f.length - 1];
    if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
  });

  window.setTimeout(function () { agree.focus(); }, 60);
  }
})();


/* ---------- locked guides ----------
   A locked guide stays on the page: the box shakes, a short toast says why, and
   it fades after three seconds. The page itself still works for anyone who has
   the URL — this only stops the click from leaving. */
(function () {
  'use strict';

  var LOCKED = /(^|\/)gpt-in-codex\.html($|[?#])/;
  var toast = null, timer = null;

  function say(msg) {
    if (!toast) {
      toast = document.createElement('div');
      toast.className = 'toast';
      toast.setAttribute('role', 'status');
      toast.setAttribute('aria-live', 'polite');
      document.body.appendChild(toast);
    }
    toast.textContent = msg;
    toast.classList.remove('is-on');
    void toast.offsetWidth;          /* restart the entrance if it's already up */
    toast.classList.add('is-on');
    window.clearTimeout(timer);
    timer = window.setTimeout(function () { toast.classList.remove('is-on'); }, 3000);
  }

  function shake(el) {
    el.classList.remove('is-shaking');
    void el.offsetWidth;
    el.classList.add('is-shaking');
    window.setTimeout(function () { el.classList.remove('is-shaking'); }, 460);
  }

  /* the biggest thing that can take a transform: a card, else the nearest block */
  function boxOf(link) {
    var card = link.closest('.gcard, .card');
    if (card) { return card; }
    var el = link;
    while (el && el !== document.body) {
      if (window.getComputedStyle(el).display !== 'inline') { return el; }
      el = el.parentElement;
    }
    return link;
  }

  function isLocked(a) {
    return a.classList.contains('is-locked') || LOCKED.test(a.getAttribute('href') || '');
  }

  document.addEventListener('click', function (e) {
    /* a modifier-click still opens the page, for whoever wants the long note */
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) { return; }
    var link = e.target && e.target.closest ? e.target.closest('a[href]') : null;
    if (!link || !isLocked(link)) { return; }
    e.preventDefault();
    shake(boxOf(link));
    say('This guide is unavailable right now.');
  });

  document.querySelectorAll('a[href]').forEach(function (a) {
    if (isLocked(a)) { a.setAttribute('aria-disabled', 'true'); }
  });
})();
