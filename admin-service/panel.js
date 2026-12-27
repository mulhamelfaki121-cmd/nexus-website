
'use strict';
var SITE = 'https://nexus-technology.onrender.com';
var csrf = null, chosen = null, rows = [];
function $(id) { return document.getElementById(id); }
function toast(m) { var t = $('toast'); t.textContent = m; t.classList.add('show'); clearTimeout(toast._t); toast._t = setTimeout(function () { t.classList.remove('show'); }, 2600); }
function human(n) { if (n < 1024) return n + ' B'; if (n < 1048576) return (n / 1024).toFixed(1) + ' KB'; return (n / 1048576).toFixed(1) + ' MB'; }
var MSG = {
  no_token: 'لم يُضبط مفتاح المستودع في إعدادات الخدمة.', github_token_rejected: 'المفتاح مرفوض أو منتهٍ. استبدله في إعدادات الخدمة.',
  github_token_forbidden: 'المفتاح لا يملك صلاحية الكتابة على المستودع.', no_password: 'لم تُضبط كلمة المرور في إعدادات الخدمة.',
  bad_password: 'كلمة المرور غير صحيحة.', locked: 'محاولات كثيرة. انتظر ربع ساعة.', not_signed_in: 'انتهت الجلسة. أعد الدخول.',
  too_large: 'الملف أكبر من حد الرفع.', server_error: 'خطأ في الخدمة. أعد المحاولة.'
};
function msg(code) { return MSG[code] || ('تعذّر إتمام الطلب: ' + code); }
function api(path, opts) {
  opts = opts || {}; opts.credentials = 'same-origin';
  opts.headers = Object.assign({}, opts.headers || {});
  if (csrf && opts.method && opts.method !== 'GET') opts.headers['X-CSRF'] = csrf;
  return fetch(path, opts).then(function (r) {
    return r.text().then(function (t) {
      var d = null; try { d = t ? JSON.parse(t) : null; } catch (e) {}
      if (!r.ok) { var c = (d && d.error) || ('http_' + r.status); if (r.status === 401 && c === 'not_signed_in') showLogin(); throw new Error(c); }
      return d;
    });
  });
}
function showLogin() { csrf = null; $('view-login').classList.remove('hidden'); $('view-panel').classList.add('hidden'); $('out').classList.add('hidden'); }
function showPanel() { $('view-login').classList.add('hidden'); $('view-panel').classList.remove('hidden'); $('out').classList.remove('hidden'); }

$('go').onclick = function () {
  $('err').textContent = '';
  api('/api/login', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ password: $('pass').value }) })
    .then(function (d) { csrf = d.csrf; $('pass').value = ''; showPanel(); load(); })
    .catch(function (e) { $('err').textContent = msg(e.message); });
};
$('pass').addEventListener('keydown', function (e) { if (e.key === 'Enter') $('go').click(); });
$('out').onclick = function () { api('/api/logout', { method: 'POST' }).then(showLogin).catch(showLogin); };
$('refresh').onclick = function () { load(); };

