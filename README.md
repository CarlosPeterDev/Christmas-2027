<div align="center">

# 🎄 Merry Christmas 2027

**A tiny interactive Christmas world — games, gift cards and hand-controlled magic.**
No sign-up · no tracking · no servers · everything runs on your device, even offline.

[![Live](https://img.shields.io/badge/▶_Play-christmas--2027--carlos.vercel.app-d7263d?style=for-the-badge)](https://christmas-2027-carlos.vercel.app/)
![React](https://img.shields.io/badge/React_18-20232a?logo=react&logoColor=61dafb)
![Vite](https://img.shields.io/badge/Vite_5-646cff?logo=vite&logoColor=white)
![Three.js](https://img.shields.io/badge/Three.js-000?logo=threedotjs&logoColor=white)
![MediaPipe](https://img.shields.io/badge/MediaPipe_Hands-0097a7)
![PWA](https://img.shields.io/badge/PWA-offline_ready-2aa774)
![Languages](https://img.shields.io/badge/EN_·_AR-RTL_supported-ffd166)
![Cost](https://img.shields.io/badge/running_cost-$0-1f8a5b)
![Open source](https://img.shields.io/badge/open_source-yes-brightgreen)

<img src="docs/banner.png" alt="Merry Christmas 2027 — screens" width="100%">

</div>

---

## ✨ What is it?

A Christmas gift for friends and family, built as a single installable web app. Open it on a phone, play a game, make a gift card in Arabic or English, or wave your hand at the camera and watch particles turn into snowmen, trees and sleighs.

It was designed around three rules: **mobile first**, **works offline**, and **costs nothing to run** (static hosting only, no paid API, no backend).

## 🧭 The four worlds

| | |
|---|---|
| **🎮 Games** — nine mini-games, each with best scores saved on your device and a *challenge a friend* share image. | **💌 Gift card creator** — 40+ drawn backgrounds, your own photo, stickers, frames, fonts, Arabic/RTL, preview, PNG download or share. |
| **✨ Hand Particles Studio** — 30+ shapes shaped by your fingers. Camera stays on-device; nothing is uploaded. | **🎯 Sky Gift Shot** — a hand-controlled shooter: aim with your index finger, hit Santa's flying gifts. |

<table>
<tr>
<td align="center"><img src="docs/screenshots/games.png" width="200"><br><sub>Games hub</sub></td>
<td align="center"><img src="docs/screenshots/catcher.png" width="200"><br><sub>Santa's Gift Catcher</sub></td>
<td align="center"><img src="docs/screenshots/run.png" width="200"><br><sub>Sleigh Run (Dino-style)</sub></td>
<td align="center"><img src="docs/screenshots/snowman.png" width="200"><br><sub>Snowman builder</sub></td>
<td align="center"><img src="docs/screenshots/card.png" width="200"><br><sub>Gift card creator</sub></td>
</tr>
</table>

<table>
<tr>
<td align="center"><img src="docs/screenshots/studio.png" width="420"><br><sub>Hand Particles — a snowman assembling itself</sub></td>
<td align="center"><img src="docs/screenshots/skyshot.png" width="420"><br><sub>Sky Gift Shot — Christmas edition</sub></td>
</tr>
</table>

## 🎮 Games at a glance

| Game | How it plays | Orientation |
|---|---|---|
| 🎁 **Santa's Gift Catcher** | Slide Santa's sack under falling gifts. Missed gift = lost life, coal appears more over time. Spawns are checked so two gifts are never impossible to catch at once. | Portrait |
| 🛷 **Sleigh Flight** | Flappy-style: tap to flap the reindeer team through candy-cane gates, collect gifts. | Portrait |
| 🏃 **Sleigh Run** | Chrome-Dino-style endless runner; every press is the same jump height. | Both |
| 🎯 **Sky Gift Shot** | Hand-tracked aiming, auto-fire snowballs, 3-second calibration. | Landscape |
| ⚡ **Reaction Test** | Wait for green, tap fast. | Both |
| 🎀 **Guess What's Inside** | 500+ clues; a seen-list makes repeats very rare. | Both |
| 🎡 **Spin the Wheel** | Six categories, 100+ items each, no repeats until all are seen. | Both |
| 🃏 **Memory Match** | Three difficulties. | Both |
| ⛄ **Snowman Builder** | Eight customisation tabs, save or share the picture. | Both |

## 🖐️ Hand Particles — one sign, one shape

Every hand sign owns **one fixed shape**, so what you see never changes behind your back. With no hand in view the studio shows all the shapes one after another.

```mermaid
flowchart LR
  C[📷 Camera frame] --> M[MediaPipe Hands<br/>21 landmarks / hand]
  M --> G{Gesture<br/>classifier}
  G -->|finger pattern, 2 hands, heart, OK| S[Shape id]
  G -->|other hand's fingers| K[Colour]
  G -->|fast open palm| B[Burst]
  S --> P[Particle sampler<br/>drawn parts → points]
  P --> R[WebGL particles<br/>auto quality ≥ 15 FPS]
  K --> R
  B --> R
```

| Sign | Shape | Sign | Shape |
|---|---|---|---|
| ☝️ Index only | 🪄 Magic wizard wand (draws light) | ✊ Fist | 🛷 Santa's sleigh |
| 🖐️ Open hand | ⭐ Golden star | 👍 Thumb | ⛄ Snowman |
| ✌️ Index + middle | 🎄 Tree | 🫶 Two-hand heart | ❤️ Heart |
| 👌 OK | ❄️ Snowflake | 🙌 Both hands, 10 fingers | 🎆 Fireworks |

…plus every other finger combination (32 on one hand, 5 on two hands) — the in-app **Guide** lists them all. The other hand's fingers change the colour, and a fast open palm makes a burst.

**Auto graphics:** the particle count rises while the frame rate is healthy and falls when it drops below ~15 FPS. You can also fix it to Very low → Ultra in Settings.

## 🧱 How it is built

```mermaid
flowchart TB
  subgraph Browser["📱 Browser / installed PWA — everything happens here"]
    UI[React 18 UI<br/>hash routes · EN/AR i18n]
    UI --> G[🎮 Canvas games]
    UI --> K[💌 Card renderer<br/>one drawCard() for preview + export]
    UI --> S[✨ Studio chunk<br/>Three.js + MediaPipe]
    UI --> SK[🎯 Sky Gift Shot<br/>standalone page]
    SW[(Service worker<br/>offline cache)]
    LS[(localStorage<br/>scores · settings)]
  end
  Host[Static hosting — Vercel free tier] --> Browser
```

- **Local-first.** Hand tracking models, fonts and carols ship with the app; no CDN, no API keys.
- **Lazy sections.** Three.js and MediaPipe only download when the studio opens.
- **Music.** Public-domain carols are synthesised in the browser (Web Audio) — six songs, no audio files.
- **Share everything.** Scores, snowmen and cards share as images with a link back to the site; the site itself asks politely to be shared after 3 tool closes, then 4, 5, 6…
- **Privacy.** The camera is opt-in and processed on the device; nothing leaves the phone.

| Area | Choices |
|---|---|
| UI | React 18, hash routing, custom CSS, RTL-aware |
| Graphics | Canvas 2D (games, cards) · Three.js shaders (particles) |
| Tracking | MediaPipe Hands (local WASM + model) |
| Offline | Custom service worker, installable manifest |
| Languages | English + Arabic, device language picked on first visit |
| Cost | $0 — static files only |

## 🌍 Languages & accessibility

- Arabic and English everywhere, including the gift-card text (RTL layout, Cairo / Amiri fonts).
- Reduced-motion support, large touch targets, works in portrait and landscape (rotate prompts where a game needs one).
- Fullscreen on every screen, hidden automatically when the app is installed.

## 🗺️ Status

| Area | State |
|---|---|
| Games, cards, studio UI, offline, share flows | ✅ tested in headless Chromium |
| Real hand gestures with a physical hand, real phones, system share sheets | ⚠️ not yet tested by the author on devices — feedback welcome |

## 🤝 Open source

The whole project is open — read it, fork it, send a gift card. Issues and pull requests are welcome.

The hand-controlled shooter started as **[SKYSHOT](https://github.com/CarlosPeterDev/skyshot)** and was re-dressed for Christmas here.

---

<div align="center">

Made with ❄️ by **Carlos Peter Ramsis** · Merry Christmas 2027 🎁

<sub>Quick start for developers: <code>npm install</code> → <code>npm run dev</code> · build with <code>npm run build</code></sub>

</div>
