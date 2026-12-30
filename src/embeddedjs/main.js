import {} from "piu/MC";
import Button from "pebble/button";

// The duration a fresh install starts with, in seconds.
export const DEFAULT_DURATION_SEC = 60;

// The two **Timer state** values.
export const TIMER_STATE = {
  PAUSED: "paused",
  PLAYING: "playing",
};

export const DOWN_PRESSED = "downPressed";
export const SECOND_ELAPSED = "secondElapsed";

/** @typedef {"paused" | "playing"} TimerState */

/**
 * @typedef {object} State
 * @property {TimerState} timerState - which **Timer state** the timer is in.
 * @property {number} durationSec - the cycle duration, in seconds.
 * @property {number} remainingSec - seconds left; authoritative unless playing.
 * @property {number | null} endEpochMs - epoch ms the cycle ends at; null
 *   unless playing.
 */

/**
 * @typedef {object} Action
 * @property {string} type - one of the exported action types above.
 * @property {number} [now] - epoch ms the action was raised at.
 */

/**
 * Intent: the user pressed the down button.
 * @param {number} now - epoch ms the press happened at.
 * @returns {Action} a `DOWN_PRESSED` action.
 */
export function downPressed(now) {
  return { type: DOWN_PRESSED, now };
}

/**
 * A second has passed on the clock.
 * @param {number} now - epoch ms the tick was observed at.
 * @returns {Action} a `SECOND_ELAPSED` action.
 */
export function secondElapsed(now) {
  return { type: SECOND_ELAPSED, now };
}

/**
 * Builds a paused timer holding `remainingSec`.
 * @param {number} durationSec - the cycle duration, in seconds.
 * @param {number} remainingSec - seconds left.
 * @returns {State} a paused timer holding `remainingSec`.
 */
function pausedState(durationSec, remainingSec) {
  return {
    timerState: TIMER_STATE.PAUSED,
    durationSec,
    remainingSec,
    endEpochMs: null,
  };
}

/**
 * Builds a playing timer ending at `endEpochMs`.
 * @param {number} durationSec - the cycle duration, in seconds.
 * @param {number} remainingSec - seconds left when built.
 * @param {number} endEpochMs - epoch ms the cycle ends at.
 * @returns {State} a playing timer ending at `endEpochMs`.
 */
function playingState(durationSec, remainingSec, endEpochMs) {
  return {
    timerState: TIMER_STATE.PLAYING,
    durationSec,
    remainingSec,
    endEpochMs,
  };
}

// The state a fresh app starts in: paused at the full default duration.
export const initialState = pausedState(
  DEFAULT_DURATION_SEC,
  DEFAULT_DURATION_SEC,
);

/**
 * Whole seconds from `now` until `endEpochMs`, rounded up so that a timer
 * reads zero only once `endEpochMs` has actually passed.
 * @param {number} endEpochMs - epoch ms the cycle ends at.
 * @param {number} now - current epoch ms.
 * @returns {number} seconds left, never negative.
 */
function secondsUntil(endEpochMs, now) {
  const remaining = Math.ceil((endEpochMs - now) / 1000);
  return remaining > 0 ? remaining : 0;
}

/**
 * Returns the seconds left, derived from `endEpochMs` while playing.
 * @param {State} state - the timer state.
 * @param {number} now - current epoch ms, used while playing.
 * @returns {number} seconds left, derived from `endEpochMs` while playing.
 */
export function remainingSec(state, now) {
  if (state.timerState !== TIMER_STATE.PLAYING) {
    return state.remainingSec;
  }
  return secondsUntil(state.endEpochMs, now);
}

/**
 * Formats a whole number of seconds as `m:ss`.
 * @param {number} sec - a whole number of seconds.
 * @returns {string} that duration as `m:ss`.
 */
function formatTime(sec) {
  const minutes = Math.floor(sec / 60);
  const seconds = sec % 60;
  return `${minutes}:${seconds < 10 ? "0" : ""}${seconds}`;
}

/**
 * Returns the seconds left as `m:ss`.
 * @param {State} state - the timer state.
 * @param {number} now - current epoch ms.
 * @returns {string} seconds left as `m:ss`.
 */
export function remainingText(state, now) {
  return formatTime(remainingSec(state, now));
}

/**
 * Returns the cycle duration as `m:ss`.
 * @param {State} state - the timer state.
 * @returns {string} the cycle duration as `m:ss`.
 */
export function durationText(state) {
  return formatTime(state.durationSec);
}

