# Developer environment notes (Bahasa Indonesia)

🌐 **Languages:** 🇺🇸 [English](../../../DEVELOPER-ENVIRONMENT.md)

---

Halaman ini menjelaskan perilaku `.env` lokal proyek dan cara menangani file lingkungan serta rahasia saat mengembangkan OmniRoute.

## Pengaturan pembayaran

Jalankan perintah ini di checkout dengan pohon ketergantungannya sendiri.

```bash
npm ci --ignore-scripts
npm run setup:dev
```

Skrip pengaturan menyiapkan profil `root-dev`, memverifikasi dependensi yang diinstal, menyinkronkan `.env` dari `.env.example`, dan menginstal Husky. Jalankan `npm run env:sync` lagi setelah melakukan perubahan pada template. Nilai-nilai yang ada tetap dipertahankan.

CI menginstal dengan `npm ci --ignore-scripts` dan menggunakan [kebijakan yang telah ditinjau](../config/quality/npm-install-scripts.json) untuk pekerjaan yang memerlukan Bun atau OpenCode. Ini menjalankan pemeriksaan runtime asli dan menyinkronkan `.env` untuk instalasi baru dan cache ketergantungan yang dipulihkan. Untuk melihat kait mana yang dipilih profil, jalankan `node scripts/ci/prepare-install-scripts.mjs --profile ci-bun-gates --dry-run`.

Poin-poin penting:

- `.gitignore` repositori sudah mengabaikan file `.env*` (lihat entri `.gitignore` ). Jangan menghapus atau mengubah aturan tersebut kecuali Anda dengan sengaja bermaksud untuk melakukan file contoh tertentu dan memiliki proses yang terdokumentasi untuk itu.
- Jika rahasia sebenarnya secara tidak sengaja dimasukkan ke dalam repo, segera rotate/revoke kredensial tersebut dan hapus dari riwayat repositori (misalnya, menggunakan `git filter-repo` atau alur kerja remediasi yang setara). Hubungi pemilik security/contact jika Anda memerlukan bantuan.
- Untuk CI dan produksi, gunakan rahasia CI atau manajer rahasia (GitHub Actions Secrets, Azure Key Vault, HashiCorp Vault, dll.) daripada memasukkan rahasia ke file.

## Alur kerja lokal yang direkomendasikan

- Simpan `.env` hanya di ruang kerja lokal Anda. Gunakan `.env.example` (sudah dilacak) untuk mendokumentasikan variabel yang diperlukan dan nilai contoh yang dapat diterima.
- Saat menjalankan pengujian secara lokal yang memerlukan nilai menyerupai rahasia, utamakan placeholder sintetis atau kunci sementara yang dihasilkan saat runtime daripada kredensial sebenarnya.
- Tambahkan komentar singkat dalam pengujian yang menggunakan placeholder agar peninjau memahami bahwa fixture tersebut bersifat sintetis.

## Catatan pemindai

- Beberapa aset terkompilasi atau biner (misalnya, blob WASM base64 yang disematkan) dapat berisi substring ASCII yang tampak seperti kredensial dan dapat memicu pemindai rahasia berbasis teks. Jika aset ini sah, tandai aset tersebut dalam daftar izin pemindai atau kecualikan direktorinya dalam konfigurasi pemindai.

## Jika Anda menemukan kebocoran

1. Segera rotasi/cabut kunci tersebut.
2. Hapus rahasia dari riwayat dan lakukan force-push pada branch yang telah dibersihkan jika diperlukan.
3. Beri tahu pengelola dan ikuti daftar periksa respons insiden organisasi Anda.
