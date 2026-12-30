/* Vecura Campus Friends 2026: attendance form engine.
   One question per screen, keyboard friendly, works offline-ish (queued retry). */
(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) {
    return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };

  /* ---------------- questions ---------------- */
  var EVENTS = (window.VCF_CONFIG && window.VCF_CONFIG.events) || [];
  /** Acara yang sedang dipilih, dipakai untuk mengisi awal kolom kampus. */
  function ev() {
    for (var i = 0; i < EVENTS.length; i++) if (EVENTS[i].id === answers.event) return EVENTS[i];
    return null;
  }
  var REF = (window.VCF_CONFIG && window.VCF_CONFIG.referral) || '';

  var STEPS = [
    { key: 'event', kind: 'choice', q: 'Kamu ikut sesi yang mana?', sub: 'Pilih sesi yang kamu hadiri hari ini.',
      options: EVENTS.map(function (e, i) { return { v: e.id, label: e.label, note: e.note }; }), required: true },

    { key: 'name', kind: 'text', q: 'Siapa nama lengkap kamu?', sub: 'Tulis sesuai nama resmi, ya. Ini yang masuk ke daftar hadir.',
      placeholder: 'Nama lengkap', required: true,
      check: function (v) { return v.trim().length >= 3 ? '' : 'Nama minimal 3 huruf.'; } },

    { key: 'email', kind: 'email', q: 'Email kamu apa?', sub: 'Pakai email kampus (@apps.ipb.ac.id) kalau ada, karena email kampus yang dihitung sebagai akademisi di Vecura.',
      placeholder: 'nama@apps.ipb.ac.id', required: true,
      check: function (v) { return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim()) ? '' : 'Format email belum benar.'; },
      live: function (v) {
        var d = (v.split('@')[1] || '').toLowerCase();
        if (!d || d.indexOf('.') < 0) return '';
        return /(\.ac\.|\.edu|\.sch\.|\.ac$|\.edu$)/.test(d) ? ''
          : 'Catatan: email kampus (@apps.ipb.ac.id) yang dihitung Vecura sebagai akademisi. Email pribadi tetap boleh, tapi tidak masuk hitungan akademik.';
      } },

    { key: 'phone', kind: 'tel', q: 'Nomor WhatsApp kamu?', sub: 'Opsional. Dipakai kalau ada info susulan soal workshop.',
      placeholder: '08xxxxxxxxxx', required: false,
      check: function (v) { return (!v.trim() || /^[0-9 +\-()]{8,20}$/.test(v.trim())) ? '' : 'Nomor cuma boleh angka, spasi, + atau -.'; } },

    { key: 'institution', kind: 'text', q: 'Kamu dari kampus / institusi mana?', sub: 'Tulis nama lengkap kampus atau instansinya.',
      placeholder: 'Nama kampus kamu',
      prefill: function () { var e = ev(); return (e && e.campus) || ''; }, required: true,
      check: function (v) { return v.trim().length >= 2 ? '' : 'Isi dulu ya.'; } },

    { key: 'program', kind: 'text', q: 'Fakultas / program studi kamu?', sub: 'Contoh: FMIPA, Biokimia, atau Fahutan, Teknologi Hasil Hutan.',
      placeholder: 'Fakultas / Program studi',
      prefill: function () { var e = ev(); return (e && e.program) || ''; }, required: true,
      check: function (v) { return v.trim().length >= 2 ? '' : 'Isi dulu ya.'; } },

    { key: 'level', kind: 'choice', q: 'Status kamu sekarang?', sub: '',
      options: [{ v: 'Undergraduate (S1)', label: 'Mahasiswa S1' }, { v: 'Master (S2)', label: 'Mahasiswa S2' },
                { v: 'Doctoral (S3)', label: 'Mahasiswa S3' }, { v: 'Lecturer / staff', label: 'Dosen / staf' },
                { v: 'Other', label: 'Lainnya' }], required: true },

    { key: 'year', kind: 'text', q: 'Angkatan / tahun masuk?', sub: 'Opsional. Kosongkan kalau tidak relevan.',
      placeholder: '2025', required: false },

    { key: 'account', kind: 'choice', q: 'Sudah punya akun Vecura?', sub: 'Jawab apa adanya, ini yang dilaporkan ke Vecura.',
      options: [{ v: 'Created today', label: 'Baru dibuat hari ini', note: 'Daftar barusan di sesi ini' },
                { v: 'Had one before', label: 'Sudah punya sebelumnya' },
                { v: 'Not yet', label: 'Belum, nanti menyusul' }], required: true },

    { key: 'referral', kind: 'choice', q: 'Pakai kode referral ' + REF + '?', sub: 'Kode ini yang menandai kamu datang dari workshop ini.',
      options: [{ v: 'Yes', label: 'Ya, pakai' }, { v: 'No', label: 'Tidak pakai' },
                { v: 'Not sure', label: 'Lupa / tidak yakin' }], required: true },

    { key: 'familiarity', kind: 'scale', q: 'Sebelum sesi ini, seberapa paham kamu soal molecular docking?',
      sub: '1 = belum pernah dengar, 5 = sudah pernah menjalankan sendiri.',
      low: 'Belum pernah dengar', high: 'Pernah menjalankan', required: true },

    { key: 'confidence', kind: 'scale', q: 'Setelah sesi ini, seberapa yakin kamu bisa mencoba sendiri?',
      sub: '1 = belum yakin sama sekali, 5 = siap jalan sendiri.',
      low: 'Belum yakin', high: 'Siap jalan sendiri', required: true },

    { key: 'interest', kind: 'choice', q: 'Yang paling ingin kamu coba duluan?', sub: '',
      options: [{ v: 'Molecular docking', label: 'Molecular docking' },
                { v: 'Protein structure prediction', label: 'Prediksi struktur protein' },
                { v: 'Literature / AI agent', label: 'Cari literatur pakai AI agent' },
                { v: 'Still exploring', label: 'Masih mau lihat-lihat dulu' }], required: true },

    { key: 'feedback', kind: 'textarea', q: 'Satu kalimat kesan atau masukan?',
      sub: 'Opsional, tapi sangat membantu. Boleh dipakai sebagai testimoni di laporan ke Vecura.',
      placeholder: 'Misalnya: ternyata docking bisa dicoba tanpa install apa-apa…', required: false },

    { key: 'consent', kind: 'consent', q: 'Terakhir: izin data', sub: 'Centang yang kamu setujui.',
      items: [{ k: 'consentData', required: true, label: 'Saya setuju data kehadiran ini (nama, email, kampus, program studi) dibagikan ke <b>Vecura (NYB.AI PTE. LTD.)</b> sebagai laporan kegiatan Vecura Campus Friends 2026.', note: 'Wajib, karena ini memang berkas laporan acara.' },
              { k: 'consentPhoto', required: false, label: 'Saya tidak keberatan foto / dokumentasi kegiatan dipakai untuk laporan dan media sosial.', note: 'Opsional.' }] }
  ];

  /* ---------------- state ---------------- */
  var answers = {}, idx = -1, started = 0;
  var host = $('stepHost'), prog = $('progwrap'), pbar = $('pbarFill'), pnum = $('pnum'), pct = $('ppct');

  function visible() { return STEPS; }

  /* ---------------- rendering ---------------- */
  function render() {
    var s = STEPS[idx];
    var h = '<div class="step live"><div class="kicker">Pertanyaan ' + (idx + 1) + ' dari ' + STEPS.length + '</div>';
    h += '<h2 class="q">' + s.q + (s.required ? ' <span class="req">*</span>' : '') + '</h2>';
    if (s.sub) h += '<p class="sub">' + s.sub + '</p>';

    if (s.kind === 'text' || s.kind === 'email' || s.kind === 'tel') {
      var type = s.kind === 'text' ? 'text' : s.kind;
      var im = s.kind === 'email' ? ' inputmode="email" autocapitalize="off" autocorrect="off"'
             : s.kind === 'tel' ? ' inputmode="tel"' : ' autocapitalize="words"';
      h += '<div class="field"><input id="inp" type="' + type + '"' + im + ' placeholder="' + esc(s.placeholder || '') +
           '" value="' + esc(answers[s.key] != null ? answers[s.key]
             : (typeof s.prefill === 'function' ? s.prefill() : (s.prefill || ''))) + '"></div>';
      h += '<div class="hint">Tekan <b>Enter</b> untuk lanjut' + (s.required ? '' : ' · boleh dikosongkan') + '</div>';
      if (s.live) h += '<div class="softnote" id="live"></div>';
    } else if (s.kind === 'textarea') {
      h += '<div class="field"><textarea id="inp" placeholder="' + esc(s.placeholder || '') + '">' +
           esc(answers[s.key] || '') + '</textarea></div>';
      h += '<div class="hint">Boleh dikosongkan</div>';
    } else if (s.kind === 'choice') {
      h += '<div class="opts" id="opts">';
      s.options.forEach(function (o, i) {
        var k = String.fromCharCode(65 + i);
        h += '<button type="button" class="opt' + (answers[s.key] === o.v ? ' sel' : '') + '" data-v="' + esc(o.v) +
             '"><span class="key">' + k + '</span><span class="lbl">' + o.label +
             (o.note ? '<small>' + o.note + '</small>' : '') + '</span></button>';
      });
      h += '</div><div class="hint">Tekan <b>A-' + String.fromCharCode(64 + s.options.length) + '</b> atau klik pilihannya</div>';
    } else if (s.kind === 'scale') {
      h += '<div class="opts scale" id="opts">';
      for (var i = 1; i <= 5; i++) {
        h += '<button type="button" class="opt' + (String(answers[s.key]) === String(i) ? ' sel' : '') + '" data-v="' + i +
             '"><span class="key">' + i + '</span><span class="lbl">' +
             (i === 1 ? s.low : i === 5 ? s.high : '&nbsp;') + '</span></button>';
      }
      h += '</div><div class="scalelab"><span>' + s.low + '</span><span>' + s.high + '</span></div>';
      h += '<div class="hint">Tekan <b>1-5</b></div>';
    } else if (s.kind === 'consent') {
      h += '<div class="field" id="opts">';
      s.items.forEach(function (it) {
        h += '<label class="check' + (answers[it.k] ? ' sel' : '') + '" data-k="' + it.k + '"><span class="box">' +
             (answers[it.k] ? '✓' : '') + '</span><span>' + it.label +
             (it.note ? '<small>' + it.note + '</small>' : '') + '</span></label>';
      });
      h += '</div>';
    }
    h += '<div class="err" id="err"></div></div>';
    host.innerHTML = h;

    // wiring
    var inp = $('inp');
    if (inp) {
      setTimeout(function () { if (window.innerWidth > 760) inp.focus(); }, 60);
      inp.addEventListener('keydown', function (e) {
        if (e.key === 'Enter' && s.kind !== 'textarea') { e.preventDefault(); next(); }
      });
      inp.addEventListener('input', function () {
        clearErr();
        var n = document.getElementById('live');
        if (n) { var m = s.live ? s.live(inp.value) : ''; n.textContent = m; n.classList.toggle('on', !!m); }
      });
    }
    var opts = $('opts');
    if (opts) {
      opts.addEventListener('click', function (e) {
        var b = e.target.closest('.opt'); var c = e.target.closest('.check');
        if (b) { pick(b.getAttribute('data-v')); }
        else if (c) { e.preventDefault(); toggle(c.getAttribute('data-k')); }
      });
    }
    paint();
    $('back').style.visibility = idx === 0 ? 'hidden' : 'visible';
    $('next').textContent = idx === STEPS.length - 1 ? 'Kirim absen' : 'Lanjut →';
  }

  function pick(v) {
    var s = STEPS[idx]; answers[s.key] = v; clearErr();
    [].forEach.call(host.querySelectorAll('.opt'), function (b) {
      b.classList.toggle('sel', b.getAttribute('data-v') === String(v));
    });
    save();
    setTimeout(next, 230);
  }
  function toggle(k) {
    answers[k] = !answers[k]; clearErr(); save();
    var el = host.querySelector('.check[data-k="' + k + '"]');
    el.classList.toggle('sel', !!answers[k]);
    el.querySelector('.box').textContent = answers[k] ? '✓' : '';
  }
  function clearErr() { var e = $('err'); if (e) e.classList.remove('on'); }
  function showErr(m) { var e = $('err'); if (e) { e.textContent = m; e.classList.add('on'); } }

  function paint() {
    var p = Math.round(idx / STEPS.length * 100);
    pbar.style.width = p + '%';
    pnum.textContent = 'Pertanyaan ' + (idx + 1) + ' / ' + STEPS.length;
    pct.textContent = p + '%';
  }

  /* ---------------- navigation ---------------- */
  function collect() {
    var s = STEPS[idx], inp = $('inp');
    if (inp) answers[s.key] = inp.value.trim();
  }
  /** Nilai v masih salah satu pilihan yang ada di langkah s? */
  function known(s, v) {
    if (v == null || v === '') return false;
    if (s.kind === 'choice') {
      for (var i = 0; i < s.options.length; i++) if (s.options[i].v === v) return true;
      return false;
    }
    if (s.kind === 'scale') return ['1', '2', '3', '4', '5'].indexOf(String(v)) >= 0;
    return true;
  }

  /** Buang jawaban lama yang pilihannya sudah tidak ada lagi.
     Tanpa ini, draft dari daftar acara versi lama membuat langkah pilih acara
     lolos tanpa dipilih, dan baris absennya masuk ke tab yang salah. */
  function scrub(a) {
    STEPS.forEach(function (st) {
      if ((st.kind === 'choice' || st.kind === 'scale') && a[st.key] != null && !known(st, a[st.key])) {
        delete a[st.key];
      }
    });
    return a;
  }

  function valid() {
    var s = STEPS[idx];
    if (s.kind === 'consent') {
      var bad = s.items.filter(function (it) { return it.required && !answers[it.k]; });
      if (bad.length) { showErr('Centang persetujuan yang wajib dulu ya.'); return false; }
      return true;
    }
    var v = answers[s.key];
    var pick = s.kind === 'choice' || s.kind === 'scale';
    if (pick && v != null && !known(s, v)) { delete answers[s.key]; v = null; }
    if (s.required && (v == null || v === '')) {
      showErr(pick ? 'Pilih salah satu dulu ya.' : 'Bagian ini wajib diisi.');
      return false;
    }
    if (s.check) { var m = s.check(v == null ? '' : String(v)); if (m) { showErr(m); return false; } }
    return true;
  }
  function next() {
    collect(); if (!valid()) return;
    save();
    if (idx === STEPS.length - 1) { submit(); return; }
    idx++; render();
  }
  function back() { collect(); save(); if (idx > 0) { idx--; render(); } }

  /* ---------------- persistence ---------------- */
  var LS = 'vcf26-absen-draft';
  function save() { try { localStorage.setItem(LS, JSON.stringify({ a: answers, i: idx, t: started })); } catch (e) {} }
  function load() {
    try {
      var d = JSON.parse(localStorage.getItem(LS) || 'null');
      if (d && d.a && Object.keys(d.a).length) {
        answers = scrub(d.a); started = d.t || Date.now();
        // Kalau acaranya terhapus karena sudah tidak ada, mulai lagi dari langkah itu.
        var evStep = 0;
        for (var k = 0; k < STEPS.length; k++) if (STEPS[k].key === 'event') { evStep = k; break; }
        var at = d.i || 0;
        return answers.event == null && at > evStep ? evStep : at;
      }
    } catch (e) {}
    return null;
  }
  function clearDraft() { try { localStorage.removeItem(LS); } catch (e) {} }

  function queue(row) {
    try {
      var q = JSON.parse(localStorage.getItem('vcf26-absen-queue') || '[]');
      q.push(row); localStorage.setItem('vcf26-absen-queue', JSON.stringify(q));
    } catch (e) {}
  }
  function dequeueAll() {
    var q = [];
    try { q = JSON.parse(localStorage.getItem('vcf26-absen-queue') || '[]'); } catch (e) {}
    if (!q.length) return;
    var left = [];
    var done = 0;
    q.forEach(function (row) {
      post(row, function (ok) {
        done++;
        if (!ok) left.push(row);
        if (done === q.length) { try { localStorage.setItem('vcf26-absen-queue', JSON.stringify(left)); } catch (e) {} }
      });
    });
  }

  /* ---------------- sending ---------------- */
  var CFG = window.VCF_CONFIG || {};
  function payload() {
    var e = EVENTS.filter(function (e) { return e.id === answers.event; })[0] || {};
    var dur = Math.max(1, Math.round((Date.now() - started) / 1000));
    return {
      event: e.label || answers.event || '',
      sheet: e.sheet || e.label || '',
      eventId: e.id || answers.event || '',
      eventDate: e.date || '',
      format: e.format || '',
      name: answers.name || '',
      email: (answers.email || '').toLowerCase(),
      phone: answers.phone || '',
      institution: answers.institution || '',
      program: answers.program || '',
      level: answers.level || '',
      year: answers.year || '',
      account: answers.account || '',
      referralUsed: answers.referral || '',
      referralCode: REF,
      familiarity: answers.familiarity || '',
      confidence: answers.confidence || '',
      interest: answers.interest || '',
      feedback: answers.feedback || '',
      consentData: answers.consentData ? 'Yes' : 'No',
      consentPhoto: answers.consentPhoto ? 'Yes' : 'No',
      durationSec: dur,
      device: /Mobi|Android|iPhone/i.test(navigator.userAgent) ? 'Phone' : 'Desktop',
      submittedAt: new Date().toISOString()
    };
  }

  function post(row, done) {
    var url = CFG.endpoint;
    if (!url || /PASTE/i.test(url)) { done(false); return; }
    var fin = false, t;
    var cb = 'vcf' + Date.now() + Math.floor(Math.random() * 1e4);
    window[cb] = function (res) {
      if (fin) return; fin = true; clearTimeout(t); cleanup();
      done(!!(res && res.ok));
    };
    var sc = document.createElement('script');
    function cleanup() { try { delete window[cb]; } catch (e) { window[cb] = undefined; }
      if (sc.parentNode) sc.parentNode.removeChild(sc); }
    sc.src = url + (url.indexOf('?') < 0 ? '?' : '&') + 'callback=' + cb + '&payload=' +
             encodeURIComponent(JSON.stringify(row));
    sc.onerror = function () { if (fin) return; fin = true; clearTimeout(t); cleanup(); fallback(row, done); };
    t = setTimeout(function () { if (fin) return; fin = true; cleanup(); fallback(row, done); }, 9000);
    document.head.appendChild(sc);
  }
  // opaque POST: cannot be read back, but it does reach the script
  function fallback(row, done) {
    if (!window.fetch) { done(false); return; }
    fetch(CFG.endpoint, { method: 'POST', mode: 'no-cors', headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify(row) }).then(function () { done(true); }).catch(function () { done(false); });
  }

  function submit() {
    // Pengaman terakhir: tanpa acara yang dikenal, barisnya akan membuat tab
    // baru yang ngawur di spreadsheet. Lebih baik balik ke langkah itu.
    if (!ev()) {
      delete answers.event;
      for (var k = 0; k < STEPS.length; k++) if (STEPS[k].key === 'event') { idx = k; break; }
      save(); render();
      showErr('Pilih dulu kamu ikut sesi yang mana ya.');
      return;
    }
    var row = payload();
    $('send').classList.add('on');
    $('nav').classList.add('hide');
    var finished = false;
    post(row, function (ok) {
      if (finished) return; finished = true;
      if (!ok) { queue(row); }
      finish(row, ok);
    });
  }

  function finish(row, ok) {
    clearDraft();
    $('send').classList.remove('on');
    prog.classList.remove('on');
    $('nav').classList.add('hide');
    host.innerHTML =
      '<div class="step live done">' +
        '<div class="tick">✓</div>' +
        '<h1 style="margin-top:18px">Absen terekam!</h1>' +
        '<p class="sub">Terima kasih sudah ikut, <b>' + esc(row.name.split(' ')[0]) + '</b>. ' +
          'Kehadiran kamu masuk ke laporan Vecura Campus Friends 2026.</p>' +
        '<div class="summary">' +
          srow('Nama', row.name) + srow('Email', row.email) +
          srow('Kampus', row.institution) + srow('Sesi', row.event) +
        '</div>' +
        (ok ? '' : '<p class="note" style="color:#9A3412">Catatan: koneksi tadi lemah, jadi data disimpan dulu di HP kamu ' +
          'dan akan terkirim otomatis saat kamu buka halaman ini lagi dengan internet. Jangan hapus data browser dulu, ya.</p>') +
        '<div class="pill">Kode referral: <span class="code">' + REF + '</span></div>' +
        '<p class="note" style="text-align:center">Belum bikin akun? Buka <b>app.vecura.com/signup</b> dan pakai kode di atas ' +
          'untuk 50.000 token bonus di bulan pertama.</p>' +
        '<img src="assets/happy.png" alt="">' +
        '<button class="btn ghost big" id="again" style="margin-top:6px">Isi absen untuk orang lain ↻</button>' +
      '</div>';
    $('again').addEventListener('click', function () { answers = {}; idx = 0; started = Date.now();
      prog.classList.add('on'); $('nav').classList.remove('hide'); render(); });
    sound.nudge();
  }
  function srow(k, v) { return '<div class="srow"><span>' + k + '</span><b>' + esc(v) + '</b></div>'; }

  /* ---------------- sound ---------------- */
  var sound = (function () {
    var a = $('bgm'), btn = $('snd'), armed = false;
    function icon(on) {
      btn.classList.toggle('off', !on);
      btn.innerHTML = on ? '&#128266;' : '&#128263;';
      btn.setAttribute('aria-label', on ? 'Matikan musik' : 'Nyalakan musik');
    }
    function want(v) { try { localStorage.setItem('vcf26-absen-sound', v ? '1' : '0'); } catch (e) {} }
    function wanted() { try { return localStorage.getItem('vcf26-absen-sound') !== '0'; } catch (e) { return true; } }
    function fade() {
      var v = a.volume; var t = setInterval(function () {
        v += 0.035; a.volume = Math.min(0.32, v); if (v >= 0.32) clearInterval(t); }, 70);
    }
    function arm() {
      if (armed) return; armed = true;
      var go = function () { armed = false; try_(); };
      ['pointerdown', 'keydown', 'touchstart'].forEach(function (ev) {
        document.addEventListener(ev, go, { once: true, passive: true }); });
    }
    function try_() {
      a.volume = 0;
      var p = a.play();
      if (p && p.then) p.then(function () { fade(); }).catch(function () { icon(false); arm(); });
    }
    a.addEventListener('playing', function () { icon(true); });
    a.addEventListener('pause', function () { icon(false); });
    btn.addEventListener('click', function () {
      if (!a.paused) { a.pause(); want(false); } else { want(true); try_(); }
    });
    icon(false);
    return {
      auto: function () { if (wanted()) try_(); else icon(false); },
      nudge: function () { if (a.paused && wanted()) try_(); }
    };
  })();

  /* ---------------- start ---------------- */
  function start(resume) {
    started = started || Date.now();
    idx = resume != null ? Math.min(resume, STEPS.length - 1) : 0;
    prog.classList.add('on');
    $('nav').classList.remove('hide');
    render();
    sound.auto();
  }

  function intro() {
    var saved = load();
    host.innerHTML =
      '<div class="step live hero">' +
        '<img class="mascot" src="assets/wave.png" alt="">' +
        '<div class="kicker">Vecura Campus Friends 2026</div>' +
        '<h1>Daftar Hadir Workshop</h1>' +
        '<p class="sub">No-Code Docking with AI · dipandu Muhammad Dandy Nugraha, Vecura Campus Friend 2026 ' +
          '(student ambassador), Bioinformatika IPB University.</p>' +
        '<div class="meta">' +
          '<div class="metarow"><span class="ic">⏱</span><span>Sekitar <b>2 menit</b>, ' + STEPS.length + ' pertanyaan singkat.</span></div>' +
          '<div class="metarow"><span class="ic">📋</span><span>Isinya jadi <b>laporan resmi kegiatan</b> ke Vecura (NYB.AI PTE. LTD.).</span></div>' +
          '<div class="metarow"><span class="ic">📱</span><span>Bisa dari HP atau laptop. Satu orang satu kali isi.</span></div>' +
        '</div>' +
        '<button class="btn primary big" id="go" style="margin-top:22px">' +
          (saved != null ? 'Lanjutkan isian ✍️' : 'Mulai isi absen →') + '</button>' +
        (saved != null ? '<button class="btn ghost big" id="fresh" style="margin-top:10px">Mulai dari awal</button>' : '') +
        '<p class="note">Data yang diminta: nama, email, kampus, program studi, status akun Vecura, dan kesan singkat. ' +
          'Dipakai hanya untuk laporan kehadiran kegiatan ini ke Vecura dan dokumentasi panitia. ' +
          'Tidak dijual atau dipakai untuk keperluan lain.</p>' +
      '</div>';
    if (!CFG.endpoint || /PASTE/i.test(CFG.endpoint)) {
      var w = document.createElement('div');
      w.className = 'softnote on';
      w.style.marginTop = '14px';
      w.innerHTML = '<b>Belum terhubung ke spreadsheet.</b> Panitia: deploy dulu Apps Script-nya, ' +
        'lalu isi <code>endpoint</code> di <code>js/config.js</code>. Isian sementara disimpan di perangkat ini.';
      host.querySelector('.hero').appendChild(w);
    }
    $('go').addEventListener('click', function () { start(saved != null ? saved : 0); });
    if ($('fresh')) $('fresh').addEventListener('click', function () {
      clearDraft(); answers = {}; started = Date.now(); start(0); });
    $('nav').classList.add('hide');
    dequeueAll();
  }

  /* keyboard */
  document.addEventListener('keydown', function (e) {
    if (idx < 0) { if (e.key === 'Enter' && $('go')) $('go').click(); return; }
    var s = STEPS[idx];
    var tag = (e.target.tagName || '').toLowerCase();
    if (tag === 'input' || tag === 'textarea') {
      if (e.key === 'Escape') e.target.blur();
      return;
    }
    if (e.key === 'Enter') { e.preventDefault(); next(); return; }
    if (e.key === 'Backspace') { e.preventDefault(); back(); return; }
    if (s.kind === 'choice') {
      var i = e.key.toUpperCase().charCodeAt(0) - 65;
      if (i >= 0 && i < s.options.length) { e.preventDefault(); pick(s.options[i].v); }
    } else if (s.kind === 'scale') {
      if (/^[1-5]$/.test(e.key)) { e.preventDefault(); pick(e.key); }
    }
  });

  $('next').addEventListener('click', next);
  $('back').addEventListener('click', back);
  window.addEventListener('online', function () { $('warn').classList.remove('on'); dequeueAll(); });
  window.addEventListener('offline', function () { $('warn').classList.add('on'); });
  if (!navigator.onLine) $('warn').classList.add('on');

  intro();
})();
