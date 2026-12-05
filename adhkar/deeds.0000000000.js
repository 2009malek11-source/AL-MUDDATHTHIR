/* بطاقة «الأعمال المستحبة الآن» — v2
 * - أوقات مبنية على مواقيت الصلاة المحسوبة في التطبيق (تُحدَّث كل 30 ثانية).
 * - أحوال الطقس في موقع المستخدم الآن (مطر، رعد، ريح شديدة، بعد المطر…) من Open-Meteo (مجاني، دون مفتاح، كل 15 دقيقة)
 *   ويُستعمل الموقع المحفوظ لمواقيت الصلاة فقط — لا يُطلب إذن جديد.
 * - عند عدم وجود عمل خاص بالوقت: تظهر عبارة ذكر فقط، دون عنوان «الأعمال المستحبة الآن» (لأنها ليست عملًا).
 * الأدلة مختصرة بمصدرها. */
(function () {
    'use strict';
    var $ = function (id) { return document.getElementById(id); };
    var M = 6e4, WX_KEY = 'muslim-wx-v1', WX_TTL = 15 * M;
    var PHRASES = [
        'يُعوّض الله، ويُعطي الله، ويُغني الله… فالحمد لله دائمًا وأبدًا.',
        'حسبنا الله ونعم الوكيل — كفى بها طمأنينةً لكل قلب.',
        'سبحان الله وبحمده، سبحان الله العظيم.',
        'لا حول ولا قوة إلا بالله، كنزٌ من كنوز الجنة.',
        'اللهم صلِّ وسلِّم على نبينا محمد ﷺ.',
        'ربِّ إني لما أنزلتَ إليَّ من خيرٍ فقير.',
        'الحمد لله الذي بنعمته تتم الصالحات.',
        'أستغفر الله العظيم وأتوب إليه.',
        'لا إله إلا أنت سبحانك إني كنت من الظالمين.'
    ];
    /* kind: time | weather | day */
    function item(o) { return { id: o.id, kind: o.kind || 'time', icon: o.icon || '✨', title: o.title, deeds: o.deeds || [], say: o.say || '', proof: o.proof || '', dua: !!o.dua, open: o.open || 'adhkar' }; }

    /* ===== الطقس ===== */
    var wx = null, wxBusy = false;
    try { wx = JSON.parse(localStorage.getItem(WX_KEY) || 'null'); } catch (e) { wx = null; }
    function wxFetch(l) {
        if (wxBusy || !window.fetch || navigator.onLine === false || !l) return;
        var lat = +(l.lat), lon = +(l.lng != null ? l.lng : l.lon);
        if (!isFinite(lat) || !isFinite(lon)) return;
        if (wx && Date.now() - wx.at < WX_TTL && Math.abs(wx.lat - lat) < 0.05 && Math.abs(wx.lon - lon) < 0.05) return;
        wxBusy = true;
        var u = 'https://api.open-meteo.com/v1/forecast?latitude=' + lat.toFixed(3) + '&longitude=' + lon.toFixed(3) +
            '&current=weather_code,precipitation,rain,showers,snowfall,wind_speed_10m,wind_gusts_10m,is_day,temperature_2m' +
            '&hourly=precipitation,weather_code&past_hours=3&forecast_hours=2&timezone=auto';
        var ctl = window.AbortController ? new AbortController() : null, to = setTimeout(function () { try { ctl && ctl.abort(); } catch (e) { } }, 9000);
        fetch(u, ctl ? { signal: ctl.signal, cache: 'no-store' } : { cache: 'no-store' }).then(function (r) { return r.ok ? r.json() : null; }).then(function (j) {
            if (!j || !j.current) return;
            var c = j.current, h = j.hourly || {}, past = 0, pastCode = 0, nowIso = c.time, i;
            for (i = 0; h.time && i < h.time.length; i++) { if (h.time[i] < nowIso) { past += +h.precipitation[i] || 0; pastCode = Math.max(pastCode, +h.weather_code[i] || 0); } }
            wx = { at: Date.now(), lat: lat, lon: lon, code: +c.weather_code || 0, pr: +c.precipitation || 0, rain: (+c.rain || 0) + (+c.showers || 0), snow: +c.snowfall || 0, wind: +c.wind_speed_10m || 0, gust: +c.wind_gusts_10m || 0, temp: c.temperature_2m, day: c.is_day, past: past, pastCode: pastCode };
            try { localStorage.setItem(WX_KEY, JSON.stringify(wx)); } catch (e) { }
            render(true);
        }).catch(function () { }).then(function () { clearTimeout(to); wxBusy = false; });
    }
    function isRainCode(c) { return (c >= 51 && c <= 67) || (c >= 80 && c <= 82); }
    function isSnowCode(c) { return (c >= 71 && c <= 77) || c === 85 || c === 86; }
    function weatherItems() {
        var out = [];
        if (!wx || Date.now() - wx.at > 90 * M) return out;
        var c = wx.code, raining = isRainCode(c) || wx.rain > 0.05, thunder = c >= 95, heavy = c === 65 || c === 67 || c === 82 || wx.pr >= 7, windy = wx.gust >= 50 || wx.wind >= 38;
        if (thunder) out.push(item({ id: 'wx-thunder', kind: 'weather', icon: '⛈️', title: 'رعد وبرق في منطقتك الآن', deeds: ['اترك الحديث وسبّح عند سماع الرعد', 'ادعُ الله؛ فنزول المطر وقت إجابة'], say: 'سبحان الذي يُسبِّح الرعدُ بحمده والملائكةُ من خيفته', proof: 'كان عبد الله بن الزبير إذا سمع الرعد ترك الحديث وقال ذلك — الموطأ 3641، والأدب المفرد 723 (صحّحه الألباني موقوفًا).', dua: true }));
        if (raining) out.push(item({ id: 'wx-rain', kind: 'weather', icon: '🌧️', title: 'تمطر الآن في موقعك — وقت دعاء مستجاب', deeds: ['اغتنم نزول المطر بالدعاء لنفسك ولمن تحب', 'قل: اللهم صيِّبًا نافعًا', 'يُستحب أن تُصيب المطرَ بشيء من بدنك'], say: 'اللهم صيِّبًا نافعًا', proof: '«ثنتان ما تُردّان: الدعاء عند النداء، وتحت المطر» — أبو داود 2540، والحاكم 2534 (حسّنه الألباني، صحيح الجامع 3078). ودعاء «اللهم صيبًا نافعًا»: البخاري 1032. وحسر النبي ﷺ ثوبه حتى أصابه المطر: مسلم 898.', dua: true }));
        if (heavy) out.push(item({ id: 'wx-heavy', kind: 'weather', icon: '🌊', title: 'مطر غزير — إن خُشي منه الضرر', deeds: ['قل: اللهم حوالينا ولا علينا', 'احذر السيول والأودية، ولا تخرج إلا لحاجة'], say: 'اللهم حوالينا ولا علينا، اللهم على الآكام والظِّراب وبطون الأودية ومنابت الشجر', proof: 'البخاري 1014، ومسلم 897.', dua: true }));
        if (snow(c)) out.push(item({ id: 'wx-snow', kind: 'weather', icon: '❄️', title: 'ثلج في موقعك الآن', deeds: ['تذكّر دعاء الاستفتاح: «اللهم اغسل خطاياي بالماء والثلج والبَرَد»', 'تفقّد المحتاجين والضعفاء في البرد'], say: 'اللهم اغسل خطاياي بالماء والثلج والبرد', proof: 'البخاري 744، ومسلم 598.', dua: true }));
        if (windy) out.push(item({ id: 'wx-wind', kind: 'weather', icon: '🌬️', title: 'رياح شديدة في منطقتك الآن', deeds: ['لا تسبّ الريح', 'اسأل الله خيرها واستعذ به من شرها'], say: 'اللهم إني أسألك خيرها وخير ما فيها وخير ما أُرسلت به، وأعوذ بك من شرها وشر ما فيها وشر ما أُرسلت به', proof: 'مسلم 899. و«الريح من رَوح الله… فلا تسبّوها، وسلوا الله خيرها» — أبو داود 5097 (صحّحه الألباني).', dua: true }));
        if (!raining && !thunder && !snow(c) && (wx.past >= 0.3 || isRainCode(wx.pastCode))) out.push(item({ id: 'wx-after', kind: 'weather', icon: '🌦️', title: 'بعد نزول المطر', deeds: ['قل: مُطرنا بفضل الله ورحمته', 'اشكر الله على نعمة الغيث'], say: 'مُطِرنا بفضل الله ورحمته', proof: 'البخاري 846، ومسلم 71.', dua: false }));
        return out;
        function snow(x) { return isSnowCode(x) || wx.snow > 0; }
    }

    /* ===== الأيام ===== */
    function hijri(now) {
        try {
            var adj = 0; try { adj = +(JSON.parse(localStorage.getItem('muslim-v108-prayer') || '{}').hijriAdj) || 0; } catch (e) { }
            var d = new Date(now.getTime() + adj * 864e5);
            var p = new Intl.DateTimeFormat('en-u-ca-islamic-umalqura-nu-latn', { day: 'numeric', month: 'numeric' }).formatToParts(d), o = {};
            p.forEach(function (x) { o[x.type] = +x.value; }); return o.day ? o : null;
        } catch (e) { return null; }
    }
    function dayItems(now, t) {
        var out = [], wd = now.getDay(), h = hijri(now), afterMaghrib = t && t.maghrib && now >= t.maghrib;
        /* ليلة الاثنين/الخميس: تذكير بصيام الغد (بعد المغرب) */
        if (afterMaghrib && (wd === 0 || wd === 3)) out.push(item({ id: 'fast-' + wd, kind: 'day', icon: '🌙', title: 'غدًا يوم ' + (wd === 0 ? 'الاثنين' : 'الخميس') + ' — يُستحب صيامه', deeds: ['انوِ الصيام من الليل وتسحّر', 'السحور بركة ولو بجرعة ماء'], proof: '«تُعرض الأعمال يوم الاثنين والخميس فأحب أن يُعرض عملي وأنا صائم» — الترمذي 747 (صحّحه الألباني). و«تسحّروا فإن في السحور بركة» — البخاري 1923.', open: 'adhkar' }));
        /* رؤية الهلال: أول ليلتين من الشهر الهجري بعد المغرب */
        if (h && afterMaghrib && (h.day === 29 || h.day === 30 || h.day === 1)) out.push(item({ id: 'hilal', kind: 'day', icon: '🌙', title: 'وقت تحرّي الهلال', deeds: ['إذا رأيت الهلال فقل دعاءه'], say: 'اللهم أهِلَّه علينا باليُمن والإيمان، والسلامة والإسلام، ربي وربك الله', proof: 'الترمذي 3451 (صحّحه الألباني).', dua: true }));
        /* الجمعة طوال اليوم */
        if (wd === 5 && t && t.fajr && now >= t.fajr && t.dhuhr && now < t.dhuhr) out.push(item({ id: 'fri-am', kind: 'day', icon: '🕌', title: 'صباح الجمعة', deeds: ['الاغتسال والتطيّب والتبكير إلى الجمعة', 'قراءة سورة الكهف', 'الإكثار من الصلاة على النبي ﷺ'], proof: '«من اغتسل يوم الجمعة… ثم راح في الساعة الأولى فكأنما قرّب بدنة» — البخاري 881، مسلم 850. وفضل الكهف: الحاكم 2/368 (صحّحه الألباني).', open: 'quran' }));
        return out;
    }

    /* ===== الأوقات ===== */
    function iqamaMin(k) {
        try {
            var s = JSON.parse(localStorage.getItem('muslim-notify-settings-v1') || 'null');
            var v = s && s.iqama && s.iqama.perPrayer && s.iqama.perPrayer[k] && s.iqama.perPrayer[k].min;
            if (v > 0 && v < 90) return v;
        } catch (e) { }
        return k === 'maghrib' ? 10 : 20;
    }
    var NAMES = { fajr: 'الفجر', dhuhr: 'الظهر', asr: 'العصر', maghrib: 'المغرب', isha: 'العشاء' };
    /* t: مواقيت اليوم، y: أمس، n: غدًا (Date) */
    function pick(now, t, y, n) {
        if (!t || !t.fajr || !t.maghrib) return null;
        var fri = now.getDay() === 5, mins = function (a, b) { return (b - a) / M; };
        /* بعد الأذان مباشرة: الترديد ثم الدعاء — ثم ما بين الأذان والإقامة */
        var ks = ['fajr', 'dhuhr', 'asr', 'maghrib', 'isha'];
        for (var i = 0; i < ks.length; i++) {
            var k = ks[i], at = t[k]; if (!at) continue;
            var d = mins(at, now);
            if (fri && k === 'dhuhr') continue;
            if (d >= 0 && d < 4) return item({ id: 'adhan-' + k, icon: '📢', title: 'أذان ' + NAMES[k] + ' الآن', deeds: ['ردّد مع المؤذن', 'صلِّ على النبي ﷺ ثم قل دعاء الوسيلة'], say: 'اللهم رب هذه الدعوة التامة والصلاة القائمة، آتِ محمدًا الوسيلة والفضيلة، وابعثه مقامًا محمودًا الذي وعدته', proof: '«من قال حين يسمع النداء… حلّت له شفاعتي يوم القيامة» — البخاري 614. و«إذا سمعتم المؤذن فقولوا مثل ما يقول ثم صلوا علي» — مسلم 384.', dua: true });
            var iq = iqamaMin(k);
            if (d >= 4 && d < iq) return item({ id: 'between-' + k, icon: '🤲', title: 'بين الأذان والإقامة (' + NAMES[k] + ') — دعاء لا يُرد', deeds: ['ادعُ بما تحب من خيري الدنيا والآخرة', k === 'fajr' ? 'سنة الفجر ركعتان خفيفتان' : k === 'dhuhr' ? 'سنة الظهر القبلية: 4 ركعات' : k === 'maghrib' ? 'ركعتان قبل المغرب لمن شاء' : 'صلِّ ركعتين؛ فبين كل أذانين صلاة'], proof: '«الدعاء بين الأذان والإقامة لا يُرد» — أبو داود 521، الترمذي 212 (صحّحه الألباني). و«بين كل أذانين صلاة» — البخاري 624. والراتبة: مسلم 728.', dua: true });
        }
        /* الثلث الأخير من الليل */
        var nS, nE;
        if (now < t.fajr) { nS = y && y.maghrib; nE = t.fajr; } else { nS = t.maghrib; nE = n && n.fajr; }
        if (nS && nE) { var third = (nE - nS) / 3, s3 = new Date(nS.getTime() + 2 * third); if (now >= s3 && now < nE) return item({ id: 'night3', icon: '🌙', title: 'الثلث الأخير من الليل — نزول إلهي', deeds: ['قيام الليل ولو ركعتين', 'الدعاء والاستغفار وقت السحر'], proof: '«ينزل ربنا تبارك وتعالى كل ليلة إلى السماء الدنيا حين يبقى ثلث الليل الآخر فيقول: من يدعوني فأستجيب له» — البخاري 1145، مسلم 758.', dua: true }); }
        if (now >= t.fajr && now < t.sunrise) return item({ id: 'fajr', icon: '🌅', title: 'بعد صلاة الفجر', deeds: ['أذكار الصباح', 'الجلوس في المصلّى ذاكرًا حتى الشروق'], proof: '«من صلى الفجر في جماعة ثم قعد يذكر الله حتى تطلع الشمس ثم صلى ركعتين كانت له كأجر حجة وعمرة تامة» — الترمذي 586 (حسّنه الألباني).' });
        if (now >= t.sunrise && mins(t.sunrise, now) < 15) return item({ id: 'sunrise', icon: '🌄', title: 'وقت الشروق', deeds: ['أكمل أذكار الصباح', 'انتظر نحو 15 دقيقة ثم صلِّ ركعتي الإشراق'], proof: 'النهي عن الصلاة عند طلوع الشمس حتى ترتفع — مسلم 831. وفضل الإشراق: الترمذي 586.' });
        if (t.dhuhr && now >= t.sunrise && mins(now, t.dhuhr) > 12) return item({ id: 'duha', icon: '☀️', title: 'وقت الضحى', deeds: ['صلاة الضحى ركعتان فأكثر', 'صدقة ولو بكلمة طيبة'], proof: '«يصبح على كل سلامى من أحدكم صدقة… ويجزئ من ذلك ركعتان يركعهما من الضحى» — مسلم 720.' });
        if (t.dhuhr && now < t.dhuhr && mins(now, t.dhuhr) <= 12) return item({ id: 'zawal', icon: '⏳', title: 'قبيل الظهر (وقت الزوال)', deeds: ['أمسك عن صلاة النافلة حتى يدخل الظهر', 'اشتغل بالذكر والاستغفار'], proof: 'النهي عن الصلاة حين يقوم قائم الظهيرة — مسلم 831.' });
        if (fri && t.dhuhr && now >= t.dhuhr && t.asr && now < t.asr) return item({ id: 'fri-noon', icon: '🕌', title: 'يوم الجمعة', deeds: ['الإكثار من الصلاة على النبي ﷺ', 'قراءة سورة الكهف إن لم تقرأها'], proof: '«إن من أفضل أيامكم يوم الجمعة… فأكثروا عليَّ من الصلاة فيه» — أبو داود 1047 (صحّحه الألباني).', open: 'quran' });
        if (t.dhuhr && now >= t.dhuhr && t.asr && now < t.asr) return item({ id: 'dhuhr', icon: '📖', title: 'بعد الظهر', deeds: ['سنة الظهر البعدية ركعتان', 'ورد من القرآن ولو صفحة'], proof: 'الراتبة: مسلم 728. و«أحب الأعمال إلى الله أدومها وإن قل» — البخاري 6464.', open: 'quran' });
        if (t.maghrib && now >= t.maghrib && t.isha && now < t.isha) return item({ id: 'maghrib', icon: '🌇', title: 'بعد المغرب', deeds: ['ركعتان سنة المغرب', 'أذكار المساء إن لم تقلها'], proof: 'الراتبة: مسلم 728. والأذكار: مسلم 2723.' });
        if (t.maghrib && now < t.maghrib && mins(now, t.maghrib) <= 20) return item({ id: 'premaghrib', icon: '🤲', title: fri ? 'آخر ساعة من الجمعة — ساعة الإجابة' : 'قبيل المغرب — وقت دعاء', deeds: fri ? ['اجتهد في الدعاء لنفسك ولمن تحب', 'أكثر من الصلاة على النبي ﷺ'] : ['ذكر ودعاء قبل الغروب', 'وإن كنت صائمًا فللصائم عند فطره دعوة لا تُرد'], proof: fri ? '«يوم الجمعة ثنتا عشرة ساعة… فالتمسوها آخر ساعة بعد العصر» — أبو داود 1048، النسائي 1389 (صحّحه الألباني).' : '«ثلاثة لا تُرد دعوتهم: … والصائم حين يفطر» — الترمذي 2526، ابن ماجه 1752.', dua: true });
        if (t.asr && now >= t.asr && t.maghrib && now < t.maghrib) return item({ id: 'asr', icon: '🌤️', title: fri ? 'بعد العصر يوم الجمعة' : 'بعد العصر', deeds: fri ? ['اجتهد في الدعاء: فيها ساعة الإجابة', 'أكثر من الصلاة على النبي ﷺ'] : ['أذكار المساء', 'ورد من القرآن قبل الغروب'], proof: fri ? '«فالتمسوها آخر ساعة بعد العصر» — أبو داود 1048.' : '«من قال حين يصبح وحين يمسي سبحان الله وبحمده مائة مرة لم يأت أحد بأفضل مما جاء به» — مسلم 2692.', dua: fri });
        if (t.isha && now >= t.isha) return item({ id: 'isha', icon: '🌌', title: 'بعد العشاء', deeds: ['الوتر قبل النوم', 'قراءة سورة الملك', 'أذكار النوم وآخر آيتين من البقرة'], proof: '«من قرأ بالآيتين من آخر سورة البقرة في ليلة كفتاه» — البخاري 5008، مسلم 807. و«اجعلوا آخر صلاتكم بالليل وترًا» — البخاري 998.' });
        return null;
    }
    function collect(now) {
        var P = window.v107Prayer, l = P && P.getLoc && P.getLoc(), list = [], t = null;
        try {
            if (l) {
                t = P.timesFor(now, l);
                var y = P.timesFor(new Date(now.getTime() - 864e5), l), n = P.timesFor(new Date(now.getTime() + 864e5), l);
                var it = pick(now, t, y, n); if (it) list.push(it);
                wxFetch(l);
            }
        } catch (e) { }
        list = weatherItems().concat(list).concat(dayItems(now, t));
        return list.slice(0, 2);
    }

    var css = '#deedsNow{grid-column:1/-1;width:100%;box-sizing:border-box;margin:12px 0;padding:14px 16px;border-radius:20px;border:1px solid rgba(212,175,55,.35);background:linear-gradient(135deg,rgba(29,98,79,.16),rgba(212,175,55,.10));color:var(--text);position:relative;overflow:hidden;z-index:1}' +
        '#deedsNow h3{margin:0 0 8px;font-size:1rem;display:flex;align-items:center;gap:8px}#deedsNow h3 .dnLive{font-size:.68rem;font-weight:700;padding:2px 8px;border-radius:999px;background:rgba(46,160,110,.22);color:inherit;display:inline-flex;align-items:center;gap:5px}#deedsNow h3 .dnLive:before{content:"";width:7px;height:7px;border-radius:50%;background:#3fcf8e;animation:dnPulse 1.6s infinite}' +
        '@keyframes dnPulse{0%,100%{opacity:1}50%{opacity:.25}}' +
        '#deedsNow .dnI{padding:10px 12px;border-radius:16px;background:rgba(255,255,255,.04);margin-top:8px}#deedsNow .dnI:first-of-type{margin-top:0}#deedsNow .dnI.wx{background:linear-gradient(135deg,rgba(40,110,170,.18),rgba(29,98,79,.10));border:1px solid rgba(120,180,230,.25)}#deedsNow .dnI.day{border:1px dashed rgba(212,175,55,.35)}' +
        '#deedsNow .dnT{display:flex;gap:8px;align-items:flex-start;font-weight:800;line-height:1.6}#deedsNow .dnT i{font-style:normal;font-size:1.2rem;line-height:1.3}' +
        '#deedsNow ul{margin:6px 0 4px;padding:0 20px;line-height:1.9}#deedsNow .dnS{margin:6px 0;padding:8px 12px;border-radius:12px;background:rgba(212,175,55,.12);font-weight:700;line-height:1.9;font-family:var(--quran-font,inherit)}' +
        '#deedsNow .dnP{opacity:.9;line-height:1.9;margin:4px 0}#deedsNow details{margin:4px 0 0;font-size:.82rem;opacity:.9}#deedsNow summary{cursor:pointer;opacity:.85}' +
        '#deedsNow .dnB{display:inline-flex;align-items:center;gap:6px;border:0;border-radius:14px;padding:9px 14px;margin-top:8px;font:inherit;font-weight:700;cursor:pointer;background:linear-gradient(135deg,#f0c25a,#d4af37);color:#2b2100}' +
        '#deedsNow.dnQuiet{padding:14px 18px;text-align:center;background:linear-gradient(135deg,rgba(29,98,79,.10),rgba(212,175,55,.06));border-style:dashed}#deedsNow.dnQuiet .dnQ{font-weight:700;line-height:2;font-size:1.02rem}#deedsNow.dnQuiet .dnQ:before,#deedsNow.dnQuiet .dnQ:after{content:" ۞ ";color:#d4af37;opacity:.8}' +
        '#deedsNow .dnWx{font-size:.72rem;opacity:.7;margin-top:6px}' +
        /* إصلاح تداخل بطاقة المناسبات مع ما بعدها (الهامش السالب للقائمة صُمّم للصق البطل فقط) */
        '#home #occHome{position:relative;z-index:2}#home #occHome~.nvMenu,#home #occHome~.menu{margin-top:12px!important}#home #occHome~* #deedsNow,#home #occHome~#deedsNow{margin-top:14px}';
    var stl = document.createElement('style'); stl.id = 'deedsCss'; stl.textContent = css; document.head.appendChild(stl);
    function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
    function render(force) {
        var host = document.querySelector('#home .nvRow'); if (!host) return;
        var now = new Date(), list = collect(now), box = $('deedsNow');
        if (!box) { box = document.createElement('section'); box.id = 'deedsNow'; box.setAttribute('aria-live', 'polite'); host.parentNode.insertBefore(box, host); }
        var key = list.length ? list.map(function (x) { return x.id; }).join('|') : 'p' + (Math.floor(now.getTime() / 3600000) % PHRASES.length);
        if (!force && box.dataset.k === key) return; box.dataset.k = key;
        if (!list.length) {
            /* لا عمل خاص بهذا الوقت: عبارة ذكر فقط — بلا عنوان */
            box.className = 'dnQuiet'; box.setAttribute('aria-label', 'ذِكر');
            box.innerHTML = '<div class="dnQ"></div>';
            box.querySelector('.dnQ').textContent = PHRASES[Math.floor(now.getTime() / 3600000) % PHRASES.length];
            return;
        }
        box.className = ''; box.setAttribute('aria-label', 'الأعمال المستحبة الآن');
        var hasWx = list.some(function (x) { return x.kind === 'weather'; });
        var h = '<h3>الأعمال المستحبة الآن' + (hasWx ? ' <span class="dnLive">حسب طقس موقعك</span>' : '') + '</h3>';
        list.forEach(function (it, idx) {
            h += '<div class="dnI ' + (it.kind === 'weather' ? 'wx' : it.kind === 'day' ? 'day' : '') + '"><div class="dnT"><i aria-hidden="true">' + it.icon + '</i><span>' + esc(it.title) + '</span></div>';
            if (it.say) h += '<div class="dnS">«' + esc(it.say) + '»</div>';
            if (it.deeds.length) h += '<ul>' + it.deeds.map(function (d) { return '<li>' + esc(d) + '</li>'; }).join('') + '</ul>';
            if (it.proof) h += '<details><summary>الدليل</summary><p class="dnP">' + esc(it.proof) + '</p></details>';
            if (it.dua) h += '<button type="button" class="dnB" data-o="' + esc(it.open) + '">🤲 افتح الأدعية والأذكار</button>';
            else if (it.open === 'quran') h += '<button type="button" class="dnB" data-o="quran">📖 افتح المصحف</button>';
            h += '</div>';
        });
        if (hasWx && wx) h += '<div class="dnWx">الطقس من Open-Meteo — آخر تحديث ' + new Date(wx.at).toLocaleTimeString('ar', { hour: '2-digit', minute: '2-digit' }) + '</div>';
        box.innerHTML = h;
        Array.prototype.forEach.call(box.querySelectorAll('.dnB'), function (b) { b.onclick = function () { if (window.show) window.show(b.getAttribute('data-o') === 'quran' ? 'quran' : 'adhkar'); }; });
    }
    window.v200Deeds = { pick: pick, render: render, weather: function () { return wx; }, collect: collect };
    var tries = 0; (function boot() { render(); if (!$('deedsNow') && tries++ < 40) return setTimeout(boot, 500); setInterval(render, 30000); })();
    document.addEventListener('visibilitychange', function () { if (!document.hidden) render(true); });
})();
