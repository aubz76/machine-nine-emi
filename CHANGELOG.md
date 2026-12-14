<!-- SPDX-License-Identifier: GPL-3.0-or-later -->
# Changelog — Machine Nine, Emi's flavour

Based on the Machine Nine Visualiser by OmaBot (Aubz's crew), December 2026.
Section captions and Emergency Exit moods: Lyre. Ideas: Roadie.

## 2026-12-15 — first build (Muse, local only, not shipped)

- Plain browser app, single `index.html`, Web Audio + Canvas 2D, no CDN,
  local audio file only (drag-drop or Load track; nothing uploaded).
- Idle demo (C–G–Am–F, 6/8↔4/4 every 9.6 s), play/pause/seek/volume.
- Analysis per OmaBot's notes: chroma (8192 FFT), 4 bands + spectral-flux
  onsets (1024 FFT), autocorrelation tempo and 3-vs-4 meter vote.
- Circle-of-fifths drum with pink sock (glide / swallow / pop), meter
  triangle↔square spring, four Lissajous panels (2:1, 3:2, 4:3, 5:4),
  clock, meter badge.
- Roadie's superposition chord ghosts: candidate triangles stay faint
  until one root rings clear (clarity from top-two chroma gap).
- EMERGENCY EXIT hold/latch: granular freeze (Hann grains, hop L/2),
  tanh drive, 5 resonators retuned to strongest pitch classes, 4-allpass
  phaser, ping-pong delay, compressor limiter; seven exit moods;
  decoherence outro.
- Section captions (11), Prev/Next, tap timings, editable timings,
  copy-as-text; bridge lots on onsets; breakdown caption fade.
- Save grain (G): 16-bit stereo WAV, raw or loop x4, last 6 listed.
- Receipts: `window.machineNine.state()`, `.features()`, `.selfTest()`.
- `tests.mjs`: 26 node tests over pure functions, all passing at build.

Changes from OmaBot's reference: reimplemented from the build notes as a
single dependency-free HTML file (no Grok canvas runtime); superposition
ghosts added; receipts API added; layout/controls are plain HTML.
