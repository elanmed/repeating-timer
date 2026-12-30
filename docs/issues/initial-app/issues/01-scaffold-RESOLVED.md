# 01: Scaffold a buildable watchapp

**What to build:** A fresh Alloy watchapp that builds into an installable bundle for emery, boots to a placeholder screen, and carries the same tooling as `deps/toothbrush-timer` — strict ESLint, Prettier, a Node test runner, and the pre-push hook. The app identity is its own: new uuid, display name "Repeating Timer". `AGENTS.md` gains the linting, emulator-and-screenshots, code-layout, testing and code-style sections that the sibling repo documents.

**Blocked by:** None (can start immediately)

- [x] `npm run build` produces an installable bundle and `npm run emulator-install` shows a placeholder screen on emery
- [x] `npm run lint`, `npm run prettier-check` and `npm test` pass on the empty suite
- [x] `./scripts/install-hooks.sh` installs the pre-push hook that runs all three
- [x] The app has its own uuid and display name, so it installs beside `toothbrush-timer`
- [x] The play, pause, reset and logo bitmaps are in place; the toggle bitmap is not carried over
