# Cursor Image Generation (Bahasa Indonesia)

🌐 **Languages:** 🇺🇸 [English](../../../../providers/CURSOR_IMAGE.md)

---

OmniRoute menyediakan **pembuatan gambar** paket Cursor pada `POST /v1/images/generations` melalui id penyedia yang sama dengan chat: `cursor` (alias `cu`).

| Bidang               | Nilai                                                                                      |
| -------------------- | ------------------------------------------------------------------------------------------ |
| id `IMAGE_PROVIDERS` | `cursor`                                                                                   |
| Format               | `cursor-agent-image`                                                                       |
| Autentikasi          | Koneksi OAuth / API key yang sama dengan chat (`provider_connections.provider = "cursor"`) |
| Model                | `cursor/auto`, `cursor/composer-2`, `cursor/composer-2.5`                                  |

## Mengapa Menggunakan Agent CLI

Chat Cursor di OmniRoute menggunakan `agent.v1.AgentService/Run` (protobuf). Jalur tersebut **menolak** alat bawaan klien (shell, write, …). Pembuatan gambar adalah alat asli Cursor yang dijalankan oleh **CLI `agent`** menggunakan seat tersebut. Karena itu, handler gambar menjalankan `agent` dengan prompt yang dikunci dan ruang kerja sementara per permintaan (dengan struktur yang sama seperti bridge seat komunitas), lalu mengembalikan `b64_json` yang kompatibel dengan OpenAI.

## Pembatasan akses (Aturan Ketat #15 + #17)

Ini adalah satu-satunya format `IMAGE_PROVIDERS` yang menjalankan proses anak (binary `agent`). Karena `POST /v1/images/generations` digunakan bersama oleh sekitar 40 penyedia gambar lain yang tidak menjalankan proses anak dan secara sah digunakan oleh pemanggil jarak jauh, keseluruhan rute **tidak** diklasifikasikan sebagai `LOCAL_ONLY` — sebagai gantinya, `handleCursorAgentImageGeneration` menerapkan gerbangnya sendiri menggunakan keputusan tepercaya `AUTHZ_HEADER_PEER_LOCALITY` yang dicantumkan pipeline authz pada setiap permintaan (berdasarkan peer TCP yang sebenarnya, bukan header `Host` yang dapat dipalsukan): hanya pemanggil `loopback` dan `lan` yang dapat mencapai tahap pemanggilan proses; semua yang lain (termasuk API key yang bocor dan digunakan ulang melalui tunnel publik) akan menerima `403` sebelum pencarian kredensial atau pemanggilan proses dilakukan. Lihat `src/server/authz/policies/management.ts` untuk kebijakan yang sama yang diterapkan pada bagian lain dari tingkat `LOCAL_ONLY`.

## Gerbang konkurensi berada pada tingkat modul (batasan instans tunggal)

`CURSOR_IMG_MAX_CONCURRENT` diterapkan oleh penghitung/antrean dalam memori yang cakupannya terbatas pada instans modul Node (`open-sse/handlers/imageGeneration/providers/cursorAgentImage.ts`). Mekanisme ini membatasi jumlah proses `agent` secara bersamaan dengan benar dalam satu proses OmniRoute, tetapi **tidak** melakukan koordinasi antara beberapa proses/instans yang menggunakan seat Cursor yang sama (misalnya deployment dengan beberapa replika) — setiap instans menerapkan batas independennya sendiri. Untuk deployment instans tunggal (default), batas ini bersifat presisi; deployment yang diskalakan secara horizontal sebaiknya menetapkan `CURSOR_IMG_MAX_CONCURRENT` secara konservatif per instans atau merutekan lalu lintas gambar Cursor ke satu instans.

## Persyaratan

1. Akun Cursor yang terhubung di dashboard (OAuth atau API key `crsr_…`).
2. Binary Cursor Agent tersedia bagi proses OmniRoute:
   - env `CURSOR_AGENT_BIN=/path/to/agent`, atau
   - `~/.local/bin/agent`, atau
   - `providerSpecificData.agentBin` pada koneksi Cursor.

Penyesuaian opsional:

| Env                         | Default                     | Arti                            |
| --------------------------- | --------------------------- | ------------------------------- |
| `CURSOR_IMG_TIMEOUT_MS`     | `210000`                    | Batas waktu per gambar          |
| `CURSOR_IMG_MAX_CONCURRENT` | `2`                         | Gerbang konkurensi seat bersama |
| `CURSOR_IMG_MODEL`          | (model permintaan / `auto`) | Mengganti `--model` CLI         |

## Contoh

```bash
curl -sS https://<host>/v1/images/generations \
  -H "Authorization: Bearer <omni-api-key>" \
  -H "Content-Type: application/json" \
  -d '{"model":"cursor/auto","prompt":"a lantern in fog","size":"1024x1024"}'
```

Pembuatan biasanya memerlukan waktu 1–2 menit. Utamakan jalur jaringan internal; proxy edge dengan batas waktu sekitar 100 detik akan gagal.

## LiteLLM

Daftarkan model gambar dengan `mode: image_generation`, `api_base: http://omniroute:20128/v1`, dan `model: openai/cursor/auto` (atau cukup `cursor/auto`, bergantung pada versi LiteLLM Anda).
