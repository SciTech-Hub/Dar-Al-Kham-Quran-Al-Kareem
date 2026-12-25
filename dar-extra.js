/* أدوات الدار الإضافية: التسميع بالصوت، آية وحديث اليوم، الأذكار والسبحة، اتجاه القبلة
   نص المصحف من ملفات quran/ في الموقع، والأحاديث من data/verified.json (منقولة بنصها ودرجتها من موسوعة الأحاديث HadeethEnc). */
(function () {
  'use strict';
  var $ = function (i) { return document.getElementById(i); };
  var Q = window.DAR_Q; if (!Q || !$('tsS')) return;
  var AR = '٠١٢٣٤٥٦٧٨٩', an = function (n) { return String(n).replace(/\d/g, function (d) { return AR[d]; }); };
  var cache = {};
  function sura(n) { if (cache[n]) return Promise.resolve(cache[n]); return fetch('quran/' + ('00' + n).slice(-3) + '.json').then(function (r) { return r.json(); }).then(function (a) { cache[n] = a; return a; }); }
  var amiri = false; function font() { if (amiri) return; amiri = true; var l = document.createElement('link'); l.rel = 'stylesheet'; l.href = 'https://fonts.googleapis.com/css2?family=Amiri+Quran&family=Amiri:wght@400;700&display=swap'; document.head.appendChild(l); }
  function esc(t) { return String(t).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }

  // ============ التسميع بالصوت ============
  var tsS = $('tsS'), tsF = $('tsF'), tsT = $('tsT');
  tsS.innerHTML = Q.n.map(function (n, i) { return '<option value="' + (i + 1) + '">' + (i + 1) + '. ' + n + '</option>'; }).join('');
  var TS = { s: 1, f: 1, t: 7 }; try { var sv = JSON.parse(localStorage.getItem('dar_tasmee') || 'null'); if (sv) TS = sv; } catch (e) {}
  tsS.value = TS.s; tsF.value = TS.f; tsT.value = TS.t;
  function clampTs() { var c = Q.c[+tsS.value - 1]; tsF.max = tsT.max = c; var f = Math.min(Math.max(1, tsF.value | 0), c), t = Math.min(Math.max(f, tsT.value | 0 || f), c); tsF.value = f; tsT.value = t; TS = { s: +tsS.value, f: f, t: t }; try { localStorage.setItem('dar_tasmee', JSON.stringify(TS)); } catch (e) {} }
  tsS.onchange = function () { tsF.value = 1; tsT.value = Math.min(Q.c[+tsS.value - 1], 10); clampTs(); prepare(); };
  tsF.onchange = tsT.onchange = function () { clampTs(); prepare(); };
  $('tsShow').onchange = function () { paint(); };
  // توحيد الكتابة: نحذف التشكيل وعلامات الرسم العثماني ونوحّد الألف والياء والتاء المربوطة
  function norm(w) {
    return String(w).replace(/[\u0610-\u061A\u064B-\u065F\u0670\u06D6-\u06ED\u0640]/g, '').replace(/[ٱأإآ]/g, 'ا').replace(/ى/g, 'ي').replace(/ة/g, 'ه').replace(/ؤ/g, 'و').replace(/ئ/g, 'ي').replace(/[^\u0621-\u064A]/g, '');
  }
  function lev(a, b) { var m = a.length, n = b.length, d = []; for (var i = 0; i <= m; i++) { d[i] = [i]; } for (var j = 1; j <= n; j++) d[0][j] = j; for (i = 1; i <= m; i++) for (j = 1; j <= n; j++) d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); return d[m][n]; }
  function same(a, b) { if (!a || !b) return false; if (a === b) return true; var sa = a.replace(/[اوي]/g, ''), sb = b.replace(/[اوي]/g, ''); if (sa && sa === sb) return true; var L = Math.max(a.length, b.length); return L >= 4 && lev(a, b) <= (L >= 7 ? 2 : 1); }
  var W = [], pos = 0, rec = null, on = false, seen = 0;
  function prepare() {
    clampTs(); stop(); $('tsSt').textContent = ''; $('tsHint').hidden = true; font();
    sura(TS.s).then(function (a) {
      W = []; for (var v = TS.f; v <= TS.t; v++) { a[v - 1].split(/\s+/).forEach(function (w) { if (w && norm(w)) W.push({ w: w, n: norm(w), st: '' }); }); W.push({ end: an(v) }); }
      pos = 0; paint();
    });
  }
  function next() { while (pos < W.length && W[pos].end) pos++; }
  function paint() {
    var show = $('tsShow').checked;
    $('tsTxt').innerHTML = W.map(function (x, i) {
      if (x.end) return '<span class="dx-an">﴿' + x.end + '﴾</span> ';
      var c = 'dx-w' + (x.st ? ' ' + x.st : (show ? '' : ' hid')) + (i === pos && on ? ' cur' : '');
      return '<span class="' + c + '">' + esc(x.w) + '</span> ';
    }).join('');
  }
  function feed(words) {
    words.forEach(function (raw) {
      var r = norm(raw); if (!r) return; next(); if (pos >= W.length) return;
      for (var k = 0; k < 4; k++) {
        var j = pos, cnt = 0; while (j < W.length && cnt < k) { if (!W[j].end) cnt++; j++; } while (j < W.length && W[j].end) j++;
        if (j < W.length && same(r, W[j].n)) { for (var m = pos; m < j; m++) if (!W[m].end && !W[m].st) W[m].st = 'miss'; W[j].st = 'ok'; pos = j + 1; return; }
      }
    });
    next(); paint(); status();
    if (pos >= W.length) finish();
  }
  function status() {
    var ok = 0, miss = 0, tot = 0; W.forEach(function (x) { if (x.end) return; tot++; if (x.st === 'ok') ok++; if (x.st === 'miss') miss++; });
    $('tsSt').textContent = on ? 'نستمع… قرأت ' + an(ok) + ' من ' + an(tot) + ' كلمة' + (miss ? '، وفاتتك ' + an(miss) : '') : $('tsSt').textContent;
    return { ok: ok, miss: miss, tot: tot };
  }
  function finish() {
    stop(); var r = status();
    $('tsSt').textContent = r.miss ? 'انتهى التسميع. الكلمات الصحيحة: ' + an(r.ok) + '، والتي فاتتك: ' + an(r.miss) + ' (بالأحمر). راجعها ثم أعد.' : 'ما شاء الله! سمّعت الآيات كلها دون أن تفوتك كلمة.';
    W.forEach(function (x) { if (!x.end && !x.st) x.st = 'miss'; }); paint();
  }
  var SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  function start() {
    if (!SR) { $('tsSt').textContent = 'متصفحك لا يدعم التعرف على الصوت. افتح الصفحة في Chrome.'; return; }
    W.forEach(function (x) { x.st = ''; }); pos = 0; seen = 0; on = true; paint();
    rec = new SR(); rec.lang = 'ar-SA'; rec.continuous = true; rec.interimResults = false; rec.maxAlternatives = 1;
    rec.onresult = function (e) { for (var i = e.resultIndex; i < e.results.length; i++) if (e.results[i].isFinal) feed(e.results[i][0].transcript.split(/\s+/)); };
    rec.onerror = function (e) { if (e.error === 'not-allowed' || e.error === 'service-not-allowed') { on = false; $('tsSt').textContent = 'اسمح للموقع باستعمال الميكروفون من إعدادات المتصفح ثم أعد المحاولة.'; ui(); } };
    rec.onend = function () { if (on) try { rec.start(); } catch (e) {} };
    try { rec.start(); } catch (e) {}
    $('tsSt').textContent = 'نستمع… ابدأ القراءة بعد الاستعاذة والبسملة'; ui(); startRec();
  }
  function stop() { var was = on; on = false; if (rec) try { rec.stop(); } catch (e) {} rec = null; stopRec(); ui(); if (was) paint(); }
  function ui() { $('tsGo').textContent = on ? 'إنهاء التسميع' : 'ابدأ التسميع'; $('tsHint').hidden = !on; }
  $('tsGo').onclick = function () { if (on) finish(); else start(); };
  $('tsHint').onclick = function () { next(); if (pos < W.length) { W[pos].st = 'miss'; pos++; next(); paint(); status(); } };
  // تصحيح دقيق بالذكاء الاصطناعي عبر وسيط الفريق (يظهر فقط إن كان مفعّلاً)
  var AI = 'https://uddat-albahith.pages.dev/api/ai', mr = null, chunks = [], lastBlob = null;
  fetch(AI + '/status').then(function (r) { return r.json(); }).then(function (j) { if (j && j.enabled && window.MediaRecorder) $('tsAi').hidden = false; }).catch(function () {});
  function startRec() { if ($('tsAi').hidden || !navigator.mediaDevices) return; navigator.mediaDevices.getUserMedia({ audio: true }).then(function (st) { chunks = []; mr = new MediaRecorder(st); mr.ondataavailable = function (e) { chunks.push(e.data); }; mr.onstop = function () { st.getTracks().forEach(function (t) { t.stop(); }); lastBlob = new Blob(chunks, { type: mr.mimeType || 'audio/webm' }); }; mr.start(); }).catch(function () {}); }
  function stopRec() { if (mr && mr.state !== 'inactive') try { mr.stop(); } catch (e) {} }
  $('tsAi').onclick = function () {
    if (!lastBlob) { $('tsSt').textContent = 'سمّع أولاً، ثم اضغط هذا الزر بعد الانتهاء.'; return; }
    $('tsSt').textContent = 'نرسل تسجيلك للتصحيح الدقيق…';
    var ref = W.filter(function (x) { return !x.end; }).map(function (x) { return x.w; }).join(' ');
    var fr = new FileReader(); fr.onload = function () {
      var b64 = fr.result.split(',')[1];
      var prompt = 'أنت معلم قرآن متقن. هذا تسجيل طالب يسمّع من حفظه سورة ' + Q.n[TS.s - 1] + ' من الآية ' + TS.f + ' إلى ' + TS.t + '. النص الصحيح:\n' + ref + '\nقارن التلاوة بالنص كلمة كلمة، واذكر بالعربية في نقاط قصيرة: الكلمات المحذوفة، والكلمات المبدلة (ما قاله ← الصحيح)، والزيادات، وأي خطأ ظاهر في الحركات. لا تذكر أحكام التجويد التفصيلية. إن كانت التلاوة صحيحة فقل ذلك. لا تكتب آيات من عندك.';
      fetch(AI + '/v1beta/models/gemini-3.5-flash-lite:generateContent', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ contents: [{ parts: [{ text: prompt }, { inline_data: { mime_type: (lastBlob.type || 'audio/webm').split(';')[0], data: b64 } }] }] }) })
        .then(function (r) { return r.json(); }).then(function (j) {
          var t = j && j.candidates && j.candidates[0] && j.candidates[0].content.parts.map(function (p) { return p.text || ''; }).join('');
          $('tsSt').innerHTML = t ? '<b>نتيجة التصحيح الدقيق:</b><br>' + esc(t).replace(/\n/g, '<br>') : 'تعذر التصحيح الآن: ' + esc((j.error && j.error.message) || 'حاول لاحقاً');
        }).catch(function () { $('tsSt').textContent = 'تعذر الاتصال. تأكد من الإنترنت.'; });
    }; fr.readAsDataURL(lastBlob);
  };
  // رابط واجب من المعلمة: #tasmee=السورة-من-إلى يفتح التسميع على الآيات المطلوبة
  var hm = location.hash.match(/tasmee=(\d+)-(\d+)-(\d+)/);
  if (hm) { tsS.value = hm[1]; tsF.value = hm[2]; tsT.value = hm[3]; clampTs(); setTimeout(function () { var b = $('tt-tasmee'); if (b) { b.click(); $('dar-tools').scrollIntoView({ behavior: 'smooth' }); } }, 400); }
  prepare();

  // ============ آية وحديث اليوم ============
  // آيات قائمة بمعناها (سورة، من آية، إلى آية) والنص يُقرأ من ملفات المصحف
  var AY = [[2, 152, 152], [2, 186, 186], [3, 139, 139], [13, 28, 28], [20, 114, 114], [39, 53, 53], [94, 5, 6], [65, 2, 3], [17, 9, 9], [29, 69, 69], [33, 41, 42], [49, 13, 13], [57, 4, 4], [2, 286, 286], [14, 7, 7], [16, 97, 97], [25, 63, 63], [31, 17, 17], [3, 200, 200], [8, 2, 2], [9, 40, 40], [10, 57, 58], [12, 87, 87], [18, 10, 10], [21, 87, 87], [23, 1, 2], [35, 29, 30], [54, 17, 17], [73, 4, 4], [96, 1, 5]];
  var HD = null, HID = ['5913', '10113', '5383', '6275', '66227']; // ثم يُضاف كل حديث قصير في data/verified.json
  var mode = 'a', day = Math.floor((Date.now() + 3 * 3600e3) / 864e5), off = 0;
  function wrap(ctx, text, maxW) { var words = text.split(/\s+/), lines = [], cur = ''; words.forEach(function (w) { var t = cur ? cur + ' ' + w : w; if (ctx.measureText(t).width > maxW && cur) { lines.push(cur); cur = w; } else cur = t; }); if (cur) lines.push(cur); return lines; }
  function draw(title, body, ref, isQ) {
    var cv = $('dyCv'), c = cv.getContext('2d'), Wd = cv.width, Ht = cv.height;
    var g = c.createLinearGradient(0, 0, 0, Ht); g.addColorStop(0, '#0f3f2a'); g.addColorStop(1, '#17553a'); c.fillStyle = g; c.fillRect(0, 0, Wd, Ht);
    c.strokeStyle = '#c9a227'; c.lineWidth = 6; c.strokeRect(40, 40, Wd - 80, Ht - 80); c.lineWidth = 2; c.strokeRect(58, 58, Wd - 116, Ht - 116);
    c.fillStyle = '#c9a227'; [[58, 58], [Wd - 58, 58], [58, Ht - 58], [Wd - 58, Ht - 58]].forEach(function (p) { c.save(); c.translate(p[0], p[1]); c.rotate(Math.PI / 4); c.fillRect(-14, -14, 28, 28); c.restore(); });
    c.direction = 'rtl'; c.textAlign = 'center'; c.fillStyle = '#e9d9a6'; c.font = '700 46px Amiri, serif'; c.fillText(title, Wd / 2, 150);
    c.fillStyle = '#c9a227'; c.fillRect(Wd / 2 - 90, 180, 180, 3);
    var size = isQ ? 66 : 60, fam = isQ ? "'Amiri Quran', Amiri, serif" : 'Amiri, serif', lines;
    for (; size > 28; size -= 2) { c.font = (isQ ? '400 ' : '700 ') + size + 'px ' + fam; lines = wrap(c, body, Wd - 200); if (lines.length * size * (isQ ? 1.9 : 1.75) < Ht - 520) break; }
    var lh = size * (isQ ? 1.9 : 1.75), y0 = (Ht - lines.length * lh) / 2 + lh * 0.6;
    c.fillStyle = '#ffffff'; lines.forEach(function (l, i) { c.fillText(l, Wd / 2, y0 + i * lh); });
    c.fillStyle = '#e9d9a6'; c.font = '700 34px Amiri, serif'; c.fillText(ref, Wd / 2, Ht - 210);
    c.fillStyle = 'rgba(255,255,255,.75)'; c.font = '600 30px Tajawal, sans-serif'; c.fillText('دار خادم القرآن الكريم · أخميم', Wd / 2, Ht - 120);
  }
  function render() {
    font(); document.querySelectorAll('[data-dk]').forEach(function (b) { b.classList.toggle('on', b.dataset.dk === mode); });
    var go = function () {
      if (mode === 'a') {
        var r = AY[((day + off) % AY.length + AY.length) % AY.length];
        sura(r[0]).then(function (a) {
          var t = []; for (var v = r[1]; v <= r[2]; v++) t.push(a[v - 1] + ' ﴿' + an(v) + '﴾');
          draw('آية اليوم', '﴿ ' + t.join(' ') + ' ﴾', 'سورة ' + Q.n[r[0] - 1] + ': ' + an(r[1]) + (r[2] > r[1] ? '-' + an(r[2]) : ''), true);
          $('dySrc').textContent = 'سورة ' + Q.n[r[0] - 1] + '، الآية ' + an(r[1]) + (r[2] > r[1] ? ' إلى ' + an(r[2]) : '') + '. النص من المصحف برواية حفص.';
        });
      } else {
        var load = HD ? Promise.resolve(HD) : fetch('data/verified.json').then(function (r) { return r.json(); }).then(function (j) { HD = j; return j; });
        load.then(function (j) {
          Object.keys(j).forEach(function (k) { if (HID.indexOf(k) < 0 && j[k].t.length <= 230) HID.push(k); });
          var h = j[HID[((day + off) % HID.length + HID.length) % HID.length]];
          draw('حديث اليوم', h.t, h.by + ' · ' + h.g, false);
          $('dySrc').innerHTML = esc(h.by) + '، درجته: ' + esc(h.g) + '. <a href="' + esc(h.u) + '" target="_blank" rel="noopener">المصدر: موسوعة الأحاديث النبوية</a>';
        });
      }
    };
    (document.fonts && document.fonts.load ? Promise.all([document.fonts.load("62px 'Amiri Quran'"), document.fonts.load('700 40px Amiri')]).catch(function () {}) : Promise.resolve()).then(go);
  }
  document.querySelectorAll('[data-dk]').forEach(function (b) { b.onclick = function () { mode = b.dataset.dk; off = 0; render(); }; });
  $('dyNext').onclick = function () { off++; render(); }; $('dyPrev').onclick = function () { off--; render(); };
  function blob() { return new Promise(function (ok) { $('dyCv').toBlob(ok, 'image/jpeg', 0.92); }); }
  $('dySave').onclick = function () { blob().then(function (b) { var a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = (mode === 'a' ? 'آية-اليوم' : 'حديث-اليوم') + '.jpg'; a.click(); }); };
  $('dyShare').onclick = function () { blob().then(function (b) { var f = new File([b], 'دار-خادم-القرآن.jpg', { type: 'image/jpeg' }); if (navigator.canShare && navigator.canShare({ files: [f] })) navigator.share({ files: [f], text: 'من دار خادم القرآن الكريم' }).catch(function () {}); else $('dySave').click(); }); };
  var tpd = $('tp-daily'); new MutationObserver(function () { if (!tpd.hidden && !tpd._r) { tpd._r = 1; render(); } }).observe(tpd, { attributes: true, attributeFilter: ['hidden'] });

  // ============ الأذكار والسبحة ============
  var AZ = [['6093', 3, 'صباحاً ومساءً'], ['6082', 3, 'صباحاً ومساءً: الإخلاص والفلق والناس'], ['5503', 1, 'صباحاً ومساءً'], ['3008', 1, 'في المساء'], ['5516', 100, 'في اليوم']];
  var AZK = 'dar_adhkar_' + new Date().toISOString().slice(0, 10), done = {}; try { done = JSON.parse(localStorage.getItem(AZK) || '{}'); } catch (e) {}
  function buzz(ms) { if (navigator.vibrate) try { navigator.vibrate(ms); } catch (e) {} }
  function azRender() {
    (HD ? Promise.resolve(HD) : fetch('data/verified.json').then(function (r) { return r.json(); }).then(function (j) { HD = j; return j; })).then(function (j) {
      $('azList').innerHTML = AZ.map(function (z) { var h = j[z[0]], n = done[z[0]] || 0; return '<button type="button" class="dx-azi' + (n >= z[1] ? ' done' : '') + '" data-az="' + z[0] + '"><p>' + esc(h.t) + '</p><span class="m"><span>' + esc(z[2]) + ' · ' + esc(h.by) + ' · ' + esc(h.g) + ' · <a href="' + esc(h.u) + '" target="_blank" rel="noopener">المصدر</a></span><span class="c">' + an(Math.min(n, z[1])) + ' / ' + an(z[1]) + '</span></span></button>'; }).join('');
    });
  }
  $('azList').addEventListener('click', function (e) { if (e.target.closest('a')) return; var b = e.target.closest('[data-az]'); if (!b) return; var id = b.dataset.az, z = AZ.filter(function (x) { return x[0] === id; })[0]; done[id] = Math.min((done[id] || 0) + 1, z[1]); buzz(done[id] >= z[1] ? [60, 40, 60] : 20); try { localStorage.setItem(AZK, JSON.stringify(done)); } catch (e) {} azRender(); });
  var SB = { p: 0, n: 100, c: 0, tot: 0 }; try { var s2 = JSON.parse(localStorage.getItem('dar_sebha') || 'null'); if (s2) SB = s2; } catch (e) {}
  $('sbP').selectedIndex = SB.p; $('sbN').value = SB.n;
  function sbShow() { $('sbC').textContent = an(SB.c); $('sbB').classList.toggle('done', SB.n > 0 && SB.c >= SB.n); $('sbL').textContent = SB.n > 0 && SB.c >= SB.n ? 'أتممت ' + an(SB.n) + '، تقبّل الله' : $('sbP').value; $('sbTot').textContent = 'مجموع تسبيحك على هذا الجهاز: ' + an(SB.tot); try { localStorage.setItem('dar_sebha', JSON.stringify(SB)); } catch (e) {} }
  $('sbB').onclick = function () { if (SB.n > 0 && SB.c >= SB.n) { SB.c = 0; } SB.c++; SB.tot++; buzz(SB.n > 0 && SB.c === SB.n ? [80, 50, 80] : 15); sbShow(); };
  $('sbR').onclick = function () { SB.c = 0; sbShow(); };
  $('sbP').onchange = function () { SB.p = $('sbP').selectedIndex; SB.c = 0; sbShow(); }; $('sbN').onchange = function () { SB.n = +$('sbN').value; SB.c = 0; sbShow(); };
  sbShow();
  var tpa = $('tp-adhkar'); new MutationObserver(function () { if (!tpa.hidden && !tpa._r) { tpa._r = 1; font(); azRender(); } }).observe(tpa, { attributes: true, attributeFilter: ['hidden'] });

  // ============ اتجاه القبلة ============
  var K = [21.422487, 39.826206], qb = null;
  function rad(d) { return d * Math.PI / 180; }
  function bearing(la, lo) { var p1 = rad(la), p2 = rad(K[0]), dl = rad(K[1] - lo); var y = Math.sin(dl) * Math.cos(p2), x = Math.cos(p1) * Math.sin(p2) - Math.sin(p1) * Math.cos(p2) * Math.cos(dl); return (Math.atan2(y, x) * 180 / Math.PI + 360) % 360; }
  function dist(la, lo) { var dp = rad(K[0] - la), dl = rad(K[1] - lo), a = Math.sin(dp / 2) * Math.sin(dp / 2) + Math.cos(rad(la)) * Math.cos(rad(K[0])) * Math.sin(dl / 2) * Math.sin(dl / 2); return 6371 * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a)); }
  function dirName(b) { return ['الشمال', 'الشمال الشرقي', 'الشرق', 'الجنوب الشرقي', 'الجنوب', 'الجنوب الغربي', 'الغرب', 'الشمال الغربي'][Math.round(b / 45) % 8]; }
  function setQ(la, lo, where) { qb = bearing(la, lo); $('qbK').style.transform = 'rotate(' + qb + 'deg)'; $('qbTxt').innerHTML = 'القبلة ' + where + ': <b>' + an(Math.round(qb)) + '°</b> من الشمال باتجاه عقارب الساعة (نحو ' + dirName(qb) + ')، والمسافة إلى مكة المكرمة نحو ' + an(Math.round(dist(la, lo))) + ' كم.'; }
  setQ(26.5627, 31.7461, 'من أخميم');
  $('qbLoc').onclick = function () { if (!navigator.geolocation) return; $('qbTxt').textContent = 'نحدد موقعك…'; navigator.geolocation.getCurrentPosition(function (p) { setQ(p.coords.latitude, p.coords.longitude, 'من موقعك'); }, function () { $('qbTxt').textContent = 'لم نتمكن من معرفة موقعك. اسمح للموقع بالوصول إلى الموقع الجغرافي، أو استعمل اتجاه أخميم.'; setTimeout(function () { setQ(26.5627, 31.7461, 'من أخميم'); }, 3000); }, { enableHighAccuracy: true, timeout: 12000 }); };
  var hd = null;
  function onOri(e) { var h = e.webkitCompassHeading != null ? e.webkitCompassHeading : (e.absolute || e.type === 'deviceorientationabsolute') && e.alpha != null ? 360 - e.alpha : null; if (h == null) return; hd = h; $('qbRose').style.transform = 'rotate(' + (-h) + 'deg)'; var d = ((qb - h) % 360 + 540) % 360 - 180; $('qbNote').textContent = Math.abs(d) < 5 ? 'أنت متجه إلى القبلة الآن.' : 'أدر الجوال ' + (d > 0 ? 'يميناً' : 'يساراً') + ' ' + an(Math.round(Math.abs(d))) + '° حتى يلتقي السهم الذهبي بالكعبة.'; }
  $('qbCmp').onclick = function () {
    var go = function () { window.addEventListener('deviceorientationabsolute', onOri, true); window.addEventListener('deviceorientation', onOri, true); setTimeout(function () { if (hd == null) $('qbNote').textContent = 'لم تصلنا قراءة البوصلة من جهازك. اتجه بالزاوية المكتوبة من الشمال، أو جرّب من الجوال.'; }, 3000); };
    if (window.DeviceOrientationEvent && typeof DeviceOrientationEvent.requestPermission === 'function') DeviceOrientationEvent.requestPermission().then(function (s) { if (s === 'granted') go(); }).catch(go); else go();
  };
})();
