import assert from "node:assert/strict";
import { describe, it } from "node:test";

import app from "./support/app.js";
import { pausedState, playingAt } from "./support/states.js";

const {
  DURATION_PRESETS,
  durationText,
  expiryCue,
  fillFraction,
  playPauseIcon,
  presetText,
  reducer,
  remainingSec,
  remainingText,
  secondElapsed,
  wakeupEpochMs,
} = app;

const NOW = 1700000000000;

/**
 * Builds a playing timer whose stored seconds contradict its end: it holds
 * 999 seconds left but ends 30 seconds after `NOW`.
 * @returns {object} the stale playing timer.
 */
function stalePlaying() {
  return {
    ...playingAt(60, 30, NOW),
    remainingSec: 999,
  };
}

describe("#remainingSec", () => {
  it("when paused, it shows the stored seconds left", () => {
    assert.equal(remainingSec(pausedState(60, 45), NOW), 45);
  });

  it("when playing, it derives the seconds left from the cycle's end", () => {
    assert.equal(remainingSec(playingAt(60, 75, NOW), NOW + 15000), 60);
  });

  it("when part of a second is left, it rounds up", () => {
    assert.equal(remainingSec(playingAt(60, 10, NOW), NOW + 500), 10);
  });

  it("when the cycle has ended, it reads zero rather than going negative", () => {
    assert.equal(remainingSec(playingAt(60, 10, NOW), NOW + 15000), 0);
  });

  describe("when a playing timer's stored seconds are stale", () => {
    it("reads the seconds derived from the end", () => {
      assert.equal(remainingSec(stalePlaying(), NOW), 30);
    });
  });
});

describe("#remainingText", () => {
  it("when paused, it shows the stored seconds left", () => {
    assert.equal(remainingText(pausedState(60, 45), NOW), "0:45");
  });

  it("when playing, it shows the seconds left at its end", () => {
    assert.equal(remainingText(playingAt(60, 75, NOW), NOW), "1:15");
  });

  it("when 5 seconds are left, it pads them", () => {
    assert.equal(remainingText(pausedState(60, 5), NOW), "0:05");
  });

  it("when part of a second is left, it rounds it up", () => {
    assert.equal(remainingText(playingAt(60, 60, NOW), NOW + 500), "1:00");
  });

  describe("when a playing timer's stored seconds are stale", () => {
    it("shows the seconds derived from the end", () => {
      assert.equal(remainingText(stalePlaying(), NOW), "0:30");
    });
  });
});

describe("#durationText", () => {
  it("when the duration is 60 seconds, it shows 1:00", () => {
    assert.equal(durationText(pausedState(60, 45)), "1:00");
  });

  it("when the duration is 90 seconds, it shows 1:30", () => {
    assert.equal(durationText(pausedState(90, 45)), "1:30");
  });

  it("when the duration is 5 seconds, it pads the seconds", () => {
    assert.equal(durationText(pausedState(5, 5)), "0:05");
  });
});

describe("#presetText", () => {
  it("when given the presets, it lists them in seconds and minutes", () => {
    assert.deepEqual(DURATION_PRESETS.map(presetText), [
      "5 sec",
      "10 sec",
      "15 sec",
      "20 sec",
      "25 sec",
      "30 sec",
      "1 min",
      "2 min",
      "3 min",
      "4 min",
      "5 min",
      "10 min",
      "15 min",
      "20 min",
      "25 min",
      "30 min",
      "45 min",
      "60 min",
    ]);
  });
});

describe("#fillFraction", () => {
  it("when a paused timer is at full duration, it fills the bar", () => {
    assert.equal(fillFraction(pausedState(60, 60), NOW), 1);
  });

  it("when a paused 60 second timer has 30 seconds left, it is half full", () => {
    assert.equal(fillFraction(pausedState(60, 30), NOW), 0.5);
  });

  it("when a playing 60 second timer has 15 seconds left, it is a quarter full", () => {
    assert.equal(fillFraction(playingAt(60, 15, NOW), NOW), 0.25);
  });

  it("when a paused 300 second timer has 60 seconds left, it is a fifth full", () => {
    assert.equal(fillFraction(pausedState(300, 60), NOW), 0.2);
  });

  it("when a 60 second timer's cycle has ended, it is empty", () => {
    assert.equal(fillFraction(playingAt(60, 10, NOW), NOW + 15000), 0);
  });

  describe("when a playing timer's stored seconds are stale", () => {
    it("fills half the bar", () => {
      assert.equal(fillFraction(stalePlaying(), NOW), 0.5);
    });
  });
});

describe("#expiryCue", () => {
  it("when a playing timer's tick lands on its cycle's end, it is true", () => {
    assert.equal(expiryCue(playingAt(60, 60, NOW), NOW + 60000), true);
  });

  it("when the tick lands a moment past the cycle's end, it is true", () => {
    assert.equal(expiryCue(playingAt(60, 60, NOW), NOW + 60500), true);
  });

  it("when the tick lands mid-cycle, it is false", () => {
    assert.equal(expiryCue(playingAt(60, 60, NOW), NOW + 30000), false);
  });

  it("when two cycles are ticked through, it fires one cue per expiry", () => {
    let state = playingAt(60, 60, NOW);
    let cues = 0;

    for (let sec = 1; sec <= 120; sec += 1) {
      const now = NOW + sec * 1000;
      if (expiryCue(state, now)) {
        cues += 1;
      }
      state = reducer(state, secondElapsed(now));
    }

    assert.equal(cues, 2);
  });

  it("when the timer is paused with no seconds left, it is false", () => {
    assert.equal(expiryCue(pausedState(60, 0), NOW), false);
  });
});

describe("#wakeupEpochMs", () => {
  it("when playing, it is the cycle's end", () => {
    assert.equal(wakeupEpochMs(playingAt(60, 60, NOW)), NOW + 60000);
  });

  it("when the cycle ends partway through a second, it rounds up past it", () => {
    assert.equal(wakeupEpochMs(playingAt(60, 60, NOW - 400)), NOW + 60000);
  });

  it("when the timer is paused, there is no wakeup", () => {
    assert.equal(wakeupEpochMs(pausedState(60, 45)), null);
  });
});

describe("#playPauseIcon", () => {
  it("when paused, it shows the play icon", () => {
    assert.equal(playPauseIcon(pausedState(60, 45)), "play");
  });

  it("when playing, it shows the pause icon", () => {
    assert.equal(playPauseIcon(playingAt(60, 45, NOW)), "pause");
  });
});