function load() {
  $('err2').textContent = '';
  api('/api/state').then(function (d) {
    csrf = d.csrf; rows = d.files || [];
    $('who').textContent = 'المستودع: ' + d.repo + ' — الفرع: ' + d.branch;
    paint();
  }).catch(function (e) { $('err2').textContent = msg(e.message); });
}
function paint() {
  var body = $('rows'); body.innerHTML = '';
  $('count').textContent = rows.length;
  if (!rows.length) { body.innerHTML = '<tr><td colspan="4" style="color:#8FA9BC">لا ملفات بعد.</td></tr>'; return; }
  rows.slice().sort(function (a, b) { return a.name.localeCompare(b.name); }).forEach(function (f) {
    var tr = document.createElement('tr');
    var c0 = document.createElement('td'); c0.className = 'name mono'; c0.textContent = f.name;
    var sel = document.createElement('select'); sel.style.marginTop = '6px'; sel.style.fontSize = '11px'; sel.style.padding = '3px 6px';
    [['business-retail', 'NEXUS Business & Retail'], ['erp', 'NEXUS ERP'], ['hotel', 'NEXUS Hotel'], ['companies', 'NEXUS Companies'], ['organization', 'NEXUS Organizations'], ['', 'بدون صفحة']].forEach(function (o) {
      var op = document.createElement('option'); op.value = o[0]; op.textContent = o[1]; sel.appendChild(op);
    });
    sel.value = f.product || '';
    sel.onchange = function () {
      api('/api/product', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ name: f.name, product: sel.value }) })
        .then(function () { toast('حُفظت الصفحة.'); load(); }).catch(function (e) { $('err2').textContent = msg(e.message); });
    };
    c0.appendChild(sel);
    var c1 = document.createElement('td'); c1.textContent = human(f.size);
    var c2 = document.createElement('td'); c2.className = 'mono'; c2.textContent = f.sha;
    var c3 = document.createElement('td'); c3.className = 'row';
    var url = SITE + '/downloads/' + encodeURIComponent(f.name);
    var a = document.createElement('a'); a.className = 'btn'; a.href = url; a.target = '_blank'; a.rel = 'noopener'; a.textContent = 'فتح';
    var b = document.createElement('button'); b.type = 'button'; b.className = 'btn'; b.textContent = 'نسخ الرابط';
    b.onclick = function () { navigator.clipboard.writeText(url).then(function () { toast('تم نسخ الرابط'); }, function () { window.prompt('الرابط', url); }); };
    var d = document.createElement('button'); d.type = 'button'; d.className = 'btn btn-danger'; d.textContent = 'حذف';
    d.onclick = function () {
      if (!confirm('أحذف هذا الملف من المستودع؟ سيختفي من الموقع بعد النشر.')) return;
      api('/api/file?name=' + encodeURIComponent(f.name), { method: 'DELETE' }).then(function () { toast('حُذف الملف.'); load(); }).catch(function (e) { $('err2').textContent = msg(e.message); });
    };
    c3.appendChild(a); c3.appendChild(b); c3.appendChild(d);
    tr.appendChild(c0); tr.appendChild(c1); tr.appendChild(c2); tr.appendChild(c3);
    body.appendChild(tr);
  });
}
function pick(f) { chosen = f; $('upfile').textContent = f ? f.name + ' — ' + human(f.size) : ''; $('up').disabled = !f; }
$('drop').onclick = function () { $('file').click(); };
$('drop').addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') $('file').click(); });
$('file').onchange = function () { pick($('file').files[0] || null); };
['dragenter', 'dragover'].forEach(function (ev) { $('drop').addEventListener(ev, function (e) { e.preventDefault(); $('drop').classList.add('hot'); }); });
['dragleave', 'drop'].forEach(function (ev) { $('drop').addEventListener(ev, function (e) { e.preventDefault(); $('drop').classList.remove('hot'); }); });
$('drop').addEventListener('drop', function (e) { if (e.dataTransfer.files[0]) pick(e.dataTransfer.files[0]); });

$('up').onclick = function () {
  if (!chosen) return;
  $('upok').textContent = ''; $('uperr').textContent = ''; $('up').disabled = true; $('bar').style.width = '0%';
  var prod = $('prod').value;
  var xhr = new XMLHttpRequest();
  xhr.open('POST', '/api/upload?product=' + encodeURIComponent(prod));
  xhr.setRequestHeader('X-CSRF', csrf);
  xhr.setRequestHeader('X-Filename', encodeURIComponent(chosen.name));
  xhr.setRequestHeader('Content-Type', 'application/octet-stream');
  xhr.upload.onprogress = function (ev) { if (ev.lengthComputable) $('bar').style.width = Math.round(ev.loaded / ev.total * 100) + '%'; };
  xhr.onload = function () {
    $('up').disabled = false;
    if (xhr.status >= 200 && xhr.status < 300) {
      $('bar').style.width = '100%';
      $('upok').textContent = 'وصل الملف ونُشر. صار على الموقع بعد دقيقة أو دقيقتين: ' + SITE + '/downloads/' + encodeURIComponent(chosen.name);
      pick(null); $('file').value = ''; load();
    } else {
      var c = 'server_error'; try { c = JSON.parse(xhr.responseText).error || c; } catch (e) {}
      $('uperr').textContent = msg(c);
    }
  };
  xhr.onerror = function () { $('up').disabled = false; $('uperr').textContent = msg('server_error'); };
  xhr.send(chosen);
};

api('/api/state').then(function (d) { csrf = d.csrf; rows = d.files || []; $('who').textContent = 'المستودع: ' + d.repo + ' — الفرع: ' + d.branch; showPanel(); paint(); })
  .catch(function () { showLogin(); });
