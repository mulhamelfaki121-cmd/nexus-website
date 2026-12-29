/* Theme: dark or light, chosen by the visitor, revealed with a circular wipe.
 *
 * The switch is not a repaint: the new theme grows as a circle from the button the
 * visitor pressed, in both directions, so the eye follows where the change came from.
 * Where the browser cannot do a view transition, or where the visitor asked for less
 * motion, the theme still changes, at once and without a circle.
 */
(function () {
  var KEY = 'nexus-theme';

  function stored() {
    try {
      var v = localStorage.getItem(KEY);
      return v === 'light' || v === 'dark' ? v : null;
    } catch (e) { return null; }
  }

  function system() {
    try { return matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark'; }
    catch (e) { return 'dark'; }
  }

  function current() {
    return document.documentElement.getAttribute('data-theme') === 'light' ? 'light' : 'dark';
  }

  function reduced() {
    try { return matchMedia('(prefers-reduced-motion: reduce)').matches; }
    catch (e) { return false; }
  }

  function paint(next, persist) {
    document.documentElement.setAttribute('data-theme', next);
    document.documentElement.style.colorScheme = next;
    if (persist !== false) {
      try { localStorage.setItem(KEY, next); } catch (e) { /* a blocked store is not a failure */ }
    }
  }

  function wipe(next, btn, after) {
    next = next === 'light' ? 'light' : 'dark';
    var done = function () { if (typeof after === 'function') after(); };
    if (reduced() || typeof document.startViewTransition !== 'function') {
      paint(next); done(); return;
    }
    var r = (btn && btn.getBoundingClientRect)
      ? btn.getBoundingClientRect()
      : { left: window.innerWidth - 56, top: 24, width: 0, height: 0 };
    var x = Math.round(r.left + r.width / 2);
    var y = Math.round(r.top + r.height / 2);
    var radius = Math.ceil(Math.hypot(
      Math.max(x, window.innerWidth - x),
      Math.max(y, window.innerHeight - y)
    ));
    var t;
    try {
      t = document.startViewTransition(function () { paint(next); });
    } catch (e) { paint(next); done(); return; }
    t.ready.then(function () {
      document.documentElement.animate(
        { clipPath: ['circle(0px at ' + x + 'px ' + y + 'px)', 'circle(' + radius + 'px at ' + x + 'px ' + y + 'px)'] },
        { duration: 620, easing: 'cubic-bezier(.22, 1, .36, 1)', pseudoElement: '::view-transition-new(root)' }
      );
    }).catch(function () {});
    t.finished.then(done, done);
  }

  window.RootTheme = { current: current, set: paint, wipe: wipe, stored: stored, system: system };
})();
