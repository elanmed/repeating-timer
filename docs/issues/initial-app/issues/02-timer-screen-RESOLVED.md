# 02: The timer screen

**What to build:** The timer screen in the layout `deps/toothbrush-timer` uses, showing a static one-minute **Timer state** of `paused`: a 30 px black strip on the right with the reset icon in slot 0 and the play icon in slot 2 (slot 1 empty), the remaining time large and centred, the total duration in bold below it at the bottom left, and a full-height fill bar in Pebble BlueMoon.

**Blocked by:** 01

- [x] On emery the screen matches toothbrush's proportions: strip width, both labels, their fonts and placements
- [x] The fill bar is blue, not yellow, and fills the content area at full duration
- [x] The reset icon is visible in the top strip slot and the play icon in the bottom one
