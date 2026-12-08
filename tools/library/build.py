# The library builder of the RenTherapy cabinet (docs/PLAN.md sections 8 and 9; brief 03).
#
# Reads Clive's own video list (qt_videos.json, from the qrious-wish-machine repo, tools/shelf/),
# checks the picks in spec.py against it, asks YouTube's oEmbed whether each song exists and may be embedded,
# drops any that may not, and writes:
#   public/library.js          the songs the machine pays out: ONLY the ones that are on
#   tools/library/PICKS.md     every pick, on or waiting, with its reason and card message, for Clive's yes or no
#   tools/library/waiting.json the card messages of the songs that wait, so the gate tests read them too
#   public/index.html          the plain list of songs for visitors with scripts off (between its two markers)
#   tools/library/oembed.json  what YouTube answered, and when
#
# EVERY SONG IS OFF UNTIL CLIVE SAYS YES. A song may be on from the start only if it needs no listening first:
# marked clean, not Dark, and not marked sensitive in his list. Anything else needs yes='the date' in spec.py,
# and his words in DECISIONS.md. This file refuses to build otherwise.
#
# Run it from the top of this repo (nothing here is uploaded; only public/ goes to the live site):
#     python -I -X utf8 tools/library/build.py ../qrious-wish-machine/tools/shelf/qt_videos.json
# It asks YouTube only about songs it has not asked about before. Add --check to ask about every song again.
# Then run:  node tools/gate/test.js --write-results   and   bash tools/check.sh
import json, re, runpy, sys, time, urllib.error, urllib.request
from datetime import date
from pathlib import Path

HERE = Path(__file__).resolve().parent
ROOT = HERE.parent.parent
spec = runpy.run_path(str(HERE / 'spec.py'))
PICKS, LEFT_OUT, SIGNED = spec['PICKS'], spec['LEFT_OUT'], spec['SIGNED']

args = [a for a in sys.argv[1:] if not a.startswith('--')]
recheck = '--check' in sys.argv
shelf_path = Path(args[0]) if args else ROOT.parent / 'qrious-wish-machine' / 'tools' / 'shelf' / 'qt_videos.json'

GENRES = ['sun', 'star', 'moon', 'lovers', 'strength']
CARD = {'sun': 'The Sun', 'star': 'The Star', 'moon': 'The Moon', 'lovers': 'The Lovers', 'strength': 'Strength'}
MOOD = {'sun': 'happy', 'star': 'truth', 'moon': 'dark', 'lovers': 'love', 'strength': 'fight'}
STRONG = re.compile(r'\b(fuck\w*|f#ck\w*|shit\w*|cunt\w*|twat\w*|wank\w*|bitch\w*|bastard\w*|dick ?head|piss\w*|cock\w*|motherf\w*)\b', re.I)
THEIRS = re.compile(r'\bRen\b|\bThe Big Push\b')
DASH = chr(0x2014)  # the long dash the house rules forbid

problems = []
def problem(text): problems.append(text)

# ---------------------------------------------------------------- 1. the picks against Clive's list
shelf = json.loads(shelf_path.read_text(encoding='utf-8'))
by_id = {}
for v in shelf:
	by_id.setdefault(v['yt'], []).append(v)
