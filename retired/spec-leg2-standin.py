# RETIRED on 8 Dec 2026 by leg 3 (docs/steps/03-the-library.md). This was Qrious Fruity's whole song list with the
# Ren cabinet's eight-song stand-in at its foot. The real list replaced it: tools/library/spec.py. Kept, not deleted.
#
# The picks for the starter library (docs/PLAN.md, section 10). build.py reads this.
# To change a song or its card message, change it here, then run the builder (build.py says how).
#
# Every song is from Clive's own Qrious Therapy list (qt_videos.json in qrious-wish-machine, tools/shelf/).
# genre: sun (happy), star (truth), moon (dark), lovers (love), strength (fight).
# bpm: ESTIMATED by the relay and rounded to the nearest 2. Not measured. Clive can correct it at the desk.
# start: seconds to skip at the start when they are dead air. 0 means start at the start.
# dark: a content note comes first ("This one sits with something heavy..."), and the Samaritans line after.
# jackpot: in the jackpot pool. In the Ren cabinet that is "JACKPOT: a live session": see the foot of this file.
# lang: 'clean' = no strong language to the relay's knowledge of the song;
#       'listen' = the relay is NOT SURE, so Clive should listen before saying yes.
#       Nobody could listen to any song while building this: the relay works from text, not sound.
# message: the starter card message, in the Department's voice, signed "The Department".
#       These are words other people will read. The safety gate arrives in leg 5, and leg 5 must run every one through it.
#       The line they hold: warm and deadpan, no promise of a real outcome, nothing heavy played for a joke.

SIGNED = "The Department"

