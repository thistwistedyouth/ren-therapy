# The plan: RenTherapy, the machine

Purpose: what this machine is, how it differs from Qrious Fruity, and the order it is built in | Read when: every leg | Written: 8 Dec 2026 | Clive said go the same day: "Defaults fine. Have cleared site." The questions and their answers are in section 14.

## 1. What it is
A second cabinet. Qrious Fruity (qriousfruity.com) is a retro neon fruit machine that pays out in message-led songs, never money. This is that machine again, as the front page of rentherapy.co.uk, where every song is a Ren song.

Pull the lever, the reels land on a tarot card, the song plays in the cabinet's own screen, then the card pops out with a message from the person who sent that song in.

What Clive said (8 Dec 2026, typos corrected):
- "Can we turn Ren Therapy into a QriousFruit machine like Qrious Fruity?"
- "We have rentherapy.co.uk. I am just adding it to GitHub as a repository, and the FTP secrets."

Who it helps, in his words (4 Dec 2026): "The songs of Ren should be heard by people looking for self reflection and to embark on a journey of change."

Everything not written here is as in Qrious Fruity's own plan (`docs/PLAN.md` in the `qrious-fruity` repo). This plan says only what differs.

## 2. The promise (it cannot take anything)
The same as Qrious Fruity, word for word in its effect:
- Credits are earned, never bought. Nothing it pays out is worth money. Every spin wins a song.
- No staged near misses. The result is chosen first, honestly at random, and the reels show it.
- When credits run out the machine rests. It never pushes.
- A small real link to a gambling support service (GamCare) in the foot, because the machine borrows the look of gambling.

## 3. Where it lives, and what it never touches
- THE NIGHT SKY IS GONE FROM THE SERVER. rentherapy.co.uk was a WordPress site: a night sky of Ren's songs. Clive cleared it on 8 Dec 2026 ("Have cleared site"). The read-only check then found no WordPress in the folder the login opens in, and the front of the site answers "Forbidden", which is what an empty folder says.
- THE MACHINE IS THE FRONT PAGE: its address is rentherapy.co.uk. It began in a folder of its own, /machine/, while the night sky was still the front; Clive cleared the night sky and moved it on 8 Dec 2026 (question 3). Every address inside the machine is relative (it finds its own files from wherever it sits), so the move was one locked setting and no file changed.
- THE UPLOAD goes only into the folder in the locked setting. This project's front page and server rules file, uploaded into a folder that holds WordPress, would replace WordPress's own. So the upload file asks the server first and refuses, and a read-only check (`.github/workflows/check-login.yml`) is run after any change to the upload settings, before any save.
- The night sky's own code is not in this repo and is not copied into it. This repo is public; that code is not.

## 4. Ren's name
RenTherapy is already unofficial: Clive describes it as "an unofficial night sky of the songs of Ren". The machine keeps to that, and is stricter because it wears the look of gambling.
- Ren's name appears only as fact: the site's own name, the artist credit on each song, and the unofficial line.
- No face, no logo, no likeness, no "official", no "powered by".
- THE UNOFFICIAL LINE is on the 18+ door and in the foot, always: "Unofficial. Not made with, or endorsed by, Ren or his team. Every song plays from YouTube's own player."
- The gold symbol on the reels is a gold record, as in Qrious Fruity. Never a face.
- The marquee keeps the cabinet's own name, QRIOUS FRUITY, with a plate under it: THE RENTHERAPY CABINET. UNOFFICIAL.
- If his team asks for a change, or for it to come down, it is done that day.
THE OPEN QUESTION is Clive's (section 14, question 1): build on, or ask Ren's team first.

## 5. It is not therapy
RenTherapy's own rule, kept: it is not a replacement for therapy. It is a first step, a song and a kind word. The door and the foot say so. The machine never gives advice. After a Dark song the Samaritans line shows, with "This machine is not a support service."

