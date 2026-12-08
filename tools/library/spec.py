# The song list of the RenTherapy cabinet (docs/PLAN.md, sections 8 and 9; brief 03). build.py reads this.
# To change a song, its card or its card message, change it here, then run the builder (build.py says how).
#
# Every song is by Ren or The Big Push, or has Ren credited, and comes from Clive's own list
# (qt_videos.json in the qrious-wish-machine repo, tools/shelf/). The credit is the one the song's own page gives.
#
# genre: sun (happy), star (truth), moon (dark), lovers (love), strength (fight).
# bpm: ESTIMATED by the relay and rounded to the nearest 2. Not measured. Clive can correct it at the desk.
# start: seconds to skip at the start when they are dead air. 0 means start at the start.
# dark: a content note comes first ("This one sits with something heavy..."), and the Samaritans line after.
#       Heavy means illness, self-harm, suicide, abuse or violence. Every heavy song is in The Moon.
# jackpot: in the top prize pool, "JACKPOT: a live session": a street session or a cover. Never a Dark song.
# lang: 'clean' = no strong language to the relay's knowledge of the song;
#       'listen' = the relay is NOT SURE, so Clive listens before saying yes.
#       Nobody could listen to any song while building this: the relay works from text, not sound.
# on:   True = the machine plays it. EVERY SONG IS OFF UNTIL CLIVE SAYS YES, with one exception: a song that needs
#       no listening first (clean, not Dark, not marked sensitive in his list) may be on from the start.
# yes:  the date Clive said yes to the song, in his words in DECISIONS.md. A song that is 'listen', Dark or
#       sensitive can only be on with a yes. The builder refuses it otherwise.
# message: the starter card message, in the Department's voice, signed "The Department".
#       These are words other people will read. Both safety gates read every one on every save, on or off.
#       The line they hold: warm and deadpan, no promise of a real outcome, nothing heavy played for a joke.

SIGNED = "The Department"

