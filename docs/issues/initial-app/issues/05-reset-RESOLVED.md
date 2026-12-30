# 05: Reset parks the timer

**What to build:** Pressing select resets the timer from any state, leaving it `paused` at the full duration with nothing left scheduled, so the next press of down starts a fresh cycle.

**Blocked by:** 03

- [x] Select while playing or paused leaves the timer `paused` at the full duration
- [x] Reset from a mid-cycle position discards the partial remaining time
- [x] Node tests cover reset from both states
