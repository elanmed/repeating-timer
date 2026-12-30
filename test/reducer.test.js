import assert from "node:assert/strict";
import { describe, it } from "node:test";

import app from "./support/app.js";
import { pausedState, playingAt } from "./support/states.js";

const { DEFAULT_DURATION_SEC, downPressed, reducer, secondElapsed } = app;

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
