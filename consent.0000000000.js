/* مِحرابي — موافقة الكوكيز/الإحصاءات. الضروري يعمل دائمًا؛ الإحصاءات المجهولة لا تبدأ إلا بعد «قبول». */
(function () {
    'use strict';
    var K = 'muslim-consent', O = 'muslim-stats-off';
    function g(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
    function s(k, v) { try { localStorage.setItem(k, v); } catch (e) { } }
    function chosen() { return !!g(K); }
    function stats() { return g(O) === '0'; }
    function save(v) { s(O, v ? '0' : '1'); s(K, JSON.stringify({ v: 1, t: Date.now(), stats: v ? 1 : 0 })); try { if (window.MuslimCtl && MuslimCtl.stats) MuslimCtl.stats(!!v); } catch (e) { } try { document.dispatchEvent(new CustomEvent('muslim:consent', { detail: { stats: !!v } })); } catch (e) { } }
    var box = null;
    function close() { if (box && box.parentNode) box.parentNode.removeChild(box); box = null; }
    function main() {
        close(); box = document.createElement('div'); box.id = 'mCk'; box.setAttribute('role', 'dialog'); box.setAttribute('aria-label', 'الموافقة على الكوكيز');
        box.innerHTML = '<b>خصوصيتك</b><p>نستخدم التخزين المحلي الضروري لتعمل الإعدادات والتنزيلات والتطبيق دون إنترنت. ونطلب إذنك لإحصاءات مجهولة (الأقسام المستخدمة والأخطاء) لتحسين الخدمة. لا إعلانات ولا تتبّع تسويقي. التفاصيل: <a href="cookies.html">الكوكيز</a> · <a href="privacy.html">الخصوصية</a></p><div class="r"><button type="button" id="mCkN">رفض غير الضروري</button><button type="button" id="mCkC">تخصيص</button><button type="button" id="mCkY">قبول الإحصاءات</button></div>';
        document.body.appendChild(box);
        box.querySelector('#mCkY').onclick = function () { save(true); close(); };
        box.querySelector('#mCkN').onclick = function () { save(false); close(); };
        box.querySelector('#mCkC').onclick = custom;
    }
    function custom() {
        close(); box = document.createElement('div'); box.id = 'mCk'; box.setAttribute('role', 'dialog');
        box.innerHTML = '<b>إعدادات الكوكيز</b><label><input type="checkbox" checked disabled> ضرورية — دائمًا (إعدادات، تنزيلات، عمل دون إنترنت)</label><label><input type="checkbox" id="mCkS"' + (stats() ? ' checked' : '') + '> إحصاءات مجهولة لتحسين الخدمة</label><p>لا نستخدم كوكيز إعلانية أو تسويقية.</p><div class="r"><button type="button" id="mCkSv">حفظ اختياري</button><button type="button" id="mCkBk">رجوع</button></div>';
        document.body.appendChild(box);
        box.querySelector('#mCkSv').onclick = function () { save(box.querySelector('#mCkS').checked); close(); };
        box.querySelector('#mCkBk').onclick = function () { chosen() ? close() : main(); };
    }
    window.MihrabiConsent = { open: custom, stats: stats };
    function links() {
        var h = document.getElementById('home'); if (h && !h.querySelector('.mLegalLinks')) {
            var d = document.createElement('div'); d.className = 'mLegalLinks';
            d.innerHTML = '<a href="privacy.html">الخصوصية</a><a href="terms.html">الشروط</a><a href="cookies.html">الكوكيز</a><a href="refund.html">الاسترداد</a><a href="about.html">التواصل والمصادر</a><a href="data-deletion.html">حذف بياناتي</a><button type="button" id="mCkOpen">إعدادات الكوكيز</button>';
            h.appendChild(d); d.querySelector('#mCkOpen').onclick = custom;
        }
        var st = document.getElementById('settings'); if (st && !st.querySelector('.mLegalLinks')) {
            var e = document.createElement('div'); e.className = 'mLegalLinks';
            e.innerHTML = '<a href="privacy.html">سياسة الخصوصية</a><a href="terms.html">شروط الاستخدام</a><a href="cookies.html">الكوكيز</a><a href="refund.html">الاسترداد</a><a href="about.html">التواصل والمصادر</a><a href="data-deletion.html">حذف بياناتي</a><button type="button" class="mCkOpen2">إعدادات الكوكيز</button>';
            st.appendChild(e); e.querySelector('.mCkOpen2').onclick = custom;
        }
    }
    function start() {
        links();
        if (chosen()) return;
        var n = 0;
        /* لا شيء يظهر عند الدخول: نافذة الخصوصية تُعرض بعد دقيقتين من الاستخدام الفعلي (وليس فوق المقدمة أو أي نافذة أخرى).
           حتى ذلك الحين لا تُجمع أي إحصاءات (الإحصاءات لا تبدأ إلا بعد «قبول»). */
        var t0 = Date.now();
        (function wait() {
            var busy = document.getElementById('v6Intro') || document.getElementById('mDots') || document.getElementById('wnCard') || document.getElementById('mPP') || document.hidden;
            if (busy || Date.now() - t0 < 120000) { if (++n < 2000) return setTimeout(wait, 3000); return; }
            if (!chosen()) main();
        })();
    }
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
