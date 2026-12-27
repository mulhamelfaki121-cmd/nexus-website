/* Program download for this product, read from downloads/manifest.json */
(function () {
  var SLUG = 'organization';
  var TXT = {
    en: { title: 'Download the program', lead: 'Install it on the computer. This is the current release.', dl: 'Download' },
    ar: { title: 'تحميل البرنامج', lead: 'ثبّته على الجهاز. هذا هو الإصدار الحالي.', dl: 'تحميل' }
  };
  function lang() { return document.documentElement.getAttribute('lang') === 'ar' ? 'ar' : 'en'; }
  function paint() {
    var sec = document.getElementById('program');
    var box = document.getElementById('program-list');
    if (!sec || !box) return;
    var tx = TXT[lang()];
    document.getElementById('program-title').textContent = tx.title;
    document.getElementById('program-lead').textContent = tx.lead;
    fetch('downloads/manifest.json?t=' + Date.now(), { cache: 'no-store' })
      .then(function (r) { return r.ok ? r.json() : null; })
      .then(function (doc) {
        var files = ((doc && doc.files) || []).filter(function (f) { return (f.product || '') === SLUG; });
        if (!files.length) { sec.classList.add('pg-hidden'); box.innerHTML = ''; return; }
        box.innerHTML = '';
        files.forEach(function (f) {
          var row = document.createElement('div');
          row.className = 'pg-guide-row';
          var label = document.createElement('span');
          label.textContent = f.name;
          if (f.sha256) {
            var hs = document.createElement('span');
            hs.style.display = 'block';
            hs.style.fontSize = '11px';
            hs.style.fontFamily = 'ui-monospace,Menlo,Consolas,monospace';
            hs.style.wordBreak = 'break-all';
            hs.style.color = '#8FA9BC';
            hs.textContent = 'SHA-256: ' + f.sha256;
            label.appendChild(hs);
          }
          var meta = document.createElement('span');
          meta.className = 'pg-muted';
          meta.style.fontSize = '12px';
          meta.style.marginInlineStart = 'auto';
          meta.textContent = f.size ? (f.size / 1048576).toFixed(1) + ' MB' : '';
          var a = document.createElement('a');
          a.className = 'pg-btn pg-primary';
          a.href = 'downloads/' + encodeURIComponent(f.name);
          a.setAttribute('download', f.name);
          a.textContent = tx.dl;
          row.appendChild(label); row.appendChild(meta); row.appendChild(a);
          box.appendChild(row);
        });
        sec.classList.remove('pg-hidden');
      })
      .catch(function () {});
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', paint); else paint();
  new MutationObserver(function () {
    if (lang() !== paint._last) { paint._last = lang(); paint(); }
  }).observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });
  paint._last = lang();
})();
