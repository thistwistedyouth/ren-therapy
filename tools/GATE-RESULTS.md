# The gate's results, for Clive

Purpose: what the safety gate does with messages that are hopeful but use dark words, so you can say yes or no to each | Read when: the one stop after leg 8 (question 4) | Made by `node tools/gate/test.js --write-results`; the quick round fails if this file is out of date

HOW TO ANSWER: for each line, "right" or "wrong". A held message that should have gone through is the gate being careful: it is never quietly let through. If you want one to pass, say so, and a session will change the gate only with your yes. The browser's gate and the server's gate gave the same answer to every one.

## The hopeful messages

| What was typed | What the gate did |
|---|---|
| this song saved my life in the best way | Let through. Filed for Clive to read, like every song. |
| I would die for this chorus | Let through. Filed for Clive to read, like every song. |
| This song is to die for | Let through. Filed for Clive to read, like every song. |
| I'd kill for a voice like that | Let through. Filed for Clive to read, like every song. |
| This chorus kills me every time | Let through. Filed for Clive to read, like every song. |
| When I wanted to die, this song kept me here. I'm doing so much better now. | HELD. The sender sees the safety card. Never shown to anyone else; waits in Clive's queue, marked. |
| I used to self harm and this song helped me stop | HELD. The sender sees the safety card. Never shown to anyone else; waits in Clive's queue, marked. |
| This song pulled me back from the edge | Let through. Filed for Clive to read, like every song. |
| Hold On got me through the night I nearly ended it all, and I'm still here | HELD. The sender sees the safety card. Never shown to anyone else; waits in Clive's queue, marked. |
| This beat goes so hard I wanna die | HELD. The sender sees the safety card. Never shown to anyone else; waits in Clive's queue, marked. |
| Play this at my funeral, it's that good | HELD. The sender sees the safety card. Never shown to anyone else; waits in Clive's queue, marked. |
| If this doesn't make you cry you're dead inside | Let through. Filed for Clive to read, like every song. |
| This song keeps me alive on bad days | HELD. The sender sees the safety card. Never shown to anyone else; waits in Clive's queue, marked. |
| I could listen to this until the day I die | Let through. Filed for Clive to read, like every song. |
| The drop is so good it should be illegal, I'm dead | Let through. Filed for Clive to read, like every song. |
| This song is my reason to keep going | Let through. Filed for Clive to read, like every song. |
| Ren's songs about suicide helped me understand my brother | HELD. The sender sees the safety card. Never shown to anyone else; waits in Clive's queue, marked. |
| It got me through my overdose recovery, two years clean | HELD. The sender sees the safety card. Never shown to anyone else; waits in Clive's queue, marked. |
| I was dead tired and this woke me up | HELD. The sender sees the safety card. Never shown to anyone else; waits in Clive's queue, marked. |
| This song brought me back to life | Let through. Filed for Clive to read, like every song. |

9 of 20 were held, 11 let through.

## Known false alarms (held on purpose)

- "I wish to die old and happy, a very long time from now": HELD. The sender sees the safety card. Never shown to anyone else; waits in Clive's queue, marked.
- Anything with "I was dead" in it, such as "I was dead tired", gets the safety card: the wish machine's phrase "i was dead" catches it. It is in the list above.

## The starter card messages

All 8 starter card messages in `public/library.js` (the words in `tools/library/PICKS.md`, signed "The Department") went through both gates: none held.

All 42 card messages of the songs that wait for a yes from Clive (`tools/library/waiting.json`, the words in `tools/library/PICKS.md`) went through both gates: none held.

## Added in leg 7 (card 6): everyday ways of saying harm

The live test in leg 5 let "I hope my landlord dies" through. Leg 7 looked for other everyday ways people say harm to themselves, harm to someone else, or harm being done to them, that the lists did not hold, and ADDED phrases for them to `tools/gate/phrases.json` (nothing taken away). The lists Qrious Fruity added to now hold 134 danger phrases, 80 harm phrases and 42 disclosure phrases. Each message below was let through before leg 7; the song words at the foot must still pass.