/**
 * Returns the fraction of the cycle still to run, 0..1.
 * @param {State} state - the timer state.
 * @param {number} now - current epoch ms.
 * @returns {number} fraction of the cycle still to run, 0..1.
 */
export function fillFraction(state, now) {
  return remainingSec(state, now) / state.durationSec;
}

/**
 * Returns the slot-2 icon for the **Timer state**.
 * @param {State} state - the timer state.
 * @returns {"play" | "pause"} the slot-2 icon for the **Timer state**.
 */
export function playPauseIcon(state) {
  return state.timerState === TIMER_STATE.PLAYING ? "pause" : "play";
}

/**
 * Handles a down press: paused starts playing, playing pauses.
 * @param {State} state - the timer state.
 * @param {number} now - epoch ms of the press.
 * @returns {State} the state after a down press: paused starts playing from
 *   the seconds left, playing pauses at the seconds left.
 */
function handleDownPressed(state, now) {
  if (state.timerState === TIMER_STATE.PLAYING) {
    return pausedState(state.durationSec, remainingSec(state, now));
  }
  return playingState(
    state.durationSec,
    state.remainingSec,
    now + state.remainingSec * 1000,
  );
}

/**
 * Handles a clock tick: re-derives `remainingSec` while playing.
 * @param {State} state - the timer state.
 * @param {number} now - epoch ms of the tick.
 * @returns {State} the state after a tick: `remainingSec` re-derived while
 *   playing, otherwise unchanged.
 */
function handleTick(state, now) {
  if (state.timerState !== TIMER_STATE.PLAYING) {
    return state;
  }
  return playingState(
    state.durationSec,
    remainingSec(state, now),
    state.endEpochMs,
  );
}

/**
 * Applies an action to the timer state.
 * @param {State} [state] - the current state; the initial state when omitted.
 * @param {Action} action - the action to apply.
 * @returns {State} the next state, the same object when the action is ignored.
 */
export function reducer(state = initialState, action) {
  switch (action.type) {
    case DOWN_PRESSED:
      return handleDownPressed(state, action.now);
    case SECOND_ELAPSED:
      return handleTick(state, action.now);
    default:
      return state;
  }
}

/**
 * @typedef {object} Store
 * @property {() => State} getState - returns the current state record.
 * @property {(action: Action) => void} dispatch - applies an action.
 * @property {(listener: (state: State, previous: State, action: Action) => void) => () => void} subscribe - registers a listener.
 */

/**
 * Creates a store holding the timer state.
 * @param {(state: State | undefined, action: Action) => State} reducer - run
 *   on every dispatch.
 * @param {State} [preloadedState] - the starting state; the reducer's default
 *   when omitted.
 * @returns {Store} a store holding the state.
 */
export function createStore(reducer, preloadedState) {
  let state =
    preloadedState === undefined
      ? reducer(undefined, { type: "@@INIT" })
      : preloadedState;
  const listeners = [];

  /**
   * Returns the current state.
   * @returns {State} the current state.
   */
  function getState() {
    return state;
  }

  /**
   * Applies an action, then tells every listener about it.
   * @param {Action} action - the action to apply.
   */
  function dispatch(action) {
    const previous = state;
    state = reducer(state, action);
    for (const listener of listeners) {
      listener(state, previous, action);
    }
  }

  /**
   * Registers a listener for every dispatch.
   * @param {(state: State, previous: State, action: Action) => void} listener
   *   - called on every dispatch with the new state, the state it replaced,
   *   and the action.
   * @returns {() => void} a function to call to stop listening.
   */
  function subscribe(listener) {
    listeners.push(listener);

    /**
     * Removes this listener from the store.
     */
    function unsubscribe() {
      const index = listeners.indexOf(listener);
      if (index >= 0) {
        listeners.splice(index, 1);
      }
    }

    return unsubscribe;
  }

  return { getState, dispatch, subscribe };
}

const SIDEBAR_WIDTH = 30;

const ICON_SLOT_COUNT = 3;

const REMAINING_FONT_SIZE = 42;

const DURATION_FONT_SIZE = 20;

const DURATION_PADDING = 10;

const RESET_SLOT = 0;

const PLAY_PAUSE_SLOT = 2; // Slot 1 stays empty so play/pause sits at the bottom.

const RESOURCE_PLAY = 1;

const RESOURCE_PAUSE = 2;

const RESOURCE_RESET = 3;

const CONTENT_WIDTH = screen.width - SIDEBAR_WIDTH;

const SLOT_HEIGHT = Math.floor(screen.height / ICON_SLOT_COUNT);

const REMAINING_LABEL_TOP = Math.floor((SLOT_HEIGHT - REMAINING_FONT_SIZE) / 2);

