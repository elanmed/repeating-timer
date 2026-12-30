# 07: Buzzes with the app closed

**What to build:** While `playing`, one wakeup is armed for the next expiry, so the cue fires even when the app is not on screen; pausing or resetting cancels it. An expiry that arrived by waking the app vibrates, advances, arms the next wakeup, and then exits back to the watchface once the vibration has finished. An expiry that arrives with the app already on screen just keeps counting in place.

**Blocked by:** 06

- [ ] With the app closed and the timer playing, the watch vibrates at each expiry and keeps repeating
- [ ] After a wakeup-launched cue the watchface returns on its own, and the vibration is not cut short
- [ ] With the app on screen at expiry, the app stays open and continues into the next cycle
- [ ] Pausing and resetting cancel the armed wakeup; resuming and applying a new duration re-arm it
