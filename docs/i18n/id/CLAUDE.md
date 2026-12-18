# CLAUDE.md (Bahasa Indonesia)

🌐 **Languages:** 🇺🇸 [English](../../../CLAUDE.md)

---

@AGENTS.md

**Semua aturan proyek ada di [`AGENTS.md`](AGENTS.md)** — satu-satunya sumber kebenaran untuk setiap asisten AI ; impor di atas sudah memuatnya. Jangan menambahkan kembali aturan proyek di sini. Segala sesuatu di bawah ini berlaku ONLY untuk Claude Kode — penyempurnaan operasional aturan yang sudah ditentukan di `AGENTS.md`.

## Isolasi pohon kerja — Claude Kode spesifik

- Konfirmasikan cabang dasar dengan operator melalui `AskUserQuestion` (Hard Rule #19) kecuali mereka sudah memberi tahu Anda.
- Buat pohon kerja dengan `scripts/dev/new-worktree.sh <branch> <confirmed-base>` (berada di bawah `.claude/worktrees/`, hard-link `node_modules` dan salin `.husky/_`), lalu panggil `EnterWorktree` dengan `path` nya. Selalu lewati basis: tanpanya skrip akan memilih `release/*` tertinggi, yang mungkin bukan yang dikonfirmasi oleh operator. Pohon kerja yang `EnterWorktree` buat dengan sendirinya tidak memiliki hard link maupun hook, jadi tidak ada gerbang pra-komitmen yang berjalan di dalamnya.

## Subagen dan git

Setiap subagen yang menyentuh git (alat Agen atau skrip Alur Kerja) mendapatkan Aturan Keras #22 larangan `git stash` demi kata dalam promptnya — rekaman kejadian simpanan datang melalui subagen.

## Artefak perencanaan — jalur kekuatan super dikesampingkan

Keterampilan negara adidaya mengumumkan default di bawah `docs/superpowers/plans/`, `docs/superpowers/specs/` dan `docs/research/`. Tulis ulang masing-masing ke `_tasks/` yang setara di `AGENTS.md` → "Artefak Perencanaan & Penelitian" sebelum menulis, dan komit dengan `git -C _tasks …`, jangan pernah di repo utama.

## Gores file — `_artifacts/`, bukan `/tmp`

Proyek ini mengesampingkan papan gores sesi harness (`/tmp/claude-*/…`). Tulis file sementara ekspor —, zip yang dihasilkan, keluaran perantara satu kali — ke `/home/diegosouzapw/dev/proxys/OmniRoute/_artifacts/`: jalur root `_*` yang gitignored, sehingga operator menemukan dan menghapus semua awal di satu tempat. Rencana, spesifikasi, penelitian, dan penyerahan yang tahan lama akan diberikan ke `_tasks/` (Aturan Keras #23).

## Basis merah

Untuk menguras akumulasi status merah (ujung dasar + merah PRs), gunakan keterampilan `/sweep-reds`.
