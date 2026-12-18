# OmniRoute CLI Plugin System (Bahasa Indonesia)

🌐 **Languages:** 🇺🇸 [English](../../../../frameworks/PLUGINS.md)

---

Perluas CLI `omniroute` tanpa memodifikasi intinya. Plugin mengikuti konvensi penamaan `omniroute-cmd-*`, serupa dengan `gh extension` atau `kubectl plugin`.

## Mulai cepat

```bash
# Instal plugin dari npm
omniroute plugin install stripe

# Instal plugin lokal dalam pengembangan
omniroute plugin install ./my-plugin

# Cantumkan plugin yang terinstal
omniroute plugin list

# Buat kerangka plugin baru
omniroute plugin scaffold myplugin
cd omniroute-cmd-myplugin
omniroute plugin install .
```

## Anatomi plugin

Sebuah plugin adalah paket npm bernama `omniroute-cmd-<name>` (atau `@scope/omniroute-cmd-<name>`).

```
omniroute-cmd-myplugin/
├── package.json     # must have "type": "module" and "main": "index.mjs"
├── index.mjs        # exports register(program, ctx) + optional meta
└── README.md
```

### `package.json`

```json
{
  "name": "omniroute-cmd-myplugin",
  "version": "0.1.0",
  "type": "module",
  "main": "index.mjs",
  "engines": { "omniroute": ">=3.8.0" },
  "keywords": ["omniroute-plugin", "omniroute-cmd"]
}
```

### `index.mjs`

```js
export const meta = {
  name: "myplugin",
  version: "0.1.0",
  description: "My plugin for OmniRoute",
  omnirouteApi: ">=3.8.0",
};

export function register(program, ctx) {
  program
    .command("myplugin")
    .description(meta.description)
    .option("-n, --name <name>")
    .action(async (opts, cmd) => {
      const gOpts = cmd.optsWithGlobals();
      const res = await ctx.apiFetch("/api/combos", {
        baseUrl: gOpts.baseUrl,
        apiKey: gOpts.apiKey,
      });
      const data = await res.json();
      ctx.emit(data, gOpts);
    });
}
```

## API konteks plugin

Objek `ctx` yang diteruskan ke `register(program, ctx)`:

| Properti                     | Tipe             | Deskripsi                                                  |
| ---------------------------- | ---------------- | ---------------------------------------------------------- |
| `ctx.apiFetch(path, opts)`   | `async function` | Pengambilan terautentikasi dari server OmniRoute           |
| `ctx.emit(data, opts)`       | `function`       | Keluaran dalam table/json/jsonl/csv sesuai flag `--output` |
| `ctx.t(key)`                 | `async function` | Pencarian terjemahan i18n                                  |
| `ctx.withSpinner(label, fn)` | `async function` | Membungkus fn asinkron dengan spinner ora                  |
| `ctx.baseUrl`                | `string`         | URL dasar yang telah diresolusi                            |
| `ctx.apiKey`                 | `string \| null` | Kunci API jika diberikan                                   |

## Penemuan

Plugin ditemukan dari:

1. `~/.omniroute/plugins/node_modules/<name>/` — tempat `omniroute plugin install` meletakkan paket (an npm `--prefix`, bukan `npm -g`)
2. `~/.omniroute/plugins/<name>/` — direktori plugin yang disalin dengan tangan
3. `OMNIROUTE_PLUGIN_PATH` env var — direktori khusus

Direktori yang disinkronkan (yang dibuat npm untuk `plugin install ./dir`) diikuti.

Keduanya** Khusus CLI** . Runtime plugin sisi server (pasar/ plugin `plugin.json` yang berjalan di dalam proxy) memiliki pemindai sendiri dengan override sendiri, `OMNIROUTE_PLUGINS_DIR` — lihat [PLUGIN_MARKETPLACE.md → Plugin Directory](./PLUGIN_MARKETPLACE.md#plugin-directory). Pengaturan yang satu tidak mempengaruhi yang lain.

Kesalahan pemuatan ditangkap dan dicetak sebagai peringatan — plugin yang rusak tidak pernah membuat CLI mogok.

## Keamanan

Plugin berjalan dengan hak istimewa proses Node.js yang sama seperti `omniroute`. Hanya instal plugin dari sumber yang Anda percayai. `omniroute plugin install` menampilkan peringatan eksplisit dan memerlukan `--yes` atau konfirmasi interaktif.

## Publikasi

1. Pastikan `package.json` memiliki `"keywords": ["omniroute-plugin"]`
2. Jalankan `npm publish` seperti biasa
3. Pengguna dapat menemukan plugin melalui `omniroute plugin search <query>` (mencari di registry npm)

## Contoh plugin

Lihat [`examples/omniroute-cmd-hello/`](../../examples/omniroute-cmd-hello/index.mjs) untuk contoh minimal yang berfungsi dengan `meta` + `register()`.
