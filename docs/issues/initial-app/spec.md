# Spec: Repeating Timer watchapp

## Problem Statement

Pebble has no app that just repeats one duration forever, buzzing each time it
completes. `deps/toothbrush-timer` does this only for brushing: its
**Brush phase**/**Wait phase** pair, quadrant cues and 120 s / 1800 s durations
are baked in, and it is a reference implementation to learn from, not a
dependency. Wanting "remind me every 5 minutes" means either editing and
rebuilding that app or watching a phone.

## Solution

A Pebble watchapp (emery, Alloy) that runs one chosen duration on infinite
repeat: a **Timer state** of `paused` or `playing`, a pause/play button, a
reset button, and a duration picker screen. Each expiry vibrates the short
tight triple and immediately starts the next cycle. The app survives in the
background on a wakeup chain, so the repeat works with the app closed.

## User Stories

1. As someone who wants a reminder every N minutes, I want to pick a duration
   and press play, so that the watch buzzes once per cycle indefinitely.
2. As someone whose cycle has just ended, I want the vibration and the new
   cycle to start at the same instant, so that cycles don't drift.
3. As someone mid-cycle, I want to pause and resume from the remaining time,
   so that an interruption doesn't cost me the whole cycle.
4. As someone who wants to abandon the current cycle, I want a reset button
   that parks the timer paused at the full duration.
5. As someone setting up a new interval, I want a duration screen reached in
   one press, with presets from 5 seconds to 60 minutes.
6. As someone who picks a new duration, I want it to take effect immediately,
   resetting the current cycle and keeping whether the timer was running.
7. As someone who has just closed the app, I want the timer to keep cycling
   and still buzz, so that I don't have to leave the app open.
8. As someone whose watch woke the app for a cue, I want the app to return to
   the watchface on its own once the vibration finishes.
9. As someone who left the app open on screen, I want expiry to keep counting
   in place rather than closing the app under me.
10. As someone whose watch was off through several cycles, I want a relaunch to
    resync silently to the next future expiry, without a catch-up buzz.
11. As someone glancing at the watch, I want the remaining time large, the
    total duration beneath it, and a play/pause indicator.
12. As someone choosing the duration, I want the picker to open on the value
    currently in use.
13. As someone learning the controls, I want a black right-hand strip showing
    a reset icon and the play/pause state, as `toothbrush-timer` does.
14. As someone who presses back on the timer screen, I want the app to exit
    while the timer keeps running.
15. As a reader of the codebase, I want the pure core — reducer, selectors,
    rehydrate, store — covered by Node tests, so behaviour is pinned without
    the emulator.

## Implementation Decisions

- **Runtime and target**: Alloy (`projectType: "moddable"`), `emery` only,
  fresh uuid, `displayName: "Repeating Timer"`. `deps/toothbrush-timer` stays a
  reference; nothing is imported from it.
- **Tooling lifted verbatim from `toothbrush-timer`**: `package.json` scripts
  (build, emulator install, logs, screenshot, lint, prettier, test, pre-push),
  `eslint.config.mjs` flat config with Moddable globals for `src/**`, empty
  `.prettierrc.json`, `wscript`, `scripts/{prettier.sh,pre-push,install-hooks.sh}`
  and the `node --test` layout.
- **Assets**: the `play`, `pause`, `reset` and `logo` bitmaps; `toggle` is
  retired (there is no phase to swap). `logo` stays the menu icon.
- **Location**: the whole app lives in `src/embeddedjs/main.js`, the single
  manifest-registered module, with the pure core (constants, actions, reducer,
  selectors, rehydrate, store) above the effects and the Piu view.
- **State**: `timerState: "paused" | "playing"`, `durationSec`,
  `remainingSec` (authoritative unless playing), `endEpochMs` (null unless
  playing). Two states only — there is no `Expired` dwell.
- **Expiry**: the cue fires and the next cycle begins at the same instant;
  the next `endEpochMs` is the previous one plus `durationSec`, so vibration
  time never accumulates drift.
- **Cue**: the short tight triple `[200, 100, 200, 100, 200]`, once per expiry,
  and nothing else.
- **Wakeup chain**: one wakeup armed for the next expiry while playing,
  cancelled whenever the state is paused or reset. `watch.wake` and the
  `"wakeup"` event both dispatch the same action. A wakeup-launched expiry
  fires the cue, advances, re-arms the next wakeup, then exits with
  `APP_EXIT_ACTION_PERFORMED_SUCCESSFULLY` after a ~1 s hold so the 900 ms
  vibration finishes. If the app is on screen, it stays open and keeps
  counting.
- **Relaunch**: `rehydrate(saved, now)` restores `playing` from `endEpochMs`,
  advances by whole multiples of `durationSec` to the next future expiry when
  cycles were missed (silently — no catch-up buzz), and restores `paused` as
  paused.
- **Buttons**: `down` toggles pause/play, `select` resets, `up` opens the
  duration screen, `back` exits the app from the timer screen. Reset parks the
  timer `paused` at full duration with no wakeup armed.
- **Duration screen**: a Piu `Menu`-style list over
  `5s, 10s, 20s, 30s, 1m, 2m, 3m, 4m, 5m, 10m, 15m, 20m, 25m, 30m, 60m`,
  opening on the current value; `up`/`down` move, `select` confirms, `back`
  cancels. Confirming applies the duration immediately: resets the current
  cycle to the new full duration, keeps `timerState`, re-arms the wakeup.
  Default duration on a fresh install is `1m`.
- **Timer screen**: `toothbrush-timer`'s layout — 30 px black right strip,
  `42px Leco` remaining label centred, `bold 20px Leco` duration label
  bottom-left, rising fill bar — with `#0055FF` (Pebble BlueMoon) as the fill.
  Strip slot 0 shows the reset icon, slot 2 shows play or pause, slot 1 stays
  empty. Colors come from the Pebble palette.

## Testing Decisions

- Node tests over the pure core, run by `npm test` (`node --test`): reducer
  transitions for play/pause/reset/expiry, selectors (remaining time and
  display text), `rehydrate` including the missed-cycle skip, and the store.
- Table-driven coverage of the state machine with fixed `now` values; no
  emulator-dependent behaviour (vibration, wakeups, exit) is unit tested.
- Emulator checks by hand: cycle cue, wakeup relaunch while closed, the
  duration screen's scroll and confirm, and the reset/pause strip icons.
