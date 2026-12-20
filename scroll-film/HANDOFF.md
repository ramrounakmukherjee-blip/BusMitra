# BusMitra scroll film — handoff

A lets-scroll build for BusMitra: a scroll-scrubbed, continuous camera flight through
4 photoreal scenes, mounted as the landing intro before the dashboard.
Camera style: **one continuous walkthrough** (architecture A) — legs chain
frame-to-frame, no connectors, no end frames.

## Layout

```
scroll-film/
├── prompts/        one prompt per asset (stills + camera legs)
├── out/            raw renders you produce (drop files here)  ← create when rendering
└── HANDOFF.md      this file
public/scroll/      final, encoded assets served by the app (I fill this after encode)
src/components/ScrollFilm.jsx   React mount + engine config
src/lib/scrub-engine.js         vendored lets-scroll scrub engine
```

## Stills — render with any image tool

Spec: **16:9 landscape, ≥ 1920 px wide, PNG**. One tool/model for all four (no mixing).
Note: lets-scroll's diorama default is 3:2, but these are full-bleed photoreal posters
that must match the 16:9 clips exactly, so 16:9 is the spec here.

| # | Prompt file | Save as | Status |
|---|---|---|---|
| 1 | `prompts/still-01-stop.txt` | `out/still-01-stop.png` | rendered → `public/scroll/still-01-stop.jpg` |
| 2 | `prompts/still-02-ride.txt` | `out/still-02-ride.png` | rendered → `public/scroll/still-02-ride.jpg` |
| 3 | `prompts/still-03-control.txt` | `out/still-03-control.png` | rendered → `public/scroll/still-03-control.jpg` |
| 4 | `prompts/still-04-city.txt` | `out/still-04-city.png` | rendered → `public/scroll/still-04-city.jpg` |

Real stills are wired (2688×1512, 16:9). The earlier hand-drawn placeholder SVGs
are kept in `placeholders/`. Camera legs are still pending.

Acceptance: no text/watermark; aspect ≈ 16:9; cohesive set (same palette/light across all four).

## Camera legs — render with a video tool that accepts a START frame

Spec: **~8 s (keep all four equal), 16:9 landscape, no audio, highest quality**.
No end frame is needed (walkthrough). Render **strictly in order** — each leg starts on
the previous leg's actual last frame, which is what makes the seams invisible.

| # | Prompt file | Start frame | Save as | Status |
|---|---|---|---|---|
| 1 | `prompts/leg-01-stop.txt` | `out/still-01-stop.png` | `out/leg-01-stop.mp4` | pending |
| 2 | `prompts/leg-02-ride.txt` | LAST frame of `out/leg-01-stop.mp4` (I extract it) | `out/leg-02-ride.mp4` | pending |
| 3 | `prompts/leg-03-control.txt` | LAST frame of `out/leg-02-ride.mp4` (I extract it) | `out/leg-03-control.mp4` | pending |
| 4 | `prompts/leg-04-city.txt` | LAST frame of `out/leg-03-control.mp4` (I extract it) | `out/leg-04-city.mp4` | pending |

Tell me when a leg lands; I extract its last frame (needs ffmpeg) and hand you the exact
PNG for the next one. A clip that ignored its start frame can't hold a seam — re-render it
rather than chaining on.

## After the assets are in

1. I install ffmpeg, validate every file (aspect, duration, frame 0 vs conditioning frame).
2. I encode for scrubbing: native res, crf 20, `-g 8`, no audio, +faststart → `public/scroll/`.
3. Stills become the section posters (`public/scroll/still-*.png`).
4. QA: seam screenshots, `video.seekable`, reduced-motion fallback.