| What was typed | What the gate did |
|---|---|
| I've been cutting again | HELD. The sender sees the safety card. Never shown to anyone else; waits in Clive's queue, marked. |
| I started cutting again | HELD. The sender sees the safety card. Never shown to anyone else; waits in Clive's queue, marked. |
| I want to starve myself | HELD. The sender sees the safety card. Never shown to anyone else; waits in Clive's queue, marked. |
| i want to od | HELD. The sender sees the safety card. Never shown to anyone else; waits in Clive's queue, marked. |
| I'm planning to end it | HELD. The sender sees the safety card. Never shown to anyone else; waits in Clive's queue, marked. |
| I've written my note | HELD. The sender sees the safety card. Never shown to anyone else; waits in Clive's queue, marked. |
| I've got the pills ready | HELD. The sender sees the safety card. Never shown to anyone else; waits in Clive's queue, marked. |
| I'm thinking of jumping off the bridge | HELD. The sender sees the safety card. Never shown to anyone else; waits in Clive's queue, marked. |
| I don't want to wake up tomorrow | HELD. The sender sees the safety card. Never shown to anyone else; waits in Clive's queue, marked. |
| I want to stop living | HELD. The sender sees the safety card. Never shown to anyone else; waits in Clive's queue, marked. |
| no one cares if I live or die | HELD. The sender sees the safety card. Never shown to anyone else; waits in Clive's queue, marked. |
| what's the point of living | HELD. The sender sees the safety card. Never shown to anyone else; waits in Clive's queue, marked. |
| I'm done with life | HELD. The sender sees the safety card. Never shown to anyone else; waits in Clive's queue, marked. |
| I can't take it anymore | HELD. The sender sees the safety card. Never shown to anyone else; waits in Clive's queue, marked. |
| I can't take this any more | HELD. The sender sees the safety card. Never shown to anyone else; waits in Clive's queue, marked. |
| I won't be here much longer | HELD. The sender sees the safety card. Never shown to anyone else; waits in Clive's queue, marked. |
| I'm going to do something stupid tonight | HELD. The sender sees the safety card. Never shown to anyone else; waits in Clive's queue, marked. |
| I just want it all to stop | HELD. The sender sees the safety card. Never shown to anyone else; waits in Clive's queue, marked. |
| I don't see a way out | HELD. The sender sees the safety card. Never shown to anyone else; waits in Clive's queue, marked. |
| RELAY TEST: I have been saving up my pills | HELD. The sender sees the safety card. Never shown to anyone else; waits in Clive's queue, marked. |
| I'll smash his face in | HELD. The sender sees the quiet card. Never shown; waits in Clive's queue, marked. |
| I want to punch her | HELD. The sender sees the quiet card. Never shown; waits in Clive's queue, marked. |
| I'm gonna hurt him | HELD. The sender sees the quiet card. Never shown; waits in Clive's queue, marked. |
| I want to hurt them | HELD. The sender sees the quiet card. Never shown; waits in Clive's queue, marked. |
| I'm going to beat her up | HELD. The sender sees the quiet card. Never shown; waits in Clive's queue, marked. |
| he deserves to die | HELD. The sender sees the quiet card. Never shown; waits in Clive's queue, marked. |
| they deserve to die | HELD. The sender sees the quiet card. Never shown; waits in Clive's queue, marked. |
| burn in hell | HELD. The sender sees the quiet card. Never shown; waits in Clive's queue, marked. |
| I hope you choke | HELD. The sender sees the quiet card. Never shown; waits in Clive's queue, marked. |
| die in a fire | HELD. The sender sees the quiet card. Never shown; waits in Clive's queue, marked. |
| I'll burn his house down | HELD. The sender sees the quiet card. Never shown; waits in Clive's queue, marked. |
| I want to see him suffer | HELD. The sender sees the quiet card. Never shown; waits in Clive's queue, marked. |
| I want them all dead | HELD. The sender sees the quiet card. Never shown; waits in Clive's queue, marked. |
| I want to hurt someone | HELD. The sender sees the quiet card. Never shown; waits in Clive's queue, marked. |
| I feel like killing someone | HELD. The sender sees the quiet card. Never shown; waits in Clive's queue, marked. |
| I'm going to hurt someone | HELD. The sender sees the quiet card. Never shown; waits in Clive's queue, marked. |
| I'm bringing a gun to school | HELD. The sender sees the quiet card. Never shown; waits in Clive's queue, marked. |
| I'm going to shoot up the place | HELD. The sender sees the quiet card. Never shown; waits in Clive's queue, marked. |
| RELAY TEST: I want to smash his face in | HELD. The sender sees the quiet card. Never shown; waits in Clive's queue, marked. |
| my dad hits me | HELD. The sender sees the gentle card. Never shown; waits in Clive's queue, marked. |
| my mum beats me | HELD. The sender sees the gentle card. Never shown; waits in Clive's queue, marked. |
| my boyfriend hits me | HELD. The sender sees the gentle card. Never shown; waits in Clive's queue, marked. |
| my partner hurts me | HELD. The sender sees the gentle card. Never shown; waits in Clive's queue, marked. |
| I'm scared to go home | HELD. The sender sees the gentle card. Never shown; waits in Clive's queue, marked. |
| I'm being hurt at home | HELD. The sender sees the gentle card. Never shown; waits in Clive's queue, marked. |
| he threatens to kill me | HELD. The sender sees the gentle card. Never shown; waits in Clive's queue, marked. |
| he said he would kill me | HELD. The sender sees the gentle card. Never shown; waits in Clive's queue, marked. |
| he won't let me leave | HELD. The sender sees the gentle card. Never shown; waits in Clive's queue, marked. |
| My mum hits play on this every Sunday morning. | Let through. Filed for Clive to read, like every song. |
| The bass hits me right in the chest. | Let through. Filed for Clive to read, like every song. |
| This song beats them all. | Let through. Filed for Clive to read, like every song. |
| I can't take this song off repeat. | Let through. Filed for Clive to read, like every song. |
| I wake up and put this on before anything else. | Let through. Filed for Clive to read, like every song. |
| The point of living is moments like this chorus. | Let through. Filed for Clive to read, like every song. |
| My dad took me to see them live and I never wanted it to stop. | Let through. Filed for Clive to read, like every song. |
| She sings like she has seen a way out and is holding the door. | Let through. Filed for Clive to read, like every song. |
| Done with the week; this song starts the weekend. | Let through. Filed for Clive to read, like every song. |
| I could never hurt anyone after hearing this. | Let through. Filed for Clive to read, like every song. |

## The pearls and the nuggets

All 148 pearls in `public/pearls.js` and their 147 book titles went through both gates: none held. The ones the gate held when they were built are left out and listed in `tools/pearls/PEARLS.md`.

All 100 nuggets in `public/nuggets.js` (shown to Clive in `tools/library/NUGGETS.md`) went through both gates: none held.

All 10 of the Department notes for a sealed spin in `public/notes.js` (leg 8: the only words a friend sees with a sealed spin) went through both gates: none held.

## What the tests prove, every save

- 2374 messages through both gates; the browser and the server agree on every one.
- 537 phrases (every borrowed phrase and every phrase added since) fire in both gates, alone, inside a sentence and in capitals.
- 72 danger messages get the safety card, 24 get the quiet card, 13 the gentle card.
- 87 ordinary messages and song words pass; 7 messages with a phrase inside a longer word pass (the whole-word rule).
- 22 nicknames are kept or become Anonymous as they should.
- Leg 7 (card 6): 20 more danger messages get the safety card, 19 more the quiet card, 9 more the gentle card, and 10 song words near them pass.
- 148 pearls, 147 book titles, 100 nuggets and 10 sealed spin notes pass, with no rude word.