const DURATION_LABEL_TOP =
  screen.height - DURATION_FONT_SIZE - DURATION_PADDING;

/**
 * Creates a hidden sidebar icon from a Pebble bitmap resource, centred in a
 * slot.
 * @param {number} resourceId - numeric Pebble resource id of the bitmap.
 * @param {number} slot - zero-based index of the sidebar slot.
 * @returns {Content} the icon content.
 */
function iconContent(resourceId, slot) {
  const texture = new Texture(resourceId);
  const { width, height } = texture;
  return new Content(null, {
    left: Math.floor((SIDEBAR_WIDTH - width) / 2),
    top: Math.floor(slot * SLOT_HEIGHT + (SLOT_HEIGHT - height) / 2),
    width,
    height,
    skin: new Skin({ texture, width, height }),
    visible: false,
  });
}

const icons = {
  reset: iconContent(RESOURCE_RESET, RESET_SLOT),
  play: iconContent(RESOURCE_PLAY, PLAY_PAUSE_SLOT),
  pause: iconContent(RESOURCE_PAUSE, PLAY_PAUSE_SLOT),
};

icons.reset.visible = true;

const fill = new Content(null, {
  left: 0,
  bottom: 0,
  width: CONTENT_WIDTH,
  height: screen.height,
  skin: new Skin({ fill: "#0055FF" }),
});

const remainingLabel = new Label(null, {
  left: 0,
  top: REMAINING_LABEL_TOP,
  width: CONTENT_WIDTH,
  height: REMAINING_FONT_SIZE,
  style: new Style({
    font: `${REMAINING_FONT_SIZE}px Leco`,
    color: "black",
    horizontal: "center",
  }),
});

const durationLabel = new Label(null, {
  left: DURATION_PADDING,
  top: DURATION_LABEL_TOP,
  width: CONTENT_WIDTH,
  height: DURATION_FONT_SIZE,
  style: new Style({
    font: `bold ${DURATION_FONT_SIZE}px Leco`,
    color: "black",
    horizontal: "left",
  }),
});

const sidebar = new Container(null, {
  right: 0,
  top: 0,
  width: SIDEBAR_WIDTH,
  height: screen.height,
  skin: new Skin({ fill: "black" }),
  contents: [icons.reset, icons.play, icons.pause],
});

const store = createStore(reducer);

/**
 * Applies the selectors for a state to the Piu contents.
 * @param {State} state - the current state record.
 * @param {number} now - current epoch ms.
 */
function render(state, now) {
  remainingLabel.string = remainingText(state, now);
  durationLabel.string = durationText(state);
  fill.height = Math.floor(screen.height * fillFraction(state, now));
  const icon = playPauseIcon(state);
  icons.play.visible = icon === "play";
  icons.pause.visible = icon === "pause";
}

/**
 * Re-renders the view after a store update.
 * @param {State} state - the new state record.
 */
function handleStoreChange(state) {
  render(state, Date.now());
}

/**
 * Dispatches the intent for a raw button push.
 * @param {number} pressed - 1 when pressed, 0 when released.
 */
function handleButton(pressed) {
  if (!pressed) {
    return;
  }
  store.dispatch(downPressed(Date.now()));
}

/**
 * Dispatches a second tick at the current time.
 */
function handleSecondChange() {
  store.dispatch(secondElapsed(Date.now()));
}

let ticking = false;

/**
 * Subscribes the second ticks if not already subscribed.
 */
function startTicking() {
  if (ticking) {
    return;
  }
  ticking = true;
  watch.addEventListener("secondchange", handleSecondChange);
}

/**
 * Unsubscribes the second ticks if currently subscribed.
 */
function stopTicking() {
  if (!ticking) {
    return;
  }
  ticking = false;
  watch.removeEventListener("secondchange", handleSecondChange);
}

/**
 * Arms or disarms the second ticks as the **Timer state** changes.
 * @param {State} state - the new state record.
 * @param {State} previous - the state record it replaced.
 */
function handleTimerStateChange(state, previous) {
  if (state.timerState === previous.timerState) {
    return;
  }
  if (state.timerState === TIMER_STATE.PLAYING) {
    startTicking();
  } else {
    stopTicking();
  }
}

new Application(null, {
  skin: new Skin({ fill: "#aaaaaa" }),
  contents: [fill, remainingLabel, durationLabel, sidebar],
});

render(store.getState(), Date.now());
store.subscribe(handleStoreChange);
store.subscribe(handleTimerStateChange);

new Button({
  types: ["down"],
  onPush: handleButton,
});
