# The library builder (leg 3, brief 03; docs/PLAN.md section 10).
#
# Reads Clive's Qrious Therapy video list (qt_videos.json, from the qrious-wish-machine repo, tools/shelf/),
# checks the picks in spec.py against it, asks YouTube's oEmbed whether each song exists and may be embedded,
# drops any that may not, and writes:
#   public/library.js        the songs the machine pays out
#   tools/library/PICKS.md   every pick with its reason and card message, for Clive's yes or no at the stop
#   public/index.html        the plain list of songs for visitors with scripts off (between its two markers)
#   tools/library/oembed.json  what YouTube answered, and when
#
# Run it from the top of this repo (nothing here is uploaded; only public/ goes to the live site):
#     python -I -X utf8 tools/library/build.py ../qrious-wish-machine/tools/shelf/qt_videos.json
# It asks YouTube only about songs it has not asked about before. Add --check to ask about every song again.
# Then run:  bash tools/check.sh
import json, re, runpy, sys, time, urllib.error, urllib.request
from datetime import date
from pathlib import Path

HERE = Path(__file__).resolve().parent
ROOT = HERE.parent.parent
spec = runpy.run_path(str(HERE / 'spec.py'))
PICKS, LEFT_OUT, SIGNED = spec['PICKS'], spec['LEFT_OUT'], spec['SIGNED']
STANDIN = bool(spec.get('STANDIN'))  # the Ren cabinet's leg 2: a short list, so the shape checks below wait for leg 3

args = [a for a in sys.argv[1:] if not a.startswith('--')]
recheck = '--check' in sys.argv
shelf_path = Path(args[0]) if args else ROOT.parent / 'qrious-wish-machine' / 'tools' / 'shelf' / 'qt_videos.json'

GENRES = ['sun', 'star', 'moon', 'lovers', 'strength']
CARD = {'sun': 'The Sun', 'star': 'The Star', 'moon': 'The Moon', 'lovers': 'The Lovers', 'strength': 'Strength'}
MOOD = {'sun': 'happy', 'star': 'truth', 'moon': 'dark', 'lovers': 'love', 'strength': 'fight'}
STRONG = re.compile(r'\b(fuck\w*|f#ck\w*|shit\w*|cunt\w*|twat\w*|wank\w*|bitch\w*|bastard\w*|dick ?head|piss\w*|cock\w*|motherf\w*)\b', re.I)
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
	if i not in by_id: problem('%s (%s) is not in Clive\'s list.' % (i, p['title']))
	elif any(v.get('sensitive') for v in by_id[i]): problem('%s (%s) is marked sensitive in Clive\'s list.' % (i, p['title']))
	if p['genre'] not in GENRES: problem('%s has an unknown genre: %s' % (i, p['genre']))
	for field in ('title', 'artist', 'message', 'reason'):
		if DASH in p[field]: problem('%s: an em dash in its %s.' % (i, field))
	for field in ('title', 'artist', 'message'):
		if STRONG.search(p[field]): problem('%s: strong language in its %s.' % (i, field))
	for v in by_id.get(i, []):
		if STRONG.search(v.get('yt_title') or v.get('title') or ''): problem('%s: strong language in its YouTube title.' % i)
	if len(p['message']) > 125: problem('%s: the card message is %d letters; keep it to 125 so it fits the card on a phone.' % (i, len(p['message'])))
	if p.get('jackpot') and not ('Ren' in p['artist'] or 'The Big Push' in p['artist']): problem('%s is in the jackpot pool but is not by Ren or The Big Push.' % i)
	if not ('Ren' in p['artist'] or 'The Big Push' in p['artist']): problem('%s (%s) is not by Ren or The Big Push. This cabinet plays nothing else.' % (i, p['title']))
	if p.get('jackpot') and p.get('dark'): problem('%s is in the jackpot pool and Dark: a jackpot should not open on a content note.' % i)
	if p['genre'] == 'moon' and not p.get('dark'): problem('%s is a Moon song without the Dark flag.' % i)
	if p.get('lang') not in ('clean', 'listen'): problem('%s: lang must be clean or listen.' % i)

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
songs = [p for p in PICKS if cache[p['id']].get('status') == 200]

# ---------------------------------------------------------------- 3. the shape PLAN section 10 asks for
count = {g: sum(1 for p in songs if p['genre'] == g) for g in GENRES}
for g in GENRES:
	if not STANDIN and not 7 <= count[g] <= 9: problem('%s has %d songs; PLAN section 10 asks for 7 to 9.' % (CARD[g], count[g]))
pool = [p for p in songs if p.get('jackpot')]
if not 5 <= len(pool) <= 8: problem('The jackpot pool has %d songs; it should hold 5 to 8.' % len(pool))
if not STANDIN and not 36 <= len(songs) <= 45: problem('The library has %d songs; PLAN section 10 asks for 36 to 45.' % len(songs))

