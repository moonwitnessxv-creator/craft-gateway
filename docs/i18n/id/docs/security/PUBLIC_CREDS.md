# Public Credentials Handling (Bahasa Indonesia)

🌐 **Languages:** 🇺🇸 [English](../../../../security/PUBLIC_CREDS.md)

---

> **Sumber kebenaran:** `open-sse/utils/publicCreds.ts`** Tes:** `tests/unit/publicCreds.test.ts`** Hadirin:** Insinyur yang mengintegrasikan penyedia yang mengirimkan kunci OAuth client_id / client_secret / Firebase Web API publik di CLIs publiknya.** Status:****MANDATORY** untuk semua kode baru yang menyematkan pengidentifikasi upstream.

## Mengapa hal ini ada

- [OAuth 2.0 untuk aplikasi asli (PKCE)](https://developers.google.com/identity/protocols/oauth2/native-app) — OAuth client_id / client_secret untuk aplikasi yang diinstal bersifat publik; PKCE memberikan keamanan sebenarnya.
- [Kunci API Firebase](https://firebase.google.com/docs/projects/api-keys) — ID klien web dirancang untuk publik.

OmniRoute harus menyematkan nilai-nilai ini sehingga pengguna yang tidak mengonfigurasi `.env` tetap mendapatkan aliran OAuth yang berfungsi langsung. Tanpa fallback yang tertanam, penyedia Gemini / Antigravity berhenti bekerja untuk pengguna mana pun yang mengikuti jalur "klon dan jalankan saja".

Namun, nilai literal seperti `AIzaSy…`, `GOCSPX-…`, `…apps.googleusercontent.com` dicocokkan**GitHub Pemindaian Rahasia** ,** Semgrep** , dan pemindai pola serupa. Setiap rilis menjadi aliran positif palsu yang berisik, perlindungan push memblokir komitmen yang sah, dan operator berhenti mempercayai umpan peringatan.

Pembantu `open-sse/utils/publicCreds.ts` memecahkan kedua kendala sekaligus:

- Sematkan pengidentifikasi publik sebagai a** Urutan byte bertopeng XOR** (tidak ada pola pemindai di sumbernya).
- Mendekode saat runtime melalui `decodePublicCred` / `resolvePublicCred`.
- Mendeteksi nilai mentah yang telah mengikuti awalan terkenal (`AIza`, `GOCSPX-`, `<digits>-<32hex>.apps.googleusercontent.com`, `Iv1.<hex>`) dan meneruskannya tanpa perubahan, sehingga pengguna dengan nilai mentah di `.env` yang ada tetap bekerja dengan** nol migrasi** .

Ini** kebingungan, bukan enkripsi.** Siapa pun yang membaca sumbernya dapat memulihkan nilai — yang baik-baik saja karena nilai tersebut dirancang untuk publik. Satu-satunya tujuan adalah untuk menghindari kecocokan regex pemindai.

## Pola wajib

### 1. Menambahkan kredensial publik baru

Saat Anda perlu menyematkan nilai baru yang disediakan upstream dan:

- berasal dari CLI / aplikasi desktop / bundle browser publik, **dan**
- didokumentasikan (atau diperlakukan) oleh penyedia upstream sebagai pengidentifikasi klien publik, **dan**
- akan terdeteksi oleh pemindai pola (`AIza…`, `GOCSPX-…`, `<digits>-…apps.googleusercontent.com`, dan sebagainya),

…ikuti checklist berikut:

1. Buat urutan byte yang dimasking:

   ```bash
   node --import tsx/esm -e \
     'import("./open-sse/utils/publicCreds.ts").then(m =>
        console.log(JSON.stringify(Array.from(
          Buffer.from(m.encodePublicCred("THE_PUBLIC_VALUE"), "base64")
        ))))'
   ```

2. Tambahkan entri baru ke `EMBEDDED_DEFAULTS` dalam `open-sse/utils/publicCreds.ts` dengan **nama key yang netral** (`<provider>_id`, `<provider>_alt`, `<provider>_fb`, dan sebagainya). **Jangan** gunakan nama seperti `client_secret` atau `api_key` dalam helper — kata-kata tersebut memicu aturan generic-secret Semgrep.

3. Tambahkan `keyof typeof EMBEDDED_DEFAULTS` ke union type publik (type tersebut diinferensikan secara otomatis).

4. Dalam kode consumer, ganti literal yang di-hardcode dengan:

   ```ts
   // satu override env
   clientSecret: resolvePublicCred("provider_alt", "PROVIDER_OAUTH_CLIENT_SECRET"),

   // beberapa alias env (nilai pertama yang tidak kosong akan digunakan)
   clientId: resolvePublicCredMulti("provider_id", [
     "PROVIDER_CLI_OAUTH_CLIENT_ID",
     "PROVIDER_OAUTH_CLIENT_ID",
   ]),

   // tanpa override env (selalu menggunakan default yang disematkan)
   firebaseApiKey: resolvePublicCred("provider_fb"),
   ```

5. Hapus literal dari `.env.example` (ganti dengan dokumentasi berupa komentar saja yang mengarahkan pembaca ke sini):

   ```dotenv
   # ── Penyedia (Google / Firebase / dan sebagainya) ──
   # Kredensial OAuth publik disematkan ke dalam kode melalui
   # open-sse/utils/publicCreds.ts. Atur variabel ini hanya untuk menggunakan kredensial Anda sendiri.
   # PROVIDER_OAUTH_CLIENT_ID=
   # PROVIDER_OAUTH_CLIENT_SECRET=
   ```

6. Perbarui `tests/unit/publicCreds.test.ts` untuk menambahkan assertion bentuk bagi key baru (verifikasi formatnya, bukan nilai literalnya — lihat pengujian yang sudah ada untuk polanya).

7. **Jangan pernah** menambahkan literal `AIza…` / `GOCSPX-…` / `…apps.googleusercontent.com` ke file pengujian. Gunakan konstanta `FAKE_*` yang dibuat dari fragmen `.join("")` (lihat pengujian yang sudah ada).

### 2. Consumer

- **Baca hanya dari `resolvePublicCred()` / `resolvePublicCredMulti()`** — jangan pernah memanggil `decodePublicCredBytes()` secara langsung dari luar helper.
- Helper ini sengaja dibuat ringan (XOR byte linear) dan aman untuk dipanggil saat module-load; default dihitung satu kali.
- Override env selalu diutamakan. Jika pengguna menetapkan `PROVIDER_OAUTH_CLIENT_SECRET=GOCSPX-myown`, helper akan meneruskan nilai mentah tersebut tanpa perubahan.

### 3. Pola yang dilarang

❌ **Jangan pernah** melakukan hal-hal berikut dalam kode produksi (`src/`, `open-sse/`, `electron/`, `bin/`):

```ts
// BURUK: nilai literal memicu Secret Scanning + Semgrep
clientSecret: process.env.PROVIDER_OAUTH_CLIENT_SECRET || "GOCSPX-realvalue",

// BURUK: base64 dari literal — GitHub tetap mendeteksinya sejak Feb/2025
clientSecret: process.env.PROVIDER_OAUTH_CLIENT_SECRET ||
  Buffer.from("R09DU1BYLXJlYWx2YWx1ZQ==", "base64").toString(),

// BURUK: penggabungan string yang merakit ulang pola saat runtime
clientSecret: "GO" + "CS" + "PX-" + "realvalue",

// BURUK: encoding hex/ROT13 — obfuscation berbeda, risiko deteksi tetap sama
clientSecret: hexDecode("474f4353..."),
```

Semua pola ini pada akhirnya akan memicu pemindai. Gunakan `resolvePublicCred()`.

❌ **Jangan pernah** menambahkan kredensial literal ke `.env.example`. Pengguna yang memerlukan nilai upstream asli dapat mengekstraknya sendiri dari CLI publik, atau menggunakan registrasi OAuth mereka sendiri.

❌ **Jangan pernah** mengabaikan peringatan secret-scanning baru tanpa terlebih dahulu memeriksa apakah kredensial tersebut harus dipindahkan ke helper ini.

## Kontrol terkait

- `RAW_VALUE_PATTERN` di `publicCreds.ts` mencantumkan prefiks yang memicu penerusan apa adanya (kompatibilitas mundur). Perluas hanya untuk format kredensial publik yang terdokumentasi, jangan pernah untuk rahasia proprieter.
- `.env.example` tercakup dalam skrip `check-env-doc-sync` milik CI — saat Anda menghapus variabel di sini, pastikan dokumentasinya sesuai.
- Rangkaian pengujian `npm run test:vitest` dan `node --import tsx/esm --test tests/unit/publicCreds.test.ts` harus tetap berhasil.

## Kapan helper ini TIDAK boleh digunakan

Helper ini **hanya** untuk kredensial yang:

1. Didistribusikan secara publik oleh penyedia upstream (biner CLI, bundel browser, dokumentasi resmi).
2. Didokumentasikan atau sangat diindikasikan sebagai tidak rahasia (dilindungi PKCE, kunci Firebase Web, atau yang serupa).

Untuk semua yang lain — token yang diterbitkan operator, rahasia per tenant, `client_secret` aplikasi OAuth Anda sendiri, kunci enkripsi, rahasia JWT, kata sandi basis data — gunakan **hanya variabel lingkungan** (`process.env.FOO`, fallback `||` ke nilai kosong / galat eksplisit). Semua ini harus disimpan di `.env` dan [penyimpanan kredensial terenkripsi](./COMPLIANCE.md), bukan di kode sumber.

## Referensi

- [Google: OAuth 2.0 untuk aplikasi native](https://developers.google.com/identity/protocols/oauth2/native-app)
- [Firebase: Kunci API untuk identifikasi klien](https://firebase.google.com/docs/projects/api-keys)
- [Rahasia yang didukung GitHub Secret Scanning](https://docs.github.com/en/code-security/secret-scanning/introduction/supported-secret-scanning-patterns)
- [GitHub: deteksi base64 untuk token (Feb 2025)](https://github.blog/changelog/2025-02-14-secret-scanning-detects-base64-encoded-github-tokens/)
- Commit yang memperkenalkan helper ini: `1a39c31f` — _fix(security): menyamarkan kredensial upstream publik + memusatkan sanitasi galat_
