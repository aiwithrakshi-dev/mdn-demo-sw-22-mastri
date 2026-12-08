# Mestri Product Film — Audio/Visual Sync Report

- **Master Audio (`film/audio/vo_master.wav`):** 120.000s (48 kHz stereo, EBU R128 loudness-normalized to -16 LUFS, -1.5 dBTP)
- **Voiceover Segments:**
  - `vo_part1.wav` (Chapters 01–03): `40.320s` + `0.600s` breath pause = `40.920s` (matches Ch 01–03 visual sum `40.900s`, drift `< 20ms`)
  - `vo_part2.wav` (Chapters 04–06): `39.440s` + `0.600s` breath pause = `40.040s` (matches Ch 04–06 visual sum `40.100s`, drift `< 60ms`)
  - `vo_part3.wav` (Chapters 07–09): `37.240s` + `1.800s` outro hold = `39.040s` (matches Ch 07–09 visual sum `39.000s`, drift `< 40ms`)
- **Captions:** `client/public/film-assets/captions.en.vtt` aligned 1:1 to all 9 chapter timecodes.
- **Chapter Clips:** 7 individual narrated clips (`02-identify.mp4` through `08-offline-insights.mp4`) sliced cleanly for `/guides`.
