# Panduan pengembangan

[English](development.md) · [Arsitektur (Inggris)](architecture.md) · [README](../README.id.md)

Target aplikasi ini hanya Android. Langkah di bawah ditulis untuk Windows dan
Android Studio karena skrip build-nya memakai PowerShell. Perintah npm dan Expo
sama di semua sistem.

- [Kebutuhan](#kebutuhan)
- [Menjalankan pertama kali](#menjalankan-pertama-kali)
- [Pemeriksaan](#pemeriksaan)
- [Membuat APK](#membuat-apk)
- [Catatan build di Windows](#catatan-build-di-windows)
- [Masalah yang sering muncul](#masalah-yang-sering-muncul)

## Kebutuhan

| Kebutuhan | Versi | Cek dengan |
|---|---|---|
| Node.js | 22.13+, 24.3+, atau 26+ | `node -v` |
| JDK | 17 atau lebih baru (diuji dengan JDK 25) | `java -version` |
| Android SDK Platform | 37 | SDK Manager di Android Studio |
| Perangkat | emulator, atau HP dengan USB debugging | `adb devices` |
| Python 3 | hanya untuk `verify-schema.py` | `python --version` |

Arahkan `ANDROID_HOME` ke folder SDK dan `JAVA_HOME` ke folder JDK:

```powershell
setx ANDROID_HOME "$env:LOCALAPPDATA\Android\Sdk"
```

Tutup lalu buka lagi terminal setelah `setx`.

### Menyiapkan emulator

1. Buka Android Studio, lalu **Tools > Device Manager**.
2. Klik tombol putar pada emulator yang ada. Kalau belum punya, pilih **Create
   Virtual Device**, misalnya Pixel 9 dengan system image API 37 (x86_64).
3. Tunggu sampai layar utama Android muncul.
4. Jalankan `adb devices`. Statusnya harus `device`, bukan `offline` atau kosong.

## Menjalankan pertama kali

```powershell
git clone https://github.com/agungkrishna-code/brewmate.git
cd brewmate
npm ci
```

Build aplikasi versi development sekali, lalu pasang ke perangkat:

```powershell
powershell -ExecutionPolicy Bypass -File scripts/build-android.ps1
adb install -r android/app/build/outputs/apk/debug/app-debug.apk
```

Setelah itu jalankan Metro. Fast refresh aktif, jadi aplikasi langsung berubah
setiap kali file disimpan:

```powershell
npx expo start
```

Buka Brewmate di perangkat. Kalau aplikasi tidak bisa menghubungi Metro, dan ini
biasa terjadi di HP, jalankan `adb reverse tcp:8081 tcp:8081` lalu buka lagi.

Build ulang hanya perlu setelah bagian native berubah: modul native baru, font,
atau isi `app.json`.

## Pemeriksaan

```bash
npm run typecheck                   # tsc --noEmit
npm run lint                        # eslint
npm test                            # kalkulator, timer, resep, grinder, migrasi, panduan
python scripts/verify-schema.py     # skema dan query service di SQLite asli
npx expo export --platform android  # memastikan bundle produksi bisa dibuat
```

## Membuat APK

```powershell
powershell -ExecutionPolicy Bypass -File scripts/build-android.ps1 -Variant release
```

| Varian | Hasil | Kegunaan |
|---|---|---|
| `release` | `android/app/build/outputs/apk/release/app-release.apk` | dipasang di HP; JavaScript sudah di dalamnya |
| `debug` (bawaan) | `android/app/build/outputs/apk/debug/app-debug.apk` | pengembangan; butuh Metro yang berjalan |

- Folder `android/` dibuat oleh `expo prebuild`. Jangan diedit langsung, ubah
  `app.json`.
- Kedua varian ditandatangani dengan `debug.keystore` dari template React Native.
  Kuncinya diketahui umum, jadi buat keystore sendiri sebelum menerbitkan ke
  toko aplikasi.
- Id paket Android-nya `com.brewmate.v60`.

## Catatan build di Windows

`scripts/build-android.ps1` mengatasi dua masalah. Menjalankan Gradle atau
`npx expo run:android` secara langsung melewatkan perbaikan itu.

**Ninja versi lama.** Ninja bawaan CMake 3.22.1 gagal kalau path berkas objek
lebih dari 260 karakter, sedangkan path buatan React Native sekitar 320. Kalau
menemukan ninja di bawah 1.11, skrip mengunduh versi yang lebih baru, menyiapkan
salinan CMake sendiri, dan mengarahkan `android/local.properties` ke sana
(`cmake.dir`).

**Nama folder non-ASCII.** Kalau proyek berada di path dengan karakter seperti
en dash, plugin Gradle Android menolak mengonfigurasinya dan clang di NDK tidak
bisa membuka berkasnya. `plugins/with-gradle-path-override.js` mengatasi masalah
pertama dengan menulis `android.overridePathCheck=true` pada setiap prebuild.
Untuk yang kedua, skrip menyalin proyek ke `%TEMP%\brewmate-native-build`,
melakukan build di sana, lalu mengembalikan APK-nya. Path ASCII seperti
`C:\dev\brewmate` menghindari keduanya.

## Masalah yang sering muncul

| Gejala | Penyebab | Solusi |
|---|---|---|
| `adb devices` kosong | emulator belum selesai menyala | tunggu sampai layar utama Android muncul |
| Emulator terus `offline` | snapshot rusak | cold boot (di bawah), atau Wipe Data di Device Manager |
| Aplikasi berhenti di splash | tidak bisa menghubungi Metro | jalankan Metro, lalu `adb reverse tcp:8081 tcp:8081` |
| `Unable to load script` | APK debug dibuka tanpa Metro | `npx expo start`, atau pasang APK release |
| Build berhenti di `WorkletsPCH.h` | path non-ASCII | pakai `scripts/build-android.ps1` |
| `ninja: error: manifest ... too long` | ninja versi lama | pakai `scripts/build-android.ps1` |
| Metro menulis `unable to resolve module` | cache dibuat sebelum dependency baru dipasang | hentikan Metro, lalu `npx expo start --clear` |
| `INSTALL_FAILED_VERSION_DOWNGRADE` | `versionCode` aplikasi terpasang lebih tinggi | ekspor cadangan, uninstall, lalu pasang lagi |
| Perubahan kode tidak muncul | Metro dalam mode CI | jalankan tanpa `CI=1` |

Untuk cold boot, ganti `Pixel_9_API_37` dengan nama emulator Anda:

```powershell
adb kill-server
& "$env:LOCALAPPDATA\Android\Sdk\emulator\emulator.exe" -avd Pixel_9_API_37 -no-snapshot-load
```

Uninstall menghapus database aplikasi. Kalau catatan seduh di perangkat itu
penting, ekspor cadangan dari Pengaturan dulu.
