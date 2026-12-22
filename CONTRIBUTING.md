<div align="center">

# 🤝 Contributing to `nepal-locations`

Thank you for helping keep **nepal-locations** accurate, fast, and reliable for everyone!

[![Data Validation](https://img.shields.io/badge/Data_Integrity-Strict-10B981?style=for-the-badge)](./scripts/validate-data.ts)
[![Tests](https://img.shields.io/badge/Tests-Vitest-729B1B?style=for-the-badge&logo=vitest&logoColor=white)](./vitest.config.ts)
[![Maintenance](https://img.shields.io/badge/Policy-MAINTENANCE.md-3B82F6?style=for-the-badge)](./MAINTENANCE.md)

</div>

---

## 📌 Core Rules

1. **Never fabricate location data.** Every administrative change or locality addition must cite an authoritative source (MoFAGA, National Statistics Office, Election Commission Nepal, Nepal Postal Service, or local government portal).
2. **Keep administrative divisions and informal localities separate.**
   - Official units (`provinces.json`, `districts.json`, `municipalities.json`) follow Government of Nepal classifications.
   - Toles, chowks, villages, settlements, and landmarks belong in `src/data/localities.json`.
3. **Run all verification checks before opening a PR:**
   ```bash
   npm run validate:data
   npm run typecheck
   npm run lint
   npm run test:run
   npm run build
   ```

---

## 🚀 Pull Request Checklist

| Step | Action | Reference |
| :--- | :--- | :--- |
| **1** | Fork the repository and create a feature or data branch | — |
| **2** | Make your changes and add/update tests | [`tests/`](./tests) |
| **3** | Cite authoritative sources in your PR description | [MAINTENANCE.md](./MAINTENANCE.md) |
| **4** | Confirm all CI checks pass (`validate:data`, `typecheck`, `lint`, `test:run`, `build`) | [.github/workflows/ci.yml](./.github/workflows/ci.yml) |

---

> 📖 See [MAINTENANCE.md](./MAINTENANCE.md) for our long-term data verification, versioning, and release policy, and [CODE_OF_CONDUCT.md](./CODE_OF_CONDUCT.md) for community standards.
