/* مِحرابي — سلوك صفحات السياسات: إعدادات الكوكيز + حذف البيانات. لا أسرار هنا (المفتاح العام فقط). */
(function () {
    'use strict';
    var URL_ = 'https://eriawmjzdfbiszklhfrx.supabase.co';
    var KEY = 'sb_publishable_GMCG88gSNKyZMqRj1g2eWg_8qv2YDn9';
    function $(i) { return document.getElementById(i); }
    function g(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
    function s(k, v) { try { localStorage.setItem(k, v); } catch (e) { } }
    function hdr() { return { 'apikey': KEY, 'Authorization': 'Bearer ' + KEY, 'Content-Type': 'application/json' }; }
    function post(path, body) { return fetch(URL_ + path, { method: 'POST', headers: hdr(), body: JSON.stringify(body || {}) }).then(function (r) { return r.json().catch(function () { return {}; }); }); }

    /* ---- الكوكيز ---- */
    var ck = $('ckBox');
    if (ck) {
        var on = g('muslim-stats-off') === '0';
        ck.innerHTML = '<label class="sw"><input type="checkbox" checked disabled> الضرورية (دائمًا مفعّلة)</label><label class="sw"><input type="checkbox" id="ckStats"' + (on ? ' checked' : '') + '> إحصاءات مجهولة لتحسين الخدمة</label><button class="btn" id="ckSave" type="button">حفظ اختياري</button> <button class="btn alt" id="ckRej" type="button">رفض غير الضروري</button><p class="msg" id="ckMsg" role="status"></p>';
        function save(v) { s('muslim-stats-off', v ? '0' : '1'); s('muslim-consent', JSON.stringify({ v: 1, t: Date.now(), stats: v ? 1 : 0 })); $('ckStats').checked = !!v; $('ckMsg').textContent = v ? 'تم: الإحصاءات المجهولة مفعّلة.' : 'تم: لا إحصاءات.'; }
        $('ckSave').onclick = function () { save($('ckStats').checked); };
        $('ckRej').onclick = function () { save(false); };
    }

    /* ---- حذف البيانات ---- */
    var vb = $('vidBox'); if (vb) vb.textContent = g('muslim-vid') || 'لا يوجد معرّف (لم تُرسل أي بيانات من هذا الجهاز)';
    function unsub() {
        if (!('serviceWorker' in navigator)) return Promise.resolve(false);
        return navigator.serviceWorker.getRegistration().then(function (reg) { return reg && reg.pushManager ? reg.pushManager.getSubscription() : null; }).then(function (sub) {
            if (!sub) return false;
            var ep = sub.endpoint;
            return post('/functions/v1/push/unsubscribe', { endpoint: ep }).catch(function () { }).then(function () { return sub.unsubscribe().catch(function () { return false; }); });
        }).catch(function () { return false; });
    }
    var dp = $('delPush'); if (dp) dp.onclick = function () { dp.disabled = true; $('pushMsg').textContent = 'جارٍ الإلغاء…'; unsub().then(function (had) { $('pushMsg').textContent = had ? 'تم إلغاء الإشعارات وحذف الاشتراك.' : 'لا يوجد اشتراك إشعارات على هذا الجهاز.'; }).then(function () { dp.disabled = false; }); };
    var ds = $('delServer'); if (ds) ds.onclick = function () {
        if (!confirm('سيُحذف كل ما أُرسل من هذا الجهاز إلى الخادم (إحصاءات، تقييم، اقتراحات، بلاغات، إشعارات). متابعة؟')) return;
        ds.disabled = true; var m = $('delMsg'); m.textContent = 'جارٍ الحذف…';
        var vid = g('muslim-vid');
        Promise.all([unsub(), vid ? post('/rest/v1/rpc/delete_my_data', { p_vid: vid }) : Promise.resolve({ ok: true, deleted: 0 })]).then(function (r) {
            var j = r[1] || {};
            if (j.ok) { s('muslim-stats-off', '1'); try { localStorage.removeItem('muslim-vid'); localStorage.removeItem('muslim-inbox'); } catch (e) { } m.textContent = 'تم الحذف من الخادم' + (j.deleted ? ' (' + j.deleted + ' سجلًّا)' : '') + '. أُوقفت الإحصاءات وأُلغي الاشتراك.'; if (vb) vb.textContent = '—'; }
            else m.textContent = 'تعذّر الاتصال بالخادم الآن. جرّب لاحقًا أو راسلنا بالبريد.';
        }).catch(function () { m.textContent = 'تعذّر الاتصال بالخادم الآن. جرّب لاحقًا أو راسلنا بالبريد.'; }).then(function () { ds.disabled = false; });
    };
    var dl = $('delLocal'); if (dl) dl.onclick = function () {
        if (!confirm('سيُمسح كل ما حفظه التطبيق على هذا الجهاز (إعدادات، مفضلة، ختمة، تنزيلات). لا يمكن التراجع. متابعة؟')) return;
        var m = $('locMsg'); m.textContent = 'جارٍ المسح…';
        var jobs = [];
        try { localStorage.clear(); sessionStorage.clear(); } catch (e) { }
        try { if (indexedDB.databases) jobs.push(indexedDB.databases().then(function (a) { return Promise.all(a.map(function (d) { return new Promise(function (res) { var q = indexedDB.deleteDatabase(d.name); q.onsuccess = q.onerror = q.onblocked = function () { res(); }; }); })); })); } catch (e) { }
        try { if (window.caches) jobs.push(caches.keys().then(function (k) { return Promise.all(k.map(function (x) { return caches.delete(x); })); })); } catch (e) { }
        Promise.all(jobs).catch(function () { }).then(function () { m.textContent = 'تم مسح بيانات التطبيق على هذا الجهاز.'; });
    };
})();
