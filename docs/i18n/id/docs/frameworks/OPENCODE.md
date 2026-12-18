# OpenCode Integration (Bahasa Indonesia)

🌐 **Languages:** 🇺🇸 [English](../../../../frameworks/OPENCODE.md)

---

> **Status:** Tersedia secara umum.** Hadirin:** Operator menghubungkan OpenCode ke penerapan OmniRoute.** Sumber kebenaran (skema konfigurasi):** `src/shared/services/opencodeConfig.ts`** Paket npm yang direkomendasikan:** `@omniroute/opencode-plugin/` (OpenCode v1, diinstal oleh `omniroute setup opencode`) dan `@omniroute/opencode-plugin-v2/` (OpenCode v2). Paket `@omniroute/opencode-provider/` yang lebih lama adalah** tidak digunakan lagi** (lihat Jalur 2).

[OpenCode](https://opencode.ai) adalah klien CLI/desktop AI agen. Ia membaca katalog penyedianya dari `~/.config/opencode/opencode.json` (atau `opencode.jsonc`) dan mengikuti skema di `https://opencode.ai/config.json`. OmniRoute mengekspos dirinya ke OpenCode sebagai salah satu penyedia — setiap permintaan mengalir melalui permukaan `/v1` standar yang kompatibel dengan OpenAI OmniRoute, sehingga OpenCode secara otomatis mendapat manfaat dari perutean Kombo Otomatis, pemutus sirkuit, kebijakan utama, kemampuan observasi, dll.

Halaman ini mendokumentasikan dua jalur konfigurasi statis di bawah; keduanya menghasilkan konfigurasi yang sama. Untuk daftar model yang mengikuti katalog langsung Anda, gunakan plugin sebagai gantinya: `omniroute setup opencode` menginstal `@omniroute/opencode-plugin` (OpenCode v1), dan `@omniroute/opencode-plugin-v2` menargetkan OpenCode v2 (lihat [integrasi CLI](../guides/CLI-INTEGRATIONS.md) dan [panduan plugin OpenCode v2](../guides/OPENCODE-V2-PLUGIN.md) ).

---

## Jalur 1 generator — CLI (tidak ada instalasi npm)

Direkomendasikan untuk pengguna akhir. Dikirim dengan OmniRoute. Menulis `opencode.json` di tempatnya.

```bash
# After installing OmniRoute (npm i -g omniroute or local clone)
omniroute config opencode \
  --base-url http://localhost:20128 \
  --api-key "$OMNIROUTE_API_KEY"
```

Di balik layar CLI memanggil `mergeOpenCodeConfigText()` (`src/shared/services/opencodeConfig.ts:104`), sehingga `opencode.json` yang ada tetap menyimpan penyedia dan komentar lainnya. Entri OmniRoute adalah added/replaced secara atom.

File yang dihasilkan (katalog model default):

```jsonc
{
  "$schema": "https://opencode.ai/config.json",
  "provider": {
    "omniroute": {
      "npm": "@ai-sdk/openai-compatible",
      "name": "OmniRoute",
      "options": {
        "baseURL": "http://localhost:20128/v1",
        "apiKey": "<your-key>",
      },
      "models": {
        "claude-opus-4-5-thinking": { "name": "claude-opus-4-5-thinking" },
        "claude-sonnet-4-5-thinking": { "name": "claude-sonnet-4-5-thinking" },
        "gemini-3.1-pro-high": { "name": "gemini-3.1-pro-high" },
        "gemini-3-flash": { "name": "gemini-3-flash" },
      },
    },
  },
}
```

---

## Jalur 2 paket — npm `@omniroute/opencode-provider` (tidak digunakan lagi)

> **Tidak digunakan lagi.** Paket ini menulis daftar model statis yang berada di belakang katalog OmniRoute langsung Anda. README -nya merekomendasikan migrasi ke `@omniroute/opencode-plugin` (atau `@omniroute/opencode-plugin-v2` di OpenCode v2). API di bawah ini disimpan hanya untuk skrip yang sudah ada.

Digunakan saat membuat skrip konfigurasi dari Node/TS (pipa CI, monorepos, alur penginstal khusus).

```bash
npm install --save-dev @omniroute/opencode-provider
```

```ts
import { writeFileSync } from "node:fs";
import { buildOmniRouteOpenCodeConfig } from "@omniroute/opencode-provider";

const config = buildOmniRouteOpenCodeConfig({
  baseURL: "http://localhost:20128",
  apiKey: process.env.OMNIROUTE_API_KEY ?? "sk_omniroute",
  // Optional: override the model catalog exposed to OpenCode
  models: ["auto", "claude-opus-4-7", "gpt-5.5"],
  modelLabels: { auto: "Auto-Combo" },
});

writeFileSync("opencode.json", JSON.stringify(config, null, 2));
```

Untuk penggabungan non-destruktif terhadap file yang sudah ada, replikasi `mergeOpenCodeConfigText()` dari `opencodeConfig.ts` atau hubungi generator CLI.

Lihat [paket README](../../@omniroute/opencode-provider/README.md) untuk API selengkapnya.

---

## Apa yang sebenarnya dilakukan runtime

Kedua jalur menghasilkan `provider.omniroute.npm: "@ai-sdk/openai-compatible"` yang sama. Saat runtime, OpenCode memuat `@ai-sdk/openai-compatible` (yang sudah menjadi dependensi transitif OpenCode) dan mengonfigurasinya dengan `baseURL` + `apiKey`. Dari sana:

```
UI/agen OpenCode
   → @ai-sdk/openai-compatible
      → HTTP POST {baseURL}/chat/completions          (antarmuka OpenAI OmniRoute)
         → handler /v1/chat/completions OmniRoute     (open-sse/handlers/chatCore.ts)
            → perutean kombo / Auto-Combo / eksekutor
               → penyedia upstream
```

Plugin tidak pernah berinteraksi langsung dengan HTTP. Plugin hanya menghasilkan konfigurasi.

---

## Default katalog model

```ts
export const OMNIROUTE_DEFAULT_OPENCODE_MODELS = [
  "claude-opus-4-5-thinking",
  "claude-sonnet-4-5-thinking",
  "gemini-3.1-pro-high",
  "gemini-3-flash",
] as const;
```

Anda dapat menggantinya melalui `models: [...]`. Penambahan yang direkomendasikan:

- `"auto"` — menampilkan router [Auto-Combo](../routing/AUTO-COMBO.md) tanpa konfigurasi milik OmniRoute. Memungkinkan OpenCode memilih "model terbaik yang tersedia" tanpa harus menetapkan katalog secara langsung.
- `"<combo-name>"` — kombo apa pun yang telah Anda definisikan di dasbor; OmniRoute akan menanganinya secara transparan.

---

## Normalisasi URL

Helper menerima kedua bentuk dan menghasilkan tepat satu `/v1`:

| Input                          | Output (`options.baseURL`)  |
| ------------------------------ | --------------------------- |
| `http://localhost:20128`       | `http://localhost:20128/v1` |
| `http://localhost:20128/`      | `http://localhost:20128/v1` |
| `http://localhost:20128/v1`    | `http://localhost:20128/v1` |
| `http://localhost:20128/v1///` | `http://localhost:20128/v1` |

Deduplikasi ini adalah **penyebab kerusakan yang paling umum** pada konfigurasi lama. Jika Anda memiliki `opencode.json` dari sebelum v3.8.0 yang mengarah ke `/v1/v1/...`, jalankan ulang generator atau panggil kembali `createOmniRouteProvider`.

---

## Mode autentikasi

| Pengaturan OmniRoute                          | Nilai `apiKey` yang direkomendasikan                            |
| --------------------------------------------- | --------------------------------------------------------------- |
| `REQUIRE_API_KEY=false` (default untuk lokal) | `sk_omniroute` (placeholder literal)                            |
| `REQUIRE_API_KEY=true`                        | Kunci API per pengguna yang sebenarnya dari Dasbor → Kunci API. |

Untuk klien bergaya Anthropic yang mengirim `x-api-key` + `anthropic-version`, `extractApiKey` milik OmniRoute juga menerima kunci dari `x-api-key`. OpenCode menggunakan antarmuka OpenAI, sehingga akan selalu mengirim `Authorization: Bearer ${apiKey}` — tidak ada perlakuan khusus Anthropic yang berlaku di sini.

---

## Pemecahan masalah

| Gejala                                                   | Penyebab                                                                           | Perbaikan                                                                                          |
| -------------------------------------------------------- | ---------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------- |
| `404` pada setiap permintaan dengan URL berisi `/v1/v1/` | Konfigurasi usang dari plugin sebelum v3.8 yang menambahkan sufiks `/v1` dua kali. | Buat ulang melalui Jalur 1 atau 2.                                                                 |
| `401 Invalid API key`                                    | OmniRoute memiliki `REQUIRE_API_KEY=true` dan kunci tersebut tidak dikenal.        | Buat kunci di dasbor, atau atur `REQUIRE_API_KEY=false` (khusus lokal) dan gunakan `sk_omniroute`. |
| Daftar model kosong di UI OpenCode                       | Keempat model default disembunyikan dalam visibilitas penyedia OmniRoute.          | Teruskan `models: ["auto", ...]` untuk menampilkan model yang telah Anda aktifkan.                 |
| OpenCode 500 dengan `cannot read property 'models'`      | OpenCode versi lama (< 0.1.x) tidak menerima `models` inline.                      | Tingkatkan OpenCode ke versi yang mengikuti skema v1 (`opencode.ai/config.json`).                  |

---

## Lihat juga

- [referensi API](../reference/API_REFERENCE.md) — permukaan OmniRoute REST penuh
- [Kombo Otomatis](../routing/AUTO-COMBO.md) — apa arti `model: "auto"`
- [`@omniroute/opencode-plugin` README](../../@omniroute/opencode-plugin/README.md) (disarankan)
- [`@omniroute/opencode-plugin-v2` README](../../@omniroute/opencode-plugin-v2/README.md)
- [`@omniroute/opencode-provider` README](../../@omniroute/opencode-provider/README.md) (tidak digunakan lagi)
- Sumber: `src/shared/services/opencodeConfig.ts`, `src/lib/cli-helper/config-generator/opencode.ts`, `@omniroute/opencode-provider/src/index.ts`
