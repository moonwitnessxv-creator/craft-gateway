# Web Cookie Providers (Bahasa Indonesia)

🌐 **Languages:** 🇺🇸 [English](../../../../getting-started/WEB-COOKIE-GUIDE.md)

---

Penyedia Web Cookie memungkinkan OmniRoute menggunakan layanan AI melalui sesi browser Anda yang sudah ada, alih-alih menggunakan kunci API. Penyedia ini berguna ketika Anda sudah memiliki akses ke suatu layanan melalui situs webnya dan ingin OmniRoute menggunakan sesi terautentikasi yang sama.

Tidak seperti penyedia berbasis kunci API, penyedia Web Cookie melakukan autentikasi menggunakan kredensial yang dikirimkan browser Anda ke situs web.

---

# Sebelum Memulai

> **Penting:** Selalu salin kredensial dari **permintaan jaringan aktif**, **bukan** dari penyimpanan cookie browser Anda.

Banyak masalah autentikasi disebabkan oleh penyalinan cookie dari tempat yang salah.

## JANGAN menyalin dari Penyimpanan Cookie

Sebagian besar browser menampilkan cookie yang tersimpan melalui:

```
DevTools
→ Application (atau Storage)
→ Cookies
```

Meskipun cookie tersebut terlihat benar, cookie tersebut mungkin:

- sudah kedaluwarsa
- tidak lengkap
- tidak menyertakan cookie yang hanya dikirim pada permintaan terautentikasi

Menggunakan nilai-nilai ini dapat menyebabkan kegagalan autentikasi meskipun terlihat valid.

## Salin dari Permintaan Aktif

Sebagai gantinya, gunakan cookie dari permintaan yang berhasil:

```
DevTools
→ Network
→ Muat ulang halaman
→ Buka permintaan chat atau percakapan
→ Request Headers
→ Cookie
```

Header permintaan `Cookie` berisi informasi autentikasi persis yang berhasil digunakan oleh browser Anda.

Untuk sebagian besar penyedia Web Cookie, nilai inilah yang harus ditempelkan ke OmniRoute.

---

# Penyiapan Umum

Proses penyiapannya sama untuk sebagian besar penyedia Web Cookie.

1. Masuk ke situs web penyedia.
2. Buka Developer Tools browser.
3. Buka tab **Network**.
4. Muat ulang halaman.
5. Buka permintaan chat atau percakapan yang terautentikasi.
6. Salin kredensial autentikasi yang diperlukan.
7. Buka OmniRoute.
8. Buka **Providers → Add Provider**.
9. Pilih penyedia Web Cookie Anda.
10. Tempelkan kredensial.
11. Klik **Test Connection**.
12. Simpan penyedia.

Kredensial yang diperlukan bergantung pada penyedia.

---

# Format Kredensial Penyedia

Setiap situs web menyimpan autentikasi dengan cara yang berbeda. Beberapa hanya memerlukan cookie, sedangkan yang lain mungkin memerlukan header atau token tambahan.

| Penyedia                        | Format Kredensial                | Panduan Penyedia                 |
| ------------------------------- | -------------------------------- | -------------------------------- |
| Claude Web                      | Header permintaan Cookie lengkap | `docs/providers/CLAUDE_WEB.md`   |
| ChatGPT Web (Codex)             | Header Cookie lengkap            | `docs/providers/CHATGPT_WEB.md`  |
| Gemini Web                      | _(perlu diverifikasi)_           |                                  |
| Copilot Web                     | _(perlu diverifikasi)_           | `docs/providers/COPILOT-M365.md` |
| Microsoft 365 Copilot (BizChat) | WS access_token + chathubPath    | `docs/providers/COPILOT-M365.md` |
| Grok Web                        | _(perlu diverifikasi)_           |                                  |
| ...                             | ...                              | ...                              |

> Perbarui tabel ini saat penyedia Web Cookie baru ditambahkan atau penyedia yang sudah ada mengubah persyaratan autentikasinya.

## NoTrack (notrack-web)

