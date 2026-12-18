# Reasoning Routing (Bahasa Indonesia)

🌐 **Languages:** 🇺🇸 [English](../../../../routing/REASONING_ROUTING.md)

---

Aturan perutean penalaran memperluas perutean model dan combo yang sudah ada. Ketika tidak ada aturan aktif yang cocok,
perilaku thinking, suffix, default koneksi, dan penerjemahan provider yang sudah ada tetap
tidak berubah.

## Pengelolaan

Pengelolaan aturan tersedia di **Settings → Global Routing**. Editor API key menyediakan UI
pengelolaan yang sama, yang difilter berdasarkan key yang dipilih.

API pengelolaan diekspos melalui rute berikut:

- `GET` dan `POST` di `/api/settings/reasoning-routing-rules`
- `GET`, `PATCH`, dan `DELETE` di `/api/settings/reasoning-routing-rules/[id]`
- `POST` di `/api/settings/reasoning-routing-rules/simulate`

Semua rute menggunakan `requireManagementAuth`. Input divalidasi dengan skema di
`src/shared/validation/schemas/reasoningRouting.ts`. Simulator tidak pernah melakukan panggilan upstream.

## Resolusi Aturan

Evaluasi awal memilih tepat satu aturan. Cakupan diperiksa dengan urutan berikut:

1. `apiKey`
2. `combo`
3. `model`
4. `global`

Dalam suatu cakupan, `priority` yang lebih tinggi diprioritaskan, diikuti oleh kecocokan model persis daripada pola glob,
kemudian pengurutan stabil berdasarkan `createdAt` dan `id`. `requestTags` dibaca secara eksklusif dari `metadata.tags`
dan mendukung pencocokan `any` atau `all`.

Aturan `connection` hanya dievaluasi ketika tidak ada aturan awal yang menang dan koneksi provider tertentu
telah dipilih. Aturan ini hanya dapat mengubah effort dan budget.

## Upaya dan Anggaran

`sourceEffort` menerima `any`, `missing`, `none`, `low`, `medium`, `high`, `xhigh`, `max`, dan `ultra`. `missing` berarti bahwa permintaan tersebut tidak berisi upaya terpisah, peralihan pemikiran, atau anggaran pemikiran. Oleh karena itu, sinyal khusus anggaran hanya cocok dengan `any`.

`effortMode` memiliki tiga varian:

- `inherit` menjaga upaya klien sambil tetap membiarkan model atau kombo berubah.
- `default` menyetel `targetEffort` hanya jika tidak ada sinyal penalaran eksplisit.
- `force` menggantikan upaya diskrit dengan `targetEffort`.

Secara mandiri, `budgetAction` dapat berupa `preserve`, `remove`, atau `set`. `force` dengan `none` menghapus semua bidang upaya dan anggaran yang dikenali, lalu menetapkan `reasoning_effort: "none"`, karena beberapa penyedia mengaktifkan pemikiran ketika bidang tersebut tidak ada. Penyedia yang menolak `none` literal disesuaikan saat pengiriman di `open-sse/executors/base/reasoningEffort.ts`. Kode Perintah memetakannya ke `low`, kecuali pada permintaan berbentuk Respons (`input` tanpa `messages`), yang menyimpannya `none`. Pada Cloudflare Workers AI (`cloudflare-ai`), model yang menolak `none` (gpt-oss, qwen3.8, nemotron-3, glm-4.7-flash) mendapatkan `low`; Model AI Pekerja lainnya tetap `none`. Menghapus bidang bukanlah suatu pilihan di sana, karena tidak ada upaya yang menjalankan tingkat default model. `none` bersama dengan `set` tidak valid.

Permintaan yang menargetkan model yang diketahui tidak kompatibel ditolak sebelum panggilan upstream. Untuk target kombo, entri yang tidak kompatibel akan dihapus; jika tidak ada yang tersisa, permintaan akan mengembalikan status `400`. Data kemampuan yang tidak diketahui menghasilkan peringatan dan membiarkan aturan tetap aktif.

## Keamanan dan Transport

Model sumber dan target, atau combo sumber dan target, tetap tunduk pada kebijakan API key
yang sudah ada. Aturan penalaran tidak pernah memperluas izin model, combo, atau kuota.

Engine diintegrasikan ke dalam Chat Completions, Responses, Anthropic Messages, dan jalur internal
Codex WebSocket. Jalur WebSocket hanya menerima model target Codex; target combo tidak dapat
dieksekusi di sana. Keputusan aturan disimpan dalam route trace yang sudah ada tanpa rahasia.

## Persistensi

Migrasi `src/lib/db/migrations/126_reasoning_routing_rules.sql` membuat tabel
`reasoning_routing_rules`. Aturan mereferensikan API key, combo, dan koneksi provider yang tersimpan.
Penghapusan membersihkan aturan terkait. Lapisan akses database di
`src/lib/db/reasoningRoutingRules.ts` memelihara cache yang dapat diinvalidasi untuk jalur permintaan.

Aturan disertakan dalam backup SQLite, ekspor database lengkap, dan bundle sinkronisasi konfigurasi.
`reconcileReasoningRulesForSync` menonaktifkan aturan yang diimpor dengan referensi yang hilang dan melaporkan
konflik tersebut.
