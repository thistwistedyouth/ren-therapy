#!/usr/bin/env bash
# The quick round: the rules in CLAUDE.md, checked by a machine.
# Run it before every save:  bash tools/check.sh
# GitHub runs it again on every save to main, before anything is uploaded (.github/workflows/publish.yml).
# Each line it prints is PASS, FAIL or WAIT. WAIT means "not built yet, nothing to check". One FAIL stops the upload.
# A check is only ever made stricter here. To loosen one, ask Clive first.
set -u
cd "$(dirname "$0")/.."
fail=0
say()  { echo "FAIL  $1"; fail=1; }
ok()   { echo "PASS  $1"; }
hold() { echo "WAIT  $1"; }

# Text files in the project, never the .git folder, never pictures or fonts (-I skips them).
scan() { grep -rIE --exclude-dir=.git --exclude-dir=node_modules "$@"; }

# ---------------------------------------------------------------- 1. the page and its files
[ -f public/index.html ] && ok "The front page is there." || say "public/index.html is missing."
grep -q 'content="BUILD_ID"' public/index.html 2>/dev/null && ok "The page carries the build stamp." || say "public/index.html has lost its build stamp (meta name=build, content=BUILD_ID)."

# Every file a page or a stylesheet asks for must be in public/.
missing=""
want() { # $1 = the file that asks, $2 = what it asks for
  local ref="$2" base
  ref="${ref%%#*}"; ref="${ref%%\?*}"
  case "$ref" in ""|http:*|https:*|//*|mailto:*|tel:*|data:*|javascript:*|about:*) return ;; esac
  case "$ref" in /*) base="public$ref" ;; *) base="$(dirname "$1")/$ref" ;; esac
  [ -e "$base" ] || missing="$missing $1 asks for $2;"
}
while IFS= read -r page; do
  while IFS= read -r ref; do want "$page" "$ref"; done < <(grep -oE '(src|href|poster)="[^"]*"' "$page" | sed -E 's/^[a-z]+="//; s/"$//')
done < <(find public -name '*.html')
while IFS= read -r sheet; do
  while IFS= read -r ref; do want "$sheet" "$ref"; done < <(grep -oE 'url\([^)]*\)' "$sheet" | sed -E "s/^url\(//; s/\)$//; s/^[\"']//; s/[\"']$//")
done < <(find public -name '*.css')
[ -z "$missing" ] && ok "Every file a page asks for is there." || say "A page asks for a file that is not there:$missing"

# ---------------------------------------------------------------- 2. the house rules
dash=$'\xe2\x80\x94'
found="$(scan -l -e "$dash" -e '&mdash;' -e '&#8212;' -e '&#x2014;' -e '\\u2014' public docs tools retired .github ./*.md 2>/dev/null | grep -v '^tools/check.sh$' | tr '\n' ' ')"
[ -z "$found" ] && ok "No em dashes." || say "An em dash was found in: $found"

# Anything shaped like a key, a token, a password or a login written into a file.
keys='-----BEGIN [A-Z ]*PRIVATE KEY|AKIA[0-9A-Z]{16}|gh[pousr]_[A-Za-z0-9]{30,}|github_pat_[A-Za-z0-9_]{20,}|sk-[A-Za-z0-9_-]{24,}|xox[baprs]-[A-Za-z0-9-]{10,}|AIza[0-9A-Za-z_-]{30,}|(password|passwd|pwd|secret|api[_-]?key|token)[[:space:]]*[:=][[:space:]]*["'"'"'][^"'"'"'$ ]{6,}["'"'"']|ftps?://[A-Za-z0-9]|[A-Za-z0-9._-]+:[^@/[:space:]$]{4,}@[a-z0-9.-]+\.[a-z]{2,}'
found="$(scan -il -e "$keys" . 2>/dev/null | tr '\n' ' ')"
[ -z "$found" ] && ok "Nothing that looks like a key, a password or a login." || say "Something that looks like a key, a password or a login is in: $found"

# IT CANNOT TAKE ANYTHING: no payment words anywhere a visitor could meet them.
found="$(scan -il 'buy credits|purchase|checkout|stripe|paypal|pay now|add to (cart|basket)|card number' public 2>/dev/null | tr '\n' ' ')"
[ -z "$found" ] && ok "Nothing sells credits. No payment words in public/." || say "A payment word is in: $found Credits are never sold."

# No staged near misses, and no words that pretend there was one.
found="$(scan -il '(almost|nearly) won|so close|just missed|unlucky' public 2>/dev/null | tr '\n' ' ')"
[ -z "$found" ] && ok "No 'you nearly won' words." || say "Near-miss words are in: $found Every spin wins."

# No AI is called, by the site or by its tools.
found="$(scan -il 'api\.anthropic\.com|api\.openai\.com|generativelanguage\.googleapis|api\.mistral\.ai|api\.cohere\.|api\.groq\.com|openrouter\.ai|api\.replicate\.com|api-inference\.huggingface|localhost:11434' public tools .github 2>/dev/null | grep -v '^tools/check.sh$' | tr '\n' ' ')"
[ -z "$found" ] && ok "No AI is called." || say "An AI service is called in: $found"

# The privacy note says: no analytics, no cookies, and nobody else is told who visited.
found="$(scan -il 'google-analytics|googletagmanager|gtag\(|plausible\.io|matomo|hotjar|clarity\.ms|connect\.facebook|fbq\(|mixpanel|cdn\.segment' public 2>/dev/null | tr '\n' ' ')"
[ -z "$found" ] && ok "No analytics." || say "Analytics found in: $found"
found="$(scan -il 'document\.cookie|setcookie\(|setrawcookie\(|session_start\(' public 2>/dev/null | tr '\n' ' ')"
[ -z "$found" ] && ok "No cookies." || say "A cookie is set or read in: $found"
found="$(scan -il 'fonts\.googleapis\.com|fonts\.gstatic\.com' public 2>/dev/null | tr '\n' ' ')"
[ -z "$found" ] && ok "The fonts come from this site, not from Google." || say "A page asks Google for a font in: $found The fonts live in public/fonts/."
found="$(scan -il '(www\.|//)youtube\.com/embed' public 2>/dev/null | tr '\n' ' ')"
[ -z "$found" ] && ok "YouTube only in privacy mode (youtube-nocookie.com)." || say "A plain youtube.com player is in: $found Use youtube-nocookie.com."

# ---------------------------------------------------------------- 2b. this machine's own rules
# REN'S NAME ONLY AS FACT: the unofficial line is always on the page, and nothing claims his backing.
grep -q 'Not made with, or endorsed by, Ren or his team' public/index.html 2>/dev/null && ok "The unofficial line is on the front page." || say "public/index.html has lost the unofficial line (Not made with, or endorsed by, Ren or his team)."
# The gate's own lists hold "official" as a reserved nickname (nobody may sign a card with it), so those two files are left out.
found="$(scan -il -e 'powered by ren' -e '(^|[^n])official' public 2>/dev/null | grep -v -e '^public/gate.js$' -e '^public/api/gate-phrases.php$' | tr '\n' ' ')"
[ -z "$found" ] && ok "Nothing says 'official' or 'powered by'." || say "Words that read as Ren's backing are in: $found"
grep -qi 'not therapy' public/index.html 2>/dev/null && ok "The front page says it is not therapy." || say "public/index.html must say it is not therapy."

# EVERY SONG IS OFF UNTIL CLIVE SAYS YES (brief 03). The builder decides what is on, and writes it in two places:
# the machine's own list (public/library.js) and "Playing now" in the picks list Clive reads (tools/library/PICKS.md).
# They must name the same songs, so nothing plays that the picks list does not show him as playing.
if [ -f public/library.js ] && [ -f tools/library/PICKS.md ]; then
  playing_lib="$(grep -o 'id: "[^"]*"' public/library.js | sed 's/id: "//; s/"//' | sort | tr '
' ' ')"
  playing_picks="$(awk '/^## Playing now/{f=1} /^## Waiting for your yes/{f=0} f' tools/library/PICKS.md | grep -o 'watch?v=[A-Za-z0-9_-]*' | sed 's/watch?v=//' | sort | tr '
' ' ')"
  waiting_in_lib=""
  for id in $(awk '/^## Waiting for your yes/{f=1} /^## (Dropped|Looked at)/{f=0} f' tools/library/PICKS.md | grep -o 'watch?v=[A-Za-z0-9_-]*' | sed 's/watch?v=//'); do
    grep -q -- "id: \"$id\"" public/library.js && waiting_in_lib="$waiting_in_lib $id"
  done
  if [ -z "$playing_lib" ]; then say "No songs were found in public/library.js."
  elif [ "$playing_lib" != "$playing_picks" ]; then say "The machine's song list and 'Playing now' in tools/library/PICKS.md do not name the same songs. Run the builder (tools/library/build.py)."
  elif [ -n "$waiting_in_lib" ]; then say "A song that waits for Clive's yes is in the machine:$waiting_in_lib"
  else ok "The machine plays only what the picks list shows as playing; no song that waits for a yes is in it."; fi
else say "public/library.js or tools/library/PICKS.md is missing."; fi

# It is a copy, not a link: nothing here points a visitor at the first machine.
found="$(scan -il 'qriousfruity\.com' public 2>/dev/null | tr '\n' ' ')"
[ -z "$found" ] && ok "Nothing in public/ says qriousfruity.com." || say "qriousfruity.com is named in: $found"

# The upload: its own list, never the first machine's, and no folder it falls back to.
up=.github/workflows/publish.yml
if [ -f "$up" ]; then
  if grep -q 'qrious-fruity-uploaded' "$up" .github/scripts/*.sh 2>/dev/null; then say "The upload file still uses Qrious Fruity's list name."
  elif ! grep -q 'state-name: .ren-therapy-uploaded.json' "$up"; then say "The upload file must keep its list as .ren-therapy-uploaded.json."
  elif grep -q "public_html" "$up"; then say "The upload file names a folder to fall back to. The folder comes only from the locked setting."
  elif ! grep -q 'Refuse to upload on top of WordPress' "$up"; then say "The upload file has lost the step that refuses to upload on top of WordPress."
  else ok "The upload keeps its own list, falls back to no folder, and refuses to land on WordPress."; fi
else hold "No upload file yet."; fi

# Nothing of WordPress or the old night sky is ever in this repo.
found="$(find . -path ./.git -prune -o \( -name 'wp-*.php' -o -name 'wp-content' -o -name 'mu-plugins' \) -print | tr '\n' ' ')"
[ -z "$found" ] && ok "Nothing of WordPress is in the repo." || say "WordPress files are in the repo: $found"

# ---------------------------------------------------------------- 3. the server's side
if command -v php >/dev/null 2>&1; then
  bad=""
  while IFS= read -r f; do php -l "$f" >/dev/null 2>&1 || bad="$bad $f"; done < <(find public tools -name '*.php')
  [ -z "$bad" ] && ok "Every PHP file passes php -l." || say "These do not pass php -l:$bad"
elif [ -n "${CI:-}" ]; then
  say "php is missing on GitHub's computer, so the PHP files could not be checked."
else
  hold "php is not on this computer, so the PHP files were not checked here. GitHub checks them."
fi

if find . -path ./.git -prune -o \( -name '*.sqlite' -o -name '*.sqlite3' -o -name '*.db' -o -name '*.sqlite-journal' -o -name '*.sqlite-wal' \) -print | grep -q .; then say "A database file is in the repo. The server makes its own in public/data/."; else ok "No database file in the repo."; fi

extra="$(find public/data -type f ! -name '.htaccess' ! -name 'README.md' 2>/dev/null | tr '\n' ' ')"
if [ ! -f public/data/.htaccess ] || ! grep -q '^Require all denied' public/data/.htaccess; then say "public/data/.htaccess must refuse every request (Require all denied)."
elif [ -n "$extra" ]; then say "public/data/ may hold only .htaccess and README.md. Also there: $extra"
else ok "public/data/ refuses everyone and holds only its two files."; fi

[ -f public/api/health.php ] && ok "The server check is there (public/api/health.php)." || say "public/api/health.php is missing."

if [ -d public/admin ]; then
  { [ -f public/admin/.htaccess ] && grep -qE '^(Require|AuthType)' public/admin/.htaccess; } && ok "The desk carries its lock file (public/admin/.htaccess)." || say "public/admin/ has no .htaccess that locks it."
else hold "The desk (public/admin/) arrives in leg 4."; fi

# THE REN CABINET: the server scripts are closed until its leg 4 has typed the safety tests live. While the page's
# server switch is off, public/api/.htaccess must refuse every script but the server check.
if grep -qE '^[[:space:]]*server:[[:space:]]*false' public/switches.js 2>/dev/null; then
  if [ -f public/api/.htaccess ] && grep -q '^Require all denied' public/api/.htaccess; then ok "The server scripts are shut while the server switch is off."
  else say "The server switch is off but public/api/.htaccess does not shut the server scripts."; fi
else
  [ -f public/api/.htaccess ] && say "The server switch is on but public/api/.htaccess still shuts the server scripts. Leg 4 takes that file away." || ok "The server switch is on and the server scripts are open."
fi

# ---------------------------------------------------------------- 4. the weight
# The first load is what a first visit fetches before anyone presses anything. Everything in public/
# counts, except the painting (art/), what only the server reads (api/, admin/, data/), and what is
# named in tools/late-load.txt: files fetched ONLY after a press, or ONLY by other sites (preview
# pictures, share pages). A file named there must not be asked for by the front page or its stylesheet.
# (Clive said yes to this on 7 Dec 2026, DECISIONS.md. Until then every file counted, fetched or not.)
skip=( ! -path 'public/art/*' ! -path 'public/api/*' ! -path 'public/admin/*' ! -path 'public/data/*' )
latebad=""
if [ -f tools/late-load.txt ]; then
  while IFS= read -r entry; do
    entry="${entry%%#*}"; entry="$(printf '%s' "$entry" | tr -d '\r' | sed -E 's/^[[:space:]]+//; s/[[:space:]]+$//')"
    [ -z "$entry" ] && continue
    case "$entry" in *..*|/*|art/*|api/*|admin/*|data/*|index.html|style.css) latebad="$latebad $entry (not allowed in the list);"; continue ;; esac
    [ -e "public/$entry" ] || { latebad="$latebad $entry (not in public/);"; continue; }
    if grep -qE "(src|href)=\"/?${entry//./\\.}" public/index.html || grep -qE "url\([\"']?/?${entry//./\\.}" public/style.css; then
      latebad="$latebad $entry (the front page asks for it, so it is first load);"; continue
    fi
    case "$entry" in */) skip+=( ! -path "public/${entry}*" ) ;; *) skip+=( ! -path "public/$entry" ) ;; esac
  done < tools/late-load.txt
