# Merry Christmas 2027 🎄

A small interactive Christmas world: **five mini-games**, a **greeting-card creator** (English / Arabic / emoji, PNG export) and the **Hand Particles Christmas Studio** (your `hand-particles-2027` engine). No accounts, no API keys, no tracking. Installable (PWA) and usable offline.

## Run

```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # production build -> dist/
npm run preview    # serve dist/ locally
```

## Deploy on Vercel

1. Import this GitHub repo in Vercel (framework: **Vite**, auto-detected).
2. Build command `npm run build`, output directory `dist` (already in `vercel.json`).
3. Deploy. No environment variables are needed. `vercel.json` rewrites unknown routes to `index.html`, sets `no-cache` on `sw.js` and long-term caching on hashed assets.

The camera needs **HTTPS** (Vercel provides it) or `localhost`.

## What's inside

| Section | Route | Notes |
| --- | --- | --- |
| Home + intro | `#/` | CSS-only layered title, light 2D snow, Skip button, no autoplay audio, honours `prefers-reduced-motion` |
| Games hub | `#/games` | Gift Catcher, Reaction Test, Guess What's Inside, Spin the Wheel (+ link to the Studio as game 5) |
| Card creator | `#/card` | 13 drawn scenes + 6 particle designs, 3 layouts, live preview = export renderer |
| Studio | `#/studio` | Three.js + MediaPipe, loaded only when opened |

Hash routes are used so refresh and offline deep links work on any static host.

## Project structure

```
src/
  App.jsx                 routing, lazy sections, settings
  components/             Intro, Home, Screen (back + fullscreen frame), Snow, Settings, ErrorBoundary
  lib/                    storage, fullscreen (API + full-viewport fallback), quality, offline status, hash route
  games/                  GamesSection, GiftCatcher, ReactionTest, MysteryGift (+ mysteryBank.js), ChristmasWheel (+ wheelData.js)
  cards/                  CardCreator, renderCard.js (text layout + drawing), backgrounds.js (all art, procedural)
  studio/                 Studio (UI + camera + pointer fallback), ParticleCanvas, engine/ (your shapes, hand tracker, audio)
public/                   manifest, icons, offline.html
sw-template.js            service worker; build emits dist/sw.js with the precache list
vite.config.js            MediaPipe asset copy + service-worker plugin + three.js chunk
```

### Extending
* **Mystery gifts:** append an object to `src/games/mysteryBank.js`.
* **Wheel surprises:** add strings to `src/games/wheelData.js`.
* **Card backgrounds:** add a `{ id, name, draw(ctx, w, h) }` entry to `BACKGROUNDS` in `src/cards/backgrounds.js`.
* **Future game "Decorate With Your Hands":** add a lazy route in `App.jsx`; `Studio.jsx` shows the camera/tracker pattern to reuse (`HandTrackerService` in `src/studio/engine`).

## How the Hand Particles engine is integrated

The code from `CarlosPeterDev/hand-particles-2027` was **moved in, not rewritten**: `shapes.js`, `artShapes.js`, `handTracker.js`, `audioEngine.js` and `ParticleCanvas.jsx` live in `src/studio/`. The studio is one lazy chunk, so the home page never loads Three.js or MediaPipe.

