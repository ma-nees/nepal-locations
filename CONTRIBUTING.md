# Contributing to nepal-locations

Thank you for helping improve `nepal-locations`! Accuracy and data integrity are our highest priorities.

## Guidelines

1. **Never fabricate location data.** Every administrative change or locality addition must cite an authoritative source (MoFAGA, National Statistics Office, Election Commission Nepal, Nepal Postal Service, or local government portal).
2. **Keep administrative divisions and informal localities separate.** Administrative units (`provinces.json`, `districts.json`, `municipalities.json`) follow official Government of Nepal classifications. Toles, chowks, villages, settlements, and landmarks belong in `localities.json`.
3. **Run all checks before opening a PR:**
   ```bash
   npm run validate:data
   npm run typecheck
   npm run lint
   npm run test:run
   npm run build
   ```

## Submitting a Pull Request

1. Fork the repository and create a feature branch.
2. Make your changes and add/update tests in `tests/`.
3. Document data sources in your PR description.
4. Ensure all CI checks pass.

See [MAINTENANCE.md](./MAINTENANCE.md) for our long-term data verification, versioning, and release policy.