for p in dropped:
	print('DROPPED  %s (%s): YouTube answered %s' % (p['id'], p['title'], cache[p['id']].get('status')))
if problems:
	print('\n'.join('PROBLEM  ' + t for t in problems))
	print('Nothing was written. Fix spec.py and run it again.')
	sys.exit(1)

# ---------------------------------------------------------------- 4. public/library.js
def js(s): return json.dumps(s, ensure_ascii=False)
lines = []
lines.append('/* Qrious Fruity: the starter library (leg 3, brief 03; docs/PLAN.md section 10).')
lines.append('   MADE BY tools/library/build.py on %s from Clive\'s Qrious Therapy list. Do not edit by hand:' % date.today().isoformat())
lines.append('   change tools/library/spec.py and run the builder, or the next build undoes it.')
lines.append('   Every song answered 200 from YouTube\'s oEmbed check (it exists and may be embedded).')
lines.append('   id: YouTube. genre: sun, star, moon, lovers, strength. bpm: estimated, rounded (Clive can correct it at the desk).')
lines.append('   start: seconds of dead air to skip. dark: a content note first, the Samaritans line after. jackpot: in the live session pool.')
lines.append('   card: the starter card message, signed by. The artist is a credit, which is fact, and nothing more.')
lines.append('   THE CARD MESSAGES ARE STARTER WORDS WRITTEN BY THE RELAY. Leg 5 runs every one through the safety gate. */')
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

# ---------------------------------------------------------------- 5. the plain list for visitors with scripts off
def esc(s): return s.replace('&', '&amp;').replace('<', '&lt;').replace('>', '&gt;').replace('"', '&quot;')
items = []
for g in GENRES:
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
out = []
out.append('# The picks: the starter library, for your yes or no')
out.append('')
out.append('Purpose: every song in the machine, why it was picked, and the card message it carries | Read when: the one stop after leg 8 (stop question 2) | Made by `tools/library/build.py` on %s' % date.today().isoformat())
out.append('')
out.append('HOW TO ANSWER: for each song, yes or no, and for each card message, yes, no, or your own words. A no takes the song off, and a spare goes in.')
out.append('')
out.append('%d songs: %s. %d in the jackpot pool ("JACKPOT: a live session"). %d carry the Dark content note.' % (
	len(songs), ', '.join('%s %d' % (CARD[g], count[g]) for g in GENRES), len(pool), sum(1 for p in songs if p.get('dark'))))
out.append('')
out.append('THREE THINGS TO KNOW:')
out.append('- NOBODY HAS LISTENED TO THESE. The relay works from text, not sound. "Clean" below means no strong language to the relay\'s knowledge of the song; "LISTEN FIRST" means the relay is not sure. Please listen to the LISTEN FIRST ones before saying yes.')
out.append('- THE CARD MESSAGES ARE THE RELAY\'S OWN WORDS in the Department\'s voice, signed "The Department". The safety gate arrives in leg 5, which runs every one through it.')
out.append('- BPM IS A GUESS, rounded, used only for the neon\'s breathing (leg 4). Start times are all 0: nobody could hear where the dead air is. Both can be corrected at your desk.')
out.append('')
n = 0
for g in GENRES:
	out.append('## %s (%s)' % (CARD[g], MOOD[g]))
	out.append('')
	for p in songs:
		if p['genre'] != g: continue
		n += 1
		marks = []
		if p.get('jackpot'): marks.append('JACKPOT POOL')
		if p.get('dark'): marks.append('DARK (content note, then Samaritans line)')
		marks.append('clean' if p['lang'] == 'clean' else 'LISTEN FIRST')
		out.append('%d. **%s**, by %s. BPM about %d. %s. https://www.youtube.com/watch?v=%s' % (n, p['title'], p['artist'], p['bpm'], ', '.join(marks), p['id']))
		out.append('   - Why: %s' % p['reason'])
		out.append('   - Card: "%s" (The Department)' % p['message'])
		out.append('   - Your answer: ')
	out.append('')
if dropped:
	out.append('## Dropped by the YouTube check')
	out.append('')
	for p in dropped:
		out.append('- %s, by %s: YouTube answered %s.' % (p['title'], p['artist'], cache[p['id']].get('status')))
	out.append('')
out.append('## Looked at and left out')
out.append('')
for why, what in LEFT_OUT:
	out.append('- %s: %s.' % (why, what))
out.append('')
(HERE / 'PICKS.md').write_bytes(('\n'.join(out) + '\n').encode('utf-8'))  # plain line endings on every computer

print('Wrote public/library.js (%d songs: %s; jackpot pool %d), the plain list in public/index.html, and tools/library/PICKS.md.' % (
	len(songs), ', '.join('%s %d' % (g, count[g]) for g in GENRES), len(pool)))
