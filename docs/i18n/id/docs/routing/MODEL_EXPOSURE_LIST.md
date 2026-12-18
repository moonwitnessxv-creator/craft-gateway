# Model Exposure Allow/Deny List (Bahasa Indonesia)

🌐 **Languages:** 🇺🇸 [English](../../../../routing/MODEL_EXPOSURE_LIST.md)

---

> Ikut serta, tidak aktif secara default (`modelVisibilityAllowlist`/`modelVisibilityDenylist` keduanya kosong meninggalkan katalog `/v1/models` AND setiap kumpulan kandidat `auto/*` identik dengan byte). Saudara dari `hidePaidModels`/`hideAutoCombos` (`src/lib/db/settings.ts`) untuk operator yang menginginkan daftar model yang dikurasi karena alasan yang tidak ada hubungannya dengan biaya.

## Mengapa hal ini ada

`hidePaidModels` menjawab "apakah model ini gratis?" dan `hideAutoCombos` menjawab "haruskah id virtual `auto/*` diiklankan?" — juga tidak mengizinkan operator menyusun subset model yang berubah-ubah (misalnya menampilkan model yang harus dilihat oleh klien Kode Claude / OpenCode tertentu, terlepas dari harga). #11481 menambahkan itu sebagai dua pengaturan array string opt-in yang independen.

## Pengaturan

| Kunci                      | Jenis      | Bawaan | Arti                                                                                |
| -------------------------- | ---------- | ------ | ----------------------------------------------------------------------------------- |
| `modelVisibilityDenylist`  | `string[]` | `[]`   | Entri yang cocok dengan kandidat menyembunyikannya dari kumpulan catalog/candidate. |
| `modelVisibilityAllowlist` | `string[]` | `[]`   | Jika tidak kosong, entri ONLY yang cocok dengan kandidat tetap terbuka.             |

Keduanya menerima hingga 500 entri masing-masing hingga 200 karakter (divalidasi Zod di `src/shared/validation/settingsSchemas.ts`). Entrinya adalah:

- id katalog yang tepat — `"gpt-4o"` (id model kosong) atau `"openai/gpt-4o"` (awalan penyedia), atau
- pola glob menggunakan `*`/`?` — misalnya `"openai/gpt-4*"` atau `"anthropic/*"` — diselesaikan melalui `globToRegex()` matcher (`src/shared/utils/globPattern.ts`) yang sama yang telah digunakan oleh pemetaan kombo per model `ModelRoutingSection` dan `freeModels.ts::matchesOnlyPaidModels`.

Prioritas: daftar yang ditolak diperiksa terlebih dahulu (entri yang ditolak selalu disembunyikan, meskipun entri tersebut juga cocok dengan daftar yang diizinkan); jika daftar yang diizinkan tidak kosong, hanya entri yang cocok yang akan bertahan.

## Dua titik tersedak, bukan satu

Pelajaran dari #6512 (filter katalog `hidePaidModels` -only masih membiarkan `auto/*` merutekan ke model berbayar, karena kumpulan kandidat kombo dibuat secara independen) berlaku sama di sini. Predikat yang cocok `isModelExposureAllowed()` (`src/shared/utils/modelExposureList.ts`) dipanggil dari BOTH:

