# ThreeJSASCIIChristmasTree

**Live demo:** https://christmastree-three.sudarshantechlabs.com

![License: MIT](https://img.shields.io/badge/license-MIT-green) ![three.js r170](https://img.shields.io/badge/three.js-r170-black) ![WebGL](https://img.shields.io/badge/platform-WebGL-blue)

> A turning 3D Christmas tree drawn in coloured ASCII letters that grows from the ground up and dresses itself with tinsel, baubles, lights, a star and presents, rendered live with three.js.

ThreeJSASCIIChristmasTree is a single-page WebGL piece. A point-cloud tree grows whorl by whorl, then gets its tinsel, star, baubles, lights and presents while snow falls, and a MERRY CHRISTMAS message types itself out underneath. Every pixel on screen is a letter from a 17-step ASCII ramp. It is for anyone who wants a festive terminal look in a browser.

## Screenshots

![ThreeJSASCIIChristmasTree screenshot 1](screenshots/screenshot-1.jpg)
![ThreeJSASCIIChristmasTree screenshot 2](screenshots/screenshot-2.jpg)
![ThreeJSASCIIChristmasTree screenshot 3](screenshots/screenshot-3.jpg)
![ThreeJSASCIIChristmasTree screenshot 4](screenshots/screenshot-4.jpg)
![ThreeJSASCIIChristmasTree screenshot 5](screenshots/screenshot-5.jpg)

## Overview

The scene is ordinary three.js: thousands of points for the needles, tinsel, lights, stars and snow, plus a few meshes for the trunk, baubles, star and presents. It is rendered into a small off-screen image with two by two pixels per character cell. A full-screen shader then reads each cell's colour, picks a letter by its brightness and draws that letter in the cell's colour. There is no model, no npm install and no build step.

## Features

- A tree that grows from the bottom up in about six seconds, then gets tinsel, a star, 22 baubles, 170 blinking lights and three presents, one after another. The whole show loops every 45 seconds.
- A typed message under the scene, MERRY CHRISTMAS and the current year by default, in red, gold and green.
- Snow that falls, sticks to the tree once it has grown and piles up on the ground.
- Four scenes: **Tree**, **Snowman**, **Ornament** (a striped bauble swinging on its hook) and **Countdown** (days and time left until 25 December, live).
- Three themes (**Classic**, **Frost**, **Candy**) and three light modes (**Spiral**, **Tips**, **Off**).
- A cell size slider from 4 to 10 pixels: small cells give fine detail, big cells give chunky letters.
- **Music**: the Jingle Bells chorus (public domain), played live with Web Audio.
- **Screenshot** saves a PNG; **Record** saves a video (MP4 where the browser supports it, otherwise WebM), with the music when it is on.
- Drag or use the arrow keys to rotate. Scroll or pinch to zoom. The view turns slowly on its own.
- A hamburger button opens the settings: **Scene**, **Theme**, **Lights**, **Cell size**, **Music** and **Capture**.
- Keyboard shortcuts: `1`-`4` scene, `T` theme, `L` lights, `H` cell size, `M` music, `S` screenshot, `V` record, `Space` pause, `R` restart.
- URL options: `?msg=HAPPY%20HOLIDAYS` (up to 40 characters), `?scene=snowman`, `?theme=frost`, `?t=12` (start at 12 seconds).
- Reduced-motion support: with `prefers-reduced-motion`, the finished scene shows at once and holds still; only the countdown keeps ticking.
- A plain message instead of a blank screen when WebGL is not available.

## Usage

Open the page through any static file server:

```sh
git clone https://github.com/SUDARSHANCHAUDHARI/ThreeJSASCIIChristmasTree.git
cd ThreeJSASCIIChristmasTree
python3 -m http.server 8080
# open http://localhost:8080
```

Requirements: a current browser with WebGL 2 and an internet connection. three.js and the fonts load from a CDN. Music starts only after a click or key press, as browsers require.

## How It Works

- **Two passes.** The 3D scene renders into an off-screen target with two by two pixels per character cell. A full-screen shader samples each cell, takes its brightest colour channel as brightness and picks glyph `floor(clamp(lum^0.75 × 1.1, 0, 0.999) × 17)` from the ramp ` .,:-~=+*vxo%#&W@`. The letter comes from a glyph atlas drawn on a 2D canvas and is tinted with the cell's colour.
- **Tree shape.** The foliage runs from 14% to 90% of the tree height, and its radius follows `0.44 (1 - u)^1.05 + 0.02`, where u goes from 0 at the bottom to 1 at the top. Branches droop slightly, and the needles near each branch tip carry the tip lights.
- **Growth.** Each point has an appear time that rises with its height, from 0.3 s at the ground to 6 s at the top. The vertex shader grows each needle outward from the trunk over 0.8 s, so the tree fills in from the bottom up.
- **One point shader.** Needles, tinsel, lights, stars and snow share one shader. A per-point kind picks the look: theme green with depth shading, a fixed colour, shimmering tinsel, blinking lights or twinkling stars.
- **Colour.** three.js colour management is off and the output is linear, so the hex colours in the themes reach the shaders unchanged.
- **Same tree every time.** All random placement uses a small seeded generator, so the tree, sky and snow start the same on every load.
- **Countdown.** It counts in local time to midnight on 25 December, and redraws its canvas texture only when the text changes. On the day itself it says MERRY CHRISTMAS!.
- **Music.** A scheduler queues notes 0.4 s ahead: a square-wave tune, a triangle-wave bass and a short noise bell on the beat. The same mix also feeds the recorder, so videos include it.

## Tech Stack

- [three.js](https://threejs.org/) r170, loaded as ES modules from jsDelivr through an import map
- `OrbitControls` from the three.js add-ons
- WebGL 2 and GLSL
- Web Audio for the music, `MediaRecorder` for video capture
- HTML and CSS, no framework and no build step
- Fonts: Chakra Petch and IBM Plex Mono from Google Fonts
- Node checks: three.js r170 (MIT), fetched into `checks/vendor/` and not committed

## Deployment

Served by the shared **threejs-sites** Cloudflare Worker at
**https://christmastree-three.sudarshantechlabs.com**. A push to `main` does not deploy: after a change, redeploy from the `stl-edge` repo.

| Setting | Value |
| --- | --- |
| Production branch | `main` |
| Framework preset | None |
| Build command | (empty, there is no build) |
| Build output directory | `/` |

`_headers` adds the security headers. There is no `_redirects`: it is one page with no routes.

**Visit counter.** `functions/api/visits.js` is a Cloudflare Pages Function at `/api/visits` (GET reads, POST adds one). The page counts one visit per browser per day and shows the total in the top-left corner; while a recording is running the `● REC` line shares that corner. The count is stored in the shared D1 database `sudarshantechlabs-visits`, bound to the Pages project as `DB`, in the row `christmastree`; the table creates itself. Without the binding, or on a local server, the counter simply stays hidden.

## License

MIT © 2026 Sudarshan Kishor Chaudhari (SudarshanTechLabs) — see [LICENSE](LICENSE). The Jingle Bells tune is in the public domain.

---

## About

I'm Sudarshan Kishor Chaudhari, a Senior Quality Engineer, Test Automation specialist, and AI systems builder based in Bangkok, Thailand.

I have 13+ years of experience in software quality engineering, working across SaaS, fintech, gaming, web, mobile, cloud, and digital signage platforms. My background combines hands-on test automation with QA leadership, test strategy, CI/CD, release quality, production investigation, and cross-platform validation.

Alongside my professional QA career, I run [SudarshanTechLabs](https://sudarshantechlabs.com/), my independent engineering and product lab where I design, build, test, and ship software across Android, web, AI, cybersecurity, developer tooling, and cross-platform applications.

### What I work on

- ⚙️ **Quality Engineering & Test Automation** — Playwright, Selenium, Cypress, Appium, API testing, automation frameworks, end-to-end testing, CI/CD, release gates, GitHub Actions, risk-based testing, and production validation
- 🤖 **AI Systems & Automation** — AI agents, multi-agent orchestration, MCP servers, AI-assisted QA, prompt tooling, developer workflows, automation systems, and Claude Code plugins
- 📱 **Mobile & Cross-Platform Applications** — Android applications built with Kotlin and Jetpack Compose, Google Play releases, automated build and publishing pipelines, and cross-platform development spanning iOS, web, Windows, and macOS
- 🌐 **Web Applications & Platforms** — Full-stack applications using Next.js, TypeScript, Firebase, Cloudflare, REST APIs, and modern web infrastructure
- 🛠️ **Developer Tooling & CLI Engineering** — Rust, Python, TypeScript, CLI utilities, multi-repository tooling, build automation, release tooling, and engineering productivity systems
- 🛡️ **Cybersecurity & Observability** — Threat detection, log analysis, security auditing, vulnerability assessment, monitoring, and security-focused developer tools
- 📺 **Digital Signage & Device Platforms** — Content validation, playback testing, device compatibility, production investigation, monitoring, and QA across diverse hardware and operating-system environments

My work sits at the intersection of quality engineering, automation, AI, and software development. I approach products with a QA mindset from the beginning: understanding failure modes, designing for testability, automating repetitive work, and building release confidence into the engineering process.

Through SudarshanTechLabs, I also build products and tools from idea to production, covering architecture, development, testing, CI/CD, release automation, monitoring, and ongoing maintenance.

🌐 [sudarshantechlabs.com](https://sudarshantechlabs.com/) · 💼 [LinkedIn](https://linkedin.com/in/sudarshan-chaudhari) · 🐙 [GitHub](https://github.com/SUDARSHANCHAUDHARI) · ✉️ [sunny.sudarshan@gmail.com](mailto:sunny.sudarshan@gmail.com)
