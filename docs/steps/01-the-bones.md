WHO DOES THIS HELP?
Every later leg, and Clive: the rules become a check that runs on every save, the upload is proved to land in the machine's own folder, and we know what this server can do before anything leans on it.

# Brief 01: the bones

Leg 1 of six (`docs/PLAN.md`, section 13). Written 8 Dec 2026.

## What I asked
"Defaults fine. Have cleared site." (8 Dec 2026, answering "Are the plan's nine defaults fine to build from?")

## What to build
1. THE QUICK ROUND. `tools/check.sh`, copied from Qrious Fruity's own first leg, with this machine's rules added: the unofficial line and "not therapy" on the front page, nothing in `public/` that says qriousfruity.com, no "official" or "powered by", the uploader's list under this project's own name.
2. THE UPLOAD FILE. `.github/workflows/publish.yml` and its helper, copied from Qrious Fruity, keeping its list as `.ren-therapy-uploaded.json`.
3. A HOLDING PAGE. `public/index.html`: the cabinet's name, "being installed", the unofficial line, not therapy, 18+, and a privacy note that is true for this page.
4. THE SERVER CHECK. `public/api/health.php` answers three facts as JSON and nothing else. `public/data/` holds only a refusing `.htaccess` and a `README.md`.

## Not in this brief
- The machine itself (leg 2), the songs (leg 3), anything a visitor can type (leg 4).
- The front page of rentherapy.co.uk. The upload folder is the one Clive typed (`machine/`); whether the machine becomes the front page is his to say, and it is one setting.

## Done when
- The machine's address shows the holding page, seen in a real browser at 390 by 664 and at 1280 by 800.
- `api/health.php` there answers the three facts, and `data/` refuses a visitor.
- The checks pass, STATUS.md is up to date and the report is written.

## I decided for you
- THE QUICK ROUND IS QRIOUS FRUITY'S FIRST ONE (its leg 1 save, `c4ccb86`), not today's. Today's checks things this repo does not have yet (the gate's tests, the library, the weight list). Leg 2 brings today's across with the machine. To undo: nothing to undo.
- THE HOLDING PAGE USES NO FONT FILES AND NO SCRIPTS. It is one small file. The cabinet's own fonts come with the machine in leg 2.
- THE LIVE READ LOOKS IN TWO PLACES, the machine's folder and the front of the site, and says which one has this save. So it stays true if Clive moves the machine to the front.
- THE UPLOAD FILE REFUSES TO RUN IF WORDPRESS IS IN THE UPLOAD FOLDER. Before every upload it asks the server one question (is `wp-login.php` in that folder?) and stops if the answer is yes. The site was cleared today; this is for the day something is put back.
- THE HOLDING PAGE'S PRIVACY NOTE SAYS ONLY WHAT IS TRUE TODAY: this page keeps nothing, sets nothing on the device and tells nobody who visited.
