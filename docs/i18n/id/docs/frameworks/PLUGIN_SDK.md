# OmniRoute Plugin SDK (Bahasa Indonesia)

🌐 **Languages:** 🇺🇸 [English](../../../../frameworks/PLUGIN_SDK.md)

---

## Mulai Cepat

```ts
import { definePlugin } from "omniroute/plugins/sdk";

export default definePlugin({
  name: "my-plugin",
  priority: 50,
  onRequest: async (ctx) => {
    console.log(`Request ${ctx.requestId} for ${ctx.model}`);
  },
  onResponse: async (ctx, response) => {
    console.log(`Response for ${ctx.requestId}`);
    return response;
  },
  onError: async (ctx, error) => {
    console.error(`Error: ${error.message}`);
  },
});
```

## Referensi API

### `definePlugin(def: PluginDefinition): Plugin`

Fungsi pabrik yang membuat objek Plugin dengan default.

**Parameter:**

- `name` (string, wajib) Nama plugin — dalam case kebab
- `priority` (angka, opsional, default: 100) — Yang lebih rendah dijalankan terlebih dahulu
- `enabled` (boolean, opsional, default: true) — Mulai diaktifkan?
- `onRequest` (fungsi, opsional) — Berjalan sebelum pengendali obrolan
- `onResponse` (fungsi, opsional) — Berjalan setelah pengendali obrolan
- `onError` (fungsi, opsional) — Berjalan pada kesalahan pengendali

### `blockRequest(response?): BlockingHookResult`

Blokir permintaan dan secara opsional kembalikan respons khusus.

```ts
onRequest: (ctx) => {
  if (!ctx.headers?.["x-client-team"]) {
    return blockRequest({ error: "Missing x-client-team header", status: 400 });
  }
};
```

### `modifyBody(body): PluginResult`

Ubah isi permintaan sebelum mencapai penyedia.

```ts
onRequest: (ctx) => {
  return modifyBody({ ...ctx.body, temperature: 0.7 });
};
```

### `addMetadata(metadata): PluginResult`

Lampirkan metadata ke konteks permintaan.

```ts
onRequest: (ctx) => {
  return addMetadata({ source: "my-plugin", version: "1.0.0" });
};
```

## Konteks Plugin (`PluginContext`)

| Bidang       | Jenis                     | Keterangan                         |
| ------------ | ------------------------- | ---------------------------------- |
| `requestId`  | `string`                  | Pengidentifikasi permintaan unik   |
| `model`      | `string`                  | Nama model yang diminta            |
| `provider`   | `string`                  | Penyedia target ID                 |
| `body`       | `Record<string, unknown>` | Permintaan tubuh                   |
| `headers`    | `Record<string, string>`  | Header permintaan (lihat catatan)  |
| `metadata`   | `Record<string, unknown>` | Metadata yang bisa berubah         |
| `timestamp`  | `number`                  | Minta stempel waktu                |
| `apiKeyInfo` | `object` (opsional)       | metadata kunci API (lihat catatan) |

Konteksnya tidak pernah membawa kredensial klien: header `authorization`, `x-api-key`, `proxy-authorization` dan `cookie` dihapus (casing apa pun), dan `apiKeyInfo` menyimpan metadata kunci (seperti `id`, `name` dan `scopes`) tetapi tidak menyimpan nilai kunci atau sidik jarinya (`redactPluginContext()` di `src/lib/plugins/hooks.ts`). Ini berlaku untuk `onRequest`, `onResponse` dan `onError`.

## Manifes (`plugin.json`)

```json
{
  "name": "my-plugin",
  "version": "1.0.0",
  "description": "A sample plugin",
  "author": "your-name",
  "main": "index.js",
  "hooks": {
    "onRequest": { "enabled": true, "priority": 50 },
    "onResponse": true,
    "onError": false
  },
  "requires": {
    "permissions": ["network", "file-read"]
  },
  "enabledByDefault": false,
  "configSchema": {
    "apiKey": {
      "type": "string",
      "description": "API key for external service"
    },
    "maxRetries": { "type": "number", "min": 1, "max": 10, "default": 3 },
    "debug": { "type": "boolean", "default": false },
    "mode": { "type": "string", "enum": ["fast", "slow"], "default": "fast" }
  }
}
```

