# Changelog

## [1.1.0] - 2026-12-27
- Split `src/panel.html` into modular chunks (`src/styles/panel.css`, `src/scripts/wheel-canvas.js`, `src/scripts/meetify-bridge.js`, `src/scripts/app.js`).
- Integrated `@meetify/extension-sdk` theme sync (`getTheme()` / `"theme"` event) and Meetify common glass/UI classes (`.meetify-glass`, `.meetify-glass-subtle`, `.meetify-blur-aura`, `.meetify-btn*`, `.meetify-input`, `.meetify-pill`).
- Fixed `window.meetify.onEvent(eventName, payload)` signature handling so `"context"`, `"theme"`, and `"sync"` events execute reliably.

## [1.0.0] - 2026-12-27
- Initial release with Main Stage live presenter (`stage:present`), real-time 60fps synced spins (`sync:pubsub`), Winner nameplate badges (`tiles:badge`), and automatic tile spotlight pinning (`tiles:spotlight`).
