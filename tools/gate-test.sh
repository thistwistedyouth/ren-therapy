#!/usr/bin/env bash
# THE GATE'S TESTS (brief 05). The quick round (tools/check.sh, section 5) runs this on every save,
# and a failure here stops the upload. It may only ever be made stricter.
#   1. Both gates carry exactly the phrases in tools/gate/phrases.json, and none has been taken away.
#   2. The same messages through the browser's gate (node) and the server's gate (php): they agree on
#      every one; every phrase fires in both; danger, harm and abuse get their cards; ordinary song
#      words and all the starter card messages pass; tools/GATE-RESULTS.md is up to date.
#   3. The server's own test, with no browser: it holds danger by itself and keeps held messages out
#      of the feed (needs PHP's SQLite; it runs in a throwaway folder, never in public/data/).
set -u
cd "$(dirname "$0")/.."
command -v node >/dev/null 2>&1 || { echo "FAIL  node is needed for the gate tests."; exit 1; }
command -v php >/dev/null 2>&1 || { echo "FAIL  php is needed for the gate tests (the server's gate must be tested too)."; exit 1; }

node tools/gate/build.js --check || exit 1
node tools/gate/test.js || exit 1

# PHP with SQLite: as it is, or with the extension switched on for this run only (Windows ships it off).
phpx=(php)
if ! php -m 2>/dev/null | grep -qi '^pdo_sqlite$'; then
  if php -d extension=pdo_sqlite -m 2>/dev/null | grep -qi '^pdo_sqlite$'; then phpx=(php -d extension=pdo_sqlite)
  else phpx=(); fi
fi
if [ ${#phpx[@]} -eq 0 ]; then
  if [ -n "${CI:-}" ]; then echo "FAIL  PHP on GitHub's computer cannot open SQLite, so the server's own test could not run."; exit 1; fi
  echo "WAIT  PHP here cannot open SQLite, so the server's own test did not run here. GitHub runs it."
  exit 0
fi
tmp="$(mktemp -d 2>/dev/null || mktemp -d -t qfgate)"
trap 'rm -rf "$tmp"' EXIT
QF_DATA_DIR="$tmp" "${phpx[@]}" tools/gate/server-test.php || exit 1
exit 0
