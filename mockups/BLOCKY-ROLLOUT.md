# Blocky look: notes for the rollout

Mockups: `mockups/blocky.html` (published as the "Blocky look: mockups" artifact). Not started: wait for Tim's go.

Tim's choices so far (2026-12-09):
- Toned down from Flashcards: 2px ink outlines, 2 to 3px offset shadows, almost no tilt, faint stripes.
- One page color everywhere (a lighter purple, `#2b2652`; cream on the light page); sheets and menus sit on the same color with only a faint dim.
- Every tile in a section is that section's color (the category hue at 58% lightness), as its heading; no per-game shades. Favorites and Keep playing take each game's section color.
- The accent (now gold) becomes a color the player picks.

A condition of the rollout (Tim: "hoping you'll fix all those labels and other possible spacing issues as the designs go live"):
every label, name and number fits its box and every gap is even, on every screen and every game the new look touches,
checked by measuring (scrollWidth against clientWidth, anything past its box or the screen) at 320x568, 402x874,
874x402, 768x1024, 1024x768 and the desk sizes, not by eye. A name wraps at a word or eases down, never overflows.