PICKS = [
 # ---------------------------------------------------------------- THE SUN (happy)
 dict(id='5vbA514eVDc', genre='sun', title='Praise You (Fatboy Slim cover)', artist='The Big Push', bpm=110, start=0, lang='clean', jackpot=True, on=True,
      reason="A busking band's joyful cover. Ren plays in The Big Push; this one is credited to the band.",
      message="For the part of you that kept going when nobody clapped. The Department is clapping. Quietly, but it counts."),
 dict(id='3e-P8pFFpiI', genre='sun', title='Mambo No. 5 (Lou Bega cover)', artist='The Big Push', bpm=174, start=0, lang='clean', jackpot=True, on=True,
      reason="Pure daft joy, played in the street. A reminder that not every stimulus has to be deep.",
      message="Not every stimulus needs to be profound. Some only need your shoulders to move. Permission granted."),
 dict(id='EQAUupOFarw', genre='sun', title='Bongo Bong (Manu Chao cover)', artist='The Big Push', bpm=120, start=0, lang='clean', jackpot=True, on=True,
      reason="A light, bouncing cover. Happy without trying too hard.",
      message="The Department's position on joy: it does not need a reason, and no form is required."),
 dict(id='CQCSDq7y_wM', genre='sun', title='Higher Ground (Stevie Wonder cover)', artist='The Big Push', bpm=126, start=0, lang='clean', jackpot=True, on=True,
      reason="Stevie Wonder's song about keeping on, sung loud on a street corner.",
      message="Keep climbing at whatever pace your legs allow. The Department has no opinion on speed."),
 dict(id='uSeCuR51rek', genre='sun', title='I Shot the Sheriff / Road to Zion / Hip Hop (medley)', artist='The Big Push', bpm=96, start=0, lang='listen', jackpot=True,
      reason="Three songs run together on a pavement. The second and third are rap songs, and the relay is not sure of every word in them, so it waits for you.",
      message="Three songs in one sitting, played on a pavement. The Department admires anyone who will not pick just one."),
 dict(id='rV8U73JHs0Q', genre='sun', title='Life Is Funny', artist='Ren', bpm=92, start=0, lang='listen',
      reason="Ren on the strange comedy of being alive. Lighter than most of his songs. Tagged hope in your list.",
      message="Life is funny. Not always the laughing kind of funny. The Department accepts both kinds."),
 dict(id='mLvAGjhDssc', genre='sun', title='Losing It (FISHER Rap Version)', artist='Ren', bpm=126, start=0, lang='listen',
      reason="Ren rapping over a dance record, for the fun of it. Tagged hope in your list.",
      message="Sometimes the sensible response is to dance about it. The Department has no form for this, and is glad."),

 # ---------------------------------------------------------------- THE STAR (truth)
 dict(id='pj6VSU2Xye4', genre='star', title='Englishman in New York (Sting cover)', artist='Ren and The Big Push', bpm=102, start=0, lang='clean', jackpot=True, on=True,
      reason="\"Be yourself, no matter what they say.\" A live street session from Ren's own channel.",
      message="The Department has checked the records. The position of you is still unfilled by anyone else."),
 dict(id='JwtEOp7pC1A', genre='star', title='Bittersweet Symphony (The Verve cover)', artist='Ren', bpm=86, start=0, lang='clean', jackpot=True, on=True,
      reason="Ren's take on a song about the treadmill and the wish to change.",
      message="Some truths arrive with strings attached, and a whole string section. Listen to both."),
 dict(id='6z7ug3B_Sts', genre='star', title='Blind Eyed (M.C Sessions)', artist='Ren and Sam Tompkins', bpm=84, start=0, lang='listen', jackpot=True,
      reason="A live session for Music Crowns, two friends and a guitar. The title is about what people choose not to see. The relay is not sure of the words.",
      message="Some songs ask you to look at what is easier to walk past. The Department holds the door while you look."),
 dict(id='u1qtyMPokZM', genre='star', title='So The Story Goes...', artist='Ren x The Skinner Brothers', bpm=98, start=0, lang='listen',
      reason="A story song about the tales we tell about ourselves.",
      message="Every story has a page where it looks like the end. The Department recommends checking the page number."),
 dict(id='FmaBhsRfhIw', genre='star', title='Truth Or Dare', artist='Ren x The Skinner Brothers', bpm=120, start=0, lang='listen',
      reason="Judged from its title and your tags (hope, identity). The relay does not know the words.",
      message="Truth or dare. The Department recommends truth, said kindly, and a small dare afterwards."),
 dict(id='jrjp4Du0rEc', genre='star', title='What You Want', artist='Ren', bpm=100, start=0, lang='listen',
      reason="On giving people what they want, and what it costs to do it. Tagged hope and identity in your list.",
      message="A question worth sitting with: what do you want when nobody is watching? The Department will not peek at your answer."),
 dict(id='bbbjWEnC3Gc', genre='star', title='Dominoes', artist='Ren', bpm=90, start=0, lang='listen',
      reason="How one thing knocks into the next. Tagged systemic critique in your list. The relay is not sure of the words.",
      message="One thing leans on another, all the way down the line. The Department suggests noticing which piece is yours to steady."),
 dict(id='Uq3Z6D74dSA', genre='star', title='Money Ties', artist='Ren', bpm=88, start=0, lang='listen',
      reason="Judged from its title and your tags (identity). The relay does not know the words. If it is heavy, it belongs in The Moon: say so.",
      message="What ties you and what holds you up are not always the same rope. The Department suggests checking the knots."),

 # ---------------------------------------------------------------- THE MOON (dark). Every Moon song carries the content note.
 dict(id='MTn_bhTVr2U', genre='moon', title="Vincent's Tale (Starry Night)", artist='Ren', bpm=84, start=0, lang='listen', dark=True,
      reason="Van Gogh's last years as a story song. It ends with his death.",
      message="A painter who saw more colour than the world could hold. A heavy one. Take it gently, and breathe after."),
 dict(id='hCsQDY8A6og', genre='moon', title="It's Alright", artist='Ren', bpm=80, start=0, lang='listen', dark=True,
      reason="Ren on illness and being allowed to not be fine.",
      message="The Department's ruling: it is allowed to not be alright today. This song agrees."),
 dict(id='oh_LEefPGf0', genre='moon', title='How to Be Me', artist='Ren', bpm=76, start=0, lang='listen', dark=True,
      reason="Ren on living inside a long illness. Tagged medical trauma in your list.",
      message="No manual was issued for being you. This is someone writing theirs by hand."),
 dict(id='6e4Abttm0Fs', genre='moon', title='Children Of The Moon', artist='Ren', bpm=90, start=0, lang='listen', dark=True,
      reason="For the outsiders. The title alone belongs on the Moon.",
      message="For everyone who feels more at home after dark. The Department keeps the lights low for you."),
 dict(id='s_nc1IVoMxc', genre='moon', title='Hi Ren', artist='Ren', bpm=100, start=0, lang='listen', dark=True,
      reason="His best-known song: a man and the voice in his head, arguing, then the years of illness behind it. It has strong language.",
      message="Two voices in one head, arguing it out in the open. A heavy one. Plenty of people know that argument."),
 dict(id='YzsTdLIcbzU', genre='moon', title='Genesis', artist='Ren', bpm=90, start=0, lang='listen', dark=True,
      reason="Named in the plan as one to listen to first. The relay does not know the words well enough to say more.",
      message="A song about where a person begins. Heavy in places. Take it at your own pace."),
 dict(id='ZT4PtvgakLU', genre='moon', title="Jenny's Tale", artist='Ren', bpm=96, start=0, lang='listen', dark=True,
      reason="A story song about a young woman attacked on her way home. It is about violence, and it does not look away.",
      message="A story with no easy ending, told with care. It is heavy. Sit somewhere safe, and breathe after."),
 dict(id='0ivQwwgW4OY', genre='moon', title='Money Game', artist='Ren', bpm=96, start=0, lang='listen', dark=True,
      reason="On greed and who pays for it. In The Moon because the plan puts the Money Game songs there. It has strong language.",
      message="A hard look at who wins and who pays. It softens nothing. The Department suggests listening, then a walk."),
 dict(id='YonS9_QJbp8', genre='moon', title='Money Game Part 2', artist='Ren', bpm=96, start=0, lang='listen', dark=True,
      reason="The second part. Tagged systemic critique and hope in your list.",
      message="The second chapter of a hard story about greed. Heavy, and honest about it. Go gently."),
 dict(id='nyWbun_PbTc', genre='moon', title='Money Game Part 3', artist='Ren', bpm=96, start=0, lang='listen', dark=True,
      reason="The third part follows one man from birth to his death. To the relay's knowledge it ends with him taking his own life. Listen to the end before a yes.",
      message="The last chapter follows one life the whole way through. It is heavy. Take your time with it."),
 dict(id='hVuTGHClU_A', genre='moon', title='Lost All Faith', artist='Ren', bpm=84, start=0, lang='listen', dark=True,
      reason="Tagged addiction, grief and illness in your list.",
      message="For the days when belief has run low. This song does not argue with that. It keeps you company."),
 dict(id='1T_fLytBFM4', genre='moon', title='The Hunger', artist='Ren', bpm=92, start=0, lang='listen', dark=True,
      reason="On wanting more, and what the wanting does. Tagged addiction in your list.",
      message="On wanting more, and what the wanting costs. A heavy one. The Department has no advice, only a chair beside you."),
 dict(id='3Q6uCrpzbPY', genre='moon', title='Sick Boi', artist='Ren', bpm=100, start=0, lang='listen', dark=True,
      reason="MARKED SENSITIVE IN YOUR LIST. Written from inside a long illness, with the anger left in. It has strong language.",
      message="Written from inside a long illness, with the anger left in. Heavy and loud. You may turn it down."),
 dict(id='bXS2MF5XW60', genre='moon', title='Seven Sins', artist='Ren', bpm=94, start=0, lang='listen', dark=True,
      reason="MARKED SENSITIVE IN YOUR LIST. Tagged addiction there.",
      message="Seven of them, looked at without flinching. A heavy one. Nobody at the Department is keeping count of yours."),
 dict(id='hscHqw7CIFo', genre='moon', title='Murderer', artist='Ren', bpm=92, start=0, lang='listen', dark=True,
      reason="MARKED SENSITIVE IN YOUR LIST. Tagged inner critic and self-acceptance there.",
      message="A hard song about the harshest voice a person carries. Heavy. That voice is not the whole of you."),
 dict(id='F4mUnmFbVNg', genre='moon', title='Animal Flow', artist='Ren', bpm=120, start=0, lang='listen', dark=True,
      reason="MARKED SENSITIVE IN YOUR LIST. Fast and fierce. Tagged systemic critique there.",
      message="Fast, fierce and not gentle with anyone. A heavy one. Skip is free, and nobody will mind."),
 dict(id='_fTylzY3RsU', genre='moon', title='Slaughter House', artist='Ren featuring Kit', bpm=96, start=0, lang='listen', dark=True,
      reason="MARKED SENSITIVE IN YOUR LIST. The title says what kind of pictures it uses.",
      message="Dark pictures, sung plainly. This one is heavy. Play it only if today has room for it."),
 dict(id='O7ICrxgpmlI', genre='moon', title='End of The World', artist='Ren x Chris Webby', bpm=90, start=0, lang='listen', dark=True,
      reason="MARKED SENSITIVE IN YOUR LIST. From Inpatient, their record set on a hospital ward.",
      message="From a hospital ward, on a day that feels like too much. Heavy. Play it only if today has room for it."),
 dict(id='IImkLCKxAcs', genre='moon', title='Bad Company', artist='Ren x Chris Webby', bpm=92, start=0, lang='listen', dark=True,
      reason="From Inpatient. The relay knows the record's setting, a hospital ward, and not its words.",
      message="The company a mind keeps on a hard ward. A heavy one. You may choose gentler company afterwards."),
 dict(id='Hd19DLlHA7w', genre='moon', title='Caskets', artist='Ren x Chris Webby', bpm=86, start=0, lang='listen', dark=True,
      reason="From Inpatient. Tagged grief and hope in your list.",
      message="A song about what is carried after someone has gone. Heavy. No permit is needed for that here, and no deadline."),
 dict(id='6jPLEVrL4BI', genre='moon', title='Down The Road', artist='Ren x Chris Webby', bpm=88, start=0, lang='listen', dark=True,
      reason="From Inpatient. The relay knows the record's setting and not its words.",
      message="Looking further down the road from a hard place. Heavy in parts. The Department walks at your pace."),
 dict(id='7meWEiJEHeI', genre='moon', title='Madhouse', artist='Ren x Chris Webby', bpm=94, start=0, lang='listen', dark=True,
      reason="From Inpatient. Tagged grief, systemic critique and self-acceptance in your list.",
      message="On who gets called well and who gets called otherwise. A heavy one. The Department keeps no such list."),
 dict(id='7y4MUCCHFGY', genre='moon', title='Neurodivergent', artist='Ren x Chris Webby', bpm=96, start=0, lang='listen', dark=True,
      reason="From Inpatient. Tagged self-acceptance and institutionalisation in your list.",
      message="For minds built to a different drawing. Heavy in places. The Department thinks the drawing is fine."),

 # ---------------------------------------------------------------- THE LOVERS (love)
 dict(id='h4x-qbRs5Jc', genre='lovers', title='What Does Your Love Look Like?', artist='Token and Ren', bpm=88, start=0, lang='listen',
      reason="Two rappers asking the question in the title. It is Token's song, with Ren on it.",
      message="A question the Department asks without a form: what does your love look like? There are no wrong drawings."),
 dict(id='7KejhE8xQHg', genre='lovers', title='Love Music, Pt. 1', artist='Ren', bpm=90, start=0, lang='listen',
      reason="A love letter to music itself, the thing this whole machine runs on.",
      message="Love comes in many formats. This one is addressed to music itself. The Department understands completely."),
 dict(id='XAvFmlLtCA4', genre='lovers', title='Love Music, Pt. 2', artist='Ren', bpm=94, start=0, lang='listen',
      reason="The love letter continues. Tagged hope in your list.",
      message="Part two of a love letter. The Department encourages sequels when the first one was honest."),
 dict(id='OjElKx6q2Wc', genre='lovers', title='Love Music Part 3', artist='Ren', bpm=92, start=0, lang='listen',
      reason="The third part. Tagged hope in your list.",
      message="Part three. By now it is less a letter and more a correspondence. The Department files it under devotion."),
 dict(id='INheMTgUsuI', genre='lovers', title='Love Music, Part 4', artist='Ren', bpm=92, start=0, lang='listen',
      reason="The fourth part. Tagged hope in your list.",
      message="Part four of a love letter to music. Some loves keep finding more to say. Let this one say it."),
 dict(id='jmOdhbC6BZc', genre='lovers', title='What Went Wrong', artist='Ren and Sam Tompkins', bpm=82, start=0, lang='listen',
      reason="Love that ended without an answer, sung by two friends.",
      message="Love does not always end with an answer. Sometimes it ends with a better question. Both are allowed."),

 # ---------------------------------------------------------------- STRENGTH (fight)
 dict(id='azAD9KE9HKE', genre='strength', title='War Pigs (Black Sabbath cover)', artist='The Big Push', bpm=92, start=0, lang='clean', jackpot=True, on=True,
      reason="A protest song from 1970, still asking who sends whom to fight, played in the street.",
      message="A song from long ago that still asks who sends whom to fight. Questions this good do not expire."),
 dict(id='n7jsWZmHhcM', genre='strength', title='Hold On', artist='Ren', bpm=76, start=0, lang='clean', on=True,
      reason="Ren on holding on. It touches illness, and it is a song of hope: it plays in Qrious Fruity without the note. If you want the note on it, say so and it moves to The Moon.",
      message="A song for the days when holding on is the whole job. The Department counts that as a full shift."),
 dict(id='6_hnhVDtzTY', genre='strength', title='Power', artist='Ren', bpm=96, start=0, lang='listen',
      reason="Ren on where power really sits. Tagged hope in your list.",
      message="Power is not always loud. Sometimes it is simply declining to be smaller than you are."),
 dict(id='XjN7TZh-UY0', genre='strength', title='Down On The Beat', artist='Ren featuring Viktus', bpm=100, start=0, lang='listen',
      reason="Finding your feet by finding the beat. Tagged hope in your list.",
      message="When everything else is off tempo, find the beat and stand on it. The Department supplies the beat."),
 dict(id='X--PXyB1Zw0', genre='strength', title='Ctrl Alt Delete', artist='Ren x The Skinner Brothers', bpm=110, start=0, lang='listen',
      reason="Starting again. Tagged hope and identity in your list.",
      message="Starting again is not the same as starting from nothing. The Department keeps what you learned on file."),
 dict(id='tB-JGSdBerE', genre='strength', title='Illest Of Our Time', artist='Ren', bpm=96, start=0, lang='listen',
      reason="Ren at full confidence. A boast, and likely strong language with it.",
      message="Confidence, turned all the way up. The Department suggests borrowing a little and returning it when you are done."),
]

# Looked at and left out, with the reason, so Clive can see what was passed over (PICKS.md lists them).
LEFT_OUT = [
 ('Six more songs from Inpatient (Ren x Chris Webby), left as spares so the list stays at 50. Six from that record are in',
  'Mason Jar, Asylum, Dr Meyers, Silence, Lunatic Lullaby, Me and My Monster'),
 ('Two more spares the relay knows too little about to place', 'Heretic, Diazepam (a drug\'s name is its title)'),
 ('A song aimed at one named person, which is not what this machine is for', 'KUJO BEAT DOWN'),
 ('Another artist\'s own song with Ren as a guest, about drugs', 'Baggage (Chris Webby featuring Ren)'),
 ('A whole concert, not one song', 'The Big Push, Live at The Brighton Dome (full show)'),
 ('Not songs', 'ASYLUM, the documentary, and "What Really Happened to Ren" (a talk about him)'),
 ('Not by Ren', 'Ren Beat Down, both versions (Subject Zero, about him), and "Ren and Eminem, DEMONS", which YouTube says is not there'),
]
