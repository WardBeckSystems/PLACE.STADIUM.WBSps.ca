# PLACE.STADIUM.WBSps.ca

The **STADIUM** of the Ward-Beck XTM (the footer's MIX drop-up): like the STAGE, a place to mix in, here an oval bowl,
the field mown in stripes, the stands rising round it, the listener on the centre spot facing FRONT.

| | |
|---|---|
| Where a position stands | Panned as the [ARENA](https://github.com/WardBeckSystems/PLACE.ARENA.WBSps.ca): the angle round the centre spot is its direction, the distance how much it is only there. And how far away it stands is how **late** it is heard: sound crossing a 120 × 80 m bowl at 343 m/s, up to about 0.17 s at the far end (shown in ms while it is moved). Moved while it plays, its lateness glides: you hear it walk. |
| How tall it stands | How loud: flat = OFF … +10 dB. |

The bucket is ten modules: the STADIUM eight wide (M456), the POSITION picked (M456B) and the MASTER (M477).
`web/index.ts` is the place; the bucket, faces and hand are the XTM's venue kit (`src/modules/venue`). The Audio Tap
mixes ([PLACE.STAGE.WBSps.ca](https://github.com/WardBeckSystems/PLACE.STAGE.WBSps.ca) `rust/venues`, `/api/stadium`) to `wbs-stadium-mix`, with its own AES67 transmitter.

## Files

| File | Job |
|---|---|
| `web/index.ts` | The place (`STADIUM`: its shape, home positions, speakers and floor) and its view (`StadiumView`) |
| `test/module-test.json` | The view, the models and the API keys that `tools/module-test.mjs` of the XTM checks |

Test procedure and link check: [TEST.md](TEST.md).

## Licence

Copyright (c) 2016 Tony Kuzub, contributor and maintainer (i@like.audio). Licensed under the Apache License, Version 2.0 (http://www.apache.org/licenses/LICENSE-2.0). Ward-Beck Systems is a trademark (Ward-Beck.com - Ward-Beck.ca).
