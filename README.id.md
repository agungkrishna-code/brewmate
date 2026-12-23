<p align="center">
  <img src="docs/banner-id.svg" width="100%" alt="Brewmate. Tahu kapan menuang dan seberapa banyak. Profil tuangan sebuah resep naik ke 45, 120, 190, lalu 240 gram dalam 3 menit 15 detik." />
</p>

<p align="center">
  <strong><a href="https://github.com/agungkrishna-code/brewmate/releases/download/v1.4.0/Brewmate-1.4.0.apk">Unduh APK (v1.4.0)</a></strong>
  · Android 7.0 ke atas · 102 MB<br />
  <a href="README.md">English</a>
</p>

Brewmate adalah pendamping seduh Hario V60 untuk Android. Aplikasi ini menghitung
air, memandu waktu tiap tuangan, dan menyimpan catatan rasanya. Semua data ada di
HP Anda, jadi bisa dipakai dalam mode pesawat dan tanpa akun.

<p align="center">
  <img src="docs/id/home.png" width="32%" alt="Layar Beranda dengan resep terakhir pada kartu merah dan tombol Mulai seduh" />
  <img src="docs/id/timer.png" width="32%" alt="Timer seduh pada tahap kedua, menampilkan Tuang ke 120 g, waktu berjalan, dan sisa waktu ke tuangan berikutnya" />
  <img src="docs/id/recipes.png" width="32%" alt="Koleksi resep, tiap resep punya kartu berwarna dan profil tuangannya sendiri" />
</p>

## Yang bisa dilakukan

### Rencanakan seduhan

Atur dosis, rasio, suhu, bloom, dan sampai enam tuangan. Kalau satu tuangan
diubah, selisihnya masuk ke tuangan lain, sehingga jumlahnya selalu pas dengan total
air sampai 0,1 g. Simpan hasilnya sebagai resep, atau mulai dari salah satu dari
tiga resep bawaan.

### Ikuti tuangannya

Timer memenuhi layar dengan warna resepnya. Angka terbesar adalah berat yang
harus dicapai di timbangan. Di bawahnya ada profil tuangan, sisa waktu, dan tahap
berikutnya. HP bergetar saat tahap berganti dan layarnya tetap menyala.

### Simpan yang berhasil

Catat tiap seduhan beserta kopi, grinder, setelan gilingan, dan catatannya, lalu
beri nilai 1 sampai 5 untuk keasaman, kemanisan, kepahitan, body, kejernihan, dan
aftertaste. Dua seduhan bisa dibandingkan berdampingan, dan seduhan mana pun bisa
diulang dari jurnal.

### Belajar sambil menunggu

Ada delapan artikel panduan di dalam aplikasi: dasar V60, mencari gilingan yang
pas, air, kesegaran biji, teknik menuang, memperbaiki rasa asam atau pahit,
kalibrasi TIMEMORE, dan metode 4:6. Tiap artikel mencantumkan sumbernya.

Aplikasinya tersedia dalam bahasa Indonesia dan Inggris, dengan tema terang dan
gelap.

## Grinder

Brewmate sudah mengenal dua grinder tangan, dan Anda bisa menambahkan grinder
sendiri.

| | TIMEMORE Chestnut S5 Pro | TIMEMORE Chestnut C5 Pro |
|---|---|---|
| Klik per putaran | 90 | 48 |
| Perubahan per klik | 0,015 mm | 0,031 mm |
| Rentang pour-over dari pabrikan | 5.0 sampai 8.0 pada dial | tidak dirilis |
| Setelan ditulis sebagai | putaran dial, misalnya `6.5` | klik dari nol, misalnya `20` |

Satu klik di S5 Pro tidak sama dengan satu klik di C5 Pro, jadi Brewmate tidak
pernah mengonversi setelan antargrinder. Yang disimpan adalah setelan yang cocok
untuk tiap kopi di tiap grinder, bersama skor rasa terakhirnya.

## Layar lainnya

<details>
<summary>Grinder, jurnal, editor resep, panduan, dan pengaturan (tampilan bahasa Inggris)</summary>
<br />
<table align="center">
  <tr>
    <td width="33%"><img src="docs/grinder.png" width="250" alt="Layar Grinder dengan profil grinder dan setelan tersimpan" /></td>
    <td width="33%"><img src="docs/journal.png" width="250" alt="Jurnal berisi seduhan sebelumnya dan skornya" /></td>
    <td width="33%"><img src="docs/recipe-editor.png" width="250" alt="Editor resep" /></td>
  </tr>
  <tr>
    <td align="center">Grinder</td>
    <td align="center">Jurnal</td>
    <td align="center">Editor resep</td>
  </tr>
  <tr>
    <td width="33%"><img src="docs/guide.png" width="250" alt="Daftar artikel panduan seduh" /></td>
    <td width="33%"><img src="docs/guide-article.png" width="250" alt="Artikel dasar V60" /></td>
    <td width="33%"><img src="docs/settings.png" width="250" alt="Pengaturan" /></td>
  </tr>
  <tr>
    <td align="center">Panduan seduh</td>
    <td align="center">Artikel panduan</td>
    <td align="center">Pengaturan</td>
  </tr>
</table>
</details>

## Memasang dan memperbarui

1. Unduh APK dari [rilis v1.4.0](https://github.com/agungkrishna-code/brewmate/releases/tag/v1.4.0) di HP Anda.
2. Buka berkasnya. Android mungkin meminta izin memasang aplikasi dari browser
   atau pengelola berkas.
3. Untuk memperbarui, pasang APK baru di atas yang lama. Resep dan jurnal tetap
   ada.

> **Penting:** menghapus Brewmate ikut menghapus resep dan jurnal Anda. Ekspor
> cadangan dulu dari **Pengaturan**. Cadangan itu bisa dipulihkan di HP yang sama
> atau HP lain.

## Privasi dan keterbatasan

Brewmate tidak mengakses jaringan dan tidak memakai analitik. Cadangan berupa
berkas JSON yang hanya keluar dari HP kalau Anda membagikannya.

- Timer tidak membaca timbangan. Aplikasi menampilkan target, Anda yang menuang
  sampai angka itu.
- Tidak ada notifikasi saat tahap selesai, jadi biarkan timer tetap di layar.
- Kalau Android menutup aplikasi di latar belakang, seduhan yang sedang berjalan
  hilang.
- Tidak ada versi iOS.

## Untuk developer

Brewmate dibuat dengan Expo SDK 58, React Native, TypeScript, dan SQLite. Yang
dibutuhkan: Node.js 22.13+ atau 24.3+, JDK 17+, dan Android SDK.

```bash
git clone https://github.com/agungkrishna-code/brewmate.git
cd brewmate
npm ci
npm test
```

- [Panduan pengembangan](docs/development.id.md): menjalankan aplikasi, membuat
  APK, dan mengatasi error build
- [Arsitektur](docs/architecture.md) (Inggris): struktur proyek, model data,
  perhitungan air, dan catatan desain

## Lisensi

[MIT](LICENSE). Huruf Archivo memakai
[SIL Open Font License](assets/fonts/OFL.txt).

Resep bawaan dan rentang gilingan adalah titik awal, bukan aturan. Ubah gilingan,
ganti suhunya, dan percayai rasa di cangkir Anda.