### Prioritas Hook

Hook dapat dikonfigurasi dengan prioritas (lebih rendah = dijalankan lebih dahulu):

```json
{
  "hooks": {
    "onRequest": { "enabled": true, "priority": 10 },
    "onResponse": { "enabled": true, "priority": 100 }
  }
}
```

Atau sebagai nilai boolean sederhana (prioritas default 100):

```json
{
  "hooks": {
    "onRequest": true,
    "onResponse": true
  }
}
```

## Sistem Izin

Secara default, plugin adalah** tidak dikotak pasir** . Setiap plugin aktif berjalan sebagai proses anak Node.js biasa yang terpisah (`loadPlugin()` di `src/lib/plugins/loader.ts`) di bawah pengguna sistem operasi yang sama dengan OmniRoute, tanpa konteks VM dan tanpa tanda izin Node.js. Kode plugin dapat menggunakan `node:fs`, `node:child_process`, `fetch` dan Node.js API lainnya : dapat membaca dan menulis file apa pun yang dapat dilakukan pengguna OmniRoute (termasuk direktori data), menjalankan program, dan menjangkau jaringan.

`requires.permissions` manifes menerima `network`, `file-read`, `file-write`, `env` dan `exec`. Dengan pengaturan default hanya `env` yang memiliki efek saat runtime.

### Model izin keikutsertaan (`PLUGIN_PERMISSION_MODEL_ENABLED`)

