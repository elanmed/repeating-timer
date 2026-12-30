import assert from "node:assert/strict";
import { describe, it } from "node:test";

import app from "./support/app.js";
import { pausedState, playingAt } from "./support/states.js";

const {
  DEFAULT_DURATION_SEC,
  downPressed,
  durationSelected,
  reducer,
  secondElapsed,
  selectPressed,
  wakeupFired,
} = app;

const NOW = 1700000000000;

describe("#reducer", () => {
  describe("when the down button is pressed on a paused full timer", () => {
    it("starts playing the full duration", () => {
      const state = pausedState(60, 60);

      assert.deepEqual(
        reducer(state, downPressed(NOW)),
        playingAt(60, 60, NOW),
      );
    });
  });

  describe("when the down button is pressed on a paused mid-cycle timer", () => {
    it("resumes from the remaining time rather than restarting", () => {
      const state = pausedState(60, 37);

      assert.deepEqual(
        reducer(state, downPressed(NOW)),
        playingAt(60, 37, NOW),
      );
    });
  });

  describe("when the down button is pressed while playing", () => {
    it("pauses at the seconds left", () => {
      const state = playingAt(60, 60, NOW);

      assert.deepEqual(
        reducer(state, downPressed(NOW + 1000)),
        pausedState(60, 59),
      );
    });
  });

  describe("when the down button is pressed partway through a second", () => {
    it("pauses at the rounded-up seconds left", () => {
      const state = playingAt(60, 60, NOW);

      assert.deepEqual(
        reducer(state, downPressed(NOW + 1500)),
        pausedState(60, 59),
      );
    });
  });

  it("when the down button is pressed past the end, it pauses at the full time", () => {
    const state = playingAt(60, 60, NOW);

    assert.deepEqual(
      reducer(state, downPressed(NOW + 60500)),
      pausedState(60, 60),
    );
  });

  describe("when select is pressed while playing mid-cycle", () => {
    it("parks the timer paused at the full duration", () => {
      const state = playingAt(30, 20, NOW);

      assert.deepEqual(
        reducer(state, selectPressed(NOW + 5000)),
        pausedState(30, 30),
      );
    });
  });

  describe("when select is pressed while paused mid-cycle", () => {
    it("parks the timer paused at the full duration", () => {
      const state = pausedState(30, 12);

      assert.deepEqual(reducer(state, selectPressed(NOW)), pausedState(30, 30));
    });
  });

  describe("when a duration is selected while paused mid-cycle", () => {
    it("parks the timer paused at the new full duration", () => {
      const state = pausedState(60, 45);

      assert.deepEqual(
        reducer(state, durationSelected(300, NOW)),
        pausedState(300, 300),
      );
    });
  });

  describe("when a duration is selected while playing mid-cycle", () => {
    it("restarts the cycle at the new full duration, still playing", () => {
      const state = playingAt(60, 30, NOW);

      assert.deepEqual(
        reducer(state, durationSelected(300, NOW + 10000)),
        playingAt(300, 300, NOW + 10000),
      );
    });
  });

  it("when a second elapses while paused, it does nothing", () => {
    const state = pausedState(60, 45);

    assert.equal(reducer(state, secondElapsed(NOW)), state);
  });

  describe("when a second elapses while playing", () => {
    it("re-derives the seconds left from the cycle's end", () => {
      const state = playingAt(60, 60, NOW);

      assert.deepEqual(reducer(state, secondElapsed(NOW + 30000)), {
        ...playingAt(60, 60, NOW),
        remainingSec: 30,
      });
    });
  });

  it("when a second elapses at the cycle's end, it repeats the cycle, playing", () => {
    const state = playingAt(60, 60, NOW);

    assert.deepEqual(
      reducer(state, secondElapsed(NOW + 60000)),
      playingAt(60, 60, NOW + 60000),
    );
  });

  it("when the tick that notices the end is late, it anchors the next cycle", () => {
    const state = playingAt(60, 60, NOW);

    assert.deepEqual(reducer(state, secondElapsed(NOW + 60500)), {
      ...state,
      endEpochMs: NOW + 120000,
    });
  });

  it("when late ticks keep arriving, it keeps the expiries one duration apart", () => {
    let state = playingAt(60, 60, NOW);
    const expiries = [];
    for (let cycle = 1; cycle <= 10; cycle += 1) {
      state = reducer(state, secondElapsed(NOW + cycle * 60000 + 300));
      expiries.push(state.endEpochMs);
    }

    assert.equal(expiries[0], NOW + 120000);
    for (let cycle = 1; cycle < expiries.length; cycle += 1) {
      assert.equal(expiries[cycle] - expiries[cycle - 1], 60000);
    }
  });

  it("when the tick arrives whole cycles late, it skips to the next expiry", () => {
    const state = playingAt(60, 60, NOW);

    assert.deepEqual(
      reducer(state, secondElapsed(NOW + 150000)),
      playingAt(60, 30, NOW + 150000),
    );
  });

  it("when a wakeup fires while paused, it does nothing", () => {
    const state = pausedState(60, 45);

    assert.equal(reducer(state, wakeupFired(NOW)), state);
  });

  describe("when a wakeup fires while playing mid-cycle", () => {
    it("re-derives the seconds left from the cycle's end", () => {
      const state = playingAt(60, 60, NOW);

      assert.deepEqual(reducer(state, wakeupFired(NOW + 30000)), {
        ...playingAt(60, 60, NOW),
        remainingSec: 30,
      });
    });
  });

  it("when a wakeup fires at the cycle's end, it repeats the cycle, playing", () => {
    const state = playingAt(60, 60, NOW);

    assert.deepEqual(
      reducer(state, wakeupFired(NOW + 60000)),
      playingAt(60, 60, NOW + 60000),
    );
  });

  it("when an unknown action is dispatched, it does nothing", () => {
    const state = pausedState(60, 45);

    assert.equal(reducer(state, { type: "somethingElse" }), state);
  });

  it("when no state is given, it starts paused at the default duration", () => {
    assert.deepEqual(
      reducer(undefined, { type: "somethingElse" }),
      pausedState(DEFAULT_DURATION_SEC, DEFAULT_DURATION_SEC),
    );
  });
});
