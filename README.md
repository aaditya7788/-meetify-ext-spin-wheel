# Spin Wheel (`spin-wheel`)

Interactive shared-stage **Spin Wheel** extension for **Meetify Marketplace** built with Meetify Extension SDK v2, live theme synchronization, and common Meetify glass components:

- **`stage:present`**: Hosts & Co-hosts can launch the wheel onto the shared center **Main Stage** for all connected room attendees.
- **`sync:pubsub`**: Deterministic wheel target rotation and entries sync synchronously (`4.2s` 60fps Canvas ease-out) across every participant frame.
- **`participants:read`**: Automatically imports active room attendees into wheel segments.
- **`tiles:badge`**: Awards the `"Winner"` star badge to the selected participant's nameplate.
- **`tiles:spotlight`**: Automatically pins/spotlights the winning participant tile for everyone in the meeting (`setSharedPin`).
- **Live Theme & Glass UI**: Adapts automatically to the active Meetify Day/Night theme (`window.meetify.getTheme()` / `onEvent("theme")`) using Meetify's common glass & control classes (`.meetify-glass`, `.meetify-glass-subtle`, `.meetify-btn*`, `.meetify-input`, `.meetify-pill`).

## Modular Structure
- `src/panel.html` — Markup shell using Meetify common glass & UI classes
- `src/styles/panel.css` — Spin wheel layout & theme-variable styling
- `src/scripts/wheel-canvas.js` — Canvas rendering & spin physics
- `src/scripts/meetify-bridge.js` — `window.meetify` RPC & event bridge
- `src/scripts/app.js` — UI state & control wiring

## Quick Test Commands
```bash
npm install
npm run verify
npm run dev
```
