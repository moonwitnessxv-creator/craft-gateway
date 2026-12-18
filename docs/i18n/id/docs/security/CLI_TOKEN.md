# CLI Machine-ID Token (Bahasa Indonesia)

🌐 **Languages:** 🇺🇸 [English](../../../../security/CLI_TOKEN.md)

---

## Ikhtisar

Perintah OmniRoute CLI melakukan autentikasi terhadap API manajemen lokal menggunakan token
`HMAC-SHA256(machine-id, salt)` yang dikirim melalui header permintaan
`x-omniroute-cli-token`.

Hal ini memungkinkan subperintah CLI (`omniroute status`, `omniroute providers`, dll.)
memanggil endpoint manajemen tanpa mengharuskan pengguna memberikan JWT atau
kata sandi pada setiap pemanggilan.

## Cara kerjanya

1. `getMachineTokenSync()` membaca ID mesin perangkat keras melalui `node-machine-id`
   (kembali ke string kosong jika gagal, sehingga menonaktifkan autentikasi CLI).
2. Fungsi tersebut menghitung `HMAC-SHA256(machine_id, salt)` dan mengembalikan digest
   heksadesimal 64 karakter penuh — token deterministik yang tidak dapat dibalik dan
   terikat pada mesin ini.
3. CLI mengirim token sebagai `x-omniroute-cli-token` hanya ketika tujuan yang
   dihasilkan adalah URL loopback eksplisit (`localhost`, `127.0.0.0/8`, atau
   IPv6 loopback). Permintaan yang membawa token menggunakan `redirect: error`,
   sehingga pengalihan lokal tidak dapat meneruskannya ke origin lain. Konteks jarak
   jauh menggunakan token akses dengan cakupan terbatas. Jika derivasi tidak tersedia,
   CLI menghilangkan header tersebut dan `omniroute doctor` melaporkan kegagalan alih-alih
   menganggap token kosong sebagai valid.
4. Server (`src/server/authz/policies/management.ts`) menghitung ulang token yang
   diharapkan dengan salt yang sama dan membandingkannya melalui `timingSafeEqual`
   untuk mencegah ekstraksi berbasis waktu.

## Properti keamanan

| Properti                                 | Detail                                                                                                                                                                                                                              |
| ---------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Hanya loopback**                       | Diterima hanya ketika penanda lokalitas peer tepercaya milik server (yang diperoleh dari alamat peer TCP sebenarnya) menunjukkan loopback. Header `Host` yang dikendalikan klien tidak pernah dipercaya untuk menentukan lokalitas. |
| **Perbandingan waktu konstan**           | `crypto.timingSafeEqual` mencegah serangan pewaktuan.                                                                                                                                                                               |
| **Tidak dapat dibalik**                  | Output HMAC tidak dapat digunakan untuk mendapatkan kembali machine-id.                                                                                                                                                             |
| **Tidak melewati perlindungan `always`** | `isAlwaysProtectedPath()` dievaluasi sebelum pemeriksaan token CLI. `/api/shutdown` dan `/api/settings/database` selalu memerlukan JWT.                                                                                             |
| **Tidak dapat diekspor**                 | Token tidak pernah ditulis ke disk atau dicatat dalam log.                                                                                                                                                                          |

## Salt bawaan (acak per instalasi)

Ketika `OMNIROUTE_CLI_SALT` tidak ditetapkan, salt berupa string heksadesimal acak sepanjang 64 karakter yang dibuat satu kali dan disimpan di `<DATA_DIR>/cli-token-salt.json` (mode `0600`) — bukan literal `omniroute-cli-auth-v1` yang disertakan dalam repositori. Baik `getActiveSalt()` di `src/lib/machineToken.ts` maupun implementasi padanannya di `bin/cli/utils/cliToken.mjs` membaca file yang sama, sehingga server dan setiap pemanggilan CLI pada instalasi ini menggunakan nilai yang sama; literal yang disertakan dalam repositori hanya digunakan sebagai fallback terakhir jika salt yang disimpan maupun dari variabel lingkungan belum dapat diperoleh (misalnya pada instalasi baru yang hanya berisi CLI sebelum server pernah dijalankan). Hal ini menutup kelemahan pada penggunaan literal tetap sebagai nilai bawaan sebelumnya: `/etc/machine-id` umumnya dapat dibaca oleh semua pengguna, sehingga pengguna lokal mana pun dapat memperoleh token yang sama untuk setiap instalasi yang tidak pernah menetapkan `OMNIROUTE_CLI_SALT`.