fi
[ -z "$latebad" ] || say "tools/late-load.txt names something it may not:$latebad"
bytes="$(find public -type f "${skip[@]}" -exec cat {} + | wc -c | tr -d ' ')"
allbytes="$(find public -type f ! -path 'public/art/*' ! -path 'public/api/*' ! -path 'public/admin/*' ! -path 'public/data/*' -exec cat {} + | wc -c | tr -d ' ')"
kb=$(( (bytes + 1023) / 1024 ))
latekb=$(( (allbytes - bytes + 1023) / 1024 ))
[ "$bytes" -le 512000 ] && ok "The first load is ${kb} KB (the limit is 500, not counting public/art/). Another ${latekb} KB loads only when asked for (tools/late-load.txt)." || say "The first load is ${kb} KB. The limit is 500 KB, not counting public/art/ or what tools/late-load.txt names."
big="$(find public/art -type f -size +300k 2>/dev/null | tr '\n' ' ')"
[ -z "$big" ] && ok "No picture in public/art/ is over 300 KB." || say "Over 300 KB in public/art/: $big"

# ---------------------------------------------------------------- 5. THE SAFETY GATE (held to SAFE rules)
# The day the gate exists, its tests must exist and pass. The day a visitor can type, the gate must exist.
gate_js=0; gate_php=0
[ -f public/gate.js ] && gate_js=1
[ -f public/api/gate.php ] && gate_php=1
typing="$(scan -il '<textarea|<input[^>]*type="(text|url|search|email)"|createElement\(["'"'"'](textarea|input)' public 2>/dev/null | tr '\n' ' ')"
if [ -n "$typing" ] && { [ "$gate_js" -eq 0 ] || [ "$gate_php" -eq 0 ]; }; then
  say "A visitor can type in: $typing but the safety gate is not there (public/gate.js and public/api/gate.php). The gate comes first."
fi
if [ "$gate_js" -eq 1 ] || [ "$gate_php" -eq 1 ]; then
  if [ "$gate_js" -eq 0 ] || [ "$gate_php" -eq 0 ]; then say "The gate must run in the browser AND on the server: public/gate.js and public/api/gate.php, both."; fi
  if [ ! -f tools/gate-test.sh ]; then say "The gate exists but its tests do not (tools/gate-test.sh)."
  elif bash tools/gate-test.sh; then ok "The gate tests pass."
  else say "The gate tests FAILED. Nothing is uploaded until they pass."; fi
else
  hold "The safety gate and its tests arrive in leg 4. No visitor can type anything until then."
fi

echo
[ "$fail" -eq 0 ] && echo "The quick round passed." || { echo "The quick round FAILED."; exit 1; }
