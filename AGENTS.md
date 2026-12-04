# ThreeJSASCIIChristmasTree Repository Instructions

## Scope

ThreeJSASCIIChristmasTree is a single static page, `index.html`, with no build step. Node checks live in `checks/`. Its runtime is three.js r170 (ES modules from jsDelivr through an import map, pinned to an exact version) and Google Fonts. Do not add a framework, bundler, backend or analytics unless the project owner explicitly asks.

## Behavior contracts

- Every frame renders twice: the 3D scene into a render target with 2×2 pixels per character cell, then the ASCII shader. The glyph index is `floor(clamp(pow(lum, 0.75) * 1.1, 0.0, 0.999) * uCount)` over the 17-glyph ramp ` .,:-~=+*vxo%#&W@`, so black is a space and full brightness stays on `@`, never past the end of the ramp.
- Colour management stays off and the output is linear sRGB, so theme hex colours reach the shaders unchanged (`hexRGB(0xff5a3c)` is exactly `[1, 90/255, 60/255]`).
- The tree outline is `envelope(y)`: 0.46 at the bottom of the foliage (y = 0.14) narrowing to 0.02 at the top (y = 0.90). The star sits above the foliage.
- The tree grows bottom-up: `growTime` runs from 0.3 s at the ground to 6.0 s at the top. Then tinsel at 6.5 s, star 7 s, baubles 8 s, lights 9 s, presents 11 s, message 13 s. The show restarts after 45 s.
- All placement uses the seeded `rng`, so the tree, sky and snow start the same on every load.
- Snow sticks to the tree only after it has grown, and piles up on the ground.
- `countdownLines` counts in local time to midnight on 25 December (JS month 11). On the 25th it shows MERRY CHRISTMAS!.
- The panel and the keyboard shortcuts (`1`-`4`, `T`, `L`, `H`, `M`, `S`, `V`, `Space`, `R`, arrows) change the same state, and `syncPanel` copies key changes back into the panel. A focused panel button or slider keeps Space, Enter and the arrows for itself.
- URL options `msg` (up to 40 characters), `scene`, `theme` and `t` keep working.
- Music starts only from a click or key press. A recording includes the music when it is on.
- The hamburger button opens and closes the settings with correct `aria-expanded`. Keep the `[hidden] { display: none !important; }` rule: `.panel` and `.nogl` set `display: grid`, which would otherwise beat the `hidden` attribute and leave both on screen.
- `prefers-reduced-motion` shows the finished scene at once with the message typed out, stops the auto-rotation and holds time still. The countdown still ticks.
- When WebGL is unavailable, the page shows the `#nogl` message instead of a blank screen.
- Keep the `window.__xmas` test hook (`state`, `setScene`, `grid`, `snow`, `audioState`, `drawAt`). `drawAt(t)` pauses and draws the frame at t seconds, because background tabs throttle `requestAnimationFrame`.
- The owner approved the current look. Change it only when asked, one part at a time.

## Verification

Syntax-check the module script before committing:

```sh
awk '/<script type="module">/{f=1;next}/<\/script>/{f=0}f' index.html > /tmp/asciichristmastree-check.mjs && node --check /tmp/asciichristmastree-check.mjs
```

The Node checks live in `checks/`. Run everything below from `checks/`. First fetch the vendor file into `checks/vendor/` (ignored by Git):

```sh
curl --create-dirs -fsSLo vendor/three.module.js https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js
```

Then run each check and its control:

```sh
node tree-check.mjs        # exit 0: envelope 0.46 -> 0.02 (0.23251 halfway), growth 0.3 s -> 6.0 s, glyph index, 6 countdown dates, rng
node control-month.mjs     # exit 1: same check with December written as month 12
node colour-check.mjs      # exit 0: both import map entries pinned to 0.170.0; all 30 theme colours reach the shaders unchanged
node control-colour.mjs    # exit 1: same check with three.js colour management left on
```

`tree-check.mjs` and `colour-check.mjs` cut the page's own code out of `../index.html`; if a function they read is renamed or reshaped, update the check to match and re-run both it and its control.

A shader or WebGL error does not show up in these checks. It only appears in the browser console, so serve the folder (`python3 -m http.server -b 127.0.0.1`) and ask the owner to confirm the render. The bind address is not optional: `http.server` listens on every interface by default and serves dot-directories, so without it anyone on the same network can read the whole repository folder, generated local state and caches included. Do not use browser automation, screenshots, recordings or traces unless the project owner explicitly authorizes that exact action in the current request.

## Repository safety

- Use `SUDARSHANCHAUDHARI <sunny.sudarshan@gmail.com>` for Git operations.
- Stage files explicitly; do not use `git add .`.
- Never commit `.env*`, credentials, private keys, host-local state, or generated caches.
- This repository is **public**: the project owner approved public visibility on 2026-12-04. Everything committed here is world-readable, so never add anything that should not be.
- Do not add GitHub Actions workflows.

## Open code-review findings (2026-12-02)

Nothing below has been fixed; it is part of the approved look. Fix only what the owner asks for.

Both findings below were fixed on 2026-12-04 at the owner's request; nothing is outstanding.

- Fixed 2026-12-04: `BG` was created before `THREE.ColorManagement.enabled = false`, so three.js converted it to linear light and empty cells rendered as rgb(0, 0, 1) instead of the intended `#04060e` (4, 6, 14) that the page CSS and the terminal version use. The switch now sits immediately before the first `new THREE.Color`, and `colour-check.mjs` asserts that ordering so it cannot come back.
- Fixed 2026-12-04: the bottom-left status line named the file `xmas-tree.html`; it now says `index.html`. (The screenshot download is still saved as `xmas-tree.png`, which is deliberate.)
