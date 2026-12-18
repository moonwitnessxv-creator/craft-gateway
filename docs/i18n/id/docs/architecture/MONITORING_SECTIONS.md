# Monitoring & Costs — Navigation Structure (Bahasa Indonesia)

🌐 **Languages:** 🇺🇸 [English](../../../../architecture/MONITORING_SECTIONS.md)

---

> Diimplementasikan di Grup B (rencana 16). Lihat `src/shared/constants/sidebarVisibility.ts`.

---

## Navigasi Tingkat Tinggi

Bilah sisi dasbor (setelah Grup B) memiliki bagian tingkat teratas berikut secara berurutan:

```
Beranda
Penyedia
Kombinasi
Kunci API
Pengaturan
Analitik
Biaya          ← BARU (Grup B, rencana 16)
Pemantauan     ← DITATA ULANG (Grup B, rencana 16)
...
```

---

## Bagian Biaya (baru, tingkat 1)

Awalan jalur: `/dashboard/costs/`

| Item              | URL                                  | Deskripsi                                        |
| ----------------- | ------------------------------------ | ------------------------------------------------ |
| Ringkasan         | `/dashboard/costs`                   | Dasbor biaya agregat (dipindahkan dari Analitik) |
| Harga             | `/dashboard/costs/pricing`           | Tabel harga per model                            |
| Anggaran          | `/dashboard/costs/budget`            | Ambang batas anggaran + peringatan               |
| Berbagi Kuota     | `/dashboard/costs/quota-share`       | Kumpulan Berbagi Kuota + penggunaan              |
| Konfigurasi Paket | `/dashboard/costs/quota-share/plans` | Penggantian konfigurasi paket per penyedia       |

**Alasan**: Harga, Anggaran, dan Berbagi Kuota sebelumnya berada di bawah
`Pemantauan > Parameter Biaya`. Memindahkannya ke bagian khusus tingkat teratas
membuatnya lebih mudah ditemukan tanpa harus menavigasi melalui alat observabilitas.

---

## Bagian Pemantauan (ditata ulang)

Bagian Pemantauan sekarang memiliki **Aktivitas di bagian atas**, diikuti oleh **3 subgrup**:

```
Pemantauan
├── Aktivitas             ← Umpan linimasa (item tingkat teratas)
├── Grup Log
│   ├── Log (semua)
│   ├── Log Proksi
│   └── Log Konsol
├── Grup Audit
│   ├── Log Audit
│   ├── Audit MCP
│   └── Audit A2A
└── Grup Sistem
    ├── Kesehatan
    └── Runtime
```

### Perubahan dari struktur lama

| Sebelum                                                                               | Sesudah                                          |
| ------------------------------------------------------------------------------------- | ------------------------------------------------ |
| Aktivitas = tab di dalam Log yang merender Log Audit                                  | Aktivitas = umpan khusus (`/dashboard/activity`) |
| Grup Parameter Biaya di Pemantauan                                                    | Dipindahkan ke bagian Biaya                      |
| Daftar datar: Log, Aktivitas (log), Audit, Kesehatan, Runtime, Harga, Anggaran, Kuota | Terstruktur menjadi 3 grup + bagian Biaya khusus |

---

## Aktivitas vs Log Audit

Keduanya sekarang berbeda:

| Dimensi                        | Aktivitas (`/dashboard/activity`)                                        | Log Audit (`/dashboard/audit`)                       |
| ------------------------------ | ------------------------------------------------------------------------ | ---------------------------------------------------- |
| **Tujuan**                     | Umpan peristiwa untuk pengguna ("apa yang baru saja terjadi")            | Log kepatuhan/keamanan                               |
| **Sumber data**                | `GET /api/compliance/audit-log?level=high`                               | `GET /api/compliance/audit-log?level=all`            |
| **Format**                     | Linimasa, dikelompokkan berdasarkan hari, verba + ikon yang mudah dibaca | Tabel padat berpaginasi, 50/halaman                  |
| **Filter**                     | Kategori jenis peristiwa                                                 | Tindakan, tingkat keparahan, pelaku, rentang tanggal |
| **Ekspor**                     | Tidak tersedia                                                           | Ekspor JSON                                          |
| **Filter pelaku**              | Tidak berlaku                                                            | Dapat difilter berdasarkan pelaku                    |
| **Peristiwa yang ditampilkan** | Hanya tindakan tingkat tinggi (daftar yang diizinkan)                    | Semua peristiwa audit                                |

### Daftar tindakan tingkat tinggi yang diizinkan

Ditentukan di `src/lib/audit/highLevelActions.ts`. Mengontrol peristiwa mana yang muncul dalam
umpan Aktivitas. Daftar yang diizinkan mencakup:

- Peristiwa penambahan/penghapusan/pengujian penyedia
- Pembuatan/pembaruan/penghapusan kombinasi
- Siklus hidup kunci API (buat, cabut, rotasi)
- Ambang batas anggaran tercapai
- Login/logout autentikasi
- Pembuatan sesi agen cloud
- Pendaftaran alat MCP
- Pembuatan/penghapusan webhook
- Perubahan kumpulan/paket kuota (tindakan `quota.*`, Grup B)
- Peristiwa platform (pembaruan, penerapan)
- Pemasangan/penghapusan keahlian

Peristiwa yang tidak ada dalam daftar ini hanya muncul di Log Audit.

### Menambahkan tindakan tingkat tinggi baru

Edit `src/lib/audit/highLevelActions.ts` dan tambahkan string tindakan ke
`HIGH_LEVEL_ACTIONS`. Ini memerlukan PR (daftar tersebut merupakan kode, bukan
sesuatu yang dapat dikonfigurasi melalui DB). Ikon yang sesuai dapat ditambahkan ke
`src/lib/audit/activityIcons.ts`.

---

## Pengalihan: `/dashboard/logs/activity`

Jalur lama `/dashboard/logs/activity` dialihkan secara permanen (HTTP 308) ke
`/dashboard/activity` melalui `permanentRedirect()` di
`src/app/(dashboard)/dashboard/logs/activity/page.tsx`.

ID bilah sisi lama `logs-activity` dipertahankan di `HIDEABLE_SIDEBAR_ITEM_IDS`
(tetapi dihapus dari `SIDEBAR_DEFINITIONS`) agar tidak merusak preset pengguna yang
mereferensikan ID lama.

---

## i18n

Namespace yang ditambahkan oleh Grup B:

| Kunci namespace         | Cakupan                                                              |
| ----------------------- | -------------------------------------------------------------------- |
| `sidebar.costsSection`  | Label bagian Biaya                                                   |
| `sidebar.activity`      | Item Aktivitas pada bilah sisi                                       |
| `sidebar.logsGroup`     | Label subgrup Log                                                    |
| `sidebar.systemGroup`   | Label subgrup Sistem                                                 |
| `sidebar.costsOverview` | Item ringkasan Biaya                                                 |
| `activity.*`            | Semua string halaman Aktivitas (judul, verba, filter, status kosong) |

Lokal sumber utama: `pt-BR` dan `en`. Ke-40 lokal lainnya menggunakan bahasa
Inggris sebagai fallback melalui mekanisme fallback `next-intl` (dikonfigurasi di `src/i18n/config.ts`).
