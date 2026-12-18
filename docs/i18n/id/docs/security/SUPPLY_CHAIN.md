# Supply-Chain Gates (Phase 8 · Block A) (Bahasa Indonesia)

🌐 **Languages:** 🇺🇸 [English](../../../../security/SUPPLY_CHAIN.md)

---

OmniRoute menerbitkan artefak npm + Docker. Gerbang ini menyediakan pemindaian asal, inventaris (SBOM) dan CVE, semuanya OSS, dihubungkan ke alur kerja rilis.** Penasihat-pertama** postur — mereka laporkan sekarang, promosikan ke pemblokiran setelah rilis hijau pertama.

| Gerbang                | Alat                                                                                             | Di mana                                      | Blok?                         | Keluaran                                             |
| ---------------------- | ------------------------------------------------------------------------------------------------ | -------------------------------------------- | ----------------------------- | ---------------------------------------------------- |
| asal SLSA (npm)        | `npm --provenance` (OIDC)                                                                        | `npm-publish.yml`                            | hanya jika publikasi gagal    | lencana npmjs / `npm audit signatures`               |
| SBOM npm               | `@cyclonedx/cyclonedx-npm`                                                                       | `npm-publish.yml`                            | hanya jika pembangkitan gagal | Lepaskan artefak aset +                              |
| gambar SBOM            | `anchore/sbom-action` (syft)                                                                     | `docker-publish.yml` (gabungan)              | penasehat                     | artefak CycloneDX                                    |
| pengesahan gambar SBOM | BuildKit melalui `docker/build-push-action` (`sbom: generator=…`, pemindai syft yang disematkan) | `docker-publish.yml` (build, semua 4 varian) | hanya jika build gagal        | SPDX SBOM dilampirkan ke indeks gambar di registri   |
| Pengesahan gambar asal | BuildKit melalui `docker/build-push-action` (`provenance: mode=max`)                             | `docker-publish.yml` (build, semua 4 varian) | hanya jika build gagal        | asal SLSA dilampirkan pada indeks gambar di registri |
| Trivy CVE (SARIF)      | `aquasecurity/trivy-action`                                                                      | `docker-publish.yml` (gabungan)              | penasehat                     | SARIF (HIGH+CRITICAL) → Tab Keamanan                 |
| Gerbang Trivy CRITICAL | `aquasecurity/trivy-action`                                                                      | `docker-publish.yml` (gabungan)              | **pemblokiran**               | `exit-code: '1'` pada CRITICAL yang dapat diperbaiki |
| osv vulnCount          | `osv-scanner` (`check:vuln-ratchet --ratchet`)                                                   | `ci.yml` (`quality-extended`)                | **pemblokiran**               | ratchets `metrics.vulnCount` (arah: bawah)           |
| Kartu Skor OpenSSF     | `ossf/scorecard-action`                                                                          | `scorecard.yml` (cron)                       | penasehat                     | SARIF → Keamanan lencana +                           |

Baik `audit:deps` maupun `check:vuln-ratchet` melewatkan saran yang dicakup oleh entri yang telah ditinjau dan kedaluwarsa di `config/quality/dependency-audit-exceptions.json` (jalur khusus pengembang, hanya saran terdaftar dan non-kritis). Lihat `docs/architecture/QUALITY_GATES.md` → "Pengecualian penasehat ketergantungan".

Gambar yang digunakan CVE ratchet** dua langkah** di `docker-publish.yml`: langkah SARIF (`HIGH,CRITICAL`, `exit-code: 0`) membuat HIGH+CRITICAL tetap terlihat di tab Keamanan tanpa memblokir; langkah _CRITICAL gate_ (`severity: CRITICAL`, `ignore-unfixed: true`, `exit-code: 1`) gagal dalam rilis pada CRITICAL CVE** dengan perbaikan yang tersedia** . `ignore-unfixed` mencegah pemblokiran rilis untuk gambar dasar CVE tanpa patch upstream.

## Memverifikasi pengesahan gambar