seen = set()
for p in PICKS:
	i = p['id']
	if i in seen: problem('%s is picked twice.' % i)
	seen.add(i)
	p['sensitive'] = any(v.get('sensitive') for v in by_id.get(i, []))
	if i not in by_id: problem('%s (%s) is not in Clive\'s list.' % (i, p['title']))
	if p['genre'] not in GENRES: problem('%s has an unknown genre: %s' % (i, p['genre']))
	for field in ('title', 'artist', 'message', 'reason'):
		if DASH in p[field]: problem('%s: an em dash in its %s.' % (i, field))
	for field in ('title', 'artist', 'message'):
		if STRONG.search(p[field]): problem('%s: strong language in its %s.' % (i, field))
	for v in by_id.get(i, []):
		if STRONG.search(v.get('yt_title') or v.get('title') or ''): problem('%s: strong language in its YouTube title.' % i)
	if len(p['message']) > 125: problem('%s: the card message is %d letters; keep it to 125 so it fits the card on a phone.' % (i, len(p['message'])))
	if not THEIRS.search(p['artist']): problem('%s (%s) is not by Ren or The Big Push. This cabinet plays nothing else.' % (i, p['title']))
	if p.get('jackpot') and p.get('dark'): problem('%s is in the live session pool and Dark: the top prize should not open on a content note.' % i)
	if p['genre'] == 'moon' and not p.get('dark'): problem('%s is a Moon song without the Dark flag.' % i)
	if p.get('dark') and p['genre'] != 'moon': problem('%s is Dark but not in The Moon. Every heavy song is in The Moon.' % i)
	if p['sensitive'] and not p.get('dark'): problem('%s (%s) is marked sensitive in Clive\'s list, so it must be Dark, in The Moon.' % (i, p['title']))
	if p.get('lang') not in ('clean', 'listen'): problem('%s: lang must be clean or listen.' % i)
	# THE RULE OF THIS CABINET: off until Clive's yes, unless it needs no listening first.
	needs_yes = p.get('lang') != 'clean' or p.get('dark') or p['sensitive']
	if p.get('on') and needs_yes and not p.get('yes'):
		problem('%s (%s) is on, but it needs Clive to listen first (it is %s). It stays off until he says yes: then add yes=\'the date\' and his words to DECISIONS.md.' % (
			i, p['title'], ', '.join(w for w, t in (('LISTEN FIRST', p.get('lang') != 'clean'), ('Dark', p.get('dark')), ('sensitive in his list', p['sensitive'])) if t)))
	if p.get('yes') and not re.fullmatch(r'\d{4}-\d{2}-\d{2}', str(p['yes'])): problem('%s: yes must be the date Clive said it, as 2026-12-08.' % i)

# ---------------------------------------------------------------- 2. YouTube's oEmbed: does it exist, may it be embedded?
cache_path = HERE / 'oembed.json'
cache = json.loads(cache_path.read_text(encoding='utf-8')) if cache_path.exists() else {}
def oembed(i):
	url = 'https://www.youtube.com/oembed?url=https://www.youtube.com/watch?v=%s&format=json' % i
	req = urllib.request.Request(url, headers={'User-Agent': 'Mozilla/5.0 (song library check)'})
	try:
		with urllib.request.urlopen(req, timeout=20) as r:
			d = json.loads(r.read().decode('utf-8'))
			return {'status': r.status, 'title': d.get('title', ''), 'channel': d.get('author_name', '')}
	except urllib.error.HTTPError as e:
		return {'status': e.code}
	except Exception as e:  # no network: say so, and keep the song out until it can be checked
		return {'status': 0, 'error': str(e)[:120]}
for p in PICKS:
	i = p['id']
	if recheck or i not in cache or cache[i].get('status') != 200:
		r = oembed(i)
		r['checked'] = date.today().isoformat()
		cache[i] = r
		time.sleep(0.25)
cache_path.write_bytes((json.dumps(cache, indent=1, ensure_ascii=False, sort_keys=True) + '\n').encode('utf-8'))
dropped = [p for p in PICKS if cache[p['id']].get('status') != 200]
listed = [p for p in PICKS if cache[p['id']].get('status') == 200]   # every pick YouTube will play
songs = [p for p in listed if p.get('on')]                             # what the machine plays
waiting = [p for p in listed if not p.get('on')]                       # what waits for Clive's yes

# ---------------------------------------------------------------- 3. the shape the plan asks for
count = {g: sum(1 for p in listed if p['genre'] == g) for g in GENRES}
on_count = {g: sum(1 for p in songs if p['genre'] == g) for g in GENRES}
if not 40 <= len(listed) <= 50: problem('The list has %d songs; the plan asks for 40 to 50.' % len(listed))
for g in GENRES:
	if count[g] < 5: problem('%s has %d songs listed; it should have at least 5.' % (CARD[g], count[g]))
if len(songs) < 8: problem('Only %d songs are on. The machine needs at least 8 to play.' % len(songs))
pool = [p for p in songs if p.get('jackpot')]
pool_all = [p for p in listed if p.get('jackpot')]
if not 5 <= len(pool) <= 9: problem('The live session pool has %d songs that are on; it should hold 5 to 9.' % len(pool))

for p in dropped:
	print('DROPPED  %s (%s): YouTube answered %s' % (p['id'], p['title'], cache[p['id']].get('status')))
if problems:
	print('\n'.join('PROBLEM  ' + t for t in problems))
	print('Nothing was written. Fix spec.py and run it again.')
	sys.exit(1)

