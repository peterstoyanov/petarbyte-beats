# Security policy

## Reporting a vulnerability

Please do not open a public issue for a security problem. Report it privately through
[GitHub's private vulnerability reporting](https://github.com/peterstoyanov/petarbyte-beats/security/advisories/new).

I will reply within 7 days, and tell you whether the report is accepted and when a fix is
expected. Once a fix ships, the advisory is published with credit to you, unless you ask not to be
named.

## Supported versions

Only the latest release and the `main` branch get security fixes.

## What the app does and does not do

The app has no backend, no accounts and no analytics. It sends nothing over the network. Its one
permission is the microphone, asked for only when the user chooses to record a sound. It blocks
the storage, overlay and vibration permissions that libraries would otherwise add. Songs and
recordings are kept in the app's own documents folder and leave the device only when the user
shares them. A link to the web studio never carries a recording. A tune hummed or whistled is not
saved at all: only the notes heard in it are kept, in memory, and in the song if the user opens it.
A video of a beat is encoded on the phone into the app's cache, which the system clears, and leaves
the device only when the user shares it.

## How the repository is protected

- Secrets are scanned before every commit with secretlint, and in CI with Gitleaks across the full
  history, on every push and once a week.
- CodeQL analyzes the TypeScript code and the GitHub Actions workflows on every pull request and
  once a week.
- Every pull request runs a dependency review, and CI fails on high or critical advisories in the
  production dependencies.
- Third-party actions are pinned to commit SHAs, and workflows get read-only tokens by default.
