# OmniRoute vs Alternatives (Bahasa Indonesia)

🌐 **Languages:** 🇺🇸 [English](../../../../comparison/OMNIROUTE_VS_ALTERNATIVES.md)

---

Perbandingan fitur obyektif vs router AI sumber terbuka yang populer.

> **Metodologi** : Repo publik diaudit pada 2026-Q2. Versi seperti yang tercantum. Kirimkan koreksi melalui PR — kami ingin ini akurat.

| Fitur                                                   |                 OmniRoute 3.8                 |      LiteLLM 1.x      | OpenRouter (SaaS)  | kunci port |
| ------------------------------------------------------- | :-------------------------------------------: | :-------------------: | :----------------: | :--------: |
| **Penyedia**                                            |                    **329**                    |         ~100          |        ~50         |    ~30     |
| **Penyedia dengan akses gratis**                        |          **50 dengan akses gratis**           |          n/a          |      melewati      |    n/a     |
| **Dapat dihosting sendiri**                             |                      ✅                       |          ✅           |         ❌         | ⚠ dibayar  |
| **entri katalog OAuth**                                 |                    **23**                     |       sebagian        |         ❌         |     ❌     |
| **Kombo fallback otomatis**                             |                **22 strategi**                | berdasarkan prioritas | berbasis tingkatan | tertimbang |
| **Fusion (sintesis juri + panel paralel)**              |                      ✅                       |          ❌           |         ❌         |     ❌     |
| **Tier 1/2/3 fallback (berlangganan → murah → gratis)** |                    ✅ + UI                    |        panduan        |        n/a         |  panduan   |
| **Kompresi token**                                      | Tumpukan 12 mesin (RTK + Caveman + LLMLingua) |       tidak ada       |     tidak ada      | tidak ada  |
| **Generasi multimodal (speech/music/video)**            |                      ✅                       |          ❌           |      melewati      |     ❌     |
| **Server MCP bawaan**                                   |            ✅ 110 alat, 33 cakupan            |          ❌           |         ❌         |     ❌     |
| **protokol A2A**                                        |               keterampilan ✅ 6               |          ❌           |         ❌         |     ❌     |
| **Memori ( vektor FTS5 + )**                            |                      ✅                       |          ❌           |         ❌         |     ❌     |
| **Pagar pembatas (PII, injeksi, penglihatan)**          |                      ✅                       |       sebagian        |         ❌         | ✅ dibayar |
| **Integrasi agen cloud**                                |          Codex, Cursor, Devin, Jules          |          ❌           |         ❌         |     ❌     |
| **Pemutus sirkuit per penyedia**                        |          ✅ 3-state, pemulihan malas          |         dasar         |         ❌         |     ✅     |
| **TLS sidik jari siluman (JA3/JA4)**                    |                  ✅ wreq-js                   |          ❌           |         ❌         |     ❌     |
| **Kerangka evaluasi**                                   |                   ✅ bawaan                   |          ❌           |         ❌         | ⚠ dibayar  |
| **proksi MITM (mencegat Cursor/Antigravity)**           |              ✅ lintas platform               |          ❌           |         ❌         |     ❌     |
| **CLI dengan baki sistem (tanpa Electron)**             |                      ✅                       |          ❌           |        n/a         |    n/a     |
| **autentikasi otomatis ID mesin CLI**                   |                      ✅                       |          ❌           |        n/a         |    n/a     |
| **Dasbor**                                              |                  Next.js 16                   |         dasar         |     hak milik      | hak milik  |
| **i18n**                                                |                 **2 lokal**                  |          ❌           |         ❌         |     ⚠      |
| **Keterampilan agen publik (SKILL.md)**                 |                     ✅ 45                     |          ❌           |         ❌         |     ❌     |
| **Dukungan terowongan (Cloudflared, Tailscale, Ngrok)** |                      ✅                       |          ❌           |        n/a         |    n/a     |
| **Lisensi**                                             |                      MIT                      |          MIT          |     hak milik      | hak milik  |

## Kapan harus memilih OmniRoute

- Anda menghosting sendiri dan menginginkannya** cakupan penyedia maksimum** (412 penyedia, 50 dengan akses gratis)
- Anda membutuhkan sebuah** server MCP bawaan** (alat LLM, memori, keterampilan diekspos sebagai alat)
- Anda membutuhkan** protokol A2A** untuk alur kerja agen-ke-agen
- Anda ingin** siluman sidik jari** (JA3/JA4) untuk menghindari deteksi oleh CAPTCHAs hulu
- Anda membutuhkan** fitur perusahaan** (pagar pembatas, eval, jejak audit) tanpa tagihan SaaS

## Kapan memilih LiteLLM

- Anda **mengutamakan Python** dan memerlukan integrasi erat dengan `litellm.completion()`
- Anda memerlukan **panduan deployment produksi yang matang** (k8s, bagan Helm)
- Tim Anda sudah menjalankan layanan mikro Python

## Kapan memilih OpenRouter (SaaS)

- Anda tidak ingin melakukan hosting sendiri
- Anda tidak keberatan membayar per token dengan markup SaaS
- Anda memerlukan **satu metode pembayaran** untuk semua penyedia

## Kapan harus memilih Portkey

- Anda membutuhkan sebuah** SLA komersial** dengan jaminan uptime
- Anda lebih memilih a** dasbor yang dikelola** tanpa operasi overhead
- Anda membutuhkan** kepatuhan perusahaan** fitur di luar kotak

---

_Kirimkan koreksi melalui PR agar tabel ini tetap akurat._
