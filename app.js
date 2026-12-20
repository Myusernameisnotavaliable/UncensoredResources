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
