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


/* ---------- home intro ----------
   Reference: Open UI 096, Apple's HomeView showcase — one tile fills the frame
   and scrolling scrubs it down into a grid while the rest arrive around it.
   Original here: the tile is the site's own mark and the grid is the provider
   marks the guides cover. The finished grid is the resting state, so no script,
   reduced motion, a skip or a landing with a hash all leave a readable page.

   One number drives it, p (0 at the top of the section, 1 at the end of it),
   taken straight from the scroll position. Nothing runs on a timer, so scrolling
   back up plays it in reverse and stopping is just not scrolling. */
(function () {
  'use strict';

  var sec = document.getElementById('intro');
  if (!sec) { return; }

  var stage = sec.querySelector('.intro-stage');
  var deck = sec.querySelector('.intro-deck');
  var tiles = [].slice.call(deck.querySelectorAll('.itile'));
  var lead = deck.querySelector('.itile--lead');
  var hint = sec.querySelector('.intro-hint');
  var skip = sec.querySelector('.intro-skip');
  var mq = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : null;

  var geo = null, raf = 0, on = false;

  function still() { return !!(mq && mq.matches); }
  function clamp01(v) { return v < 0 ? 0 : v > 1 ? 1 : v; }
  function ease(t) { return 1 - Math.pow(1 - t, 3); }   /* decelerate: quick out, soft stop */

  /* where each tile sits in the grid, and how big the lead has to be to stand
     in for the whole frame at p = 0 */
  function measure() {
    /* the sticky stage has to sit under the header, not behind it */
    var head = document.querySelector('.top');
    sec.style.setProperty('--head', (head ? head.offsetHeight : 0) + 'px');
    var size = lead.offsetWidth || 1;
    var target = Math.min(window.innerWidth * 0.84, window.innerHeight * 0.74);
    var cx = deck.clientWidth / 2, cy = deck.clientHeight / 2;
    geo = { s0: target / size, rest: [] };
    tiles.forEach(function (t, i) {
      if (t === lead) { return; }
      geo.rest.push({
        el: t,
        dx: (cx - (t.offsetLeft + t.offsetWidth / 2)) * 0.34,
        dy: (cy - (t.offsetTop + t.offsetHeight / 2)) * 0.34,
        at: 0.4 + i * 0.018            /* a small sweep rather than all at once */
      });
    });
  }

  function draw(p) {
    if (lead) {
      var a = ease(clamp01(p / 0.68));
      lead.style.transform = a >= 1 ? '' : 'scale(' + (geo.s0 + (1 - geo.s0) * a) + ')';
    }
    geo.rest.forEach(function (t) {
      var a = ease(clamp01((p - t.at) / 0.42));
      if (a >= 1) { t.el.style.opacity = ''; t.el.style.transform = ''; return; }
      t.el.style.opacity = a;
      t.el.style.transform = 'translate(' + (t.dx * (1 - a)) + 'px,' + (t.dy * (1 - a)) + 'px) scale(' + (0.8 + 0.2 * a) + ')';
    });
    if (hint) { hint.style.opacity = 1 - clamp01(p / 0.12); }
  }

  function update() {
    if (!on || !geo) { return; }
    var r = sec.getBoundingClientRect();
    var room = sec.offsetHeight - stage.offsetHeight;      /* the scroll spent pinned */
    draw(clamp01(room > 0 ? -r.top / room : 1));
  }

  function onScroll() {
    if (raf) { return; }
    raf = window.requestAnimationFrame(function () { raf = 0; update(); });
  }

  function onResize() {
    if (!on) { return; }
    measure();
    update();
  }

  /* jump past the intro altogether — also what Escape does while it's on screen */
  function leave() {
    var y = sec.getBoundingClientRect().top + window.pageYOffset + sec.offsetHeight;
    if (!still() && window.scrollTo) {
      try { window.scrollTo({ top: y, behavior: 'smooth' }); return; } catch (e) {}
    }
    window.scrollTo(0, y);
  }

  function start() {
    if (on || still()) { return; }
    on = true;
    sec.classList.add('intro--live');
    measure();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onResize, { passive: true });
    update();
  }

  function stop() {
    on = false;
    sec.classList.remove('intro--live');
    window.removeEventListener('scroll', onScroll);
    window.removeEventListener('resize', onResize);
    tiles.forEach(function (t) { t.style.transform = ''; t.style.opacity = ''; });
    if (lead) { lead.style.transform = ''; }
    if (hint) { hint.style.opacity = ''; }
    geo = null;
  }

  if (skip) { skip.addEventListener('click', leave); }

  document.addEventListener('keydown', function (e) {
    if (e.key !== 'Escape' || !on) { return; }
    if (document.body.classList.contains('tos-open')) { return; }
    var r = sec.getBoundingClientRect();
    if (r.top <= 0 && r.bottom >= window.innerHeight) { leave(); }
  });

  if (mq && mq.addEventListener) {
    mq.addEventListener('change', function () { if (still()) { stop(); } else { start(); } });
  }
  /* back/forward cache: the page returns as it was, so measure again */
  window.addEventListener('pageshow', function () { if (on) { measure(); update(); } });
  document.addEventListener('visibilitychange', function () { if (!document.hidden) { update(); } });

  start();
})();
