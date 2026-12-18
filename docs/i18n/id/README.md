# Craft Gateway

🌐 **Languages:** 🇺🇸 [English](../../../README.md)

---

Craft Gateway menghubungkan beberapa penyedia AI melalui satu API. Profil server berfokus pada pemilihan model, pengalihan saat penyedia gagal, streaming, pemanggilan alat, dan pemantauan.

Mode slim mempertahankan routing, streaming, tool calling, kompresi dan pengelolaan provider. Untuk membuka dashboard lengkap dan layanan tambahan, atur `CRAFT_PROFILE=full` di Compose produksi lalu build ulang. Gunakan `CRAFT_LOCAL_ML=1` untuk menyertakan ML lokal. Provider berbasis browser memerlukan image web.

## Menjalankan server lokal

```sh
docker build --target runner-base -t craft-gateway:slim .
docker run --rm -p 127.0.0.1:20128:20128 -v craft-data:/app/data craft-gateway:slim
```

Buka [dashboard](http://127.0.0.1:20128), tambahkan penyedia dengan kunci API yang valid, lalu pilih model yang tersedia. Ukur kualitas dan biaya satu model dahulu. Setiap panggilan tambahan ke model perencana, anggota panel, atau penilai dapat menambah biaya.

## Memilih strategi

- Gunakan fallback untuk mengalihkan permintaan saat penyedia gagal.
- Gunakan pipeline agar keluaran model pertama menjadi masukan model berikutnya.
- Gunakan fusion untuk meminta jawaban terpisah dari beberapa model dan menggabungkannya melalui model penilai.

Baca [panduan routing](docs/routing/AUTO-COMBO.md), [referensi API](docs/reference/API_REFERENCE.md), dan [kebijakan keamanan](../../../SECURITY.md). Sebagian panduan membahas fitur opsional dari versi lengkap OmniRoute.

## Lisensi

Craft Gateway dikembangkan dari [OmniRoute 3.8.55](https://github.com/cheaper-inference/OmniRoute) karya Diego Souza dan para kontributor. OmniRoute berawal dari [9Router](https://github.com/decolua/9router). Lihat [lisensi MIT](../../../LICENSE) dan [pemberitahuan pihak ketiga](../../../THIRD_PARTY_NOTICES.md).
