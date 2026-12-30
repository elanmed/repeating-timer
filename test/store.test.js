import assert from "node:assert/strict";
import { describe, it } from "node:test";

import app from "./support/app.js";
import { pausedState, playingAt } from "./support/states.js";

const { DEFAULT_DURATION_SEC, createStore, downPressed, reducer } = app;

const NOW = 1700000000000;

describe("#createStore", () => {
  it("when no state is preloaded, it starts from the reducer's default", () => {
    const store = createStore(reducer);

    assert.deepEqual(
      store.getState(),
      pausedState(DEFAULT_DURATION_SEC, DEFAULT_DURATION_SEC),
    );
  });

  it("when a state is preloaded, it starts from it", () => {
    const store = createStore(reducer, pausedState(60, 45));

    assert.deepEqual(store.getState(), pausedState(60, 45));
  });

  describe("when an action is dispatched", () => {
    it("hands listeners the new state, the previous one and the action", () => {
      const previous = pausedState(60, 45);
      const store = createStore(reducer, previous);
      const calls = [];
      store.subscribe(
        /**
         * Records the arguments the store hands out.
         * @param {object} state - the new state.
         * @param {object} previousState - the state it replaced.
         * @param {object} action - the action dispatched.
         */
        (state, previousState, action) => {
          calls.push({ state, previousState, action });
        },
      );

      const action = downPressed(NOW);
      store.dispatch(action);

      assert.equal(calls.length, 1);
      assert.deepEqual(calls[0].state, playingAt(60, 45, NOW));
      assert.equal(calls[0].previousState, previous);
      assert.equal(calls[0].action, action);
      assert.equal(store.getState(), calls[0].state);
    });
  });

  it("when a listener unsubscribes, it stops being called", () => {
    const store = createStore(reducer, pausedState(60, 45));
    let calls = 0;
    const unsubscribe = store.subscribe(
      /**
       * Counts the dispatches it hears about.
       */
      () => {
        calls += 1;
      },
    );

    store.dispatch(downPressed(NOW));
    unsubscribe();
    store.dispatch(downPressed(NOW));

    assert.equal(calls, 1);
  });
});