PICKS = [
 # ---------------------------------------------------------------- THE SUN (happy)
 dict(id='VwtAjv04pt8', genre='sun', title='Be More Kind', artist='Frank Turner', bpm=96, start=0, lang='clean',
      reason="A gentle anthem with one instruction in its title. It was the Sun's stand-in in leg 2.",
      message="The Department has tested kindness under laboratory conditions. Findings: it spreads. Please handle with bare hands."),
 dict(id='phskp62LPVc', genre='sun', title='alive & well (gratitude mantra)', artist='Jhené Aiko', bpm=70, start=0, lang='clean',
      reason="A soft gratitude mantra. Happy in the quiet way.",
      message="Filed under gratitude. You are allowed to notice what is still working. The Department noticed it too."),
 dict(id='5vbA514eVDc', genre='sun', title='Praise You (Fatboy Slim cover)', artist='The Big Push', bpm=110, start=0, lang='clean',
      reason="A busking band's joyful cover. Ren plays in The Big Push, but this one is credited to the band.",
      message="For the part of you that kept going when nobody clapped. The Department is clapping. Quietly, but it counts."),
 dict(id='3e-P8pFFpiI', genre='sun', title='Mambo No. 5 (Lou Bega cover)', artist='The Big Push', bpm=174, start=0, lang='clean',
      reason="Pure daft joy, played in the street. A reminder that not every stimulus has to be deep.",
      message="Not every stimulus needs to be profound. Some only need your shoulders to move. Permission granted."),
 dict(id='EQAUupOFarw', genre='sun', title='Bongo Bong (Manu Chao cover)', artist='The Big Push', bpm=120, start=0, lang='clean',
      reason="A light, bouncing cover. Happy without trying too hard.",
      message="The Department's position on joy: it does not need a reason, and no form is required."),
 dict(id='CQCSDq7y_wM', genre='sun', title='Higher Ground (Stevie Wonder cover)', artist='The Big Push', bpm=126, start=0, lang='clean',
      reason="Stevie Wonder's song about keeping on, sung loud on a street corner.",
      message="Keep climbing at whatever pace your legs allow. The Department has no opinion on speed."),
 dict(id='1cuEZVqbJZg', genre='sun', title='Bare Foot on The Grass', artist='Subject Zero', bpm=100, start=0, lang='clean',
      reason="One of Clive's own Subject Zero songs, already on the Wish Machine's golden list (judged by its title there).",
      message="A prescription from the Department: one patch of grass, no shoes, no agenda. Repeat as needed."),
 dict(id='rV8U73JHs0Q', genre='sun', title='Life Is Funny', artist='Ren', bpm=92, start=0, lang='listen', jackpot=True,
      reason="Ren on the strange comedy of being alive. Lighter than most of his songs.",
      message="Life is funny. Not always the laughing kind of funny. The Department accepts both kinds."),

 # ---------------------------------------------------------------- THE STAR (truth)
 dict(id='914mbvJJIY0', genre='star', title='My favourite thing my therapist said', artist='Lucas Jones', bpm=80, start=0, lang='clean',
      reason="A short spoken poem rather than a song, but message-led to the bone. The Star's stand-in in leg 2.",
      message="Sometimes one sentence from the right person rearranges the furniture. Here is one the Department kept."),
 dict(id='ViSK1y5DQX4', genre='star', title='He Went to Paris', artist='Jimmy Buffett', bpm=86, start=0, lang='clean',
      reason="A whole life told in a few verses. A truth song without a sermon. (A fan's upload, not the label's.)",
      message="A whole life in a few minutes. The Department suggests asking which parts you would keep."),
 dict(id='Cjc9UJk2v6w', genre='star', title='Little Changes', artist='Frank Turner', bpm=150, start=0, lang='clean',
      reason="About how change really happens: small, and on purpose.",
      message="Large changes are mostly small ones standing on each other's shoulders. Start with the small one."),
 dict(id='pj6VSU2Xye4', genre='star', title='Englishman in New York (Sting cover)', artist='Ren and The Big Push', bpm=102, start=0, lang='clean', jackpot=True,
      reason="\"Be yourself, no matter what they say.\" A live street session from Ren's own channel.",
      message="The Department has checked the records. The position of you is still unfilled by anyone else."),
 dict(id='JwtEOp7pC1A', genre='star', title='Bittersweet Symphony (The Verve cover)', artist='Ren', bpm=86, start=0, lang='clean', jackpot=True,
      reason="Ren's take on a song about the treadmill and the wish to change.",
      message="Some truths arrive with strings attached, and a whole string section. Listen to both."),
 dict(id='7vV952XKJWg', genre='star', title='Important (The Way I Wrote It)', artist='Ian McConnell', bpm=90, start=0, lang='listen',
      reason="A songwriter's own version of his song, chosen for its plain, honest title.",
      message="Said plainly, the important things tend to stay said. The Department files this one under plain."),
 dict(id='TuwSUQJ08fE', genre='star', title='One Version', artist='Subject Zero', bpm=96, start=0, lang='clean',
      reason="One of Clive's own Subject Zero songs, already on the Wish Machine's golden list (judged by its title there).",
      message="There is always more than one version of the story. The Department suggests trying on the kinder one."),
 dict(id='u1qtyMPokZM', genre='star', title='So The Story Goes...', artist='Ren x The Skinner Brothers', bpm=98, start=0, lang='listen',
      reason="A story song about the tales we tell about ourselves.",
      message="Every story has a page where it looks like the end. The Department recommends checking the page number."),

 # ---------------------------------------------------------------- THE MOON (dark). Every Moon song carries the content note.
 dict(id='8AHCfZTRGiI', genre='moon', title='Hurt', artist='Johnny Cash', bpm=92, start=0, lang='clean', dark=True,
      reason="The best-known song about regret there is. It names self-harm in its first line, so it is Dark. The Moon's stand-in in leg 2.",
      message="Some songs do not fix anything. They sit beside you, and that is sometimes the bigger job."),
 dict(id='OXSkfTedVb0', genre='moon', title='Right Where It Belongs', artist='Nine Inch Nails', bpm=70, start=0, lang='clean', dark=True,
      reason="A quiet, unsettling song asking what is real. (A fan's upload, not the label's.)",
      message="A question worth asking slowly: what is real, and who decided? The Department will not rush you."),
 dict(id='32bdevGClD4', genre='moon', title='Falling to Pieces', artist='Faith No More', bpm=124, start=0, lang='clean', dark=True,
      reason="Coming apart, set to a band that sounds like it is holding itself together on purpose.",
      message="Coming apart is not the end of the shape you are. The Department keeps the pieces in a labelled box."),
 dict(id='MTn_bhTVr2U', genre='moon', title="Vincent's Tale (Starry Night)", artist='Ren', bpm=84, start=0, lang='listen', dark=True,
      reason="Van Gogh's last years as a story song. It ends with his death, so it is Dark, and kept out of the jackpot pool.",
      message="A painter who saw more colour than the world could hold. A heavy one. Take it gently, and breathe after."),
 dict(id='hCsQDY8A6og', genre='moon', title="It's Alright", artist='Ren', bpm=80, start=0, lang='listen', dark=True,
      reason="Ren on illness and being allowed to not be fine. Kept out of the jackpot pool because it carries the content note.",
      message="The Department's ruling: it is allowed to not be alright today. This song agrees."),
 dict(id='oh_LEefPGf0', genre='moon', title='How to Be Me', artist='Ren', bpm=76, start=0, lang='listen', dark=True,
      reason="Ren on living inside a long illness. Tagged medical trauma in Clive's list.",
      message="No manual was issued for being you. This is someone writing theirs by hand."),
 dict(id='6e4Abttm0Fs', genre='moon', title='Children Of The Moon', artist='Ren', bpm=90, start=0, lang='listen', dark=True,
      reason="For the outsiders. The title alone belongs on the Moon.",
      message="For everyone who feels more at home after dark. The Department keeps the lights low for you."),
 dict(id='MCvclnHI_Q8', genre='moon', title='Lost Dreams', artist='Subject Zero', bpm=84, start=0, lang='clean', dark=True,
      reason="One of Clive's own Subject Zero songs, already on the Wish Machine's golden list (judged by its title there).",
      message="Lost property: dreams. Unclaimed items are kept indefinitely. Nothing here gets thrown away."),

 # ---------------------------------------------------------------- THE LOVERS (love)
 dict(id='2cj6cuaFfpA', genre='lovers', title='The Bird Song', artist='Noah Floersch', bpm=80, start=0, lang='clean',
      reason="\"She was a bird, I was an arrow.\" A tender love song. The Lovers' stand-in in leg 2. (A lyric channel's upload.)",
      message="Love is often a question of aim. The Department does not judge your aim, only your sincerity."),
 dict(id='NOG3eus4ZSo', genre='lovers', title='Tonight, Tonight', artist='The Smashing Pumpkins', bpm=78, start=0, lang='clean',
      reason="\"Believe in me as I believe in you.\" Love as faith in someone.",
      message="Believe in someone the way you would like to be believed in. Tonight is a fine time to start."),
 dict(id='vDgyJbc66tI', genre='lovers', title='Astral Weeks', artist='Van Morrison', bpm=104, start=0, lang='clean',
      reason="A love song the size of the sky. Sent in by Alex on the Qrious Therapy list.",
      message="Some love songs are maps. This one is the whole sky. Take your time reading it."),
 dict(id='h4x-qbRs5Jc', genre='lovers', title='What Does Your Love Look Like?', artist='Token and Ren', bpm=88, start=0, lang='listen',
      reason="Two rappers asking the question in the title. Ren features, so it stays out of the jackpot pool.",
      message="A question the Department asks without a form: what does your love look like? There are no wrong drawings."),
 dict(id='7KejhE8xQHg', genre='lovers', title='Love Music, Pt. 1', artist='Ren', bpm=90, start=0, lang='listen', jackpot=True,
      reason="A love letter to music itself, the thing this whole machine runs on.",
      message="Love comes in many formats. This one is addressed to music itself. The Department understands completely."),
 dict(id='XAvFmlLtCA4', genre='lovers', title='Love Music, Pt. 2', artist='Ren', bpm=94, start=0, lang='listen', jackpot=True,
      reason="The love letter continues. Tagged hope in Clive's list.",
      message="Part two of a love letter. The Department encourages sequels when the first one was honest."),
 dict(id='jmOdhbC6BZc', genre='lovers', title='What Went Wrong', artist='Ren and Sam Tompkins', bpm=82, start=0, lang='listen', jackpot=True,
      reason="Love that ended without an answer, sung by two friends.",
      message="Love does not always end with an answer. Sometimes it ends with a better question. Both are allowed."),
 dict(id='L1DEwMi9aJE', genre='lovers', title='Your Divinity', artist='Subject Zero', bpm=88, start=0, lang='clean',
      reason="One of Clive's own Subject Zero songs, already on the Wish Machine's golden list for love (judged by its title there).",
      message="Somewhere in you is something that never needed fixing. The Department has it on file."),

 # ---------------------------------------------------------------- STRENGTH (fight)
 dict(id='pAoao9FkHwE', genre='strength', title='Stand Tall', artist='Dirty Heads', bpm=88, start=0, lang='clean',
      reason="An easy, warm song about getting back up.",
      message="A posture note from the Department: shoulders back, chin up, heart exactly where it is."),
 dict(id='ApQ4iO72yBU', genre='strength', title="They Can't Kill Us All", artist='Tom Morello', bpm=96, start=0, lang='listen',
      reason="A defiant lyric video from a guitarist who has spent his life on the side of the many.",
      message="Some songs are a crowd you can carry in your pocket. This one is loud about it."),
 dict(id='azAD9KE9HKE', genre='strength', title='War Pigs (Black Sabbath cover)', artist='The Big Push', bpm=92, start=0, lang='clean',
      reason="A protest song from 1970, still asking who sends whom to fight, played in the street.",
      message="A song from long ago that still asks who sends whom to fight. Questions this good do not expire."),
 dict(id='n7jsWZmHhcM', genre='strength', title='Hold On', artist='Ren', bpm=76, start=0, lang='clean', jackpot=True,
      reason="Ren on holding on through illness. The jackpot's stand-in in leg 2.",
      message="A song for the days when holding on is the whole job. The Department counts that as a full shift."),
 dict(id='6_hnhVDtzTY', genre='strength', title='Power', artist='Ren', bpm=96, start=0, lang='listen', jackpot=True,
      reason="Ren on where power really sits. Tagged hope in Clive's list.",
      message="Power is not always loud. Sometimes it is simply declining to be smaller than you are."),
 dict(id='XjN7TZh-UY0', genre='strength', title='Down On The Beat', artist='Ren featuring Viktus', bpm=100, start=0, lang='listen',
      reason="Finding your feet by finding the beat. Tagged hope in Clive's list.",
      message="When everything else is off tempo, find the beat and stand on it. The Department supplies the beat."),
 dict(id='g7CUDJ-PfhA', genre='strength', title='Stronger', artist='Subject Zero', bpm=110, start=0, lang='clean',
      reason="One of Clive's own Subject Zero songs, already on the Wish Machine's golden list (judged by its title there).",
      message="Stronger does not mean unbroken. It means mended in a way that shows. The Department likes the seams."),
]

