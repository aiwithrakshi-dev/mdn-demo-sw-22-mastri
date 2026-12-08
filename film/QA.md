# Mestri Product Film — QA Report

- [x] Duration within 100–130s target: **120.0s** exact.
- [x] Resolution & formats: 1920×1080 MP4 (`4.2 MB`, `faststart`), 1280×720 MP4 (`2.9 MB`), WebM VP9/Opus (`5.3 MB`), WebP poster (`62 KB`), WebVTT captions (`captions.en.vtt`).
- [x] Theme discipline: Light Hi-Vis Workshop theme (`#F5F5F2`) across Chapters 01–08; Dark theme (`#0E0F10`) on Chapter 09 contact outro.
- [x] Attribution: `mydesignnexus` watermark badge visible on every frame; `Design & developed by mydesignnexus — https://www.mydesignnexus.in/` and WhatsApp pill `+91 8861 241984` prominently displayed on the outro.
- [x] Visual inspection: Verified rendered PNGs (`film/frames/01-intro.png` and `film/frames/09-outro.png`) — zero text clipping, crisp Kannada (`ಮೇಸ್ತ್ರಿ`) and Devanagari (`हिन्दी`) glyphs, high contrast.
- [x] Landing placement: `#film` appears immediately below `#hero` with no intervening sections, plus chapter seek chips and collapsible full transcript.
- [x] Database registration: `videos` table updated with `product-film` row (`durationSec: 120`, verified via `GET /api/v1/videos`).
