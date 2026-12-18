# OmniRoute Routing Policy (Bahasa Indonesia)

🌐 **Languages:** 🇺🇸 [English](../../../OMNIROUTE_ROUTING_POLICY.md)

---

Perutean mempertahankan logika pemilihan kemampuan dan kombinasi yang ada, lalu menerapkan faktor alokasi, kesehatan, sirkuit, kuota, latensi, keandalan, preferensi model, dan preferensi biaya.

Skor adaptif dapat dijelaskan dan mengembalikan kandidat terpilih serta semua kandidat yang telah diperingkat. Kuota yang habis, alokasi yang ditolak, dan sirkuit terbuka tidak memenuhi syarat. Kuota yang tidak diketahui tetap memenuhi syarat dengan faktor kuota netral.

Pratinjau rute bersifat deterministik dan tidak melakukan permintaan apa pun ke model upstream:

`POST /api/omniroute/route/preview`

Respons mencakup skor kandidat, faktor, alasan, penyedia terpilih, dan `liveRequestExecuted: false`.
