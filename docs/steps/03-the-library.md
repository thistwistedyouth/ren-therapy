WHO DOES THIS HELP?
Clive, who gets one list of every Ren song with a yes or no beside it, and the person at the machine, who only ever meets a song Clive has said yes to or one that needed no listening first.

# Brief 03: the library

Leg 3 of six (`docs/PLAN.md`, section 13). Written 8 Dec 2026.

## What I asked
"Yes, leg 3." (8 Dec 2026, asked whether to start the real Ren song list.)
The rules for it are the plan's sections 8 and 9, which he said "Defaults fine" to the same day.

## What to build
1. THE REAL LIST in `tools/library/spec.py`: 40 to 50 songs, every one by Ren or The Big Push or with Ren credited, from Clive's own list. Each has its card, a reason, a speed, a starter card message in the Department's voice, the Dark mark where it is heavy, and the live session mark where it is a street session or a cover. The stand-in goes to `retired/`.
2. AN ON MARK. A song is in the picks list from the start, but it is in the machine only when it is on. On means: it needs no listening first (marked clean, not Dark, not marked sensitive in Clive's list), or Clive has said yes to it, with the date. The builder refuses anything else.
3. THE PICKS LIST, `tools/library/PICKS.md`, made by the builder: what plays now, then what waits for Clive's yes, numbered, with the reason, the card message and the marks (LISTEN FIRST, DARK, SENSITIVE IN YOUR LIST, LIVE SESSION).
4. THE GATE READS THE WAITING CARDS TOO. The card messages of songs that are not on yet are run through both gates on every save, so a yes never switches on words the gate has not read.

## Not in this brief
- Switching on any song that needs listening first. That is Clive's yes, song by song.
- The gate itself: not one phrase, rule or card is changed. A test is added, none is taken away.
- The server, the desk, sending in (leg 4). The share pictures and the last walk of the words (leg 5).
- How often the reels land on each card. It is not changed, however large The Moon's list is.

## Done when
- `tools/library/PICKS.md` lists every song with a reason, and says plainly which play now and which wait.
- The machine at https://rentherapy.co.uk/ plays only songs that need no listening, at 390 by 664 and at 1280 by 800.
- The checks pass, STATUS.md is up to date and the report is written.

## I decided for you
- FIFTY SONGS, the top of the plan's range, from the 59 of his in Clive's list. To undo: name a spare and it comes in, or say no to one and it goes.
- SIX OF THE TWELVE INPATIENT SONGS: the five his list has tags for, and End of The World, which it marks sensitive. The other six are named as spares.
- LEFT OUT, each named in the picks list with its reason: KUJO BEAT DOWN (aimed at one named person), Baggage (another artist's song, Ren a guest, about drugs), Heretic and Diazepam (the relay knows too little to place them), the Brighton Dome show (a whole concert), and four that are not songs or not his.
- THE MOON HOLDS 23. The plan names Hi Ren, Genesis, Jenny's Tale, the Money Game songs, the Inpatient songs and the six marked sensitive as heavy. Four were already Dark in Qrious Fruity (Vincent's Tale, It's Alright, How to Be Me, Children Of The Moon). Lost All Faith and The Hunger joined them because his tags say addiction, grief or illness. To undo: "31 goes in The Star".
- ONLY THE SAME EIGHT PLAY. No new song was switched on, because the relay cannot listen. To undo: a yes, by number.
- HOLD ON STAYS IN STRENGTH WITHOUT THE NOTE, as in Qrious Fruity. It touches illness and is a song of hope. Its reason in the picks list asks Clive. To undo: say so, and it moves to The Moon and waits for his yes.
- THE LIVE SESSION POOL: the seven that play, and two waiting (the Big Push medley, and Blind Eyed for Music Crowns).
- ANSWERS BY NUMBER, IN THE CHAT, and a song keeps its number whatever is switched on later.
- ONE TEST AND ONE CHECK ADDED: both gates read the waiting cards (`tools/gate/test.js`, `tools/library/waiting.json`), and the quick round fails if the machine's list and "Playing now" in the picks list differ. No gate phrase, rule or card changed.
- THE STAND-IN LIST went to `retired/spec-leg2-standin.py`.
