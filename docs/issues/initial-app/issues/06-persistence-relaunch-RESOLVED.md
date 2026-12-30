# 06: The timer survives relaunch

**What to build:** The timer's state is saved to device storage as it changes, so relaunching the app picks up where it left off. A relaunch while `playing` resumes from the stored expiry; if whole cycles passed while the watch was off, it resyncs silently to the next future expiry without a catch-up vibration. A relaunch while `paused` restores the paused remaining time.

**Blocked by:** 04

- [x] Relaunching mid-cycle continues counting down from the correct remaining time
- [x] Relaunching after one or several missed expiries lands on the next future expiry and does not vibrate for the ones missed
- [x] Relaunching while paused restores the paused remaining time
- [x] Node tests cover the saved-state rehydration, including the missed-cycle skip, with fixed clock values
