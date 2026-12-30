import app from "./app.js";

const { TIMER_STATE } = app;

/**
 * @typedef {"paused" | "playing"} TimerState - the **Timer state**.
 */

/**
 * @typedef {object} State - a state record as the reducer holds it.
 * @property {TimerState} timerState - the **Timer state** the timer is in.
 * @property {number} durationSec - the cycle duration, in seconds.
 * @property {number} remainingSec - seconds left; authoritative unless playing.
 * @property {number | null} endEpochMs - epoch ms the cycle ends at; null
 *   unless playing.
 */

/**
 * Builds a playing timer ending `remainingSec` seconds after `now`.
 * @param {number} durationSec - the cycle duration, in seconds.
 * @param {number} remainingSec - seconds left at `now`.
 * @param {number} now - epoch ms the timer has `remainingSec` seconds left at.
 * @returns {State} a playing timer with `remainingSec` seconds left at `now`.
 */
export function playingAt(durationSec, remainingSec, now) {
  return {
    timerState: TIMER_STATE.PLAYING,
    durationSec,
    remainingSec,
    endEpochMs: now + remainingSec * 1000,
  };
}

/**
 * Builds a paused timer holding `remainingSec`.
 * @param {number} durationSec - the cycle duration, in seconds.
 * @param {number} remainingSec - seconds left.
 * @returns {State} a paused timer holding `remainingSec`.
 */
export function pausedState(durationSec, remainingSec) {
  return {
    timerState: TIMER_STATE.PAUSED,
    durationSec,
    remainingSec,
    endEpochMs: null,
  };
}

/**
 * Builds a state record as `main.js` persists one in `localStorage`.
 * @param {TimerState} timerState - the **Timer state** to save.
 * @param {number} durationSec - the cycle duration, in seconds.
 * @param {number} remainingSec - seconds left when saved.
 * @param {number | null} endEpochMs - epoch ms the cycle ends at, if playing.
 * @returns {State} the saved state record.
 */
export function savedState(timerState, durationSec, remainingSec, endEpochMs) {
  return { timerState, durationSec, remainingSec, endEpochMs };
}
