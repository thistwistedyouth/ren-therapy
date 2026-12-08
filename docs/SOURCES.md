# Sources

Purpose: every piece of this project that was copied from somewhere else, so anyone can see where it came from | Read when: before copying anything, and add a line the moment you do

The rule (`CLAUDE.md`): everything taken from qrious-fruity, and what it took in turn from fly-by-words, qrious-wish-machine and qrious-therapy, gets a line here: where from, the save, what was changed. Anything taken from outside Clive's projects gets a line too, with its licence.

Qrious Fruity's own sources list came with the machine in leg 2: `docs/SOURCES-QRIOUS-FRUITY.md`, word for word as it stood at save `be1ca5c`. It names each copied file's FIRST home (fly-by-words, qrious-wish-machine, qrious-therapy, the fonts and their licences).

## Copied from Clive's other projects

| File here | Copied from (repo and path) | Save | What was changed |
|---|---|---|---|
| `docs/BRIEF.md` | qrious-fruity, `docs/BRIEF.md` | `be1ca5c` | Nothing |
| `docs/REPORT.md` | qrious-fruity, `docs/REPORT.md` | `be1ca5c` | Nothing |
| `CLAUDE.md` | qrious-fruity, `CLAUDE.md` (the shape and most of the rules) | `be1ca5c` | Rewritten for this machine: the upload never lands on another site, Ren's name only as fact, not therapy, every heavy song carries its note |
| `docs/PLAN.md` | qrious-fruity, `docs/PLAN.md` (the shape; the machine it describes) | `be1ca5c` | Written new: only what differs from Qrious Fruity |
| `.github/workflows/check-login.yml` | qrious-fruity, `.github/scripts/ftp-seed-state.sh` (the way it asks the server a question without a file connection) | `be1ca5c` | Written new around that idea; reads only, prints only yes and no |
| `tools/check.sh` (leg 1's; replaced in leg 2, see below) | qrious-fruity, `tools/check.sh` as it was at its own leg 1 | `c4ccb86` | "Leg 5" became "leg 4" twice; a new part 2b added: the unofficial line, no "official" or "powered by", "not therapy", nothing that says qriousfruity.com, the upload's own list name and its refusal step, nothing of WordPress in the repo |
| `public/api/health.php` | qrious-fruity, `public/api/health.php` | `c4ccb86` | Nothing |
| `public/data/.htaccess`, `public/data/README.md` | qrious-fruity, the same paths | `c4ccb86` | The README says leg 4, and "the machine's" for "the site's" |
| `public/.htaccess` | qrious-fruity, `public/.htaccess` | `c4ccb86` | Nothing |
| `.gitattributes`, `.gitignore` | qrious-fruity, the same paths | `c4ccb86` | Nothing |
| `.github/workflows/publish.yml` | qrious-fruity, `.github/workflows/publish.yml` | `be1ca5c` | The list is `.ren-therapy-uploaded.json`; all four settings must be entered and there is no folder it falls back to; a new step refuses to upload if WordPress is in the upload folder; the live read looks at rentherapy.co.uk, in the machine's folder and at the front |
| `.github/scripts/ftp-seed-state.sh` | qrious-fruity, `.github/scripts/ftp-seed-state.sh` (first from qrious-wish-machine) | `be1ca5c` | The opening comment only |
| `public/index.html` (the holding page) | qrious-fruity, `retired/holding-page.html` | `be1ca5c` | New words: the cabinet's plate, the unofficial line, 18+, not therapy, a privacy note; a smaller size for short screens; asks search engines not to list it yet |

## Leg 2: the machine itself

Everything in `public/` and `tools/` was copied from qrious-fruity at save `be1ca5c`, whole. Files not named below are unchanged.

| File here | What was changed |
|---|---|
| `public/index.html` | The title and preview words; `noindex`; the door's words (strong language, the unofficial line, not therapy); the plate where "the Department presents" was; the slot says it opens soon; How it works loses the pearl and gains four lines; the privacy note loses the pearls; the 18+ panel gains the unofficial line and "not therapy"; "JACKPOT: a live session"; the plain song list rebuilt; storage names |
| `public/machine.js`, `public/player.js`, `public/keepsake.js` | "A Ren song" became "a live session"; the address on the pictures; storage names |
| `public/crowd.js`, `public/deck.js` | The address in the share words; storage names |
| Every `public/*.js` that keeps something on the device | Names beginning `qf.` became `rtm.` |
| `public/switches.js` | send, server, feed, pearls and pearls_glass are off, each with a line saying why |
| `public/manifest.webmanifest` | The name |
| `public/won/*/index.html` | The address in the preview lines |
| `public/api/.htaccess` | NEW: shuts every server script but the server check until leg 4 |
| `public/data/README.md` | "Leg 5" became "leg 4" |
| `public/library.js`, `tools/library/PICKS.md`, the plain list in `public/index.html` | Rebuilt: the eight stand-in songs |
| `tools/library/spec.py` | Qrious Fruity's list kept whole; a stand-in at its foot keeps eight and marks the live sessions; "official" taken out of one card message |
| `tools/library/build.py` | Reads the stand-in mark, so the 36-to-45 and 7-to-9 shape rules wait for leg 3; every song must be by Ren or The Big Push; the top prize's words |
| `tools/check.sh` | Qrious Fruity's quick round of today, plus part 2b (this cabinet's own rules) and a check that the server scripts are shut while the server switch is off; "leg 5" became "leg 4" twice |
| `tools/gate/test.js` | One line: the count of starter cards is no longer a fixed 36; every song must carry a card that went through both gates |
| `tools/gate/server-test.php` | The test song is one this cabinet plays; the library count is the stand-in's eight |
| `tools/GATE-RESULTS.md` | Rewritten by the tests: 2332 messages (it was 2363, because there are 31 fewer starter cards); the gate's answers are the same |
| `public/gate.js`, `public/api/gate.php`, `public/api/gate-phrases.php`, `tools/gate/phrases.json`, `tools/gate/floor.txt`, `tools/gate/build.js`, `tools/gate-test.sh`, `public/api/lib.php`, `public/api/submit.php`, `public/admin/.htaccess` | NOTHING. Checked byte for byte against `be1ca5c` |
| `retired/holding-page.html` | Leg 1's holding page, moved here when the machine replaced it |

## Leg 3: the library (8 Dec 2026)

Nothing new was copied. These copied files were changed again.

| File | What was changed |
|---|---|
| `tools/library/spec.py` | Rewritten: this cabinet's own 50 songs, with the `on` and `yes` marks. The leg 2 file is `retired/spec-leg2-standin.py` |
| `tools/library/build.py` | Only songs that are on reach `public/library.js`; a song that needs listening cannot be on without Clive's yes; a sensitive song must be Dark; the shape is 40 to 50; writes `tools/library/waiting.json`; the picks list has two parts and lasting numbers |
| `tools/gate/test.js` | ADDED: the card messages of the songs that wait go through both gates. Nothing taken away |
| `tools/check.sh` | ADDED: the machine's list and "Playing now" in the picks list must name the same songs |
| `tools/GATE-RESULTS.md` | Rewritten by the tests: 2374 messages (it was 2332: the 42 waiting cards). The gate's answers are the same |
| `public/library.js`, `public/index.html` | Rebuilt: the same eight songs; the plain list no longer shows empty cards; `library.js?v=4` |
