/* ==================================================================
   ROOT Software — on-site assistant (static Q&A, no server, no API key)
   ================================================================== */
(function () {
  'use strict';

  var WA = '249913108088';
  var EMAIL = 'nexus.tech.pos.sd@gmail.com';
  var PRODUCT_LINKS = [
    { name: 'Nexus Retail', href: 'product-business-retail.html' },
    { name: 'Nexus Companies', href: 'product-companies.html' },
    { name: 'Nexus Hotel', href: 'product-hotel.html' },
    { name: 'Nexus Organizations', href: 'product-organization.html' },
    { name: 'Nexus ERP', href: 'product-erp.html' }
  ];

  var TEXT = {
    en: {
      open: 'Chat with ROOT Software',
      title: 'ROOT Software Assistant',
      subtitle: 'Answers from a fixed list of questions.',
      placeholder: 'Write your question…',
      send: 'Send',
      wa: 'Talk to us on WhatsApp',
      chipProducts: 'Products',
      chipPackages: 'Packages',
      chipBuy: 'How to buy',
      chipSupport: 'Support',
      greet: 'Welcome to ROOT Software. Ask about Nexus products, packages, buying or support.',
      products: "We build five business systems:\n• Nexus Retail — shops and small businesses\n• Nexus Companies — trading and service companies\n• Nexus Hotel — hotels and furnished apartments\n• Nexus Factories — factories and production workshops\n• Nexus Organizations — organizations and associations\n• Nexus ERP — finance, stock and purchasing in one system\nThe other four products offer Lite, Pro and Max.",
      packages: "The other four products offer Lite, Pro and Max:\n• Lite — one branch or one shop with a small team.\n• Pro — several branches, more users, transfers between branches and staff permissions.\n• Max — high daily volume, many branches, detailed reports and priority support.\nUse “Which package fits you?” on the other four product pages for a suggestion in three questions.",
      price: "Price is on request. Tell us which product you want and, if it has editions, which package. We will send the quote.",
      buy: "Buying steps: choose the product and a package if it has editions, send the order request from the product page, then we confirm the licence after the bank transfer and send it to your email. There is no online payment on this site.",
      offline: 'Yes. The local installation runs on your own computer inside the shop and keeps working without internet. The cloud option needs internet.',
      languages: 'The system and this site work in Arabic and English, with full right-to-left support for Arabic.',
      support: 'Support is available on WhatsApp and email. Write to us and we reply with the steps, or with a remote session when needed.',
      who: 'ROOT Software builds business management systems: sales, accounts, stock, reservations and reports in one system. Contact: ' + EMAIL,
      fallback: 'Sorry, I did not understand that question. A person can answer you directly on WhatsApp.',
      contact: 'You can reach us on WhatsApp at +249 913 108 088, or by email at ' + EMAIL + '.'
    },
    ar: {
      open: 'تحدّث مع ROOT Software',
      title: 'مساعد ROOT Software',
      subtitle: 'يجيب من قائمة أسئلة ثابتة.',
      placeholder: 'اكتب سؤالك…',
      send: 'إرسال',
      wa: 'تواصل معنا على واتساب',
      chipProducts: 'المنتجات',
      chipPackages: 'الباقات',
      chipBuy: 'الشراء',
      chipSupport: 'الدعم',
      greet: 'مرحباً بك في ROOT Software. اسأل عن منتجات Nexus والباقات والشراء والدعم.',
      products: "نبني خمسة أنظمة أعمال:\n• Nexus Retail — للمحلات والأعمال الصغيرة\n• Nexus Companies — للشركات التجارية والخدمية\n• Nexus Hotel — للفنادق والشقق المفروشة\n• Nexus Organizations — للمنظمات والجمعيات\n• Nexus ERP — المالية والمخزون والمشتريات في نظام واحد\nالأنظمة الأربعة الأخرى تتوفر بباقات Lite وPro وMax.",
      packages: "تتوفر باقات Lite وPro وMax للأنظمة الأربعة الأخرى:\n• Lite — فرع أو محل واحد بفريق صغير.\n• Pro — عدة فروع ومستخدمون أكثر وتحويل مخزون بين الفروع وصلاحيات للموظفين.\n• Max — حركة يومية عالية وفروع كثيرة وتقارير مفصّلة ودعم بأولوية.\nاستخدم «أي باقة تناسبك؟» في صفحات المنتجات الأربعة الأخرى لتحصل على اقتراح من ثلاثة أسئلة.",
      price: "السعر عند الطلب. أخبرنا بالنظام الذي تريده، وبالباقة إذا كان له عدة باقات، ونرسل لك عرض السعر.",
      buy: "خطوات الشراء: اختر النظام والباقة إن كان له باقات متعددة، وأرسل طلبك من صفحة المنتج، ثم نؤكد الترخيص بعد التحويل البنكي ونرسله إلى بريدك. لا يوجد دفع إلكتروني في هذا الموقع.",
      offline: 'نعم. النسخة المحلية تعمل على جهازك داخل المحل بلا إنترنت. النسخة السحابية تحتاج إنترنت.',
      languages: 'النظام وهذا الموقع يعملان بالعربي والإنجليزي، مع دعم كامل للاتجاه من اليمين إلى اليسار.',
      support: 'الدعم متاح على واتساب والبريد. اكتب لنا ونرد بالخطوات، أو بجلسة عن بُعد عند الحاجة.',
      who: 'ROOT Software تبني أنظمة إدارة الأعمال: المبيعات والحسابات والمخزون والحجوزات والتقارير في نظام واحد. للتواصل: ' + EMAIL,
      fallback: 'عذراً، لم أفهم السؤال. يمكنك التحدث مع شخص مباشرة على واتساب.',
      contact: 'تواصل معنا على واتساب +249 913 108 088، أو بالبريد ' + EMAIL + '.'
    }
  };

  var RULES = [
    { key: 'products', words: ['product', 'products', 'system', 'systems', 'retail', 'hotel', 'erp', 'organization', 'companies', 'factories', 'منتج', 'منتجات', 'نظام', 'أنظمة', 'تجزئة', 'فندق', 'منظمة', 'شركات'] },
    { key: 'packages', words: ['package', 'packages', 'lite', 'pro', 'max', 'tier', 'edition', 'باقة', 'باقات', 'نسخة', 'لايت', 'برو', 'ماكس'] },
    { key: 'price', words: ['price', 'cost', 'how much', 'quote', 'سعر', 'كم', 'تكلفة', 'عرض سعر'] },
    { key: 'buy', words: ['buy', 'purchase', 'order', 'subscribe', 'payment', 'pay', 'شراء', 'أشتري', 'طلب', 'دفع', 'تحويل', 'اشتراك'] },
    { key: 'offline', words: ['offline', 'internet', 'local', 'without net', 'إنترنت', 'انترنت', 'محلي', 'بدون نت', 'أوفلاين'] },
    { key: 'languages', words: ['language', 'arabic', 'english', 'rtl', 'لغة', 'عربي', 'انجليزي', 'إنجليزي'] },
    { key: 'support', words: ['support', 'help', 'problem', 'issue', 'training', 'دعم', 'مساعدة', 'مشكلة', 'تدريب'] },
    { key: 'contact', words: ['contact', 'whatsapp', 'email', 'phone', 'تواصل', 'واتساب', 'بريد', 'جوال', 'رقم'] },
    { key: 'who', words: ['who are you', 'about', 'nexus', 'company', 'من أنتم', 'من انتم', 'عن الشركة', 'نيكسوس'] }
  ];

  function lang() {
    return document.documentElement.getAttribute('lang') === 'ar' ? 'ar' : 'en';
  }
  function tx() { return TEXT[lang()]; }

  function waLink(text) {
    return 'https://wa.me/' + WA + '?text=' + encodeURIComponent(text || tx().greet);
  }

  var css = ''
    + '.nx-bot-launch{position:fixed;inset-inline-end:20px;bottom:20px;z-index:80;display:inline-flex;align-items:center;gap:8px;padding:12px 16px;border-radius:999px;border:1px solid rgba(0,213,255,.45);background:linear-gradient(135deg,#087CFF,#00D5FF);color:#04101F;font:600 13px/1 Inter,Cairo,sans-serif;box-shadow:0 12px 30px rgba(0,0,0,.35);cursor:pointer}'
    + '.nx-bot-launch:hover{filter:brightness(1.06)}'
    + '.nx-bot{position:fixed;inset-inline-end:20px;bottom:20px;z-index:81;width:min(360px,calc(100vw - 32px));max-height:min(560px,calc(100vh - 40px));display:none;flex-direction:column;border-radius:18px;overflow:hidden;border:1px solid rgba(139,234,255,.28);background:#071A35;color:#EAF8FF;font:14px/1.5 Inter,Cairo,sans-serif;box-shadow:0 24px 60px rgba(0,0,0,.5)}'
    + '.nx-bot.is-open{display:flex}'
    + '.nx-bot-head{display:flex;align-items:center;justify-content:space-between;gap:10px;padding:12px 14px;background:linear-gradient(135deg,rgba(8,124,255,.35),rgba(0,213,255,.18));border-bottom:1px solid rgba(139,234,255,.2)}'
    + '.nx-bot-title{font-weight:700;font-size:14px}'
    + '.nx-bot-sub{font-size:11px;opacity:.75}'
    + '.nx-bot-close{background:none;border:none;color:inherit;font-size:20px;line-height:1;cursor:pointer;padding:2px 6px}'
    + '.nx-bot-body{flex:1;overflow-y:auto;padding:12px;display:flex;flex-direction:column;gap:10px}'
    + '.nx-msg{max-width:88%;padding:9px 12px;border-radius:14px;white-space:pre-line;font-size:13px}'
    + '.nx-msg.bot{background:rgba(139,234,255,.1);border:1px solid rgba(139,234,255,.18);align-self:flex-start}'
    + '.nx-msg.user{background:rgba(8,124,255,.32);align-self:flex-end}'
    + '.nx-wa{display:inline-flex;align-items:center;gap:6px;margin-top:6px;padding:7px 11px;border-radius:10px;background:linear-gradient(135deg,#087CFF,#00D5FF);color:#04101F;font-weight:700;font-size:12px;text-decoration:none}'
    + '.nx-chips{display:flex;flex-wrap:wrap;gap:6px;padding:0 12px 10px}'
    + '.nx-chip{padding:6px 10px;border-radius:999px;border:1px solid rgba(139,234,255,.3);background:rgba(139,234,255,.06);color:#8BEAFF;font-size:12px;cursor:pointer}'
    + '.nx-chip:hover{background:rgba(0,213,255,.16);color:#EAF8FF}'
    + '.nx-bot-form{display:flex;gap:6px;padding:10px 12px;border-top:1px solid rgba(139,234,255,.18)}'
    + '.nx-bot-input{flex:1;padding:9px 11px;border-radius:10px;border:1px solid rgba(139,234,255,.25);background:rgba(5,11,24,.6);color:inherit;font-size:13px}'
    + '.nx-bot-send{padding:9px 13px;border-radius:10px;border:none;background:#00D5FF;color:#04101F;font-weight:700;font-size:12px;cursor:pointer}'
    + 'html[data-theme="light"] .nx-bot{background:linear-gradient(138deg,rgba(255,255,255,.91),rgba(245,250,255,.84) 52%,rgba(236,246,255,.9));color:#0B1B33;border-color:rgba(11,107,213,.2);backdrop-filter:blur(18px) saturate(125%);-webkit-backdrop-filter:blur(18px) saturate(125%);box-shadow:0 24px 60px rgba(11,40,80,.2),inset 0 1px 0 rgba(255,255,255,.9)}'
    + 'html[data-theme="light"] .nx-bot-head{background:linear-gradient(135deg,rgba(10,99,200,.14),rgba(0,184,238,.1));border-bottom-color:rgba(11,107,213,.18)}'
    + 'html[data-theme="light"] .nx-msg.bot{background:rgba(255,255,255,.72);border-color:rgba(11,107,213,.17);color:#0B1B33}'
    + 'html[data-theme="light"] .nx-msg.user{background:rgba(10,99,200,.13);color:#0B1B33}'
    + 'html[data-theme="light"] .nx-bot-input{background:rgba(255,255,255,.78);border-color:rgba(11,107,213,.24);color:#0B1B33;backdrop-filter:blur(10px)}'
    + 'html[data-theme="light"] .nx-chip{color:#0A5FB8;border-color:rgba(10,99,200,.3);background:rgba(255,255,255,.58)}'
    + 'html[data-theme="light"] .nx-chip:hover{color:#0B1B33;background:rgba(10,99,200,.12);border-color:rgba(10,99,200,.48)}'
    + '.nx-bot-input:focus{outline:none;border-color:#00D5FF;box-shadow:0 0 0 3px rgba(0,213,255,.14)}'
    + 'html[data-theme="light"] .nx-bot-input:focus{border-color:#0A63C8;box-shadow:0 0 0 3px rgba(10,99,200,.14)}'
    + '.nx-bot-launch:focus-visible,.nx-chip:focus-visible,.nx-bot-close:focus-visible,.nx-bot-send:focus-visible{outline:2px solid #00D5FF;outline-offset:3px}'
    + 'html[data-theme="light"] .nx-bot-launch:focus-visible,html[data-theme="light"] .nx-chip:focus-visible,html[data-theme="light"] .nx-bot-close:focus-visible,html[data-theme="light"] .nx-bot-send:focus-visible{outline-color:#0A63C8;box-shadow:0 0 0 4px rgba(10,99,200,.13)}'
    + 'html[data-theme="light"] .nx-chip:hover{color:#0B1B33;background:rgba(10,99,200,.12);border-color:rgba(10,99,200,.48)}'
    + '.nx-bot-input:focus{outline:none;border-color:#00D5FF;box-shadow:0 0 0 3px rgba(0,213,255,.14)}'
    + 'html[data-theme="light"] .nx-bot-input:focus{border-color:#0A63C8;box-shadow:0 0 0 3px rgba(10,99,200,.14)}'
    + '.nx-bot-launch:focus-visible,.nx-chip:focus-visible,.nx-bot-close:focus-visible,.nx-bot-send:focus-visible{outline:2px solid #00D5FF;outline-offset:3px}'
    + 'html[data-theme="light"] .nx-bot-launch:focus-visible,html[data-theme="light"] .nx-chip:focus-visible,html[data-theme="light"] .nx-bot-close:focus-visible,html[data-theme="light"] .nx-bot-send:focus-visible{outline-color:#0A63C8;box-shadow:0 0 0 4px rgba(10,99,200,.13)}'
    + '@media (max-width:420px){.nx-bot-launch .nx-bot-launch-label{display:none}.nx-bot-launch{padding:12px;border-radius:50%;gap:0}}';

  var style = document.createElement('style');
  style.id = 'nx-bot-styles';
  style.textContent = css;
  document.head.appendChild(style);

  var launch = document.createElement('button');
  launch.type = 'button';
  launch.className = 'nx-bot-launch';
  launch.innerHTML = '<svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"/></svg><span class="nx-bot-launch-label"></span>';

  var panel = document.createElement('section');
  panel.className = 'nx-bot';
  panel.setAttribute('role', 'dialog');
  panel.setAttribute('aria-label', 'ROOT Software assistant');
  panel.innerHTML = ''
    + '<header class="nx-bot-head"><div><div class="nx-bot-title"></div><div class="nx-bot-sub"></div></div>'
    + '<button type="button" class="nx-bot-close" aria-label="Close">×</button></header>'
    + '<div class="nx-bot-body"></div>'
    + '<div class="nx-chips"></div>'
    + '<form class="nx-bot-form"><input class="nx-bot-input" type="text" autocomplete="off" /><button class="nx-bot-send" type="submit"></button></form>';

  document.body.appendChild(launch);
  document.body.appendChild(panel);

  var body = panel.querySelector('.nx-bot-body');
  var chips = panel.querySelector('.nx-chips');
  var form = panel.querySelector('.nx-bot-form');
  var input = panel.querySelector('.nx-bot-input');
  var started = false;

  function addMsg(text, who, withWa) {
    var el = document.createElement('div');
    el.className = 'nx-msg ' + who;
    el.textContent = text;
    if (withWa) {
      var a = document.createElement('a');
      a.className = 'nx-wa';
      a.href = waLink(text);
      a.target = '_blank';
      a.rel = 'noopener noreferrer';
      a.textContent = tx().wa;
      el.appendChild(document.createElement('br'));
      el.appendChild(a);
    }
    body.appendChild(el);
    body.scrollTop = body.scrollHeight;
  }

  function answer(key) {
    var t = tx();
    if (key === 'products') {
      addMsg(t.products, 'bot', false);
      var wrap = document.createElement('div');
      wrap.className = 'nx-msg bot';
      PRODUCT_LINKS.forEach(function (p) {
        var a = document.createElement('a');
        a.href = p.href;
        a.textContent = p.name;
        a.style.cssText = 'display:block;color:#00D5FF;text-decoration:underline;margin:2px 0';
        wrap.appendChild(a);
      });
      body.appendChild(wrap);
      body.scrollTop = body.scrollHeight;
      addMsg(t.price, 'bot', true);
      return;
    }
    var map = {
      packages: t.packages,
      price: t.price,
      buy: t.buy,
      offline: t.offline,
      languages: t.languages,
      support: t.support,
      contact: t.contact,
      who: t.who
    };
    addMsg(map[key] || t.fallback, 'bot', true);
  }

  function normalise(s) {
    return s.toLowerCase().replace(/[إأآ]/g, 'ا').replace(/[ىي]/g, 'ي').replace(/ة/g, 'ه').replace(/[^\p{L}\p{N}\s]/gu, ' ');
  }

  function classify(q) {
    var n = normalise(q);
    for (var i = 0; i < RULES.length; i += 1) {
      var rule = RULES[i];
      for (var j = 0; j < rule.words.length; j += 1) {
        if (n.indexOf(normalise(rule.words[j])) !== -1) return rule.key;
      }
    }
    return null;
  }

  function paint() {
    var t = tx();
    launch.querySelector('.nx-bot-launch-label').textContent = t.open;
    panel.querySelector('.nx-bot-title').textContent = t.title;
    panel.querySelector('.nx-bot-sub').textContent = t.subtitle;
    input.placeholder = t.placeholder;
    panel.querySelector('.nx-bot-send').textContent = t.send;
    chips.innerHTML = '';
    [['products', t.chipProducts], ['packages', t.chipPackages], ['buy', t.chipBuy], ['support', t.chipSupport]].forEach(function (pair) {
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'nx-chip';
      b.textContent = pair[1];
      b.addEventListener('click', function () {
        addMsg(pair[1], 'user', false);
        answer(pair[0]);
      });
      chips.appendChild(b);
    });
  }

  /* The welcome bubble follows the page language: if the visitor switched to
     Arabic after opening the panel, the greeting used to stay English. */
  function refreshGreet() {
    var g = body.querySelector('[data-nx-greet]');
    if (g && !body.querySelector('.nx-msg.user')) g.textContent = tx().greet;
  }

  function open() {
    panel.classList.add('is-open');
    launch.style.display = 'none';
    if (!started) {
      started = true;
      addMsg(tx().greet, 'bot', false);
      if (body.lastElementChild) body.lastElementChild.setAttribute('data-nx-greet', '1');
    }
    input.focus();
  }

  launch.addEventListener('click', open);
  panel.querySelector('.nx-bot-close').addEventListener('click', function () {
    panel.classList.remove('is-open');
    launch.style.display = '';
  });

  form.addEventListener('submit', function (ev) {
    ev.preventDefault();
    var q = input.value.trim();
    if (!q) return;
    addMsg(q, 'user', false);
    input.value = '';
    var key = classify(q);
    if (key) answer(key);
    else addMsg(tx().fallback, 'bot', true);
  });

  paint();

  // repaint whenever the page language changes (site toggle or product page button)
  var lastLang = lang();
  new MutationObserver(function () {
    if (lang() !== lastLang) { lastLang = lang(); paint(); refreshGreet(); }
  }).observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });
  document.addEventListener('click', function (ev) {
    var el = ev.target;
    if (el && el.closest && el.closest('#lang-toggle-btn, #lang-btn')) {
      setTimeout(function () { paint(); refreshGreet(); }, 60);
    }
  }, true);
})();

