# Status

LEGS 1, 2 AND 3 ARE DONE (8 Dec 2026). Next is leg 4, the server, held to SAFE rules (`docs/PLAN.md`, section 13).

## Now (8 Dec 2026)
- THE MACHINE IS THE FRONT PAGE: it is live at https://rentherapy.co.uk/ (moved there on 8 Dec 2026, after the read-only check found the front folder empty with no WordPress in it). It asks once if you are 18 or over, a pull of the lever wins a song, the song plays in the cabinet's screen in YouTube's privacy player, and a tarot card pops out after it. Walked live in a real browser at 390 by 664 and at 1280 by 800: nothing scrolls, no errors, and the page carries the stamp of its own save.
- IT IS QRIOUS FRUITY'S MACHINE, COPIED at its save `be1ca5c`, with this cabinet's names and words: the plate THE RENTHERAPY CABINET. UNOFFICIAL. above the sign, the unofficial line and "not therapy" on the door and in the 18+ panel, the top prize "a live session", the address rentherapy.co.uk on every share word and picture.
- THE LIST IS 50 SONGS, AND 8 OF THEM PLAY. Every song is by Ren or The Big Push, from Clive's own list: The Sun 7, The Star 8, The Moon 23, The Lovers 6, Strength 6. The 8 that play need no listening first (clean, not Dark, not marked sensitive): Sun 4, Star 2, Strength 2. The other 42 wait for Clive's yes in `tools/library/PICKS.md`, each numbered. A Moon or Lovers win plays one of the eight until a song on that card is on.
- BOTH SAFETY GATES READ ALL 50 CARD MESSAGES on every save, the 42 that wait as well as the 8 that play. None is held.
- SENDING IN AND THE SERVER ARE OFF. The server scripts are on the server but shut: every one answers "Forbidden" except the server check. Seen live: `api/submit.php`, `api/feed.php`, `api/lookup.php`, `admin/` and `data/` all refuse; `api/health.php` answers. The machine itself asks the server nothing.
- THE PEARLS ARE OFF and the page does not speak of them.
- AN OLD COPY IS STILL AT /machine/. It is leg 2's upload from before the move. No save reaches it any more, so it will fall behind. It is Clive's to delete at the host (see Waiting for Clive). After the move the front was walked again at both sizes: a spin cost a credit, the song opened in the privacy player, the shut scripts still refuse, nothing failed to load.

## Next
Leg 4: the server (SAFE). Its own database, the gate whole with its tests, the desk, sending in. Done when the safety test messages, typed by hand into the live machine, are all held, and an ordinary one waits for Clive.

## For the next leg (handover)
- THE LIST is `tools/library/spec.py`. After any change run `python -I -X utf8 tools/library/build.py` (it reads Clive's list from `../qrious-wish-machine/tools/shelf/qt_videos.json`), then `node tools/gate/test.js --write-results`, then `bash tools/check.sh`. The builder writes the machine's list, the picks list, the plain list on the page and `tools/library/waiting.json`. Bump `library.js?v=` in `public/index.html`.
- WHEN CLIVE SAYS YES TO A SONG: put his words in `DECISIONS.md`, then in `spec.py` add `on=True, yes='the date'` to that song. The builder refuses a song that is on, needs listening, and has no yes. A no takes the song out of `PICKS` and names it in `LEFT_OUT`. A song keeps its number in the picks list, so never reorder `PICKS`: add new songs at the end of their card only if you accept the numbers after it moving, and say so.
- THE SERVER'S TEST uses Hold On (`n7jsWZmHhcM`) and expects at least 8 songs (`tools/gate/server-test.php`). Keep that song on. If Clive moves it to The Moon it becomes Dark: change the test's song to another that is on.
- AFTER A CHANGE TO THE SONG LIST the gate's results page goes stale: run `node tools/gate/test.js --write-results` and say what changed.
- TO OPEN THE SERVER (leg 4, not before): take `public/api/.htaccess` away AND turn `send`, `server` and `feed` on in `public/switches.js` in the same save. The quick round fails if they disagree. Then put the slot's words back ("THE SLOT IS OPEN"; the `send-off` line says "needs scripts"), and the two How it works lines that say it opens soon.
- A NICKNAME THAT PRETENDS TO BE REN. The gate's reserved names stop a card being signed "The Department" or "Clive". Nothing yet stops one being signed "Ren". Leg 4 ADDS that to the gate (adding is allowed; look at how reserved names are matched first, so "Karen" and "Lauren" still pass), with tests.
- TICKET REFERENCES begin QF and the database file keeps Qrious Fruity's name (`public/api/lib.php`). Leg 4 decides whether either changes, before the first real submission.
- THE FILES ARE ASKED FOR WITH `?v=` numbers, as in Qrious Fruity. Bump the number on any file a later leg changes.
- THE WEIGHT: the first load is 488 KB of 500.
- THE UPLOAD FOLDER comes only from the locked setting `FTP_FOLDER`. If Clive changes it, run "Check the upload login" and read its verdict before saving anything.
- THE LIVE LOOK: a tab in the browser pane that is not in front is paused (the reels never land). Bring it to the front first.
- TO TRY IT ON THIS COMPUTER: `php -S localhost:8774 -t public` from this folder (no server scripts are needed while they are shut).
- QRIOUS FRUITY'S OWN HANDOVER NOTES (its `STATUS.md`) list the events, the switches and what each file does. The storage names there begin `qf.`; here they begin `rtm.`.

## Waiting for Clive
- THE OLD COPY: the front shows the machine now, so delete the `machine` folder in 20i's file manager. Nothing in the machine uses it. Until then https://rentherapy.co.uk/machine/ shows an older copy.
- THE PICKS: 42 songs wait for your yes in `tools/library/PICKS.md`. Listen to each one first. Answer by number in the chat, a few at a time if you like: "Yes to 9 and 12. No to 20." A song with no answer does not play. Also there: say if Hold On should carry the heavy note.
- THE DESK'S LOCK: after leg 4, put your own lock on the `admin` folder at 20i. Never tell a session what it is.

## Cards (parked)
- Card 1, 2, 3: CLOSED in leg 1.
- Card 4: Qrious Fruity's leg 9 is still to come. What it changes after `be1ca5c` must be brought across by a brief.
- Card 5: the cleared night sky. Its code is in two folders on Clive's computer that differ, and is not on GitHub. Whether its database was kept at the host is not known. Nothing here depends on it.
- Card 6: nobody has listened to any of the 50 songs for this cabinet. The 8 that play are marked clean from the relay's knowledge, not from listening. The reasons in the picks list say where the relay knows only a title and Clive's tags.
- Card 7: with the server shut, the reaction keys, Like and the chart are on the page but nothing is counted. How it works says so. If leg 4 is far off, switch them off instead (`reactions`, `likes`, `chart` in `public/switches.js`).
- Card 8: not tried live: the card's Share, As a picture and Send a spin, the deck, the set of five, Less motion, a screen reader, the keyboard alone past Space to spin. They are Qrious Fruity's own code, unchanged but for the address. For leg 5's walk.

## Known issues
- The front of rentherapy.co.uk says "Forbidden" until the folder setting is typed again (see Waiting for Clive).
- A Moon or Lovers win plays a Sun, Star or Strength song until leg 3.
- The five preview pictures for shared cards still show the QRIOUS FRUITY sign alone, without the plate (leg 5).
- Qrious Fruity's own known issues come with the copy (its `STATUS.md`): a phone held on its side scrolls; no buzz on an iPhone; Paint swirl is the plain form.
