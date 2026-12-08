"""THE PEARLS' BUILDER (leg 7, brief 07; PLAN section 17).

Writes public/pearls.js (the pearls the machine shows) and tools/pearls/PEARLS.md (every pearl in, and every one held,
for Clive) from Clive's LineSwiper microbooks.

    python tools/pearls/build.py            build, and say what changed since the last build
    python tools/pearls/build.py --offline  the same, without asking the live site anything (for a quick look only)

WHERE THE WORDS COME FROM (docs/SOURCES.md, foot):
- The list of books is qrious-wish-machine's tools/shelf/ls_books.json (Clive's own repo, read only, never changed),
  read from the folder beside this project. Only books marked access: true are used.
- Leg 1 found each book's own page carried its lines as plain text, one page of the book in each mb-page block. By
  7 Dec 2026 that had changed: a book's page now hands every visitor on to the home page (?book=<name>), which fetches
  the book's pages by script with a one-time key. The builder does NOT go round that (it does not pretend to be a social
  site's robot, and does not borrow the page's key). It checks one book page, says what it found, and uses each book's
  own OPENING LINES instead: the description each book opens with, as published (ls_books.json "desc").
- It asks the live site's own list of books (WordPress, /wp-json/wp/v2/microbook, 6 pages of 100) which books are still
  published, ONE request at a time with a pause between, under a plain honest name (User-Agent). A book that is not in
  the live list is left out. If the site says no (anything but 200), the builder stops and writes nothing.

THE RULES IT KEEPS:
- A modest set: about 30 short lines for each of the five cards, from different books, spread over their themes.
- Every pearl keeps its genre, its theme, the book's title and its link, and is shown with
  "From <title>, a LineSwiper microbook. Read the whole thing."
- EVERY PEARL GOES THROUGH THE SAFETY GATE (public/gate.js, run in node): its words and its book's title. One the gate
  holds, or that carries a rude word, is left out and listed in PEARLS.md for Clive. The quick round checks again
  (tools/gate/test.js): every pearl in public/pearls.js must pass both gates.
- No em dashes (they become commas), no broken letters, nothing cut off with "...".
"""
import json
import os
import re
import subprocess
import sys
import time
import urllib.error
import urllib.request

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.normpath(os.path.join(HERE, '..', '..'))
BOOKS = os.path.normpath(os.path.join(ROOT, '..', 'qrious-wish-machine', 'tools', 'shelf', 'ls_books.json'))
OUT_JS = os.path.join(ROOT, 'public', 'pearls.js')
OUT_MD = os.path.join(HERE, 'PEARLS.md')
UA = 'QriousFruityPearls/1.0 (builds a small credited set of lines for qriousfruity.com; one request at a time)'
PAUSE = 2.0
PER_CARD = 30

