/* مِحرابي — وضع التطبيق المستقل (القرآن / الأذكار / الصلاة). يعمل فقط إن كان <body data-app="..."> موجودًا.
   لا يحذف شيئًا من الشيفرة: يمنع الوصول لأقسام التطبيقات الأخرى ويُخفي أزرارها وروابطها. المشروع الأصلي (الجذر) لا يحمل data-app فلا يتأثر. */
(function () {
    'use strict';
    var APP = (document.body && document.body.getAttribute('data-app')) || '';
    if (!APP) return;
    var COMMON = ['home', 'settings', 'favorites', 'install', 'notFound'];
    var PAGES = {
        quran: ['mushaf107', 'quran', 'quranDetail', 'quranBenefits', 'readers', 'readerDetail', 'repeatAyah', 'khatmah', 'quranTest', 'mushaf'],
        adhkar: ['adhkar', 'adhkarHub', 'ruqyah', 'hadith', 'hadith107', 'hadithCollection', 'hadithDetail', 'children', 'modes'],
        prayer: ['prayer', 'qibla', 'travel', 'mosques', 'manasik']
    };
    var ALL = [].concat(PAGES.quran, PAGES.adhkar, PAGES.prayer, ['daily', 'assistant']);
    var ok = {}; COMMON.concat(PAGES[APP] || []).forEach(function (x) { ok[x] = 1; });
    var NAVMAP = { home: 'all', quran: 'quran', prayer: 'prayer', qibla: 'prayer', mosques: 'prayer', manasik: 'prayer', adhkar: 'adhkar', qtest: 'quran', settings: 'all', more: 'all' };
    var NV = { quran: 'quran', readers: 'quran', khatmah: 'quran', repeat: 'quran', qtest: 'quran', adhkar: 'adhkar', ruqyah: 'adhkar', hadith: 'adhkar', children: 'adhkar', modes: 'adhkar', prayer: 'prayer', qibla: 'prayer', mosques: 'prayer', manasik: 'prayer', travel: 'prayer', assistant: 'none', daily: 'none' };
    function allowedId(id) { return !!ok[id] || ALL.indexOf(id) < 0; }   /* أقسام غير معروفة تُترك كما هي */
    document.documentElement.setAttribute('data-app', APP);
    var st = document.createElement('style'); st.textContent = 'html[data-app] [data-am]:not(#_a):not(#_b):not(#_c){display:none!important}'; document.head.appendChild(st);

    function guard() {
        var s = window.show; if (typeof s !== 'function' || s.__am) return;
        var w = function (id) { if (!allowedId(id)) id = 'home'; return s.call(this, id); }; w.__am = 1; window.show = w;
    }
    function refs(el) {
        var out = [], t = (el.getAttribute('onclick') || '') + ' ' + (el.getAttribute('href') || '');
        var re = /show\(\s*['"]([A-Za-z0-9_]+)['"]/g, m; while ((m = re.exec(t))) out.push(m[1]);
        var q = /[?&]open=([A-Za-z0-9_]+)/.exec(t); if (q) out.push(q[1]);
        if (/v122QuranTest|quranTest/i.test(t)) out.push('quranTest');
        ['data-go', 'data-page', 'data-open', 'data-id', 'data-show'].forEach(function (a) { var v = el.getAttribute(a); if (v && /^[A-Za-z0-9_]+$/.test(v)) out.push(v); });
        var nv = el.getAttribute('data-nv'); if (nv && NV[nv] && NV[nv] !== APP) out.push('__other');
        var di = el.getAttribute('data-ids'); if (di) di.split(',').forEach(function (x) { out.push(x); });
        var dn = el.getAttribute('data-n'); if (dn && NAVMAP[dn]) { var a = NAVMAP[dn]; if (a !== 'all' && a !== APP) out.push('__other'); }
        return out;
    }
    function sweep() {
        var els = document.querySelectorAll('[onclick],[data-go],[data-ids],[data-n],[data-nv],[data-page],[data-open],a[href*="open="]');
        for (var i = 0; i < els.length; i++) {
            var el = els[i]; if (el.closest('.mLegalLinks,#mCk')) continue;
            var r = refs(el); if (!r.length) continue;
            var any = r.some(function (x) { return x !== '__other' && allowedId(x) && (ok[x] || ALL.indexOf(x) < 0); });
            var hide = r.indexOf('__other') >= 0 || !any;
            if (hide) { if (!el.hasAttribute('data-am')) { el.setAttribute('data-am', '1'); } }
        }
    }
    function extra() { [].forEach.call(document.querySelectorAll('#nvSearch,#v103Tile'), function (e) { e.setAttribute('data-am', '1'); }); }
    function brand() {
        var N = { quran: 'مِحرابي القرآن', adhkar: 'مِحرابي الأذكار', prayer: 'مِحرابي الصلاة' }[APP];
        [].forEach.call(document.querySelectorAll('.nvBrand b,.nvSbBrand b,.brand > div > b,#v107Drawer .dh b'), function (b) { if (b.textContent.trim() === 'مِحرابي') b.textContent = N; });
        var sm = document.querySelector('.brand small'); if (sm) sm.textContent = { quran: 'المصحف • التلاوات • الاختبار', adhkar: 'الأذكار • الأدعية • الأحاديث • الرقية', prayer: 'المواقيت • الأذان • القبلة • المساجد' }[APP];
    }
    function run() { guard(); sweep(); extra(); brand(); }
    run();
    var n = 0, iv = setInterval(function () { run(); if (++n > 24) clearInterval(iv); }, 500);
    document.addEventListener('click', function () { setTimeout(run, 120); }, true);
    /* رابط عميق لقسم تابع لتطبيق آخر: نعود للرئيسية */
    try { var o = new URLSearchParams(location.search).get('open'); if (o && !allowedId(o)) history.replaceState(null, '', location.pathname); } catch (e) { }
})();
