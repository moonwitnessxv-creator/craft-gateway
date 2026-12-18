# OmniRoute Quota Telemetry (Bahasa Indonesia)

🌐 **Languages:** 🇺🇸 [English](../../../OMNIROUTE_QUOTA_TELEMETRY.md)

---

OmniRoute memisahkan telemetri kuota penyedia dari penghitungan Ghostlight.

## Status yang akurat

- `healthy` berarti suatu sumber melaporkan kapasitas tersisa yang dapat digunakan.
- `approaching_limit` berarti suatu sumber melaporkan kapasitas tersisa yang berada pada atau di bawah ambang batas yang dikonfigurasi.
- `exhausted` hanya ditampilkan ketika suatu sumber melaporkan kapasitas nol atau penggunaan telah mencapai batasnya.
- `unavailable` berarti sumber yang didukung gagal mengembalikan data.
- `unknown` berarti tidak ada sumber yang didukung atau tidak ada batas penyedia yang diketahui.

Status tidak diketahui bukan berarti kapasitas telah habis dan tidak menonaktifkan penyedia.

Sumber diprioritaskan dalam urutan berikut: API resmi penyedia, API penggunaan terautentikasi, header respons yang dipetakan secara eksplisit, konfigurasi administrator, estimasi lokal, tidak diketahui. Estimasi lokal tidak pernah ditampilkan sebagai data penagihan penyedia.

Header respons hanya diuraikan melalui pemetaan penyedia yang eksplisit. Nama header generik tidak diasumsikan berlaku secara global.