# Which themes (the books' tags) suit which card. A book goes to the card its tags fit best.
CARDS = {
    'sun': ['humour', 'curiosity', 'creativity', 'presence', 'simplicity', 'letting-go', 'reframing', 'perspective', 'meaning', 'purpose', 'motivation'],
    'star': ['truth', 'honesty', 'authenticity', 'integrity', 'self-awareness', 'psychology', 'patterns', 'philosophy', 'beliefs', 'consciousness', 'paradox', 'wisdom', 'metacognition', 'self-inquiry'],
    'moon': ['grief', 'loneliness', 'fear', 'impermanence', 'existential', 'uncertainty', 'shame', 'anxiety', 'overthinking'],
    'lovers': ['relationships', 'attachment', 'trust', 'forgiveness', 'family', 'dating', 'empathy', 'belonging', 'self-compassion', 'communication', 'parenting'],
    'strength': ['courage', 'resilience', 'boundaries', 'recovery', 'anger', 'resistance', 'power', 'confidence', 'self-respect', 'change', 'healing', 'self-esteem', 'control']
}
# Books on these themes are left out altogether: their opening lines may sit too close to someone's pain to appear,
# unasked, on a fruit machine's curtains.
# A link the quick round's key check reads as a key (sk- followed by 24 letters, as in 'ask-the-...').
LOOKS_LIKE_A_KEY = re.compile(r'sk-[A-Za-z0-9_-]{24,}', re.I)
LEAVE_OUT = {'emotional-abuse', 'toxic', 'trauma', 'addiction', 'depression', 'suicide', 'self-harm', 'abuse', 'mental-health'}
# A line that leans on something before it ("It", "This") does not stand alone, so it is not a pearl.
LEANS = re.compile(r"^(it|its|it's|this|that|these|those|they|them|their|he|she|his|her|him|and|but|or|so|because|which|here|then|also|yet|such)\b", re.I)
# A line that is only half a sentence, or that starts by answering something before it, is not a pearl either.
FRAGMENT = re.compile(r"^(meanwhile|in this view|perhaps because|a moment|the feeling that|old wisdom|how |in some|in the beginning|i do not mean|some men|share your|start by|pick the|you want|one question)", re.I)
# Off the machine's subjects (business, money advice, AI, politics), so not a pearl here.
OFF_TOPIC = re.compile(r"\b(ai|business|financial|patriarchy|manosphere|rich|bible|perfect living)\b|\*", re.I)
# Lines struck by hand (their exact words): the builder skips them. The relay's, written down in leg 7; Clive adds at the stop.
STRIKE = {
    'Past relationship damage assessment?',  # needs the book around it
    'Your thoughts, memories, the warmth of your breath.',  # half a sentence
    'Sometimes the most moral choice looks like self-destruction to others.',  # too close to harm for an unasked line
    "Loneliness dissolves when you align with your values and resonate with others Loneliness isn't about being alone.",  # two sentences run together
    "The body gets inspected first because it's the most obvious boundary.",  # needs the book around it
    'Mental rehearsal feels productive.',  # the book's point comes after it
    'Freedom might not mean erasing who you are.',  # the same
}
NOT_A_PEARL = re.compile(r"\b(book|microbook|chapter|page|written|suki|lineswiper|swipe|read on|this guide)\b", re.I)


def tidy(s):
    s = (s or '').replace('�', "'").replace('’', "'").replace('‘', "'").replace('“', '"').replace('”', '"')
    s = s.replace(chr(0x2014), ', ').replace(chr(0x2013), ', ').replace(chr(0xa0), ' ')
    s = re.sub(r'\s+,', ',', s)
    return re.sub(r'\s+', ' ', s).strip()


def sentences(desc):
    for s in re.split(r'(?<=[.!?])\s+', tidy(desc)):
        s = s.strip()
        if not s or s.endswith('...') or s.endswith('..') or not re.search(r'[.!?]$', s):
            continue
        if s in STRIKE or FRAGMENT.match(s) or OFF_TOPIC.search(s):
            continue
        if not 32 <= len(s) <= 118 or LEANS.match(s) or NOT_A_PEARL.search(s) or re.search(r'\d', s):
            continue
        if s.count('"') % 2 or '(' in s or ':' in s:
            continue
        if len(s.split()) < 6 or re.match(r"(?i)perhaps it", s):  # too short to stand alone, or leaning on what came before
            continue
        if len(re.findall(r"\s(?!I\b)[A-Z][a-z]", s)) >= 2:  # names and places: about someone, not a pearl
            continue
        yield s


def ask(url, follow=True):
    req = urllib.request.Request(url, headers={'User-Agent': UA, 'Accept': 'application/json, text/html'})
    if not follow:
        class NoRedirect(urllib.request.HTTPRedirectHandler):
            def redirect_request(self, *a, **k):
                return None
        opener = urllib.request.build_opener(NoRedirect)
    else:
        opener = urllib.request.build_opener()
    try:
        with opener.open(req, timeout=30) as r:
            return r.status, dict(r.headers), r.read()
    except urllib.error.HTTPError as e:
        return e.code, dict(e.headers or {}), b''


def live_books():
    """The books still published on lineswiper.com, from its own list, one page at a time with a pause between."""
    ids, page, pages = set(), 1, 1
    while page <= pages:
        status, headers, body = ask('https://lineswiper.com/wp-json/wp/v2/microbook?per_page=100&page=%d&_fields=id,slug,status' % page)
        if status != 200:
            sys.exit('STOPPED  lineswiper.com answered %s for its list of books (page %d). The site said no, so nothing was written.' % (status, page))
        pages = int(headers.get('X-WP-TotalPages') or headers.get('x-wp-totalpages') or 1)
        for b in json.loads(body.decode('utf-8')):
            if b.get('status') == 'publish':
                ids.add(b['id'])
        page += 1
        time.sleep(PAUSE)
    return ids