## 6. What is copied, and when
- The whole of Qrious Fruity's `public/` folder, its `tools/` and its upload file, at the save current when leg 1 runs (today that is `be1ca5c`). Every copied file is named in `docs/SOURCES.md`, and Qrious Fruity's own sources list comes with it.
- It is a COPY, not a link: nothing is loaded from qriousfruity.com.
- Qrious Fruity's leg 9 has not run yet. What it changes later is brought here by a brief. A fix that belongs in both machines is made there first.
- THE SAFETY GATE IS COPIED WHOLE, with its tests (`tools/gate/`), and the check that fails if a phrase is ever taken away.

## 7. What changes from Qrious Fruity
| Part | In Qrious Fruity | Here |
|---|---|---|
| The address | qriousfruity.com | rentherapy.co.uk |
| The songs | 39, many artists | 40 to 50, every one a Ren song (section 8) |
| The top prize | "JACKPOT: a Ren song" | "JACKPOT: a live session" (section 9) |
| The 18+ door | Adults; pays in songs | The same, plus: strong language, heavy subjects, unofficial, not therapy |
| Sending in | Any message-led song | Ren's songs (section 10) |
| The pearls from LineSwiper | On the curtains, the card, the glass | Left out of version one |
| The Department's nuggets | About 100 | The same list, read through for any line that does not fit |
| The share words and pictures | "Won at qriousfruity.com" | "Won at rentherapy.co.uk/machine" and five new preview pictures |
| What the device remembers | Names beginning `qf.` | Names beginning `rtm.`, its own |
| The server's database, the desk, the codes | Its own | Its own, new and empty, inside the machine's folder |
| The uploader's own list | `.qrious-fruity-uploaded.json` | `.ren-therapy-uploaded.json` |
| The privacy note | One site | The same promises, with this machine's name and address |
| The weight, the look, the reels, credits, reactions, hot moments, the Daily Draw, the deck, sending a spin, the set of five, the weekly chart, winter, the night shift | | Unchanged |

## 8. The cards and the songs
The same five tarot cards: The Sun (Happy), The Star (Truth), The Moon (Dark), The Lovers (Love), Strength (Fight).

- WHERE THE SONGS COME FROM: Clive's own list (`tools/shelf/qt_videos.json` in the `qrious-wish-machine` repo). It holds 51 Ren videos and 7 by The Big Push, his band. Six of the Ren videos are marked sensitive. Qrious Fruity already plays 15 songs Ren is credited on and 5 by The Big Push.
- A song Ren features on, or a Big Push song, is in, credited exactly as its own page credits it.
- STRONG LANGUAGE IS ALLOWED. Many of Ren's songs have it, and a Ren machine without those songs would not be one. The 18+ door says so.
- EVERY HEAVY SONG IS IN THE MOON, marked Dark: a content note first ("This one sits with something heavy. Play it, or spin again for free."), a free spin instead if they choose, the Samaritans line after. Heavy means illness, self-harm, suicide, abuse or violence.
- EVERY SONG IS OFF UNTIL CLIVE SAYS YES. The relay sorts the songs into cards and writes a reason for each in `tools/library/PICKS.md`. Qrious Fruity's relay left Hi Ren, Genesis, Jenny's Tale, the Money Game songs and the Inpatient songs out because it was not sure of the words; here they are listed, marked LISTEN FIRST, and stay off until Clive has listened and said yes. A song Clive has not answered does not play.
- If The Moon comes out much larger than the other cards, that is honest, and it is said in the picks list. How often the reels land on each card is not changed.
- Each song keeps what Qrious Fruity keeps: the YouTube ID, the title, the credit, the card, the speed, the start time, the Dark mark and a starter card message in the Department's voice, read by the gate.

## 9. The top prize
In Qrious Fruity three gold records pay "a Ren song". Here every song is one, so the top prize is something else.
- JACKPOT: A LIVE SESSION. A street session or a cover: Ren and The Big Push busking, and Ren's own covers.
- About one spin in forty, as now. Never a Dark song, so the top prize never opens on a content note.
- The gold record appears only in a jackpot, never just off the line. No teasing.

## 10. Sending a song in
As in Qrious Fruity: a YouTube link, a card, "Why does this one work for you? (This goes on the tarot card)", and a nickname. The show, the ticket and the credits are the same.
- The words ask for Ren's songs: "This cabinet plays Ren. Send one of his."
- The look-up shows the title and the channel, as now. A song that is not Ren's is thanked, earns its +2 like any other, and Clive rejects it at the desk. Nothing a visitor sends goes live by itself.
- The gate reads the message and the nickname in the browser and again on the server. Held messages get their card and nothing else.

