# HilsaKarya Android App

Aplikasi Android native fullscreen untuk **HilsaKarya** yang terhubung langsung ke server online `https://www.hilsakarya.web.id/` sehingga selalu menggunakan database PostgreSQL yang sama dan tetap sinkron dengan versi web.

## Fitur Native
- **100% Fullscreen Tanpa Address Bar Browser** (murni tampil seperti aplikasi Android).
- **Splash Screen Native HilsaKarya** & progress indicator halus.
- **Persistent Login & Offline Storage** (Cookies + DOM Storage + IndexedDB untuk POS offline-first).
- **WhatsApp Checkout & Tautan Eksternal** langsung membuka aplikasi WhatsApp / aplikasi tujuan.
- **Kamera Scanner Barcode** (`CAMERA` runtime permission untuk `getUserMedia` di POS).
- **Upload Foto Produk / Logo** langsung dari galeri HP (`onShowFileChooser`).
- **Cetak Struk & Barcode Native** (`window.print()` otomatis memanggil Android Print Manager).
- **Navigasi Tombol Back** (kembali ke halaman sebelumnya & tekan dua kali untuk keluar).
- **App Shortcuts** (tekan lama ikon aplikasi):
  - **Kasir POS** → `https://www.hilsakarya.web.id/pos`
  - **Dashboard Merchant** → `https://www.hilsakarya.web.id/dashboard`

## Cara Build APK & AAB

```bash
cd android

# Build Release APK (siap install langsung di HP Android, sudah signed)
./gradlew assembleRelease

# Build Release AAB (siap upload ke Google Play Console)
./gradlew bundleRelease
```

Hasil build:
- Release APK: `android/app/build/outputs/apk/release/hilsakarya.apk`
- Release AAB: `android/app/build/outputs/bundle/release/hilsakarya.aab`

## Backup Keystore
File `android/hilsakarya-release.jks` dan `android/keystore.properties` tidak ikut ter-commit ke Git (`.gitignore`). Simpan cadangannya di tempat aman agar update aplikasi di masa depan tetap bisa menggunakan tanda tangan yang sama.
