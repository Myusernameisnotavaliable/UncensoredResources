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

/* ---------- first-visit terms notice ----------
   Shown once, remembered per browser. Built only when the visitor has not
   accepted the current version, so nobody with JavaScript off is blocked from
   reading the page. Bump TERMS_VERSION to ask everyone again. */
(function () {
  'use strict';
  var TERMS_VERSION = '1';
  var KEY = 'ur-terms-ok';
  var SESSION = 'ur-terms-session';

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
  tag.className = 'tag';
  tag.textContent = 'Before you read';

  var h = document.createElement('h2');
  h.id = 'tos-title';
  h.className = 'tos-title';
  h.textContent = 'You use this at your own risk.';

  var body = document.createElement('p');
  body.id = 'tos-body';
  body.className = 'tos-text';
  body.textContent = 'These guides point at third-party services. We are not affiliated with any of them, we do not run them, and we cannot guarantee anything they do. If you follow a guide and an account gets restricted, a balance disappears or a key leaks, that is not on this site. Some of these relays may also breach the official provider\u2019s terms, which can put your own account at risk.';

  var small = document.createElement('p');
  small.className = 'tos-note';
  small.textContent = 'Nothing here is legal or financial advice.';

  var actions = document.createElement('div');
  actions.className = 'tos-actions';

  var agree = document.createElement('button');
  agree.type = 'button';
  agree.className = 'tos-agree';
  agree.textContent = 'I understand';

  var read = document.createElement('a');
  read.className = 'tos-link';
  read.href = 'terms.html';
  read.textContent = 'Read the full terms';

  actions.appendChild(agree);
  actions.appendChild(read);

  card.appendChild(tag);
  card.appendChild(h);
  card.appendChild(body);
  card.appendChild(small);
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

  wrap.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') { close(false); return; }
    if (e.key !== 'Tab') { return; }
    /* keep focus inside the notice while it is up */
    var f = wrap.querySelectorAll('button, a[href]');
    if (!f.length) { return; }
    var first = f[0], last = f[f.length - 1];
    if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
  });

  window.setTimeout(function () { agree.focus(); }, 60);
})();
