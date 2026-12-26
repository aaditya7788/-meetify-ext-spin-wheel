# Spin Wheel (`spin-wheel`)

Interactive shared-stage **Spin Wheel** extension for **Meetify Marketplace** showcasing Meetify Extension SDK v2 capabilities:

- **`stage:present`**: Hosts & Co-hosts can launch the wheel onto the shared center **Main Stage** for all connected room attendees.
- **`sync:pubsub`**: Deterministic wheel target rotation and entries sync synchronously (`4.2s` 60fps Canvas ease-out) across every participant frame.
- **`participants:read`**: Automatically imports active room attendees into wheel segments.
- **`tiles:badge`**: Awards the `"Winner"` star badge to the selected participant's nameplate.
- **`tiles:spotlight`**: Automatically pins/spotlights the winning participant tile for everyone in the meeting (`setSharedPin`).

## Quick Test Commands
```bash
npm install
npm run verify
npm run dev
```