Changes made to the original code (all required by this project's goals):
* **Camera is opt-in.** The original auto-started it on load; the studio now starts it only on *Enable camera*, with a status pill and an immediate *Stop camera*. Tracks and the tracker are released on stop and when leaving the studio; a second camera instance cannot be started.
* `ParticleCanvas`: pauses rendering while the tab is hidden, disposes renderer/geometry/context on unmount, sizes via `ResizeObserver` (needed for fullscreen), caps pixel ratio by quality, and no longer uses `preserveDrawingBuffer` (PNG capture renders then reads the frame).
* New studio UI that the original lacked: quality selector (Very Low / Low / Normal / High / Auto), fullscreen, PNG screenshot, gesture guide, music toggle (off until clicked), touch/mouse fallback (drag to move, tap to burst, drag with the wand).
* `generateGalaxy`: the disc is now tilted toward the viewer (it was edge-on because the scene has no rotation).
* "Magic Christmas Tree" is the label for the existing 2-finger tree mode; there is no separate duplicate game.
* **Cards:** the particle designs call the same `generateShapeData` generators and draw them on a 2D canvas (no second WebGL scene). The greeting itself is drawn with a separate canvas text layout that wraps long text, handles RTL/LTR per paragraph and never truncates (it shrinks to fit and says so).

## Privacy
Scores, quality, and your card draft are stored in `localStorage` only; *Settings → Clear saved data* removes them. Camera frames are processed in the browser and never uploaded. Fonts, images and the MediaPipe model files are all served from this site (no CDN).

## Offline
`sw.js` precaches the app shell, the four games and the card creator on first load. Three.js, the Studio and the MediaPipe files are cached the first time you open the Studio / use the camera while online. *Settings* reports what is actually in the cache.

## Known limitations
* Real hand gestures were not exercised with a physical hand during development (headless test camera only); tracker code is unchanged from the original.
* The original canvas ignores the tracker's pinch / two-hand scale values (fixed scale by design), so those are not wired to the visuals.
* iPhone Safari has no Fullscreen API for non-video elements, so the full-viewport fallback is used there.
* The custom 3D text shape in the studio keeps its original short-text limit (input capped at 16 characters). Cards do not use it.
* Offline camera tracking requires one online use first (the ~24 MB MediaPipe files are not precached to keep the first load light).


## What's new in v2

- **English / العربية** switch for the whole site (full RTL), plus Arabic-friendly fonts (Cairo, Amiri) bundled locally.
- **Fullscreen** button on every screen (whole site) and an **Install app** button (native prompt, or instructions on iOS).
- **Games:** Gift Catcher rebalanced (+1 per gift, no coal early, gentle ramp); new **Santa's Sleigh Flight** (tap to leap, collect gifts, hit a pole and Santa loses), **Memory Match**, **Build-a-Snowman**; sound effects and optional music (off by default).
- **Countdown to Christmas 2027** and a **daily surprise** on the home screen.
- **Card creator:** no-scroll mobile layout (card + layout choice + bottom tabs), 12 new drawn designs, your own photo (stays on device), stickers, frames, effects, 4 font styles, editable title, Arabic support.
- **Hand Particles Studio:** only Back + Guide; camera starts automatically when the studio opens (video never leaves the device); a showcase cycles the figures when no hand is visible; figures are built from at most 6 solid pieces (gift = 4 box sides + ribbon + bow).

### Testing status
Tested in headless Chromium (fake camera): card layout/tabs/stickers/frames/PNG export at phone size, Arabic RTL, the new games, studio controls, offline reload. **Not tested:** real hand gestures with a physical hand, real phones/iOS, the real share sheet, Vercel deployment.

## What's new in v3
- Intro is a full animation and always shown (no auto-skip).
- **Sky Gift Shot** (`public/skyshot/`): the Christmas edition of Carlos's hand-controlled SKYSHOT (original in `CarlosPeterDev/skyshot`) — gifts instead of birds, snow, local MediaPipe + font (offline), landscape only, share-your-score button.
- **Santa Run** (Dino-style, both orientations), catcher with Santa + smart spawning (portrait), sleigh flight (portrait).
- Share buttons on every game (score, best, link, "Made by Carlos Peter Ramsis"); card share adds text + link; card preview before saving.
- Hand Particles: auto graphics (targets ~15+ FPS), brighter, faster, two-hand shapes, showcase of all shapes when no hand, landscape only.
- Music modal with several synthesized public-domain carols on every screen; next Christmas countdown; device-language default.

### Tested vs not tested (v3)
Tested in headless Chromium: intro stays until tapped, Santa catcher, Santa Run, card preview/download, Sky Gift Shot page loads with local hand model. **Not tested:** real hand tracking in Sky Gift Shot / studio gestures with a physical hand, real phones, share sheets, Vercel deployment.