# ---------------------------------------------------------------- 4. public/library.js: only the songs that are on
def js(s): return json.dumps(s, ensure_ascii=False)
lines = []
lines.append('/* The RenTherapy cabinet: the songs it plays (docs/PLAN.md sections 8 and 9; brief 03).')
lines.append('   MADE BY tools/library/build.py from Clive\'s own list. Do not edit by hand:')
lines.append('   change tools/library/spec.py and run the builder, or the next build undoes it.')
lines.append('   ONLY SONGS THAT ARE ON ARE HERE: ones that need no listening first, and ones Clive has said yes to.')
lines.append('   The rest wait in tools/library/PICKS.md. Every song answered 200 from YouTube\'s oEmbed check.')
lines.append('   id: YouTube. genre: sun, star, moon, lovers, strength. bpm: estimated, rounded (Clive can correct it at the desk).')
lines.append('   start: seconds of dead air to skip. dark: a content note first, the Samaritans line after. jackpot: in the live session pool.')
lines.append('   card: the starter card message, signed by. The artist is a credit, which is fact, and nothing more.')
lines.append('   The card messages are starter words written by the relay. Both safety gates read every one on every save. */')
lines.append('window.QF_LIBRARY = [')
for g in GENRES:
	for p in songs:
		if p['genre'] != g: continue
		lines.append('\t{ id: %s, title: %s, artist: %s, genre: %s, bpm: %d, start: %d, dark: %s, jackpot: %s,\n\t  card: %s, by: %s },' % (
			js(p['id']), js(p['title']), js(p['artist']), js(g), p['bpm'], p.get('start', 0),
			'true' if p.get('dark') else 'false', 'true' if p.get('jackpot') else 'false', js(p['message']), js(SIGNED)))
lines[-1] = lines[-1].rstrip(',')
lines.append('];')
(ROOT / 'public' / 'library.js').write_bytes(('\n'.join(lines) + '\n').encode('utf-8'))

# ---------------------------------------------------------------- 4b. the waiting cards, for the gate tests (not uploaded)
(HERE / 'waiting.json').write_bytes((json.dumps(
	[{'id': p['id'], 'title': p['title'], 'card': p['message'], 'by': SIGNED} for p in waiting],
	indent=1, ensure_ascii=False) + '\n').encode('utf-8'))

# ---------------------------------------------------------------- 5. the plain list for visitors with scripts off
def esc(s): return s.replace('&', '&amp;').replace('<', '&lt;').replace('>', '&gt;').replace('"', '&quot;')
items = []
for g in GENRES:
	if not on_count[g]: continue
	items.append('<h4>%s (%s)</h4>' % (CARD[g], MOOD[g]))
	items.append('<ul class="songs">')
	for p in songs:
		if p['genre'] != g: continue
		start = '?start=%d' % p['start'] if p.get('start') else ''
		# rel="noopener" only: YouTube's player will not play without knowing which site sent the visitor.
		items.append('<li><a href="https://www.youtube-nocookie.com/embed/%s%s" rel="noopener">%s, by %s</a>%s</li>' % (
			p['id'], start, esc(p['title']), esc(p['artist']), ' (a heavy one)' if p.get('dark') else ''))
	items.append('</ul>')
html_path = ROOT / 'public' / 'index.html'
html = html_path.read_text(encoding='utf-8')
a, b = '<!-- the song list: made by tools/library/build.py -->', '<!-- end of the song list -->'
if a not in html or b not in html:
	print('PROBLEM  public/index.html has lost its song list markers; nothing was written there.')
	sys.exit(1)
html = html[:html.index(a) + len(a)] + '\n' + '\n'.join(items) + '\n' + html[html.index(b):]
html_path.write_bytes(html.replace('\r\n', '\n').encode('utf-8'))

