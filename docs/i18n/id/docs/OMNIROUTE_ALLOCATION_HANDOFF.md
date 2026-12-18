# OmniRoute Allocation Handoff (Bahasa Indonesia)

🌐 **Languages:** 🇺🇸 [English](../../../OMNIROUTE_ALLOCATION_HANDOFF.md)

---

Alokasi bukanlah kuota penyedia.

Kumpulan kuota menentukan kunci API mana yang dapat menggunakan kumpulan penyedia serta bagaimana kebijakan batas keras, lunak, atau lonjakan diterapkan. Kuota penyedia adalah kapasitas eksternal yang dilaporkan oleh penyedia atau sumber yang dikonfigurasi secara eksplisit. Anggaran internal Ghostlight adalah batas tata kelola yang ditentukan oleh administrator.

Operasi `ensurePool` bersifat idempoten: kumpulan yang identik tidak berubah, alokasi yang berubah diperbarui, dan kumpulan yang tidak ada dibuat. Operasi ini ditujukan untuk otomatisasi dan pemanggil API dengan cakupan terbatas.

Endpoint status hanya-baca adalah `GET /api/omniroute/status`. Perintah verifikasinya adalah `npm run omniroute:verify`; perintah ini tidak membuat permintaan langsung ke model.
