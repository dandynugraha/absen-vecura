# Daftar Hadir Vecura Campus Friends 2026

Halaman absensi untuk workshop **No-Code Docking with AI** (IPB University).
Satu pertanyaan per layar, jalan di HP maupun laptop, data masuk langsung ke Google Sheets.
Tiap sesi punya **sheet/tab sendiri** di spreadsheet yang sama, jadi peserta yang telat absen
tetap masuk ke sesinya sendiri dan tidak tercampur dengan sesi lain.

## Yang dikumpulkan (sesuai kebutuhan laporan ke Vecura)

Nama lengkap · email (diarahkan ke email kampus) · WhatsApp (opsional) · institusi ·
fakultas/program studi · jenjang · angkatan · status akun Vecura · pemakaian kode referral ·
pemahaman docking sebelum sesi (1-5) · keyakinan setelah sesi (1-5) · yang ingin dicoba ·
kesan/masukan · persetujuan data & dokumentasi · timestamp, durasi pengisian, jenis perangkat.

## Menghubungkan ke spreadsheet (sekali saja, ±2 menit)

1. Buka spreadsheet absensi di Google Sheets.
2. **Extensions → Apps Script**, hapus isinya, tempel seluruh isi `apps-script/Code.gs`, simpan.
3. **Deploy → New deployment → Web app**
   - Execute as: **Me**
   - Who has access: **Anyone**
   Deploy, lalu izinkan aksesnya.
4. Salin **Web app URL** (berakhiran `/exec`) ke `js/config.js` pada kolom `endpoint`, commit, push.

Kalau isi `Code.gs` diubah setelah ini, jangan bikin deployment baru: **Deploy → Manage
deployments → ikon pensil → Version: New version → Deploy**, supaya URL `/exec`-nya tetap sama.

Script-nya menempel pada spreadsheet itu sendiri, jadi **link/ID spreadsheet tidak pernah muncul
di kode yang di-deploy**. Orang yang membuka repo ini tidak bisa menemukan sheet-nya.

## Catatan teknis

- Pengiriman memakai JSONP (`doGet`) supaya hasilnya bisa dipastikan berhasil; kalau gagal,
  otomatis jatuh ke POST `no-cors` dan, kalau tetap gagal, isian diantrikan di `localStorage`
  dan dikirim ulang saat halaman dibuka lagi dengan internet.
- Tiap sesi ditulis ke tab sendiri, namanya diambil dari `sheet` pada `js/config.js`
  (`PPM Baitul Ilmi 18 Des`, `Online 23 Des`). Tab dibuat otomatis beserta headernya saat
  ada yang mengisi untuk pertama kali, jadi tidak perlu disiapkan manual.
- Entri ganda (email yang sama pada sesi yang sama) tidak ditulis dua kali oleh Apps Script.
- Musik latar: `assets/sound.mp3`, menyala otomatis; kalau browser memblokir autoplay,
  musik mulai pada sentuhan pertama. Tombol pengatur ada di pojok kanan atas.
- Ubah daftar sesi di `js/config.js` (`events`).
