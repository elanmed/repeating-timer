# 03: Play/pause counts down

**What to build:** Pressing down starts the timer and pressing it again pauses it, resuming from whatever remaining time was left. While `playing`, the displayed remaining time counts down once a second and the fill bar shrinks with it, and the strip swaps between the play and pause icons. The pure core — constants, actions, reducer, selectors and the store — arrives with Node tests so every transition is pinned without the emulator.

**Blocked by:** 02

- [ ] Down toggles between `paused` and `playing`; resuming continues from the remaining time rather than restarting
- [ ] The remaining label ticks down each second while playing and holds still while paused
- [ ] The fill bar and strip icon track the **Timer state**
- [ ] Node tests cover the reducer transitions and the remaining-time and display selectors with fixed clock values