Bendera fitur `PLUGIN_PERMISSION_MODEL_ENABLED` (kategori `security`,** mati secara default** ) memulai setiap proses plugin dengan [model izin Node.js](https://nodejs.org/api/permissions.html) (`--permission`, diterima oleh setiap baris Node.js yang didukung: 22.22 +, 24 dan 26). Bendera dibuat dari manifes oleh `buildPermissionModelArgs()` di `src/lib/plugins/permissionModel.ts`. Bendera dibaca ketika sebuah plugin diaktifkan, sehingga berlaku untuk plugin yang diaktifkan setelah perubahan; nonaktifkan dan aktifkan plugin yang sedang berjalan untuk menerapkannya.

Direktori data plugin adalah `plugin-data/<plugin-name>` di sebelah root plugin (`~/.omniroute/plugin-data/<plugin-name>` secara default, `getPluginDataDir()`). Jika tandanya aktif, jalurnya diteruskan ke plugin sebagai `PLUGIN_DATA_DIR`.

| Izin         | Tandai tidak aktif (default)                                                                                                                                                                                                           | Tandai                                                                                                                                                                                                                                             |
| ------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| (tidak ada)  | Hak istimewa penuh dari pengguna OmniRoute.                                                                                                                                                                                            | File hanya dibaca di dalam direktori plugin. Tidak ada penulisan file, tidak ada proses anak, tidak ada thread pekerja, tidak ada add-on asli, tidak ada WASI.                                                                                     |
| `env`        | Proses plugin juga menerima `PORT`, `HOSTNAME`, `TZ` dan `TMPDIR`. Tanpanya, ia hanya menerima `PATH`, `HOME`, `USER`, `LANG`, `LC_ALL`, `NODE_ENV`, `PLUGIN_ENTRY` dan `PLUGIN_NAME` (ditambah `SystemRoot` dan `windir` di Windows). | Sama halnya dengan pengibaran bendera.                                                                                                                                                                                                             |
| `file-read`  | Tidak ada (hanya deklarasi).                                                                                                                                                                                                           | Direktori data plugin juga dapat dibaca (dibuat jika tidak ada).                                                                                                                                                                                   |
| `file-write` | Tidak ada (hanya deklarasi).                                                                                                                                                                                                           | Direktori data plugin menjadi dapat dibaca dan ditulis (`--allow-fs-write`). Tidak ada hal lain yang bisa ditulis.                                                                                                                                 |
| `exec`       | Tidak ada (hanya deklarasi).                                                                                                                                                                                                           | Proses anak diperbolehkan (`--allow-child-process`). Node.js meneruskan tanda izin ke proses Node.js turunan melalui `NODE_OPTIONS`, tetapi program lain berjalan tanpa batasan, sehingga `exec` secara efektif menghilangkan batasan sistem file. |
| `network`    | Tidak ada (hanya deklarasi).                                                                                                                                                                                                           | Tidak ada. Model izin Node.js tidak membatasi akses jaringan keluar, sehingga `network` tetap berupa deklarasi dan tidak pernah diterapkan.                                                                                                        |

Mengaktifkan tanda akan merusak plugin yang membaca file di luar direktorinya sendiri (misalnya modul diselesaikan dari induk `node_modules`), menulis di mana saja kecuali direktori datanya, atau memunculkan proses tanpa mendeklarasikan `exec`. Bahkan dengan tanda pada plugin tetap mempertahankan akses jaringan dan berjalan sebagai pengguna OmniRoute, jadi instal hanya plugin yang sumbernya Anda percayai.

## Skema Konfigurasi

Tentukan pengaturan yang dapat dikonfigurasi dalam `configSchema`:

```json
{
  "configSchema": {
    "apiKey": { "type": "string", "description": "Kunci API eksternal" },
    "maxRetries": { "type": "number", "min": 1, "max": 10, "default": 3 },
    "debug": { "type": "boolean", "default": false },
    "mode": { "type": "string", "enum": ["fast", "slow"], "default": "fast" }
  }
}
```

Tipe bidang: `string`, `number`, `boolean`, `select`

Opsi bidang: `default`, `min`, `max`, `enum`, `description`

Nilai konfigurasi disimpan secara persisten dalam basis data dan dapat diakses melalui halaman konfigurasi dasbor.

## Event Bawaan

| Event             | Kapan                                 | Payload                       |
| ----------------- | ------------------------------------- | ----------------------------- |
| `onRequest`       | Sebelum handler chat                  | Konteks permintaan            |
| `onResponse`      | Setelah handler chat                  | Data respons                  |
| `onError`         | Saat terjadi kesalahan pada handler   | Objek kesalahan               |
| `onModelSelect`   | Model dipilih untuk perutean          | Informasi model               |
| `onComboResolve`  | Perutean kombo diselesaikan           | Target kombo                  |
| `onRateLimit`     | Batas laju tercapai                   | Informasi batas               |
| `onQuotaExhaust`  | Kuota habis                           | Informasi kuota               |
| `onProviderError` | Penyedia mengembalikan kesalahan      | Detail kesalahan              |
| `onStreamStart`   | Stream SSE dimulai                    | Informasi stream              |
| `onStreamEnd`     | Stream SSE berakhir                   | Statistik stream              |
| `onInstall`       | Plugin diinstal                       | `{ name, version, manifest }` |
| `onActivate`      | Plugin diaktifkan                     | `{ name, version, manifest }` |
| `onDeactivate`    | Plugin dinonaktifkan                  | `{ name, version, manifest }` |
| `onUninstall`     | Plugin dihapus (sebelum file dihapus) | `{ name, version, manifest }` |

## Contoh

### Minta Pencatat

```ts
import { definePlugin } from "omniroute/plugins/sdk";

export default definePlugin({
  name: "request-logger",
  onRequest: async (ctx) => {
    console.log(`[${new Date().toISOString()}] ${ctx.method} ${ctx.model} -> ${ctx.provider}`);
  },
});
```

### Pembatas Nilai

```ts
import { definePlugin, blockRequest } from "omniroute/plugins/sdk";

const requests = new Map<string, number[]>();

export default definePlugin({
  name: "rate-limiter",
  priority: 10,
  onRequest: async (ctx) => {
    const key = ctx.apiKeyInfo?.id || "anonymous";
    const now = Date.now();
    const window = 60000; // 1 minute
    const maxRequests = 100;

    const timestamps = (requests.get(key) || []).filter((t) => t > now - window);
    timestamps.push(now);
    requests.set(key, timestamps);

    if (timestamps.length > maxRequests) {
      return blockRequest({ error: "Rate limit exceeded", status: 429 });
    }
  },
});
```

### Transformator Respon

```ts
import { definePlugin } from "omniroute/plugins/sdk";

export default definePlugin({
  name: "response-transformer",
  onResponse: async (ctx, response) => {
    if (response.choices) {
      response.choices = response.choices.map((c: any) => ({
        ...c,
        message: { ...c.message, content: c.message.content.trim() },
      }));
    }
    return response;
  },
});
```