Jika salt tidak dapat dibaca atau dibuat, server dan CLI masing-masing mengeluarkan satu peringatan per proses sebelum menggunakan fallback kompatibilitas tersebut. Peringatan itu tidak memuat salt, token, jalur sistem file, maupun galat mentah. Pulihkan akses ke `DATA_DIR` atau tetapkan `OMNIROUTE_CLI_SALT`, lalu mulai ulang proses yang terdampak. Peringatan tersebut membuat kegagalan terlihat; peringatan itu tidak menjadikan salt fallback publik bersifat privat atau menonaktifkan autentikasi CLI. Salt valid yang telah disimpan dan penggantian eksplisit melalui variabel lingkungan tetap mempertahankan nilai token sebelumnya.

## Rotasi salt

Atur `OMNIROUTE_CLI_SALT` untuk merotasi token turunan tanpa perubahan kode — variabel ini
selalu diprioritaskan daripada salt per instalasi yang disimpan. Setelah rotasi, semua proses CLI
pada mesin ini akan otomatis menggunakan token baru. Berguna setelah kebocoran daftar proses
yang mungkin telah mengekspos nilai turunan sebelumnya.

```bash
# Rotasi persisten (tambahkan ke profil shell)
export OMNIROUTE_CLI_SALT="my-secret-salt-2026"

# Verifikasi bahwa token baru sedang digunakan
omniroute status
```

## Format lama (SHA-256, 32 karakter) — masih diterima

Sebelum format HMAC di atas, CLI memperoleh tokennya sebagai
`SHA-256(machineId + salt).hex[0..32]` (prefiks 32 karakter) di
`bin/cli/utils/cliToken.mjs` (`getLegacyCliTokenSync` di `src/lib/machineToken.ts`).

Untuk kompatibilitas mundur, server menerima **kedua** format: pemverifikasi membuat
`expectedTokens = [getMachineTokenSync(), getLegacyCliTokenSync()]` dan membandingkan
header yang masuk dengan masing-masing token menggunakan `timingSafeEqual`
(`src/server/authz/policies/management.ts` dan `src/lib/middleware/cliTokenAuth.ts`).
Jadi, token valid jika cocok dengan **salah satu** dari digest HMAC 64 karakter atau prefiks
SHA-256 lama 32 karakter.

**Menonaktifkan:** atur `OMNIROUTE_DISABLE_CLI_TOKEN=true` (env atau `.env`) untuk menonaktifkan
mekanisme token CLI sepenuhnya; setelah itu, semua akses memerlukan kunci API eksplisit. Pada host
multi-pengguna, hal ini direkomendasikan karena `machine-id` bersifat per perangkat (bukan per pengguna)
dan pengguna lain pada host yang sama dapat menghitung token yang sama.

## File

| File                                      | Tujuan                                           |
| ----------------------------------------- | ------------------------------------------------ |
| `src/lib/machineToken.ts`                 | Derivasi token (`getMachineTokenSync`)           |
| `bin/cli/utils/cliToken.mjs`              | Implementasi CLI yang mencerminkan derivasi sama |
| `<DATA_DIR>/cli-token-salt.json`          | Salt acak per instalasi yang disimpan            |
| `src/server/authz/headers.ts`             | Konstanta `CLI_TOKEN_HEADER`                     |
| `src/server/authz/policies/management.ts` | Verifikasi sisi server                           |
| `src/server/authz/routeGuard.ts`          | Pemeriksaan host loopback (`isLoopbackHost`)     |

## Lihat juga

- `docs/security/ROUTE_GUARD_TIERS.md` — tingkatan perlindungan rute
- `docs/architecture/AUTHZ_GUIDE.md` — alur otorisasi lengkap