# Looked at and left out, with the reason, so Clive can see what was passed over (PICKS.md lists them).
LEFT_OUT = [
 ('Anything marked sensitive in Clive\'s list', 'Sick Boi, Seven Sins, Slaughter House, Murderer, Animal Flow, End of The World, Red Right Hand, Fishy Brain Chip, and two comedy clips'),
 ('Strong language, known or in the title', 'Nobody Speak (DJ Shadow), Kujo Beat Down, Hurt (the Nine Inch Nails original), the Chris Webby solo songs, Subject Zero songs with swearing in the title'),
 ('Drugs in the title or the subject', 'Diazepam, Drug Ballad, Marching Powder, In My Baggie, I Feel Fantastic, Baggage, The Almighty Addiction'),
 ('Not sure enough of the words, so left for a later pick', 'the Inpatient songs (Ren x Chris Webby), Hi Ren, Genesis, Jenny\'s Tale, the Money Game songs, Sad (Bo Burnham), Depression (Dax)'),
 ('Talks, interviews and documentaries, not songs', 'Gabor Mate, Alan Watts, Peter Crone, TED talks, the ASYLUM documentary and others'),
 ('Spares that passed the YouTube check, for Clive to swap in', 'Ivy (Grace Petrie, live), Chemical Light (Josie Edwards), Love Music Part 3 and Part 4 (Ren), Ctrl Alt Delete (Ren x The Skinner Brothers), Universe On My Side, Don\'t Freak Out and Paralysis (Subject Zero)'),
]

# ---------------------------------------------------------------- THE REN CABINET, leg 2: A STAND-IN
# The list above is Qrious Fruity's, kept whole so nothing is lost. This cabinet plays only Ren and The Big Push,
# and until Clive has said yes to a song it plays only what needs no listening first: the songs above that are
# theirs, marked clean and not Dark. Eight of them. Leg 3 writes the real list and takes this stand-in away.
# The top prize here is a live session: a street session or a cover. Never a Dark song.
STANDIN = True
_KEEP = ['5vbA514eVDc', '3e-P8pFFpiI', 'EQAUupOFarw', 'CQCSDq7y_wM', 'pj6VSU2Xye4', 'JwtEOp7pC1A', 'azAD9KE9HKE', 'n7jsWZmHhcM']
_LIVE = ['5vbA514eVDc', '3e-P8pFFpiI', 'EQAUupOFarw', 'CQCSDq7y_wM', 'pj6VSU2Xye4', 'JwtEOp7pC1A', 'azAD9KE9HKE']
PICKS = [dict(p, jackpot=(p['id'] in _LIVE)) for p in PICKS if p['id'] in _KEEP]
assert len(PICKS) == len(_KEEP) and all(p['lang'] == 'clean' and not p.get('dark') for p in PICKS)