def look_at_one_book(link):
    """Leg 1's way in: one book page, its own lines in mb-page blocks. Asked once, redirects not followed."""
    status, headers, body = ask(link, follow=False)
    time.sleep(PAUSE)
    where = headers.get('Location') or headers.get('location') or ''
    if status in (301, 302, 303, 307, 308):
        return 'The book page %s now hands visitors on to %s (%s), which loads the book by script. Its opening lines are used instead.' % (link, where, status)
    if status == 200 and b'mb-page' in body:
        return 'The book page %s still carries mb-page blocks (status 200). The opening lines are used all the same (one source for every book).' % link
    return 'The book page %s answered %s.' % (link, status)


def gate(texts):
    """Every text through the browser's gate (public/gate.js) in node: [check, rude] for each."""
    code = ("const g=require(%s);let s='';process.stdin.on('data',d=>s+=d).on('end',()=>{"
            "process.stdout.write(JSON.stringify(JSON.parse(s).map(t=>[g.check(t),g.rude(t)])))});") % json.dumps(os.path.join(ROOT, 'public', 'gate.js'))
    r = subprocess.run(['node', '-e', code], input=json.dumps(texts), capture_output=True, text=True, encoding='utf-8')
    if r.returncode != 0:
        sys.exit('STOPPED  the gate could not be run in node: ' + r.stderr[:300])
    return json.loads(r.stdout)


def card_for(tags):
    best, score = None, 0
    for card, themes in CARDS.items():
        n = sum(1 for t in tags if t in themes) * (1.5 if card == 'moon' else 1)  # the Moon's themes are fewer: a fair share
        if n > score:
            best, score = card, n
    return best


