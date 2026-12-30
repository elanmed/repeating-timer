import assert from "node:assert/strict";
import { describe, it } from "node:test";

import app from "./support/app.js";
import { pausedState, playingAt, savedState } from "./support/states.js";

const { DEFAULT_DURATION_SEC, STORAGE_KEY, readSavedState, rehydrate } = app;

const NOW = 1700000000000;

describe("#rehydrate", () => {
  it("when nothing was saved, it restores the initial state", () => {
    assert.deepEqual(
      rehydrate(null, NOW),
      pausedState(DEFAULT_DURATION_SEC, DEFAULT_DURATION_SEC),
    );
  });

  it("when the record is unrecognised, it starts fresh", () => {
    const saved = savedState("somethingElse", 60, 30, null);

    assert.deepEqual(
      rehydrate(saved, NOW),
      pausedState(DEFAULT_DURATION_SEC, DEFAULT_DURATION_SEC),
    );
  });

  it("when a paused timer was saved, it restores the paused remaining time", () => {
    const saved = savedState("paused", 300, 127, null);

    assert.deepEqual(rehydrate(saved, NOW), pausedState(300, 127));
  });

  it("when a paused timer has no seconds left, it parks at the saved duration", () => {
    const saved = savedState("paused", 300, 0, null);

    assert.deepEqual(rehydrate(saved, NOW), pausedState(300, 300));
  });

  it("when a paused timer has more seconds than its duration, it clamps them", () => {
    const saved = savedState("paused", 60, 120, null);

    assert.deepEqual(rehydrate(saved, NOW), pausedState(60, 60));
  });

  it("when a playing timer is mid-cycle, it continues from the saved expiry", () => {
    const saved = savedState("playing", 60, 60, NOW + 35000);

    assert.deepEqual(rehydrate(saved, NOW), playingAt(60, 35, NOW));
  });

  it("when a playing timer missed one expiry, it skips to the next future expiry", () => {
    const saved = savedState("playing", 60, 60, NOW - 10000);

    assert.deepEqual(rehydrate(saved, NOW), playingAt(60, 50, NOW));
  });

  it("when a playing timer missed several expiries, it skips to the next future expiry", () => {
    const saved = savedState("playing", 60, 60, NOW - 150000);

    assert.deepEqual(rehydrate(saved, NOW), playingAt(60, 30, NOW));
  });

  it("when the saved expiry is exactly now, it moves on to the next expiry", () => {
    const saved = savedState("playing", 60, 60, NOW);

    assert.deepEqual(rehydrate(saved, NOW), playingAt(60, 60, NOW));
  });

  describe("when a wakeup launched the app at the saved expiry", () => {
    it("keeps that expiry due rather than skipping it", () => {
      const saved = savedState("playing", 60, 60, NOW - 500);

      assert.deepEqual(
        rehydrate(saved, NOW, true),
        playingAt(60, 0, NOW - 500),
      );
    });
  });

  it("when a wakeup launched the app cycles late, it resyncs silently", () => {
    const saved = savedState("playing", 60, 60, NOW - 150000);

    assert.deepEqual(rehydrate(saved, NOW, true), playingAt(60, 30, NOW));
  });

  it("when a wakeup launched the app mid-cycle, it keeps counting down", () => {
    const saved = savedState("playing", 60, 60, NOW + 35000);

    assert.deepEqual(rehydrate(saved, NOW, true), playingAt(60, 35, NOW));
  });

  it("when a wakeup launched the app on a paused timer, it restores it paused", () => {
    const saved = savedState("paused", 300, 127, null);

    assert.deepEqual(rehydrate(saved, NOW, true), pausedState(300, 127));
  });

  it("when a playing timer has no usable expiry, it starts fresh", () => {
    const saved = savedState("playing", 60, 60, Number.NaN);

    assert.deepEqual(
      rehydrate(saved, NOW),
      pausedState(DEFAULT_DURATION_SEC, DEFAULT_DURATION_SEC),
    );
  });
});

describe("#readSavedState", () => {
  it("when nothing was saved, it returns null", () => {
    localStorage.removeItem(STORAGE_KEY);

    assert.equal(readSavedState(), null);
  });

  it("when the saved record cannot be parsed, it returns null", () => {
    localStorage.setItem(STORAGE_KEY, "not json");

    assert.equal(readSavedState(), null);
  });

  it("when a record was saved, it returns it", () => {
    const saved = savedState("paused", 300, 127, null);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(saved));

    assert.deepEqual(readSavedState(), saved);
    localStorage.removeItem(STORAGE_KEY);
  });
});
