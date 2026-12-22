# Open Dependabot PR Review (`ma-nees/nepal-locations`)

**Reviewed:** 2026-12-22 (all `7` open PRs; none merged blindly)

| PR | Package / Action | Bump | Risk | Compatibility Analysis & Recommendation |
| :--- | :--- | :--- | :--- | :--- |
| **#7** | `@types/node` | `22.20.8` → `26.6.12` | **Medium** | `engines.node` is `>=18.0.0` and CI runs Node `18/20/22`. Using `@types/node@26` risks accidentally referencing Node 26-only types. **Defer** until Node 18/20 are dropped or stay on `@types/node@^22`. |
| **#6** | `eslint` | `9.39.5` → `10.17.0` | **High** | `typescript-eslint@8.20.0` must be verified for `eslint@10` peer compatibility; must be upgraded together with `#3` (`@eslint/js@10.0.1`). **Hold** and test together after `1.0.0` release. |
| **#5** | `vitest` | `3.2.7` → `5.1.2` | **High** | `@vitest/coverage-v8` is `3.2.7` (peer-pinned to `vitest@3.2.7`). Merging `#5` alone causes `ERESOLVE` failure on `npm ci`. **Do not merge alone**; upgrade `vitest` + `@vitest/coverage-v8` together post-`1.0.0`. |
| **#4** | `tsup` | `8.5.1` → `9.0.0` | **Medium** | Major bundler bump; requires verifying `dts` + `splitting` + CJS/ESM `dist/` outputs and `test:consumers`. **Defer** until after `1.0.0`. |
| **#3** | `@eslint/js` | `9.39.5` → `10.0.1` | **High** | Coupled to `eslint@10` (`#6`). **Hold** until `#6` + `typescript-eslint` compatibility is verified. |
| **#2** | `actions/checkout` | `4.2.2` → `7.0.1` | **Low-Medium** | Major GitHub Action bump; must verify SHA pin and runner compatibility. **Defer** until after `1.0.0`. |
| **#1** | `actions/setup-node` | `4.4.0` → `7.2.0` | **Low-Medium** | Major GitHub Action bump; must verify SHA pin and npm cache behavior. **Defer** until after `1.0.0`. |

**Summary:** None of the 7 PRs affect runtime dependencies (all are `devDependencies` or CI actions). Keep `1.0.0` on the currently verified toolchain and schedule a dedicated post-release PR to test major tooling upgrades together.