NoTrack ([notrack.ai](https://notrack.ai)) adalah platform obrolan konsumen gratis yang tidak memerlukan pendaftaran — sesi dibuat secara anonim pada kunjungan pertama dan dipertahankan melalui tiga cookie: `uid`, `si_usr_id`, dan `si_ses_id`. OmniRoute mem-proxy endpoint `/api/dispatch` yang sama melalui satu ID model (`notrack-c`, alias `ntw`).

### Langkah-langkah untuk menghubungkan

1. Buka [notrack.ai](https://notrack.ai) di browser Anda dan biarkan cookie sesi anonim ditetapkan.
2. Buka **DevTools → Network**, muat ulang halaman, lalu klik permintaan `/api` mana pun.
3. Di **Request Headers**, salin nilai lengkap header `Cookie`.
4. Di OmniRoute, buka **Providers → Add Provider → NoTrack Web (Free)**.
5. Tempelkan string cookie ke kolom `apiKey`, lalu klik **Save**.

OmniRoute mengekstrak `uid`, `si_usr_id`, dan `si_ses_id` dari string yang ditempelkan, lalu membuat ulang header `Cookie` yang bersih hanya dengan pasangan tersebut — ditambah `nt_session` (token `ntk_…` yang ditetapkan untuk akun yang telah masuk) jika tersedia. Jika salah satu dari ketiganya tidak ada, string mentah yang ditempelkan akan diteruskan tanpa perubahan agar operator dapat bereksperimen dengan format alternatif.

### ID model

| ID model    | Nama tampilan | Catatan                                                  |
| ----------- | ------------- | -------------------------------------------------------- |
| `notrack-c` | NoTrack C     | Default — model dispatch upstream `C`.                   |
| `C`         | NoTrack C     | Alias untuk `notrack-c` (kode dispatch upstream mentah). |
| `notrack`   | NoTrack C     | Alias untuk `notrack-c`.                                 |
| `ntw`       | NoTrack C     | Alias singkat untuk `notrack-c`.                         |

Keempat ID model dipetakan ke model dispatch upstream yang sama (`C`).

### Opsi permintaan

Eksekutor menerima kolom opsional berikut dalam body permintaan:

| Kolom body            | Default | Tujuan                                                                          |
| --------------------- | ------- | ------------------------------------------------------------------------------- |
| `notrack_mode`        | `usual` | Mode dispatch (string bebas; upstream menerima `usual`, …)                      |
| `notrack_max_turns`   | `6`     | Jumlah giliran internal yang dapat dilakukan upstream sebelum menjawab.         |
| `notrack_chat_id`     | `null`  | Melanjutkan obrolan upstream yang sudah ada (hilangkan untuk obrolan baru).     |
| `notrack_attachments` | `[]`    | Array pass-through berisi deskriptor lampiran upstream.                         |
| `notrack_regenerate`  | `false` | Atur ke `true` untuk meminta jawaban yang dibuat ulang bagi giliran sebelumnya. |

### Kemampuan

- Penyelesaian obrolan **streaming dan non-streaming**.
- **Pemanggilan alat** — tetapkan `tools: [...]` pada permintaan; eksekutor melakukan serialisasi ke dalam kontrak envelope pemanggilan alat dan mengurai respons model kembali menjadi `tool_calls` OpenAI.
- **`response_format`** — `json_object` dan `json_schema` didukung. Eksekutor mengekstrak objek JSON pertama dari balasan model dan mengubahnya menjadi string sebelum dikembalikan.
- **Petunjuk penalaran** — eksekutor mengirimkan delta `reasoning` ketika upstream mengirimkan peristiwa `thinking`.

### Keterbatasan

- Upstream memberlakukan kuota penggunaan anonim — ketika batas tersebut tercapai, eksekutor menampilkan 429 dengan pesan yang ramah.
- Semua ID model mengarah ke model dispatch upstream yang sama; tidak ada peralihan per model.
- Eksekutor tidak memanggil endpoint `/api/chats` milik upstream, sehingga riwayat obrolan/sesi tidak dikelola secara otomatis. Gunakan `notrack_chat_id` untuk melanjutkan obrolan upstream yang sudah ada.

---

# Hal yang Dapat dan Tidak Dapat Dilakukan oleh Penyedia Cookie Web

Penyedia Cookie Web menggunakan kembali antarmuka obrolan sebuah situs web. Penyedia tersebut **tidak** menawarkan kemampuan yang sama seperti API resmi.

## Didukung

- Melakukan autentikasi menggunakan sesi browser Anda yang sudah ada
- Mengakses model yang tersedia melalui akun Anda
- Melakukan streaming respons chat
- Tidak memerlukan kunci API

## Tidak Didukung

- Pemanggilan fungsi
- Pemanggilan alat
- Pengeditan file otomatis
- Alur kerja IDE berbasis agen
- Fitur khusus API

Ini adalah perilaku yang diharapkan dan **bukan** bug.

Jika Anda memerlukan eksekusi alat, pengeditan file otomatis, atau alur kerja agen lainnya, gunakan **penyedia dengan kunci API** sebagai pengganti penyedia Web Cookie.

---

# Catatan Validasi

Keberhasilan **Uji Koneksi** atau validasi cookie hanya memverifikasi bahwa kredensial yang diberikan tampaknya memiliki format yang diharapkan.

Hingga Masalah #7857 terselesaikan, keberhasilan validasi **tidak menjamin** bahwa penyedia akan berhasil melakukan autentikasi.

Jika autentikasi masih gagal, pastikan Anda menyalin kredensial dari permintaan jaringan aktif, bukan dari penyimpanan cookie browser.

---

# Pemecahan Masalah

## Autentikasi Gagal

Pastikan kredensial disalin dari:

```
Network
→ Request Headers
→ Cookie
```

dan **bukan** dari:

```
Application
→ Cookies
```

---

## Cookie Berfungsi di Browser tetapi Tidak di OmniRoute

Beberapa penyedia menyertakan cookie yang hanya dikirim selama permintaan terautentikasi.

Salin ulang kredensial dari permintaan jaringan baru setelah berhasil membuka percakapan.

---

## Sesi Kedaluwarsa

Penyedia Web Cookie menggunakan sesi browser Anda yang sudah ada.

Jika sesi browser kedaluwarsa atau Anda keluar, Anda harus menyalin serangkaian kredensial baru. Untuk mengotomatiskan pembaruan cookie bagi penyedia web yang didukung, lihat alat pendamping [Ekstensi Sinkronisasi Sesi Browser](../guides/SESSION-SYNC-EXTENSION.md).

---

## Uji Koneksi Berhasil tetapi Permintaan Gagal

Hingga Masalah #7857 terselesaikan, lolos validasi tidak menjamin bahwa permintaan autentikasi akan berhasil.

Salin ulang kredensial Anda dari permintaan terautentikasi baru sebelum melanjutkan pemecahan masalah.

---

## ChatGPT Web Gagal dengan "Unsupported ChatGPT integrity dependency"

```
[502] ChatGPT Web first-party bridge module failed to load:
pageerror: Unsupported ChatGPT integrity dependency: DD
```

Kredensial tidak bermasalah — kesalahan tersebut berasal dari bridge, bukan dari sesi. chatgpt.com menetapkan ID modulnya untuk setiap deployment, dan sebelumnya bridge menetapkan secara tetap ID helper Sentinel yang dibuatnya, sehingga proses build ulang chatgpt.com yang mengganti nama helper tersebut menyebabkan setiap giliran gagal meskipun cookie tetap valid. Melakukan otorisasi ulang pada koneksi tidak dapat memperbaikinya.

Build yang me-resolve modul melalui runtime halaman itu sendiri tidak menetapkan ID secara tetap dan tidak mengalami masalah ini. Jika Anda melihat kesalahan tersebut, tingkatkan versi OmniRoute dan jalankan kembali pemeriksaan koneksi.

---

# Contoh Penyedia

Untuk panduan lengkap khusus penyedia, lihat:

- **Claude Web** — `docs/providers/CLAUDE_WEB.md`

Panduan Claude Web menunjukkan proses penyiapan lengkap untuk penyedia Web Cookie dan berfungsi sebagai implementasi acuan.

---

# Praktik Terbaik

- Salin kredensial dari permintaan terautentikasi baru.
- Hindari menggunakan kembali cookie lama.
- Jaga agar sesi browser Anda tetap aktif saat menggunakan penyedia Web Cookie.
- Perlakukan cookie yang disalin sebagai kredensial sensitif.
- Gunakan penyedia dengan kunci API saat Anda memerlukan pemanggilan fungsi atau alur kerja agen.
