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

    /* Changing theme is a circular reveal that opens out of the button. Where the
       View Transitions API is missing (or motion is reduced) it's a plain swap —
       or, with motion allowed, a short colour cross-fade. */
    var slower = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : null;
    var still = function () { return !!(slower && slower.matches); };
    var remember = function (t) { try { localStorage.setItem('ur-theme', t); } catch (e) {} };

    function crossFade() {
      root.classList.add('theme-fade');
      window.setTimeout(function () { root.classList.remove('theme-fade'); }, 460);
    }

    function switchTheme(next) {
      if (still()) { applyTheme(next); remember(next); return; }

      if (typeof document.startViewTransition !== 'function') {
        crossFade();
        applyTheme(next);
        remember(next);
        return;
      }

      var r = tbtn.getBoundingClientRect();
      var x = r.left + r.width / 2;
      var y = r.top + r.height / 2;
      /* far enough to cover the corner furthest from the button */
      var far = Math.hypot(Math.max(x, window.innerWidth - x), Math.max(y, window.innerHeight - y));

      var vt = document.startViewTransition(function () { applyTheme(next); remember(next); });
      vt.ready.then(function () {
        root.animate(
          { clipPath: ['circle(0px at ' + x + 'px ' + y + 'px)', 'circle(' + far + 'px at ' + x + 'px ' + y + 'px)'] },
          { duration: 520, easing: 'cubic-bezier(.4,0,.2,1)', pseudoElement: '::view-transition-new(root)' }
        );
      });
    }

    tbtn.addEventListener('click', function () {
      var now = root.getAttribute('data-theme');
      var next = now === 'dark' ? 'light' : now === 'light' ? 'dark' : (sysDark() ? 'light' : 'dark');
      switchTheme(next);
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
})();


/* ---------- locked guides ----------
   A locked guide stays on the page: the box shakes, a short toast says why, and
   it fades after three seconds. The page itself still works for anyone who has
   the URL — this only stops the click from leaving. */
(function () {
  'use strict';

  var LOCKED = /(^|\/)xingchi\.html($|[?#])/;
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
