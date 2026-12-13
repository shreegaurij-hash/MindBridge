# Offline Regional Audio Clips (`public/audio/`)

Drop human-voiced 24–32 kbps `.opus` files here matching `src/data/audioManifest.json`:
- `grounding-60s-en.opus`, `grounding-60s-hi.opus`, `grounding-60s-kn.opus`
- `dwm-unhooking-90s-en.opus`, `dwm-unhooking-90s-hi.opus`, `dwm-unhooking-90s-kn.opus`

`vite.config.js` automatically precaches `public/audio/*.opus` via Workbox `CacheFirst` (with range-request support). Recording scripts and `ffmpeg` compression commands are in `docs/REGIONAL_AUDIO_SCRIPTS.md`.