# ---------------------------------------------------------------- 6. PICKS.md, for Clive
def tally(c): return ', '.join('%s %d' % (CARD[g], c[g]) for g in GENRES)
out = []
out.append('# The picks: every song, for your yes or no')
out.append('')
out.append('Purpose: every song in the cabinet\'s list, why it was picked, the card it sits on and the card message it carries | Read when: any time, and at the one stop after leg 5 | Made by `tools/library/build.py`. Do not edit it: tell a session your answers and it changes `tools/library/spec.py`.')
out.append('')
out.append('HOW TO ANSWER: by number, in the chat. A song keeps its number for good, so the numbers in each part skip. "Yes to 9, 12 and 15. No to 20. 31 goes in The Star." A yes switches the song on. A no takes it off the list. A song you have not answered does not play.')
out.append('')
out.append('%d songs are listed: %s.' % (len(listed), tally(count)))
out.append('%d PLAY NOW: %s. %d WAIT FOR YOUR YES.' % (len(songs), tally(on_count), len(waiting)))
out.append('')
out.append('THINGS TO KNOW:')
out.append('- NOBODY HAS LISTENED TO THESE. The relay works from text, not sound. "Clean" means no strong language to the relay\'s knowledge of the song. "LISTEN FIRST" means the relay is not sure, of the language or of the subject. Please listen to each one before a yes.')
out.append('- ONLY SONGS THAT NEED NO LISTENING PLAY NOW: clean, not Dark, and not marked sensitive in your list. That is the same %d the machine has played since leg 2.' % len(songs))
out.append('- THE MOON IS MUCH LARGER THAN THE OTHER CARDS (%d of %d). That is honest: many of his songs are heavy. How often the reels land on each card is not changed. Every Moon song asks first ("This one sits with something heavy. Play it, or spin again for free.") and shows the Samaritans line after.' % (count['moon'], len(listed)))
empty = [CARD[g] for g in GENRES if not on_count[g]]
if empty: out.append('- WHILE A CARD HAS NO SONG ON, a win on that card plays one of the songs that are on. Today that is %s.' % ' and '.join(empty))
out.append('- THE CARD MESSAGES ARE THE RELAY\'S OWN WORDS in the Department\'s voice, signed "The Department". Both safety gates read every one, on or waiting, on every save. Say yes, no, or give your own words. BPM is a guess, and start times are all 0: both can be corrected.')
out.append('')
out.append('THE TOP PRIZE, "JACKPOT: a live session", draws from the street sessions and covers that are on: %d today. %d more wait for your yes.' % (len(pool), len(pool_all) - len(pool)))
out.append('')

def entry(n, p):
	marks = []
	if p.get('jackpot'): marks.append('LIVE SESSION (top prize pool)')
	if p.get('dark'): marks.append('DARK (asks first, Samaritans line after)')
	if p['sensitive']: marks.append('SENSITIVE IN YOUR LIST')
	marks.append('clean' if p['lang'] == 'clean' else 'LISTEN FIRST')
	if p.get('yes'): marks.append('you said yes on %s' % p['yes'])
	out.append('%d. **%s**, by %s. %s. BPM about %d. https://www.youtube.com/watch?v=%s' % (n, p['title'], p['artist'], ', '.join(marks), p['bpm'], p['id']))
	out.append('   - Why: %s' % p['reason'])
	out.append('   - Card: "%s" (The Department)' % p['message'])
	out.append('   - Your answer: ')

NUMBER = {p['id']: k + 1 for k, p in enumerate(PICKS)}  # a song keeps its number, whatever is switched on later
out.append('## Playing now (%d)' % len(songs))
out.append('')
out.append('These need no yes to play. Say no to any you want off.')
out.append('')
for g in GENRES:
	if not on_count[g]: continue
	out.append('### %s (%s)' % (CARD[g], MOOD[g]))
	out.append('')
	for p in songs:
		if p['genre'] != g: continue
		entry(NUMBER[p['id']], p)
	out.append('')
out.append('## Waiting for your yes (%d)' % len(waiting))
out.append('')
out.append('None of these plays until you say yes to it.')
out.append('')
for g in GENRES:
	if not any(p['genre'] == g for p in waiting): continue
	out.append('### %s (%s)' % (CARD[g], MOOD[g]))
	out.append('')
	for p in waiting:
		if p['genre'] != g: continue
		entry(NUMBER[p['id']], p)
	out.append('')
if dropped:
	out.append('## Dropped by the YouTube check')
	out.append('')
	for p in dropped:
		out.append('- %s, by %s: YouTube answered %s.' % (p['title'], p['artist'], cache[p['id']].get('status')))
	out.append('')
out.append('## Looked at and left out')
out.append('')
out.append('Each of these can come in if you ask for it by name.')
out.append('')
for why, what in LEFT_OUT:
	out.append('- %s: %s.' % (why, what))
out.append('')
(HERE / 'PICKS.md').write_bytes(('\n'.join(out) + '\n').encode('utf-8'))  # plain line endings on every computer

print('Wrote public/library.js (%d songs on: %s; live session pool %d), tools/library/waiting.json (%d waiting), the plain list in public/index.html, and tools/library/PICKS.md (%d listed: %s).' % (
	len(songs), tally(on_count), len(pool), len(waiting), len(listed), tally(count)))
