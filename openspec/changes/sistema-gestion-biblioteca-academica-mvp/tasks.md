# Tasks: bcrypt → bcryptjs hotfix

## Review Workload Forecast

- Estimated changed lines: ~12
- 400-line budget risk: None
- Chained PRs recommended: No
- Chain strategy: N/A
- Decision needed before apply: No

## Hotfix: Replace native bcrypt with pure-JS bcryptjs

- [x] **1.1** Update `package.json` dependencies: replace `bcrypt` with `bcryptjs` and `@types/bcrypt` with `@types/bcryptjs`.
- [x] **1.2** Regenerate `package-lock.json` by running `npm install`.
- [x] **1.3** Update TypeScript imports from `bcrypt` to `bcryptjs` in `src/server/utils/hash.ts` and `prisma/seed.ts`.
- [x] **1.4** Verify `npx tsc --noEmit`, `npm run lint`, and `npm run test -- --run` all pass.
