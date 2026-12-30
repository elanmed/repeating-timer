# 08: Duration screen

**What to build:** Pressing up opens a duration picker listing the presets 5s, 10s, 20s, 30s, 1m, 2m, 3m, 4m, 5m, 10m, 15m, 20m, 25m, 30m and 60m, opened on whichever duration is in use. Confirming a preset applies it immediately: the current cycle restarts at the new full duration, the **Timer state** is unchanged, and any armed wakeup moves to the new expiry. Backing out leaves the timer untouched. A fresh install starts at 1m.

**Blocked by:** 07, 05

- [ ] Up opens the picker on the currently selected duration; up and down scroll, back cancels without changing anything
- [ ] Selecting a duration resets the cycle to the new full duration and keeps the timer playing if it was playing
- [ ] The chosen duration persists across relaunches; a fresh install defaults to 1m
- [ ] Node tests cover the apply-duration transition from both states