- `src/app/api/v1/models/catalog.ts` — daftar `/v1/models` itu sendiri, pada 5 titik tersedak per sumber yang sama `shouldHidePaid()` sudah digerbang (statis `PROVIDER_MODELS`, baris penyedia yang disinkronkan, baris khusus, baris yang didukung alias, baris fallback terkelola), ditambah loop bare-id asli Codex (`CODEX_NATIVE_UNPREFIXED_MODELS`) dan baris obrolan katalog langsung OpenRouter (#20970).
- `open-sse/services/autoCombo/modelExposureFilter.ts::filterModelExposureCandidates()` — dipanggil dari `virtualFactory.ts::buildPreparedPool`, segera setelah panggilan `filterPaidOnlyCandidates()` yang setara, sehingga model yang ditolak juga tidak akan pernah bisa dipilih ke dalam kumpulan kandidat `auto/*`.

## Apa yang difilter NOT

Mencerminkan perilaku `hideAutoCombos` yang ada: id model dikirim** secara eksplisit** (tidak melalui `auto/*`, dan tidak ditemukan melalui daftar katalog) tidak pernah diblokir saat pengiriman — hanya keanggotaan advertisement/candidate-pool yang difilter. Ini tidak bergantung pada `hidePaidModels`; seorang operator mungkin menginginkan kumpulan yang dikurasi karena alasan yang tidak ada hubungannya dengan biaya, sehingga kedua pengaturan dibuat sebagai filter AND-ed yang independen, sama seperti komposisi multi-bendera yang ada di `catalog.ts`.

Pengaturan ekspor (`GET /api/settings/export-json`) mencakup kedua array kata demi kata, seperti bidang pengaturan lainnya — tidak seperti filter ekspor langkah kombo `hidePaidModels`, tidak ada risiko hidrasi ulang di sini: id yang ditolak yang tertanam dalam langkah kombo yang diekspor adalah pilihan perutean eksplisit milik operator, bukan sesuatu yang perlu dihapus oleh batas ekspor.

## Daftar kombo saja (`exposeCombosOnly`)

Boolean terpisah, juga opt-in dan `false` secara default, untuk penerapan di mana kombo adalah permukaan model publik dan penyedia hanya sebagai backend. Jika `true`, daftar publik (`GET /v1/models`, `GET /v1`, dan rute penemuan `/v1` lainnya yang dibangun di atas `getUnifiedModelsResponse()`) hanya menyimpan baris dengan `owned_by: "combo"`: kombo pengguna ditambah kombo `auto/*` bawaan (kecuali `hideAutoCombos` menyembunyikannya). Ia menggunakan pengujian baris yang sama dengan `catalogScope: "combos"` per kunci, dan filter allow/deny/scope milik kunci masih berlaku di atas.

Aktifkan** Pengaturan → Perutean → Model daftar API** , atau dengan `PATCH /api/settings {"exposeCombosOnly": true}`.

Seperti daftar di atas, hanya mengubah iklan:

- id `provider/model` eksplisit masih dikirimkan, dan `GET /v1/models/{id}` masih menyelesaikannya;
- katalog dasbor (`GET /api/models/catalog`, yang digunakan oleh pemetik model) tidak menyempit;
- itu tidak dicerminkan ke dalam kumpulan kandidat `auto/*`, jadi kombo `auto/*` mempertahankan kumpulan penuhnya.

## Katalog ramping (`leanCatalog`)

Boolean keikutsertaan ketiga, `false` secara default, untuk klien yang tersedak daftar `/v1/models` panjang yang penuh dengan varian sintetis (#9418, #13562). Satu peralihan berlaku, hanya untuk listingan publik:

- `hideAutoCombos` — kombo `auto/*` bawaan tidak diiklankan;
- `hideNoThinkVariants` — mirror `no-think/*` tidak diiklankan;
- tidak ada varian akhiran usaha (`-low` / `-medium` / `-high`), efek yang sama seperti `OMNIROUTE_DISABLE_THINKING_LEVEL_VARIANTS`;
- hanya awalan kanonik — setiap model dicantumkan satu kali di bawah id penyedia sebenarnya, bukan dua kali (alias + kanonik). Kueri `?prefix=alias|canonical|dual` eksplisit masih menang.

Kombo Anda sendiri tetap ada dalam daftar. Aktifkan** Pengaturan → Perutean → Model daftar API** , atau dengan `PATCH /api/settings {"leanCatalog": true}`.

Seperti daftar lain di halaman ini, ini hanya mengubah iklan: setiap id tersembunyi masih dirutekan ketika dikirim secara eksplisit, dan katalog dasbor (`GET /api/models/catalog`) tidak menyempit.
