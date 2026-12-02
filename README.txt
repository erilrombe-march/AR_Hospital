AR HOSPITAL – PROYEK WEB AR (MINGGU 1–4)
=========================================

BASIS TEKNOLOGI
- HTML, CSS, JavaScript
- Three.js untuk model 3D
- MindAR 1.2.5 untuk image tracking otomatis
- Tidak menggunakan Unity

FITUR
1. Beranda AR Hospital.
2. Katalog 7 kategori peralatan: ranjang pasien, monitor pasien, ventilator,
   alat infus, alat bedah, kursi roda, dan defibrilator.
3. Pratinjau model 3D yang dapat diputar dan diperbesar.
4. Informasi nama, fungsi, cara kerja umum, dan komponen utama.
5. Mode kamera dengan image tracking otomatis menggunakan MindAR.
6. Status marker terdeteksi / tidak terlihat.
7. UI responsif untuk desktop dan HP.

PENTING: LANGKAH WAJIB KOMPILASI MARKER
MindAR membutuhkan file target .mind. Gambar marker disediakan di:
targets/AR_Hospital_Marker.png

Cara membuat file .mind:
1. Buka https://hiukim.github.io/mind-ar-js-doc/tools/compile
2. Upload file targets/AR_Hospital_Marker.png.
3. Tekan Start / Compile dan tunggu proses selesai.
4. Unduh hasil kompilasi dengan nama AR_Hospital_Marker.mind.
5. Letakkan file tersebut di folder targets, sejajar dengan file PNG.
   Struktur yang benar:
   targets/
      AR_Hospital_Marker.png
      AR_Hospital_Marker.mind
6. Jangan mengganti nama file .mind karena app.js merujuk nama tersebut.

CARA MENJALANKAN DI KOMPUTER
1. Ekstrak ZIP.
2. Pastikan komputer tersambung internet (library Three.js dan MindAR dimuat dari CDN).
3. Buka terminal di folder proyek.
4. Jalankan: python -m http.server 8000
5. Buka http://localhost:8000 di Chrome.
6. Pilih kategori > Coba Mode Kamera > Mulai Pelacakan Marker.
7. Izinkan kamera, lalu arahkan kamera ke marker yang dicetak.

CARA UJI DI HP ANDROID
1. Upload seluruh isi folder ke hosting HTTPS (misalnya GitHub Pages atau Netlify).
2. Pastikan file targets/AR_Hospital_Marker.mind ikut ter-upload.
3. Buka URL HTTPS dari Chrome Android.
4. Pilih kategori, buka Mode Kamera, lalu izinkan kamera.
5. Arahkan kamera belakang ke marker cetak. Coba jarak 20–50 cm dan pencahayaan cukup.

TROUBLESHOOTING
- Jika pesan file .mind belum ada: lakukan kompilasi marker dan simpan ke folder targets.
- Jika kamera gagal: gunakan HTTPS/localhost, izinkan izin kamera, dan tutup aplikasi lain yang memakai kamera.
- Jika marker sulit dikenali: cetak marker dengan kualitas tinggi, jangan dilipat, hindari pantulan,
  dan pastikan seluruh gambar terlihat di kamera.
- Jika objek terlalu besar/kecil: ubah model.scale.setScalar(.22) di app.js.
- Jika model terbalik: sesuaikan model.rotation.x pada bagian trackedAnchor.

TARGET MINGGU KEEMPAT
- Aplikasi web AR selesai secara struktur dan fitur utama.
- Model 3D dan informasi tersedia untuk tujuh kategori.
- UI/UX responsif dan navigasi utama tersedia.
- Integrasi MindAR image tracking tersedia.
- Tahap kompilasi .mind, deployment HTTPS, dan pengujian fisik perlu dilakukan
  pada perangkat pengguna sebelum dinyatakan lulus uji lapangan.

CATATAN AKADEMIK
Ini adalah media edukasi umum. Informasi bukan petunjuk penggunaan klinis alat medis.
Mode image tracking menggunakan marker gambar, bukan QR/barcode.
