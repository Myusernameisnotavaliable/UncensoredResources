/* applied in <head> before first paint, so a saved dark theme never flashes white.
   Kept as a separate file rather than inline so the site can run a strict CSP
   with no 'unsafe-inline' for scripts. */
(function () {
  try {
    var t = localStorage.getItem('ur-theme');
    if (t) { document.documentElement.setAttribute('data-theme', t); }
  } catch (e) {}
})();
