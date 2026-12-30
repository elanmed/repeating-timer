# 04: Expiry repeats the cycle

**What to build:** When a cycle reaches zero the watch gives the short tight triple vibration and the next cycle begins at the same instant, with no dwell between them. The following cycle is anchored to the expiry it succeeded, so vibration time never accumulates drift and the cadence stays exact over many cycles.

**Blocked by:** 03

- [ ] The remaining time hitting zero fires the short tight triple and immediately shows the full duration again, still `playing`
- [ ] The next expiry lands exactly one duration after the previous one, not one duration plus the vibration
- [ ] Node tests cover the expiry transition and the cue selector