SPDX SBOM yang dibuktikan mencakup tahap gambar akhir, yang merupakan default BuildKit. Pekerjaan `merge` masih menggunakan `anchore/sbom-action` untuk menerbitkan CycloneDX SBOM pelengkap sebagai artefak eksekusi alur kerja untuk versi selain `main`.

Ganti `<version>` dengan versi terbitan yang menyertakan pengesahan dan jalankan perintah ini.

```sh
docker buildx imagetools inspect ghcr.io/cheaper-inference/omniroute:<version> --format '{{ json .SBOM }}'
docker buildx imagetools inspect ghcr.io/cheaper-inference/omniroute:<version> --format '{{ json .Provenance }}'
```

Perintah yang sama berfungsi dengan sufiks tag `-web`, `-bun`, dan `-web-bun` serta dengan gambar `diegosouzapw/omniroute` di Docker Hub.

## ⚠️ Variansi CVE (gerbang osv/Trivy yang memblokir)

osv dan Trivy membandingkan dependensi dengan basis data CVE yang **terus bertambah**. Sebuah PR yang **tidak menyentuh dependensi apa pun** dapat tiba-tiba menjadi merah karena CVE baru diungkapkan dalam dependensi yang sudah ada (osv: `vulnCount` terukur > baseline; Trivy: KRITIS baru yang dapat diperbaiki dalam gambar). **Ini adalah perilaku operasional yang DIHARAPKAN dari gerbang CVE yang memblokir, bukan regresi produk.**

Ketika osv atau Trivy menjadi merah karena CVE yang baru diungkapkan, solusinya adalah:

1.  **Tingkatkan dependensi yang terpengaruh** (disarankan) — tingkatkan ke versi yang telah di-patch melalui `overrides` di `package.json` (dependensi transien) atau bangun ulang gambar pada basis yang telah di-patch.
2.  **Jika tidak ada perbaikan hulu:**
    - **osv:** menetapkan ulang baseline `metrics.vulnCount` di `config/quality/quality-baseline.json` (`npm run quality:ratchet -- --update` tidak mencakup gerbang khusus — edit nilai secara manual, `direction:down`) dengan catatan justifikasi + masalah pelacakan.
    - **Trivy:** tambahkan entri di `.trivyignore` (CVE-ID per baris) dengan komentar justifikasi + masalah pelacakan. `ignore-unfixed: true` sudah secara otomatis mencakup CVE tanpa patch.

Kedua gerbang **melewati dengan anggun** (exit 0) ketika alat tidak ada atau pengukuran gagal (osv-scanner tidak ada di PATH, osv.dev/network tidak dapat dijangkau, JSON tidak valid) — kegagalan **pengukuran** tidak pernah memblokir, hanya regresi yang **terukur** yang memblokir.

## Risiko ketergantungan pensiunan

File kunci root tidak lagi menyertakan `extract-zip` atau tepi ketergantungan setelah memutakhirkan alat pengembangan promptfoo yang disematkan. Ini menghentikan rantai `promptfoo` → `@openai/codex-security` → `extract-zip` yang diterima sebelumnya yang dilacak di #14482. Pemeriksaan regresi di `tests/unit/extract-zip-14482-exposure.test.ts` menolak pemberlakuan kembali dan mempertahankan larangan impor dari kode produksi.

Perbaikan ketergantungan saat ini juga mencakup penggantian kompatibilitas ke klien MSAL identitas Azure dan klien FTP get-uri. Akuisisi token Azure dan pengambilan FTP diuji dengan transportasi terkontrol; kedua paket OpenCode menjalankan rangkaian build dan pengujiannya sendiri. Jumlah saran registri adalah pengukuran pada suatu titik waktu dan dapat berubah setelah lockfile diterapkan.

## Backlog: Saran Scorecard → pemblokiran

Setelah rilis hijau pertama dengan pelaporan Scorecard:

- Scorecard: pengunci skor (membekukan skor yang terukur; tidak dapat menurun).

Melengkapi gerbang Fase 7 (osv-scanner, gitleaks, actionlint+zizmor): zizmor mengaudit alur kerja itu sendiri; Scorecard mengukur postur repo secara agregat.
