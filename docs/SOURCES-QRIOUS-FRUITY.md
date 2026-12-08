# Sources

Purpose: every piece of this project that was copied from somewhere else, so anyone can see where it came from | Read when: before copying anything, and add a line the moment you do

The rule (`CLAUDE.md`): anything taken from fly-by-words, qrious-wish-machine or qrious-therapy gets a line here: where from, the commit, what was changed. Anything taken from outside Clive's projects gets a line too, with its licence.

## Copied from Clive's other projects

| File here | Copied from (repo and path) | Commit | What was changed |
|---|---|---|---|
| `.github/scripts/ftp-seed-state.sh` | qrious-wish-machine, `.github/scripts/ftp-seed-state.sh` | copied 7 Dec 2026, before this table existed | The opening comment only |
| `public/fonts/inter-latin-wght.woff2` | twd-site-kit, `assets/fonts/inter-latin-wght-normal.woff2` | `83dfb27` | Renamed, nothing else |
| `retired/songs-standin.js` (the five stand-in songs, retired in leg 3) | qrious-wish-machine, `tools/shelf/qt_videos.json` (five entries: the YouTube IDs) | `e5aa778` | Titles and artists written out plainly; a card, a Dark flag and the jackpot mark added |
| `public/library.js` and `tools/library/PICKS.md` (the starter library, 39 songs) | qrious-wish-machine, `tools/shelf/qt_videos.json` (read by `tools/library/build.py`, not copied: the YouTube IDs and the sensitive marks) | `b1e576c` (the file's last change; repo at `e5aa778`) | Titles and artists written out plainly; genre, BPM, start, Dark, jackpot and a card message added by the relay (`tools/library/spec.py`) |
| The list of Clive's own Subject Zero songs in `tools/library/spec.py` (five of them) | qrious-wish-machine, `tools/shelf/build_spec.py` (its `SONGS` golden list) | `e5aa778` | Five picked, one per card; credited "Subject Zero" as there |
| `public/fx/backdrop-paint.js` (Paint swirl) | fly-by-words, `lyric-video-maker/assets/pieces/backdrop-paint.js` | `9653794` (the file's last change; repo at `882669c`) | Nothing. Without WebGL here it draws its own plain canvas form |
| `public/fx/backdrop-lasers.js` (Laser threads, The Star) | fly-by-words, `lyric-video-maker/assets/pieces/backdrop-lasers.js` | `9653794` (repo at `882669c`) | Nothing |
| `public/fx/backdrop-lissajous.js` (Lissajous, Strength) | fly-by-words, `lyric-video-maker/assets/pieces/backdrop-lissajous.js` | `9653794` (repo at `882669c`) | Nothing |
| `public/fx/backdrop-night.js` (Night sky, The Moon) | fly-by-words, `lyric-video-maker/assets/pieces/backdrop-night.js` | `5d35c01` (repo at `882669c`) | Nothing |
| `public/fx/backdrop-glass.js` (Stained glass, The Lovers) | fly-by-words, `lyric-video-maker/assets/pieces/backdrop-glass.js` | `a19b22b` (repo at `882669c`) | Nothing |
| `public/fx/mangle-kaleidoscope.js` (Kaleidoscope, over Strength) | fly-by-words, `lyric-video-maker/assets/pieces/mangle-kaleidoscope.js` | `986082c` (repo at `882669c`) | Nothing |
| `public/fx/words-ledticker.js` (the LED ticker, advisory and odds letters) | fly-by-words, `lyric-video-maker/assets/pieces/words-ledticker.js` | `6072047` (repo at `882669c`) | Nothing |
| `public/fx/words-neon.js` (Neon sign, the card's words) | fly-by-words, `lyric-video-maker/assets/pieces/words-neon.js` | `3c32784` (repo at `882669c`) | Nothing |
| `public/fx/exit-stars.js` (the win's star burst) | fly-by-words, `lyric-video-maker/assets/exits/stars.js` | `98c325c` (repo at `882669c`) | Renamed only |
| `public/fx/exit-dust.js` (the card turning to dust) | fly-by-words, `lyric-video-maker/assets/exits/dust.js` | `4530a42` (repo at `882669c`) | Renamed only |
| `public/gate.js` and `public/api/gate.php` (the safety gate, browser and server) and their phrases in `tools/gate/phrases.json` | qrious-wish-machine, `public/gate.js` | `b1e576c` (the file's last change; repo at `e5aa778`) | Every phrase list, the patterns, the harm pattern's gap words, `tidy()`, the whole-word rule and the order of the questions, unchanged. The phrases moved into one data file that `tools/gate/build.js` writes into both gates. Added here: this project's own phrases (the lists marked `_here`), invisible characters taken out before reading, words spelled out a letter at a time read joined up, the harm word "kys", and the nickname check (rude words, names that pretend to be the house). The PHP gate is the same logic written in PHP |
| The safety card, the quiet card and the gentle card in `public/send.js` | qrious-wish-machine, `public/booth.js` (`safetyCard`, `quietCard`, `gentleCard`) | `415312c` (the file's last change; repo at `e5aa778`) | "booth" made "machine" and "wish" made "message" in the quiet and gentle cards' headings and first lines. The wish machine's closing line ("it never left this screen") is not true here, so each card ends with a new line instead: "This machine is not a support service, and nobody here can reply. What you wrote will not go on a card or be shown to other players." (card 5, for Clive) |
| The danger, harm, disclosure, ordinary and grief test messages in `tools/gate/test.js` | qrious-wish-machine, `tools/safety-test.js` | `b1e576c` (repo at `e5aa778`) | Nothing; this project's own messages are added beside them |
| `public/fx/fx-confetti.js` (the confetti when a player reaches a song's hot moment) | fly-by-words, `lyric-video-maker/assets/pieces/fx-confetti.js` | `d351dba` (the file's last change; repo at `8dddaaa`) | Nothing |
| `public/fx/fx-hearts.js` (the hearts that rise from the love reaction) | fly-by-words, `lyric-video-maker/assets/pieces/fx-hearts.js` | `d351dba` (repo at `8dddaaa`) | Nothing |
| The spinning reaction words ("Oh Yeah!", "Let's Go!") in `public/style.css` (`sw-spin`) and the four core reactions with their words under them in `public/index.html` and `public/crowd.js` | qrious-therapy, `04 Page Shell.php` (the `qt-word-burst-spin` keyframes, about lines 5869 to 5893, and the reaction bar, about lines 2845 to 2910) | repo at `8cd5b88` | Keyframes renamed `sw-spin`, given this site's own timing and amber glow; a plain fade (`sw-fade`) added for Less motion. The bar's look and words copied as an idea, written new here; the counts come from this site's own `react.php` |
| `public/fx/lvm-lite.js` (the small stand-in for the lyric maker's `LVM`) | Written new for this site in leg 4, to the pieces' contract in fly-by-words `lyric-video-maker/assets/` (repo at `882669c`); no code copied | | Gives the pieces what they ask for (`LVM.util`, `LVM.piece`, `LVM.inPair`, `LVM.wordLit`, palettes) and no WebGL |
| `public/pearls.js` and `tools/pearls/PEARLS.md` (the pearls, 148 lines) | Clive's LineSwiper microbooks: each book's opening description, as listed in qrious-wish-machine `tools/shelf/ls_books.json` (read by `tools/pearls/build.py`, not copied whole), checked against lineswiper.com's own public list of published books (`/wp-json/wp/v2/microbook`) on 7 Dec 2026 | `b1e576c` (the file's last change; repo at `e5aa778`) | The first good sentence of each opening only, tidied (curly quotes made plain, dashes made commas); each kept with its book's title and link and credited "From <title>, a LineSwiper microbook. Read the whole thing." Books on abuse, trauma, addiction, depression, suicide, self-harm and mental health left out; the ones the gate holds left out and listed |

## From outside (open licences)

| File here | What it is | Where from | Licence |
|---|---|---|---|
| `public/fonts/inter-latin-wght.woff2` | Inter, the plain text | by Rasmus Andersson, via twd-site-kit (above) | SIL Open Font License 1.1 |
| `public/fonts/monoton-latin-400.woff2` | Monoton, the marquee's neon letters | by Vernon Adams, from Google Fonts, 7 Dec 2026 | SIL Open Font License 1.1 |
| `public/fonts/vt323-latin-400.woff2` | VT323, every LED display and the ticket | by Peter Hull, from Google Fonts, 7 Dec 2026 | SIL Open Font License 1.1 |
| `public/fonts/cinzel-latin-wght.woff2` | Cinzel, the tarot cards and the pearls | by Natanael Gama, from Google Fonts, 7 Dec 2026 | SIL Open Font License 1.1 |
| The letters in `public/og/*.png` (the five preview pictures) | Aileron Regular, the font that comes inside Pillow (`ImageFont.load_default`), used by `tools/og/draw.py` on this computer; the font file is not kept here, only the pictures | by Sora Sagano (dot colon), shipped with Pillow 10.1 and newer | CC0 1.0 (free for anything) |

The fonts are kept on this site and never fetched from Google by a visitor's browser (brief 01 says why).

## For leg 7: where the pearls can be read

Looked at on 7 Dec 2026, changed nothing.
- The `lineswiper` repo (private) holds the site's CODE, not the books: `mu-plugins/`, `snippets/` (93 saved modules), `tools/` (its deploy tool). The books' lines live in the WordPress database on lineswiper.com, in a field called `mb_raw`.
- The books can be read from the LIVE SITE, in the open, no login: each book's own page (for example `https://lineswiper.com/microbook/pick-your-side/`) carries its lines as plain text, one page of the book in each `mb-page` block. The list of books is `tools/shelf/ls_books.json` in qrious-wish-machine (572 books: link, title, tags, a one-line description, and `access` saying whether it is open to all).
- WordPress's own list (`/wp-json/wp/v2/microbook`) answers but gives no lines, so the builder reads the book pages.
- For the builder: take only books marked `access: true`, go gently (one page at a time, a pause between), and keep each pearl with its book's title and link.

What leg 7 found when it built them (7 Dec 2026): the book pages no longer carry their lines as plain text. `https://lineswiper.com/microbook/pick-your-side/` now hands every visitor on (302) to `https://lineswiper.com/?book=pick-your-side`, which loads the book by script with a one-time key. The builder does not go round that (no pretending to be a search engine, no borrowing the key). It uses each book's own opening (its description, as in `ls_books.json`) and asks the site's public list which books are still published. Card 10 in `docs/RELAY.md` asks Clive whether he wants pearls from deeper inside the books, read another way.
