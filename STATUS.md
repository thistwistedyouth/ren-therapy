# Status

LEG 1 IS DONE (8 Dec 2026). Next is leg 2, the copy of the machine (`docs/PLAN.md`, section 13).

## Now (8 Dec 2026)
- https://rentherapy.co.uk/machine/ shows a holding page: QRIOUS FRUITY, THE RENTHERAPY CABINET. UNOFFICIAL, "a machine is being installed", the unofficial line, 18+, not therapy, a privacy note. Seen live in a real browser at 390 by 664 and at 1280 by 800: it fits, nothing scrolls, and it carries the stamp of its own save.
- THE SERVER CAN DO WHAT THE MACHINE NEEDS: `machine/api/health.php` answers PHP 8.3, SQLite yes, the data folder writable yes. `machine/data/` refuses a visitor.
- THE FRONT OF THE SITE IS EMPTY. Clive cleared the WordPress night sky on 8 Dec 2026, so https://rentherapy.co.uk/ answers "Forbidden" (what an empty folder says). The machine is in its own folder because that is what the folder setting says.
- A SAVE TO `main` IS LIVE in about a minute: the quick round, one question to the server (is WordPress in the upload folder? if yes, stop), the upload, a read of the live page.

## Next
Leg 2: copy Qrious Fruity's machine (`public/`, `tools/`, today's quick round) at the save current that day, change the names, words, addresses and storage names, and switch sending in and the server off until leg 4. Done when the machine spins and plays at /machine/ at both sizes and nothing on the page says qriousfruity.com.

## For the next leg (handover)
- THE UPLOAD FOLDER comes only from the locked setting `FTP_FOLDER`. If Clive changes it, run "Check the upload login" and read its verdict before saving anything.
- THE QUICK ROUND here is Qrious Fruity's FIRST one plus part 2b (this machine's own rules). Leg 2 brings today's across: keep part 2b, and keep "leg 4" where the old one said leg 5.
- THE HOLDING PAGE moves to `retired/` when the machine replaces it. It asks search engines not to list it (`noindex`); the machine's own page should say what Clive wants about that at the stop.
- A TAB IN THE BROWSER PANE works for the live look here (leg 1 used it at both sizes).
- QRIOUS FRUITY'S HANDOVER NOTES (its `STATUS.md`, "For the next leg") list the events, the storage names, the switches and the `?v=` numbers. Read them before the copy.

## Waiting for Clive
- THE FRONT PAGE: now the site is cleared, should the machine be the front page of rentherapy.co.uk? If yes: type `FTP_FOLDER` again as `./` (a full stop and a slash), then ask for the check. If no, nothing to do.
- THE HEAVY SONGS: after leg 3, the picks list (`tools/library/PICKS.md`) will ask for a yes or no on each song. A song with no answer does not play.
- THE DESK'S LOCK: after leg 4, put your own lock on the `machine/admin` folder at 20i. Never tell a session what it is.

## Cards (parked)
- Card 1: CLOSED in leg 1. The upload login is the rentherapy.co.uk package: the holding page shows there.
- Card 2: CLOSED in leg 1. The "Forbidden" a command line got on 8 Dec was the cleared site's empty front folder, not a refusal of command lines. GitHub's own read of the live page worked.
- Card 3: CLOSED in leg 1. This package has SQLite.
- Card 4: Qrious Fruity's leg 9 is still to come. What it changes after the copy is taken must be brought across by a brief.
- Card 5: the cleared night sky. Its code is still in two folders on Clive's computer that differ from each other, and is not on GitHub. Whether the WordPress database was kept at the host is not known. Nothing here depends on it.

## Known issues
- The front of rentherapy.co.uk says "Forbidden" until something is put there (see Waiting for Clive).