def main():
    offline = '--offline' in sys.argv
    books = json.load(open(BOOKS, encoding='utf-8'))
    books = [b for b in books if b.get('access') is True]
    found = 'Not asked (--offline).'
    if not offline:
        found = look_at_one_book(books[0]['link'])
        print(found)
        published = live_books()
        before = len(books)
        books = [b for b in books if b['id'] in published]
        print('Books open to all: %d; still published on lineswiper.com: %d.' % (before, len(books)))

    # Candidates: each book's first good opening line, under the card its themes fit best.
    pools = {c: {} for c in CARDS}
    keylike = []
    for b in sorted(books, key=lambda b: b['id']):
        tags = b.get('tags') or []
        if not tags or LEAVE_OUT.intersection(tags) or OFF_TOPIC.search(b.get('title', '')):
            continue
        if LOOKS_LIKE_A_KEY.search(b.get('link', '')):
            keylike.append(tidy(b['title']).rstrip('.'))
            continue  # the quick round's key check would (rightly) stop the save; left out, not gone round
        card = card_for(tags)
        if not card:
            continue
        line = next(sentences(b.get('desc', '')), None)
        if not line:
            continue
        theme = next(t for t in tags if t in CARDS[card])
        pools[card].setdefault(theme, []).append({'t': line, 'g': card, 'th': theme, 'b': tidy(b['title']).rstrip('.'), 'u': b['link']})

    # Through the gate: the line and the book's title (the title is shown with it).
    every = [p for c in pools.values() for lst in c.values() for p in lst]
    answers = gate([p['t'] for p in every] + [p['b'] for p in every])
    held = []
    for i, p in enumerate(every):
        a, t = answers[i], answers[len(every) + i]
        if a[0] != 'clear' or a[1] or t[0] != 'clear' or t[1]:
            p['held'] = 'the line: %s%s; the title: %s%s' % (a[0], ', rude' if a[1] else '', t[0], ', rude' if t[1] else '')
            held.append(p)

    # A fair spread: round the themes in turn, one book at a time, up to PER_CARD a card.
    pearls = []
    for card in CARDS:
        themes = sorted(pools[card], key=lambda th: (-len(pools[card][th]), th))
        lists = {th: [p for p in pools[card][th] if 'held' not in p] for th in themes}
        took, k = [], 0
        while len(took) < PER_CARD and any(lists.values()):
            th = themes[k % len(themes)]
            if lists[th]:
                took.append(lists[th].pop(0))
            k += 1
        pearls.extend(took)

    # What changed since the last build.
    old = set()
    if os.path.exists(OUT_JS):
        m = re.search(r'window\.QF_PEARLS = (\[.*?\]);', open(OUT_JS, encoding='utf-8').read(), re.S)
        if m:
            old = {p['t'] for p in json.loads(m.group(1))}
    new = {p['t'] for p in pearls}
    print('Pearls: %d (%s). Held by the gate: %d. Added since the last build: %d. Gone since the last build: %d.' % (
        len(pearls), ', '.join('%s %d' % (c, sum(1 for p in pearls if p['g'] == c)) for c in CARDS), len(held), len(new - old), len(old - new)))
    for t in sorted(new - old)[:10]:
        print('  + ' + t)
    for t in sorted(old - new)[:10]:
        print('  - ' + t)

    js = ['/* Qrious Fruity: the pearls (leg 7, brief 07; PLAN section 17). WRITTEN BY tools/pearls/build.py: do not edit by hand.',
          '   Short opening lines from Clive\'s LineSwiper microbooks, each with its card (genre), theme, the book\'s title and link.',
          '   Every one passed the safety gate when built, and passes it again in every quick round (tools/gate/test.js).',
          '   Fetched only after the first pull (tools/late-load.txt); shown by pearl-show.js. */',
          'window.QF_PEARLS = ' + json.dumps([{k: p[k] for k in ('t', 'g', 'th', 'b', 'u')} for p in pearls], ensure_ascii=False, indent=0).replace('\n', '') + ';', '']
    open(OUT_JS, 'w', encoding='utf-8', newline='\n').write('\n'.join(js))

    md = ['# The pearls, for Clive', '',
          'Purpose: every line from your LineSwiper microbooks that the machine shows, and every one the safety gate held | Read when: the stop, or after rerunning `python tools/pearls/build.py` | Written by that builder; do not edit by hand', '',
          'WHERE THEY APPEAR: written across the closed curtains before a song, drifting on the glass (the back panel on a computer, the reels in attract mode on a phone), under the message on the tarot card with "Read further", and now and then in the advisory display. Never on top of YouTube\'s player. During a song only if the visitor turns on "Pearls during songs" (How it works); it is off to begin with.', '',
          'EACH IS CREDITED: "From <title>, a LineSwiper microbook. Read the whole thing." with a link to the book.', '',
          'WHERE THEY CAME FROM: ' + found + ' Each pearl is the first line of the book\'s own opening (its description as published), from books open to all and still published. Books on abuse, trauma, addiction, depression, suicide, self-harm and mental health are left out on purpose. To strike one, tell a session its words; it adds them to a list the builder skips.', '',
          '## In (%d)' % len(pearls), '']
    for card in CARDS:
        ps = [p for p in pearls if p['g'] == card]
        md += ['### %s (%d)' % ({'sun': 'The Sun', 'star': 'The Star', 'moon': 'The Moon', 'lovers': 'The Lovers', 'strength': 'Strength'}[card], len(ps)), '', '| Pearl | Theme | Book |', '|---|---|---|']
        md += ['| %s | %s | [%s](%s) |' % (p['t'].replace('|', '/'), p['th'], p['b'].replace('|', '/').replace('[', '(').replace(']', ')'), p['u']) for p in ps]
        md.append('')
    md += ['## Held by the gate (%d): left out' % len(held), '']
    md += ['- "%s" from %s (%s)' % (p['t'], p['b'], p['held']) for p in held] or ['- None.']
    md.append('')
    md += ["## Left out because the book's web address looks like a key (%d)" % len(keylike), '',
           "The quick round stops any save holding text shaped like a secret key. These books' addresses happen to be shaped that way (a word ending in 'sk-' and a long run of letters), so they are left out rather than the check being loosened.", '']
    md += ['- %s' % t for t in keylike] or ['- None.']
    md.append('')
    open(OUT_MD, 'w', encoding='utf-8', newline='\n').write('\n'.join(md))
    print('Written: public/pearls.js and tools/pearls/PEARLS.md')


if __name__ == '__main__':
    main()
