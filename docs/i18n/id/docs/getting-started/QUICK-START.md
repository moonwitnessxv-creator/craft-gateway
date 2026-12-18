# Quick Start: Get OmniRoute Running in 3 Minutes (Bahasa Indonesia)

🌐 **Languages:** 🇺🇸 [English](../../../../getting-started/QUICK-START.md)

---

> **TL;DR**: Instal → Hubungkan penyedia yang memenuhi syarat → Arahkan IDE Anda ke OmniRoute. Selesai.

---

## Langkah 1: Instal OmniRoute

Pilih metode pilihan Anda:

### Opsi A: npm (Disarankan)

```bash
npm install -g omniroute
```

### Opsi B: Docker

```bash
docker run -d --name omniroute -p 20128:20128 cheaperinference/omniroute:latest
```

`:latest` adalah yang tertinggi** diterbitkan** SemVer stabil. Memang benar** bukan** lacak git `main`. Sematkan `cheaperinference/omniroute:X.Y.Z` untuk GitOps. Lihat [Tag Gambar / Saluran Rilis](../guides/DOCKER_GUIDE.md#release-channels).

### Opsi C: Dari Sumber

```bash
git clone https://github.com/cheaper-inference/OmniRoute.git
cd OmniRoute
npm install
npm run dev
```

---

## Langkah 2: Jalankan OmniRoute

```bash
omniroute
```

OmniRoute berjalan di `http://localhost:20128`. Dasbor akan terbuka secara otomatis.

---

## Langkah 3: Hubungkan Penyedia yang Memenuhi Syarat

Pilih penyedia yang ketentuan dan kuotanya sesuai dengan kebutuhan Anda. Di **Dashboard → Providers**, hubungkan akun atau kunci API Anda sendiri, lalu uji koneksinya. Akses gratis dan ketersediaan tanpa kunci tidak dijamin.

`auto` secara default mengecualikan penyedia yang ditandai `tos: avoid`, termasuk Kiro. Menghubungkan akun tidak mengubah kebijakan tersebut. Pilihan untuk ikut serta di **Dashboard → Combos** berlaku untuk semua kombinasi otomatis. Tinjau [Panduan Tingkat Gratis](./FREE-TIERS-GUIDE.md) sebelum memilih penyedia.

---

## Langkah 4: Pastikan Semuanya Berfungsi

Dari [Kunci API](http://localhost:20128/dashboard/api-manager), buat kunci baru. Simpan kunci ini karena tidak akan ditampilkan lagi. Perhatikan bahwa kunci ini digunakan oleh alat untuk mengakses OmniRoute, bukan untuk mengakses penyedia upstream.

```bash
curl http://localhost:20128/v1/models -H "Authorization: Bearer YOUR_KEY"
```

Anda seharusnya melihat daftar model yang telah terhubung.

---

## Langkah 5: Arahkan IDE atau CLI Anda ke OmniRoute

Di alat IDE atau CLI Anda, atur:

```
Base URL: http://localhost:20128/v1
API Key:  [the key you created in Step 4 (Dashboard → API Keys)]
Model:    auto
```

Itu saja! IDE Anda sekarang menggunakan OmniRoute dengan pemilihan penyedia otomatis.

### IDE Contoh: VSCode/Continue.dev

1. Di VSCode, instal ekstensi [Continue.dev](https://marketplace.visualstudio.com/items?itemName=Continue.continue).
2. Perbarui `~/.continue/config.yaml` Anda untuk menambahkan baris berikut:

```
  - name: OmniRoute - Auto
    provider: openai
    model: auto
    apiBase: http://localhost:20128/v1
    apiKey: <YOUR_KEY>
```

3. Di panel obrolan Continue.dev, pilih `OmniRoute - Auto` dan Anda akan membuat permintaan ke OmniRoute.
4. (Opsional) Latihan untuk pembaca - minta IDE Anda memperbarui `config.yaml` dengan semua konfigurasi bawaan lainnya 😊

### CLI Contoh: Codex CLI

1. Di sistem operasi Anda, tetapkan variabel lingkungan secara terus-menerus. Untuk macOS/Linux (tambahkan ke `~/.bashrc` atau `~/.zshrc`):

```bash
export OMNIROUTE_API_KEY="<YOUR_KEY>"
```

Untuk Windows (Prompt Perintah):

```
setx OMNIROUTE_API_KEY <YOUR_KEY>
```

2. Sekarang mari kita luncurkan Codex, tetapi dikonfigurasi untuk OmniRoute. Berlari:

```
omniroute launch-codex --model auto
```

Anda dapat melakukan ini secara manual melalui `codex` dan parameter baris perintah untuk menentukan titik akhir dan kunci api, tetapi dengan perintah di atas, OmniRoute akan mengurus semuanya untuk Anda.

Peluncuran satu perintah yang sama berfungsi untuk CLIs lain melalui peluncur generik — `omniroute run <target>` mendukung `claude`, `codex`, `aider`, `goose`, `opencode`, `qwen`, dan `gemini` (lihat [CLI Integrations](../guides/CLI-INTEGRATIONS.md) ).

3. CLI seharusnya mengirimkan permintaan ke OmniRoute sekarang.

### Konfirmasikan alat Anda dirutekan ke OmniRoute

Anda dapat melihat detail permintaan dengan mengklik [Monitoring/Logs](http://localhost:20128/dashboard/logs) dari sidebar kiri. Mengklik akan menunjukkan lebih banyak detail kepada Anda. Sebagai catatan tambahan, Anda dapat melihat info apa yang dikirim dari harness favorit Anda. Ini berguna dari sudut pandang pendidikan dan debugging.

---

## Apa Selanjutnya?

- **[Panduan Auto-Combo](./AUTO-COMBO-GUIDE.md)** — Biarkan OmniRoute memilih AI terbaik untuk Anda
- **[Panduan Penyedia](./PROVIDERS-GUIDE.md)** — Hubungkan lebih banyak penyedia (gratis dan berbayar)
- **[Panduan Tingkat Gratis](./FREE-TIERS-GUIDE.md)** — Tinjau ketentuan penyedia dan batas tingkat gratis
- **[Pemecahan Masalah](../guides/TROUBLESHOOTING.md)** — Atasi masalah umum

---

## Pertanyaan Umum

### "Apakah saya memerlukan kunci API?"

Kunci API OmniRoute mengautentikasi alat Anda. Kredensial upstream bergantung pada penyedia: beberapa penyedia memerlukan kunci API atau login akun. Akses gratis tidak dijamin.

### "Apa itu `auto`?"

`auto` memberi tahu OmniRoute agar secara otomatis memilih penyedia terbaik untuk setiap permintaan. Pilihan ini mempertimbangkan kecepatan, biaya, kualitas, dan ketersediaan. Lihat [Panduan Auto-Combo](./AUTO-COMBO-GUIDE.md) untuk detailnya.

### "Berapa biayanya?"

OmniRoute sendiri **gratis dan bersumber terbuka**. Anda hanya membayar penyedia yang Anda gunakan. Banyak penyedia memiliki paket gratis — lihat [Panduan Paket Gratis](./FREE-TIERS-GUIDE.md).

### "Dapatkah saya menggunakannya dengan Claude Code / Cursor / Copilot?"

**Ya!** OmniRoute berfungsi dengan alat apa pun yang mendukung format OpenAI. Cukup atur URL dasar ke `http://localhost:20128/v1`. Lihat [Panduan Alat CLI](../reference/CLI-TOOLS.md) untuk petunjuk penyiapan khusus.

### "Bagaimana jika suatu penyedia tidak berfungsi?"

OmniRoute secara otomatis melewati penyedia yang gagal dan mencoba penyedia berikutnya. Anda tidak perlu melakukan apa pun. Lihat [Panduan Auto-Combo](./AUTO-COMBO-GUIDE.md) untuk detailnya.

---

## Butuh Bantuan?

- **[Pemecahan masalah](../guides/TROUBLESHOOTING.md)** — Masalah umum dan perbaikan
- **[Discord](https://discord.gg/U47eFqAXCn)** — Dukungan komunitas
- **[Masalah GitHub](https://github.com/cheaper-inference/OmniRoute/issues)** — Laporkan bug
