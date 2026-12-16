# Contributing

Thanks for your interest in PetarByte Beats. This guide describes how changes are made in this
repository.

## Workflow

1. Create a branch from `main`, named after the change: `feat/piano-roll`, `fix/swing-timing`,
   `docs/readme-setup`.
2. Make small, focused commits.
   A change someone using the app would notice also gets a line in
   [CHANGELOG.md](./CHANGELOG.md), under Unreleased.
3. Open a pull request into `main`. Direct pushes to `main` are blocked.
4. The pull request can be merged once the CI and secret-scan checks pass.

## Commit messages

Commits follow [Conventional Commits](https://www.conventionalcommits.org/):

```text
<type>: <summary in the imperative, lowercase, no period>

<optional body: why the change was made>
```

Types: `feat`, `fix`, `refactor`, `test`, `docs`, `chore`, `ci`, `build`, `perf`, `style` and
`revert`, with an optional scope, as in `fix(audio): …`. The subject is at most 100 characters.

Each commit should do one thing and leave the project in a working state.

The commit-msg hook rejects a message that does not follow this, and CI checks every commit of a
pull request the same way, with [`config/commitMessage.js`](./config/commitMessage.js).

## Code

- TypeScript in strict mode. `npm run lint` rejects `any`, non-null assertions, `enum`,
  `interface`, default exports outside the routes, unhandled promises and `console`.
- Report a failure the user can carry on past with `reportProblem`, not `console`.
- Install packages with `npx expo install <package>` so their versions match the Expo SDK.
- Keep imports inside the layers described in [ARCHITECTURE.md](./ARCHITECTURE.md). `npm run lint`
  fails on an import that crosses them the wrong way.
- Import from the file's own folder with `./` and from anywhere else in `src/` through `@/`. Lint
  rejects `../` and keeps the imports in order: packages, then `@/`, then `./`.
- Never commit secrets. Configuration comes from environment variables; see `.env.example`.

## Tests

Tests live in `tests/`, in the same folder structure as the code they cover:
`src/domain/song/timing.ts` is tested by `tests/domain/song/timing.test.ts`. Import the code under
test through the `@/` alias (`@/domain/song/timing`) and the test APIs explicitly from
`@jest/globals`.

Before opening a pull request, run:

```bash
npm run typecheck
npm run lint
npm run format:check
npm run doctor
npm run test:coverage
```

The pre-commit hook scans staged files for secrets and lints and formats them automatically.
