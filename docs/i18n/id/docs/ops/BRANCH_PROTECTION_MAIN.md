# Branch protection — `main` (OpenSSF Scorecard: Branch-Protection) (Bahasa Indonesia)

🌐 **Languages:** 🇺🇸 [English](../../../../ops/BRANCH_PROTECTION_MAIN.md)

---

Tindakan pemilik. Terapkan melalui Pengaturan → Cabang → Tambahkan aturan, atau:

```bash
gh api -X PUT repos/cheaper-inference/OmniRoute/branches/main/protection \
  --input - <<'JSON'
{ "required_status_checks": { "strict": true, "contexts": ["Quality Ratchet", "Quality Gates (Extended)", "Fast Quality Gates"] },
  "enforce_admins": false,
  "required_pull_request_reviews": { "required_approving_review_count": 0, "dismiss_stale_reviews": true },
  "restrictions": null,
  "required_linear_history": false,
  "allow_force_pushes": false,
  "allow_deletions": false }
JSON
```

Meningkatkan Perlindungan Cabang Kartu Skor dari 0. `enforce_admins:false` menjaga aliran penggabungan maju yang ada dapat diterapkan; kencangkan ke `true` setelah stabil.
