/* NEXUS site — rolling numbers (sample branch).
   The NumberFlow effect without React: every digit gets its own column and
   slides to its value when the card comes into view. ~4 KB, no dependencies.
   Reads the site's motion switch and prefers-reduced-motion. */
(function () {
  'use strict';
  var AR = ['٠', '١', '٢', '٣', '٤', '٥', '٦', '٧', '٨', '٩'];
  var EN = ['0', '1', '2', '3', '4', '5', '6', '7', '8', '9'];
  var done = new WeakSet();

  function reduced() {
    return document.documentElement.classList.contains('reduced-motion') ||
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  }

  function digitsFor(lang) { return lang === 'ar' ? AR : EN; }

  /* One digit cell: a window over a column of 0-9. */
  function cell(digit, set) {
    var win = document.createElement('span');
    win.className = 'ui-d';
    var col = document.createElement('span');
    col.className = 'ui-col';
    for (var i = 0; i < 10; i++) {
      var s = document.createElement('span');
      s.textContent = set[i];
      col.appendChild(s);
    }
    win.appendChild(col);
    win.setAttribute('aria-hidden', 'true');
    win.setAttribute('data-to', String(digit));
    return win;
  }

  function build(run, lang) {
    var set = digitsFor(lang);
    var wrap = document.createElement('span');
    wrap.className = 'ui-num';
    wrap.setAttribute('aria-label', run);
    wrap.setAttribute('role', 'text');
    for (var i = 0; i < run.length; i++) {
      var ch = run.charAt(i);
      if (/\d/.test(ch)) wrap.appendChild(cell(Number(ch), set));
      else {
        var sep = document.createElement('span');
        sep.className = 'ui-sep';
        sep.textContent = ch;
        wrap.appendChild(sep);
      }
    }
    return wrap;
  }

  function roll(strip, delay) {
    strip.querySelectorAll('.ui-d').forEach(function (win, i) {
      var to = Number(win.getAttribute('data-to'));
      var col = win.firstChild;
      setTimeout(function () {
        col.style.transform = 'translateY(-' + to + 'em)';
      }, delay + i * 45);
    });
  }

  function enhance(strip, lang) {
    if (done.has(strip)) return;
    var text = strip.textContent.trim();
    if (!/\d/.test(text) && !/[٠-٩]/.test(text)) return;
    done.add(strip);
    var source = text.replace(/[٠-٩]/g, function (d) { return String(AR.indexOf(d)); });
    var frag = document.createDocumentFragment();
    source.split(/(\d[\d,]*)/).forEach(function (part) {
      if (!part) return;
      if (/^\d[\d,]*$/.test(part)) frag.appendChild(build(part, lang));
      else frag.appendChild(document.createTextNode(part));
    });
    var line = document.createElement('span');
    line.className = 'ui-strip';
    line.appendChild(frag);
    strip.textContent = '';
    strip.appendChild(line);
    if (reduced()) {
      strip.querySelectorAll('.ui-col').forEach(function (col) {
        col.style.transition = 'none';
        col.style.transform = 'translateY(-' + col.parentNode.getAttribute('data-to') + 'em)';
      });
      return;
    }
    var seen = false;
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (!e.isIntersecting || seen) return;
        seen = true;
        io.disconnect();
        roll(strip, 120);
      });
    }, { threshold: 0.4 });
    io.observe(strip);
  }

  function scan() {
    var lang = document.documentElement.getAttribute('lang') === 'ar' ? 'ar' : 'en';
    document.querySelectorAll('.pg-package-value').forEach(function (strip) {
      enhance(strip, lang);
    });
  }

  function boot() {
    scan();
    /* The page redraws its cards on a language switch; watch and re-apply. */
    var grid = document.getElementById('tier-grid');
    if (!grid) return;
    var queued = false;
    new MutationObserver(function () {
      if (queued) return;
      queued = true;
      requestAnimationFrame(function () { queued = false; scan(); });
    }).observe(grid, { childList: true });
  }

  if (document.readyState === 'complete') boot();
  else window.addEventListener('load', function () { setTimeout(boot, 60); });
})();
