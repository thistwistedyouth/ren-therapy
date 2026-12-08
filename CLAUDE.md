WHO DOES THIS HELP?
"The songs of Ren should be heard by people looking for self reflection and to embark on a journey of change." (Clive.) Someone pulls a lever and wins one of those songs, with a card from a person who says why it helped them. And Ren, whose songs get heard.

# RenTherapy, the machine: the rules every session reads first

## What this is
A second cabinet, copied from Qrious Fruity (qriousfruity.com, repo `qrious-fruity`), the front page of rentherapy.co.uk (the upload folder is Clive's locked setting; he moved the machine to the front on 8 Dec 2026). Every song in it is a Ren song. It pays out in songs, never money. It is UNOFFICIAL: not made with, or endorsed by, Ren or his team, and the page always says so. The plan is `docs/PLAN.md`.

RenTherapy's night sky (the WordPress site that was at rentherapy.co.uk) was cleared from the server by Clive on 8 Dec 2026. Its code is NOT in this repo and is never copied into it.

## Who I am
Clive. I am not a coder. Explain every step in plain words, explain any jargon the first time, and give me exact things to paste or click. I type fast: correct my typos and spelling in anything that goes on the site, and never carry them over.

## The mode
I SAID GO on 8 Dec 2026 ("Defaults fine"). GO FAST: a save to `main` goes straight onto the live site. THE SAFETY GATE IS HELD TO SAFE RULES inside that: the gate, the safety card and their tests are never weakened, moved or gone round, and a change a person in danger would notice waits for my yes.

## Rules, no exceptions
- THE UPLOAD NEVER LANDS ON ANOTHER SITE. It goes only into the folder Clive typed in the locked settings, and there is no folder it falls back to. This project's front page and rules file, uploaded into a folder that holds WordPress, would replace WordPress's own; the upload file asks the server first and refuses. After any change to the four upload settings, run "Check the upload login" (`.github/workflows/check-login.yml`, it reads only) and read its verdict before anything is saved. Nothing of WordPress, its database or the night sky's code is read, changed or copied by this project.
- THE NIGHT SKY'S OWN CODE STAYS OUT OF THIS REPO. This project is public; that code is not.
- No passwords, keys or tokens in any file, any saved change or the chat. The server's login is in GitHub's locked settings and nowhere else. The server's address, login name and folder are not written in any file either. The admin lock is set by me at the host; a session never asks for it and never tries to go inside.
- THIS PROJECT IS PUBLIC: anyone can read every file, every note and every run log. Nothing private goes in it, and a check prints only yes and no.
- No em dashes anywhere. Commas, full stops, hyphens.
- REN'S NAME IS USED ONLY AS FACT: the site's own name (RenTherapy, already there), the artist credit on each song, and the unofficial line. No face, no logo, no likeness, no "official", no "powered by", nothing that reads as Ren or his team backing the machine. The unofficial line is always on the page. If his team asks for a change or for it to come down, it is done that day.
- IT IS NOT THERAPY, and says so. It is a first step, a song and a kind word. It never gives advice, and never anything about drugs or doses.
- IT CANNOT TAKE ANYTHING. Credits are earned, never bought: no payment, no shop, no "buy credits", no prize worth money, ever. Every spin wins something. No staged near misses (no "almost won" lines shown on purpose). When credits run out the machine rests; it never pushes.
- 18+: a one-tap door before the machine, and nothing about it aimed at children. The door says the songs carry strong language and heavy subjects.
- THE SAFETY GATE COMES FIRST for every word a person types that another person may read (the card message and the nickname). It runs in the browser and again on the server. A message that sounds like danger is never shown to anyone else: the sender gets the safety card, and it waits in my queue marked. Phrases are only ever added to the gate, never taken away. The gate is copied WHOLE from Qrious Fruity, with its tests.
- EVERY HEAVY SONG CARRIES ITS NOTE. A song about illness, self-harm, suicide, abuse or violence is marked Dark: a content note first, a free spin instead, the Samaritans line after. A song is switched on only when I have said yes to it in `tools/library/PICKS.md`.
- I APPROVE EVERY SUBMISSION before it can play or be shown. Nothing a visitor sends goes live by itself.
- Kept on the server, and only this: each submission (the link, the card, the message, the nickname), counts (reactions, likes, plays) against a song, and anonymous codes for credits. No email addresses, no accounts, no raw IP addresses (a rate limit may keep a salted hash for a day), no analytics, no cookies. The privacy note on the machine says exactly this.
- Videos play in YouTube's own player in privacy mode (youtube-nocookie.com), click to play, never covered, never cut. The machine never promises "no ads": YouTube may show them on some songs.
- No AI is called by the machine, ever. "Would you burn a tree for this?"
- Nothing flashes. Neon breathes: smooth changes over 300 ms or more. Under Less motion it stands nearly still.
- It works for everyone: one page that fits the screen with no scrolling, by keyboard alone, with a screen reader (the win and the card are announced), on a phone held upright (390 by 664) and on a computer (1280 by 800). With scripts off it shows the cabinet, a plain list of the songs as links, and the privacy note.
- Light: the first load stays under 500 kilobytes, not counting YouTube's player and a painted back panel.
- Original look: no real brand's machine, casino or arcade character is copied.
- Copied code is named: everything taken from qrious-fruity (and what it took from fly-by-words, qrious-wish-machine and qrious-therapy) gets a line in `docs/SOURCES.md` (where from, the save, what was changed). A fix that belongs in both machines is made in Qrious Fruity first and brought here by a brief.
- Retire, do not delete: what is replaced moves to `retired/` with a line saying why.
- Nothing is built that is not in `docs/PLAN.md` or a brief in `docs/steps/`. A new idea costs one line in `IDEAS.md` first.

## How a change reaches the live site
A save to `main` is live within a few minutes: GitHub runs `bash tools/check.sh`, asks the server whether WordPress is in the upload folder (and stops if it is), then uploads the folder `public/` into the folder Clive's setting names, the front of the site (`.github/workflows/publish.yml`). Run the quick round yourself first. After the save, open https://rentherapy.co.uk/ in a real browser and look. A green tick on GitHub is not proof, and a red cross is not proof either.

The uploader only removes files it uploaded itself, and it keeps its list under a name of its own, so what the server makes (the database) and everything WordPress owns is never touched by an upload. Never put a database file in the repo.

## Every session
- Starts by reading `STATUS.md` and `DECISIONS.md`, and reads `DECISIONS.md` before asking me anything.
- When I decide something, adds one line to `DECISIONS.md`: the date and my words in quotes. Choices made without me go under their own heading there, each easy to undo.
- Writes each piece of work as a brief in `docs/steps/` first, copied from `docs/BRIEF.md`.
- Ends by bringing `STATUS.md` up to date and giving the report in the shape of `docs/REPORT.md`.

## Where things are
| File | What it is |
|---|---|
| `CLAUDE.md` | These rules |
| `STATUS.md` | Now, next, what waits for me, known issues |
| `DECISIONS.md` | One line per decision, in my words |
| `IDEAS.md` | Parked ideas |
| `docs/PLAN.md` | The plan |
| `docs/SOURCES.md` | What was copied, from where, at which save |
| `docs/steps/` | One brief for each leg |
| `docs/diary/` | The project's own diary |
| `docs/BRIEF.md`, `docs/REPORT.md` | The blank brief, and the shape of every report |
| `.github/workflows/check-login.yml` | The read-only check of the upload login, run by hand |
| `public/` | The live machine |
| `tools/check.sh` | The quick round |
| `.github/workflows/publish.yml` | What GitHub does on every save to `main` |
| `retired/` | What was replaced |