## 11. Safety, and what is kept
- The gate, the three cards (safety, quiet, gentle), the desk and the daily limits are Qrious Fruity's, unchanged.
- The desk is at `/admin/`, refused to everyone until Clive puts his own lock on that folder at the host.
- Kept on the server, and only this: each submission (the link, the card, the message, the nickname), counts against a song, and anonymous codes for credits. No email addresses, no accounts, no raw IP addresses, no analytics, no cookies.
- No AI is called by the machine.

## 12. Not in version one
The pearls, artist pages, accounts, the night sky brought back, one shared engine for every machine. Each is a line in `IDEAS.md`.

## 13. The legs
Six legs, one stop after leg 5. Each writes its own brief in `docs/steps/` first.

| Leg | What | Done when |
|---|---|---|
| 1, DONE 8 Dec 2026 (brief 01, save `aeb2c63`, seen live at both sizes) | The bones: the quick round (`tools/check.sh`), the upload file with its own list name, a holding page, the server check | rentherapy.co.uk/machine/ shows the holding page, and the server check says whether PHP and SQLite are there |
| 2, DONE 8 Dec 2026 (brief 02, seen live at both sizes) | The copy: Qrious Fruity's machine with the names, words, addresses and storage names changed; sending in and the server switched off | The machine spins and plays at /machine/ at both sizes; nothing on the page says qriousfruity.com; every copied file is in `docs/SOURCES.md` |
| 3, DONE 8 Dec 2026 (brief 03, seen live at both sizes) | The library: every song a Ren song, sorted into the five cards, the Dark marks, the top prize pool, the picks list | `tools/library/PICKS.md` lists every song with a reason; only songs that need no listening play until Clive's yes |
| 4 | The server (SAFE): its own database, the gate whole with its tests, the desk, sending in | The safety test messages, typed by hand into the live machine, are all held; an ordinary one waits for Clive |
| 5 | The walk and the words: the door, the unofficial line, the privacy note, the share words and pictures, both sizes, keyboard, Less motion. THEN THE ONE STOP | Clive has the stop checklist |
| 6 | After Clive's reply: his changes, the songs he said yes to switched on, the last walk | The report and the closing diary entry |

A leg stops the run only for: anything that could let credits be bought; new words reaching other people without the safety gate; an upload folder that holds another site; a check that fails twice.

## 14. Questions for Clive
Each has a default, chosen so it is easy to undo. CLIVE'S ANSWER TO ALL NINE (8 Dec 2026): "Defaults fine." QUESTION 3 IS OPEN AGAIN, because he cleared the site in the same breath: with nothing at the front, should the machine be the front page?

1. REN'S NAME AND A GAMBLING LOOK. Build on as an unofficial machine (the default, with the rules in section 4), or ask Ren's team before anyone is told about it?
2. THE NAME ON THE MARQUEE. Default: QRIOUS FRUITY, with the plate THE RENTHERAPY CABINET. UNOFFICIAL. Or your own words.
3. THE ADDRESS. Default: rentherapy.co.uk/machine/. ANSWERED 8 Dec 2026: "Yes, the front page." The night sky it was to sit beside is cleared, Clive typed the folder setting again, and the machine is at rentherapy.co.uk.
4. STRONG LANGUAGE. Default: allowed, and the 18+ door says so.
5. THE HEAVY SONGS (Hi Ren, Genesis, Jenny's Tale, the Money Game songs, the Inpatient songs and the six marked sensitive). Default: listed, in The Moon with the note, and off until you have listened and said yes to each.
6. THE TOP PRIZE. Default: a live session. Or name your own.
7. SENDING IN. Default: Ren's songs only, by link, and you reject the rest at the desk.
8. THE PEARLS FROM LINESWIPER. Default: left out of version one.
9. WHEN TO COPY. Default: now, from Qrious Fruity as it stands, and bring leg 9's changes across after. Or wait for leg 9.
