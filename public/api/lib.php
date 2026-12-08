<?php
/* THE SERVER'S TOOLBOX (leg 5, brief 05). Every script in public/api/ and public/admin/ starts with:
 *     define('QF_APP', true); require __DIR__ . '/lib.php';
 * Opened from the web by itself it answers 404 and does nothing.
 *
 * What the server keeps, and only this (CLAUDE.md): each submission (the link, the card, the
 * message, the nickname), counts against a song (reactions, likes, plays), and anonymous codes for
 * credits. To slow robots down it keeps a scrambled form (a salted hash) of an address for 24 hours,
 * never the address itself. No cookies, no sessions, no email, no analytics, no log of who asked.
 *
 * Written defensively: prepared statements everywhere, every input type-checked and capped, POST
 * wherever something changes, JSON answers, no PHP error ever shown to a visitor.
 */
declare(strict_types=1);

if (!defined('QF_APP')) { http_response_code(404); exit; }

require_once __DIR__ . '/config.php';
require_once __DIR__ . '/gate.php';

const QF_GENRES = ['sun', 'star', 'moon', 'lovers', 'strength'];
const QF_MESSAGE_MAX = 125;     // the card holds 125 letters on a phone (tools/library/build.py)
const QF_NICK_MAX = 24;
const QF_LINK_MAX = 300;
const QF_BODY_MAX = 8192;       // bytes in one request
const QF_SENDS_A_DAY = 5;       // songs from one address in 24 hours
const QF_HELD_A_DAY = 20;       // messages the gate holds, kept from one address in 24 hours
const QF_LOOKUPS_A_DAY = 60;
const QF_COUNTS_A_DAY = 600;    // reactions, likes and plays from one address in 24 hours
const QF_CLAIMS_A_DAY = 60;
const QF_WAITING_MAX = 3000;    // submissions waiting for Clive, all told: past this the slot rests
const QF_DB_MAX_BYTES = 50 * 1024 * 1024;
const QF_SEND_CREDITS = 2;
const QF_APPROVE_CREDITS = 10;
const QF_CODE_DAYS = 30;
// leg 6 (brief 06): the crowd and the share
const QF_HOT_MIN = 3;           // a 5 second slot needs this many reactions to be a hot moment
const QF_LIKES_PER_REWARD = 10; // every 10 likes on an approved card ...
const QF_LIKES_CREDITS = 5;     // ... pays its sender 5 free credits
const QF_LIKES_PAID_A_DAY = 4;  // at most 4 of those (20 credits) collected a day from one address
const QF_FRIEND_CREDITS = 5;    // a new player arrives through your link and spins once
const QF_FRIENDS_A_DAY = 3;     // at most 3 of those paid a day to one share code
const QF_FRIEND_DAYS = 30;      // a +5 note waits this long, then goes

/* ---------------------------------------------------------------- answers */

function qf_api_start(): void
{
    ini_set('display_errors', '0');
    ini_set('html_errors', '0');
    error_reporting(E_ALL);
    set_error_handler(function (int $no, string $msg): bool {
        if (!(error_reporting() & $no)) { return false; } // a warning silenced on purpose with @
        throw new ErrorException($msg, 0, $no);
    });
    set_exception_handler(function (Throwable $e): void {
        // Nothing about the visitor is written anywhere; the visitor sees only a plain word.
        if (!headers_sent()) { qf_headers(); http_response_code(500); }
        echo json_encode(['ok' => false, 'error' => 'server']);
    });
}

function qf_headers(int $cache = 0): void
{
    header('Content-Type: application/json; charset=utf-8');
    // Counts anyone may read (hot moments, the chart) may be kept a few seconds; everything else never.
    header($cache > 0 ? 'Cache-Control: public, max-age=' . min(300, $cache) : 'Cache-Control: no-store, max-age=0');
    header('X-Content-Type-Options: nosniff');
    header('X-Robots-Tag: noindex');
    header('Referrer-Policy: no-referrer');
}

/** @return never */
function qf_out(array $data, int $status = 200, int $cache = 0): void
{
    qf_headers($status === 200 ? $cache : 0);
    http_response_code($status);
    echo json_encode($data, JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE | JSON_HEX_TAG | JSON_HEX_AMP | JSON_HEX_APOS | JSON_HEX_QUOT | JSON_INVALID_UTF8_SUBSTITUTE);
    exit;
}

/** @return never */
function qf_fail(string $error, int $status = 400, array $extra = []): void
{
    qf_out(['ok' => false, 'error' => $error] + $extra, $status);
}

/** Only this method; and a POST from another site's page is refused. */
function qf_method(string $method): void
{
    $m = $_SERVER['REQUEST_METHOD'] ?? 'GET';
    if ($m !== $method) { header('Allow: ' . $method); qf_fail('method', 405); }
    if ($method === 'POST' && !qf_same_site(false)) { qf_fail('origin', 403); }
}

/** Is the request from this site's own pages? Strict (the desk): the browser must say so. */
function qf_same_site(bool $strict): bool
{
    $origin = $_SERVER['HTTP_ORIGIN'] ?? null;
    $host = strtolower((string) ($_SERVER['HTTP_HOST'] ?? ''));
    if (is_string($origin) && $origin !== '' && $origin !== 'null') {
        $p = parse_url($origin);
        $oh = strtolower(($p['host'] ?? '') . (isset($p['port']) ? ':' . $p['port'] : ''));
        return $oh !== '' && $oh === $host;
    }
    $sfs = $_SERVER['HTTP_SEC_FETCH_SITE'] ?? null;
    if (is_string($sfs)) { return $sfs === 'same-origin' || $sfs === 'none'; }
    return !$strict;
}

/** The request's fields, from JSON or a plain form. Over-long bodies are refused. */
function qf_input(): array
{
    $len = (int) ($_SERVER['CONTENT_LENGTH'] ?? 0);
    if ($len > QF_BODY_MAX) { qf_fail('long', 413); }
    $type = strtolower((string) ($_SERVER['CONTENT_TYPE'] ?? ''));
    if (strpos($type, 'application/json') === 0) {
        $raw = (string) file_get_contents('php://input', false, null, 0, QF_BODY_MAX + 1);
        if (strlen($raw) > QF_BODY_MAX) { qf_fail('long', 413); }
        $data = json_decode($raw, true, 8);
        return is_array($data) ? $data : [];
    }
    return $_POST;
}

/** A text field: a string, good UTF-8, no longer than $max letters. null when missing. */
function qf_text(array $in, string $key, int $max): ?string
{
    if (!array_key_exists($key, $in) || $in[$key] === null) { return null; }
    $v = $in[$key];
    if (is_int($v) || is_float($v)) { $v = (string) $v; }
    if (!is_string($v)) { qf_fail('field', 400, ['field' => $key]); }
    if (strlen($v) > $max * 4 + 16 || !qf_gate_utf8($v)) { qf_fail('field', 400, ['field' => $key]); }
    if (qf_gate_len($v) > $max) { qf_fail('long', 400, ['field' => $key]); }
    return $v;
}

/** The words as they will be kept and shown: no control or invisible characters, single spaces. */
function qf_clean_words(string $s): string
{
    $s = (string) preg_replace('/[\r\n\t]+/u', ' ', $s);
    return qf_gate_tidy_name($s);
}

/* ---------------------------------------------------------------- the database */

function qf_db(): PDO
{
    static $db = null;
    if ($db instanceof PDO) { return $db; }
    $dir = qf_data_dir();
    if (!is_dir($dir)) { throw new RuntimeException('no data folder'); }
    $db = new PDO('sqlite:' . $dir . '/qrious-fruity.sqlite', null, null, [
        PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
        PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
        PDO::ATTR_EMULATE_PREPARES => false,
    ]);
    $db->exec('PRAGMA busy_timeout = 4000');
    $db->exec('PRAGMA foreign_keys = ON');
    $v = (int) $db->query('PRAGMA user_version')->fetchColumn();
    if ($v < 1) { qf_schema($db); }
    if ($v < 2) { qf_schema_2($db); }
    return $db;
}

/** Version 2 (leg 6, brief 06): ONE ADDITIVE STEP. New tables and two new numbers with a default of 0;
    nothing renamed, nothing removed, no row changed. Run once, in one go, and safe if two visitors
    arrive at the same moment (the second finds it done). */
function qf_schema_2(PDO $db): void
{
    $db->exec('BEGIN IMMEDIATE');
    try {
        if ((int) $db->query('PRAGMA user_version')->fetchColumn() >= 2) { $db->exec('COMMIT'); return; }
        $has = function (string $table, string $col) use ($db): bool {
            foreach ($db->query('PRAGMA table_info(' . $table . ')') as $c) { if ($c['name'] === $col) { return true; } }
            return false;
        };
        // Hit My Core by week, for the weekly chart: a number against a song and a week, nothing else.
        $db->exec("CREATE TABLE IF NOT EXISTS weekly (song TEXT NOT NULL, what TEXT NOT NULL, week INTEGER NOT NULL, n INTEGER NOT NULL, PRIMARY KEY (song, what, week)) WITHOUT ROWID");
        // A +5 waiting for a share code (a new player came through that link and spun once). Gone after 30 days.
        $db->exec("CREATE TABLE IF NOT EXISTS friends (code TEXT NOT NULL, made INTEGER NOT NULL, paid INTEGER)");
        $db->exec("CREATE INDEX IF NOT EXISTS friends_code ON friends (code, paid)");
        // Likes on an approved card since it was approved, and how many tens of them have paid their sender.
        if (!$has('songs', 'likes')) { $db->exec('ALTER TABLE songs ADD COLUMN likes INTEGER NOT NULL DEFAULT 0'); }
        if (!$has('submissions', 'likes_paid')) { $db->exec('ALTER TABLE submissions ADD COLUMN likes_paid INTEGER NOT NULL DEFAULT 0'); }
        $db->exec('PRAGMA user_version = 2');
        $db->exec('COMMIT');
    } catch (Throwable $e) {
        $db->exec('ROLLBACK');
        throw $e;
    }
}

/** This week's number: weeks start on Monday 00:00 UTC (UK winter time). */
function qf_week(?int $at = null): int
{
    return intdiv(($at ?? time()) + 3 * 86400, 7 * 86400);
}

/** Made on first use (PLAN, leg 5). */
function qf_schema(PDO $db): void
{
    $db->exec('BEGIN IMMEDIATE');
    $db->exec("CREATE TABLE IF NOT EXISTS meta (k TEXT PRIMARY KEY, v TEXT NOT NULL)");
    // Each song sent in. state: waiting (for Clive), held (by the gate; never shown), approved, rejected.
    $db->exec("CREATE TABLE IF NOT EXISTS submissions (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        made INTEGER NOT NULL,
        video TEXT NOT NULL,
        title TEXT NOT NULL DEFAULT '',
        channel TEXT NOT NULL DEFAULT '',
        genre TEXT NOT NULL,
        message TEXT NOT NULL,
        nickname TEXT NOT NULL,
        nick_why TEXT NOT NULL DEFAULT '',
        gate TEXT NOT NULL,
        gate_message TEXT NOT NULL,
        gate_nick TEXT NOT NULL,
        rude INTEGER NOT NULL DEFAULT 0,
        state TEXT NOT NULL,
        ticket TEXT,
        paid INTEGER NOT NULL DEFAULT 0,
        decided INTEGER
    )");
    $db->exec("CREATE INDEX IF NOT EXISTS submissions_state ON submissions (state, id)");
    $db->exec("CREATE INDEX IF NOT EXISTS submissions_ticket ON submissions (ticket)");
    // Approved submissions join the library here, with Clive's genre, BPM, start and Dark mark.
    $db->exec("CREATE TABLE IF NOT EXISTS songs (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        submission INTEGER NOT NULL REFERENCES submissions (id),
        video TEXT NOT NULL,
        title TEXT NOT NULL,
        artist TEXT NOT NULL,
        genre TEXT NOT NULL,
        bpm INTEGER NOT NULL DEFAULT 100,
        start INTEGER NOT NULL DEFAULT 0,
        dark INTEGER NOT NULL DEFAULT 0,
        message TEXT NOT NULL,
        nickname TEXT NOT NULL,
        added INTEGER NOT NULL
    )");
    // Songs taken off the machine (starter or sent in), by Clive or by Check library.
    $db->exec("CREATE TABLE IF NOT EXISTS hidden (video TEXT PRIMARY KEY, why TEXT NOT NULL, made INTEGER NOT NULL)");
    // Counts against a song: what is play, like, or a reaction's name; bucket is the 5 second slot (-1 for none).
    $db->exec("CREATE TABLE IF NOT EXISTS counts (song TEXT NOT NULL, what TEXT NOT NULL, bucket INTEGER NOT NULL, n INTEGER NOT NULL, PRIMARY KEY (song, what, bucket)) WITHOUT ROWID");
    // Anonymous one-time codes for free credits. Only a hash of each code is kept.
    $db->exec("CREATE TABLE IF NOT EXISTS codes (hash TEXT PRIMARY KEY, credits INTEGER NOT NULL, why TEXT NOT NULL, made INTEGER NOT NULL, used INTEGER) WITHOUT ROWID");
    // The rate limit: a salted hash of an address, what it did, when. Kept 24 hours.
    $db->exec("CREATE TABLE IF NOT EXISTS rate (hash TEXT NOT NULL, what TEXT NOT NULL, at INTEGER NOT NULL)");
    $db->exec("CREATE INDEX IF NOT EXISTS rate_hash ON rate (hash, what, at)");
    $db->exec("CREATE INDEX IF NOT EXISTS rate_at ON rate (at)");
    // YouTube's answers about a video, kept a week so the look-up and the send-in ask once.
    $db->exec("CREATE TABLE IF NOT EXISTS oembed (video TEXT PRIMARY KEY, state TEXT NOT NULL, title TEXT NOT NULL, channel TEXT NOT NULL, at INTEGER NOT NULL) WITHOUT ROWID");
    // Sealed spins (leg 8): a friend's link that lands on a chosen card. Only the table for now.
    $db->exec("CREATE TABLE IF NOT EXISTS spins (id INTEGER PRIMARY KEY AUTOINCREMENT, hash TEXT NOT NULL UNIQUE, genre TEXT NOT NULL, note TEXT NOT NULL DEFAULT '', made INTEGER NOT NULL, used INTEGER)");
    $db->exec('PRAGMA user_version = 1');
    $db->exec('COMMIT');
}

/** Is there room? One visitor must never fill the disk. */
function qf_room(): bool
{
    $f = qf_data_dir() . '/qrious-fruity.sqlite';
    clearstatcache(true, $f);
    return !is_file($f) || filesize($f) < QF_DB_MAX_BYTES;
}

/* ---------------------------------------------------------------- the address, scrambled */

/** The salt: made by the server the first time, kept in the database in public/data/, never in the repo. */
function qf_salt(): string
{
    $db = qf_db();
    $s = $db->query("SELECT v FROM meta WHERE k = 'salt'")->fetchColumn();
    if (is_string($s) && strlen($s) >= 32) { return $s; }
    $new = bin2hex(random_bytes(32));
    $db->prepare("INSERT OR IGNORE INTO meta (k, v) VALUES ('salt', ?)")->execute([$new]);
    return (string) $db->query("SELECT v FROM meta WHERE k = 'salt'")->fetchColumn();
}

/** A salted hash of the visitor's address. The address itself is never kept or written anywhere.
    An IPv6 address counts by its first four groups (one home's whole block). */
function qf_who(): string
{
    $a = (string) ($_SERVER['REMOTE_ADDR'] ?? '');
    if (strpos($a, ':') !== false) {
        $bin = @inet_pton($a);
        if ($bin !== false && strlen($bin) === 16) { $a = bin2hex(substr($bin, 0, 8)); }
    }
    return hash_hmac('sha256', 'addr|' . $a, qf_salt());
}

function qf_rate_count(string $who, string $what): int
{
    $db = qf_db();
    $now = time();
    $db->prepare('DELETE FROM rate WHERE at < ?')->execute([$now - 86400]);
    $q = $db->prepare('SELECT COUNT(*) FROM rate WHERE hash = ? AND what = ? AND at >= ?');
    $q->execute([$who, $what, $now - 86400]);
    return (int) $q->fetchColumn();
}

function qf_rate_add(string $who, string $what): void
{
    qf_db()->prepare('INSERT INTO rate (hash, what, at) VALUES (?, ?, ?)')->execute([$who, $what, time()]);
}

/** Count and allow, or refuse with 'limit'. */
function qf_rate(string $who, string $what, int $limit): void
{
    if (qf_rate_count($who, $what) >= $limit) { qf_fail('limit', 429); }
    qf_rate_add($who, $what);
}

/* ---------------------------------------------------------------- YouTube */

/** The 11-letter video ID from a YouTube link, or null. Only YouTube's own addresses are read. */
function qf_video_id(string $link): ?string
{
    $link = trim($link);
    if ($link === '' || strlen($link) > QF_LINK_MAX || preg_match('/[\s<>"\'\\\\]/', $link)) { return null; }
    if (!preg_match('~^[a-z][a-z0-9+.-]*://~i', $link)) { $link = 'https://' . $link; }
    $p = parse_url($link);
    if (!is_array($p) || !isset($p['host'])) { return null; }
    $scheme = strtolower((string) ($p['scheme'] ?? ''));
    if ($scheme !== 'https' && $scheme !== 'http') { return null; }
    if (isset($p['user']) || isset($p['pass']) || isset($p['port'])) { return null; }
    $host = strtolower((string) $p['host']);
    $path = (string) ($p['path'] ?? '/');
    $id = null;
    if ($host === 'youtu.be' || $host === 'www.youtu.be') {
        if (preg_match('~^/([A-Za-z0-9_-]{11})/?$~', $path, $m)) { $id = $m[1]; }
    } elseif (in_array($host, ['youtube.com', 'www.youtube.com', 'm.youtube.com', 'music.youtube.com', 'youtube-nocookie.com', 'www.youtube-nocookie.com'], true)) {
        if ($path === '/watch' || $path === '/watch/') {
            parse_str((string) ($p['query'] ?? ''), $q);
            $v = $q['v'] ?? null;
            if (is_string($v) && preg_match('/^[A-Za-z0-9_-]{11}$/', $v)) { $id = $v; }
        } elseif (preg_match('~^/(?:shorts|embed|live|v)/([A-Za-z0-9_-]{11})/?$~', $path, $m)) {
            $id = $m[1];
        }
    }
    return $id;
}

/** Ask YouTube's oEmbed about a video: ok, notfound, noembed, or error (could not ask).
    The address asked is built here from the checked ID, never from what a visitor typed. */
function qf_oembed(string $id, bool $useKept = true): array
{
    if (!preg_match('/^[A-Za-z0-9_-]{11}$/', $id)) { return ['state' => 'notfound', 'title' => '', 'channel' => '']; }
    $db = qf_db();
    if ($useKept) {
        $q = $db->prepare('SELECT state, title, channel FROM oembed WHERE video = ? AND at > ?');
        $q->execute([$id, time() - 7 * 86400]);
        $row = $q->fetch();
        if ($row) { return $row; }
    }
    $url = 'https://www.youtube.com/oembed?format=json&url=' . rawurlencode('https://www.youtube.com/watch?v=' . $id);
    $code = 0;
    $body = '';
    if (function_exists('curl_init')) {
        $c = curl_init($url);
        curl_setopt_array($c, [
            CURLOPT_RETURNTRANSFER => true,
            CURLOPT_FOLLOWLOCATION => false,
            CURLOPT_CONNECTTIMEOUT => 4,
            CURLOPT_TIMEOUT => 6,
            CURLOPT_PROTOCOLS => CURLPROTO_HTTPS,
            CURLOPT_USERAGENT => 'QriousFruity/1 (song look-up)',
            CURLOPT_HTTPHEADER => ['Accept: application/json'],
        ]);
        $r = curl_exec($c);
        $code = (int) curl_getinfo($c, CURLINFO_RESPONSE_CODE);
        $body = is_string($r) ? substr($r, 0, 65536) : '';
        curl_close($c);
    } else {
        $ctx = stream_context_create(['http' => ['timeout' => 6, 'follow_location' => 0, 'ignore_errors' => true, 'user_agent' => 'QriousFruity/1 (song look-up)']]);
        $r = @file_get_contents($url, false, $ctx, 0, 65536);
        $body = is_string($r) ? $r : '';
        $hdr = function_exists('http_get_last_response_headers') ? (http_get_last_response_headers() ?? []) : ($http_response_header ?? []);
        if (isset($hdr[0]) && preg_match('~^HTTP/\S+\s+(\d{3})~', (string) $hdr[0], $m)) { $code = (int) $m[1]; }
    }
    $out = ['state' => 'error', 'title' => '', 'channel' => ''];
    if ($code === 200) {
        $j = json_decode($body, true);
        if (is_array($j)) {
            $out = ['state' => 'ok', 'title' => qf_cap_words((string) ($j['title'] ?? ''), 150), 'channel' => qf_cap_words((string) ($j['author_name'] ?? ''), 80)];
        }
    } elseif ($code === 401 || $code === 403) {
        $out['state'] = 'noembed';
    } elseif ($code === 400 || $code === 404) {
        $out['state'] = 'notfound';
    }
    if ($out['state'] !== 'error') {
        $db->prepare('INSERT OR REPLACE INTO oembed (video, state, title, channel, at) VALUES (?, ?, ?, ?, ?)')
            ->execute([$id, $out['state'], $out['title'], $out['channel'], time()]);
    }
    return $out;
}

function qf_cap_words(string $s, int $max): string
{
    if (!qf_gate_utf8($s)) { return ''; }
    $s = qf_clean_words($s);
    return function_exists('mb_substr') ? mb_substr($s, 0, $max, 'UTF-8') : substr($s, 0, $max);
}

/** Every song the machine can play: the starter library (read from public/library.js) and the approved. */
function qf_known_songs(): array
{
    static $known = null;
    if ($known !== null) { return $known; }
    $known = [];
    $lib = @file_get_contents(dirname(__DIR__) . '/library.js');
    if (is_string($lib) && preg_match_all('/\bid:\s*"([A-Za-z0-9_-]{11})"/', $lib, $m)) {
        foreach ($m[1] as $id) { $known[$id] = 'starter'; }
    }
    foreach (qf_db()->query('SELECT DISTINCT video FROM songs') as $row) { $known[$row['video']] = $known[$row['video']] ?? 'sent'; }
    return $known;
}

/* ---------------------------------------------------------------- codes for free credits */

/** A new one-time code worth a few free credits. Only its hash is kept. Never sold, never worth money. */
function qf_code_new(int $credits, string $why): string
{
    $code = bin2hex(random_bytes(20));
    qf_db()->prepare('INSERT INTO codes (hash, credits, why, made) VALUES (?, ?, ?, ?)')
        ->execute([hash('sha256', $code), max(1, min(10, $credits)), $why, time()]);
    return $code;
}

function qf_secret_ok($s): bool
{
    return is_string($s) && preg_match('/^[a-f0-9]{40}$/', $s) === 1;
}

/* ---------------------------------------------------------------- the work, as functions (the scripts and the tests call these) */

/** A song sent in. Returns [http status, answer]. $who is the salted hash of the sender's address. */
function qf_submit(array $in, string $who): array
{
    // The trap: a field people never see. Anything in it is a robot: say thank you, keep nothing.
    $trap = $in['extra'] ?? '';
    if (!is_string($trap) || trim($trap) !== '') { return [200, ['ok' => true, 'kind' => 'clear', 'filed' => false]]; }

    $link = qf_text($in, 'link', QF_LINK_MAX) ?? '';
    $genre = qf_text($in, 'genre', 12) ?? '';
    $raw = qf_text($in, 'message', QF_MESSAGE_MAX) ?? '';
    $rawNick = qf_text($in, 'nickname', QF_NICK_MAX) ?? '';

    // THE GATE FIRST, before anything else is judged: a person in danger gets the safety card
    // even if the link is wrong. The raw words and the words as they would be shown are both read.
    $message = qf_clean_words($raw);
    $gateMessage = qf_gate_worst(qf_gate_check($raw), qf_gate_check($message));
    $nick = qf_gate_nickname($rawNick);
    $gateNick = qf_gate_worst($nick['kind'], qf_gate_check(qf_clean_words($rawNick)));
    $kind = qf_gate_worst($gateMessage, $gateNick);

    $id = qf_video_id($link);
    if (!in_array($genre, QF_GENRES, true)) { $genre = ''; }

    if ($kind !== 'clear') {
        // HELD: never shown to anyone else; waits in Clive's queue, marked. No credits, no show.
        // The words are kept as typed (the nickname too), so Clive reads what the sender wrote.
        if (!qf_room() || qf_rate_count($who, 'held') >= QF_HELD_A_DAY) {
            return [200, ['ok' => true, 'kind' => $kind, 'held' => true, 'stored' => false]];
        }
        $db = qf_db();
        $db->prepare('INSERT INTO submissions (made, video, genre, message, nickname, nick_why, gate, gate_message, gate_nick, rude, state)
                      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)')
            ->execute([time(), $id ?? '', $genre, $message, qf_clean_words($rawNick), $nick['why'],
                       $kind, $gateMessage, $gateNick, qf_gate_rude($message) ? 1 : 0, 'held']);
        $ref = (int) $db->lastInsertId();
        qf_rate_add($who, 'held');
        return [200, ['ok' => true, 'kind' => $kind, 'held' => true, 'stored' => true, 'ref' => 'QF-' . $ref]];
    }

    // An ordinary message: now the rest is checked.
    if ($id === null) { return [400, ['ok' => false, 'error' => 'link', 'kind' => 'clear']]; }
    if ($genre === '') { return [400, ['ok' => false, 'error' => 'genre', 'kind' => 'clear']]; }
    if (qf_gate_len($message) < 2) { return [400, ['ok' => false, 'error' => 'message', 'kind' => 'clear']]; }
    if (!qf_room()) { return [503, ['ok' => false, 'error' => 'full', 'kind' => 'clear']]; }
    $db = qf_db();
    if ((int) $db->query("SELECT COUNT(*) FROM submissions WHERE state = 'waiting'")->fetchColumn() >= QF_WAITING_MAX) {
        return [503, ['ok' => false, 'error' => 'full', 'kind' => 'clear']];
    }
    if (qf_rate_count($who, 'send') >= QF_SENDS_A_DAY) { return [429, ['ok' => false, 'error' => 'limit', 'kind' => 'clear']]; }

    $yt = qf_oembed($id);
    if ($yt['state'] === 'notfound') { return [400, ['ok' => false, 'error' => 'notfound', 'kind' => 'clear']]; }
    if ($yt['state'] === 'noembed') { return [400, ['ok' => false, 'error' => 'noembed', 'kind' => 'clear']]; }

    $ticket = bin2hex(random_bytes(20));
    $db->prepare('INSERT INTO submissions (made, video, title, channel, genre, message, nickname, nick_why, gate, gate_message, gate_nick, rude, state, ticket)
                  VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)')
        ->execute([time(), $id, $yt['title'], $yt['channel'], $genre, $message, $nick['shown'], $nick['why'],
                   'clear', $gateMessage, $gateNick, qf_gate_rude($message) ? 1 : 0, 'waiting', hash('sha256', $ticket)]);
    $ref = (int) $db->lastInsertId();
    qf_rate_add($who, 'send');
    return [200, [
        'ok' => true, 'kind' => 'clear', 'filed' => true, 'ref' => 'QF-' . $ref,
        'nickname' => $nick['shown'], 'nick_why' => $nick['why'],
        'title' => $yt['title'], 'channel' => $yt['channel'],
        'reward' => qf_code_new(QF_SEND_CREDITS, 'send'), 'ticket' => $ticket,
    ]];
}

/** Codes and tickets turned into free credits, each once. Leg 6: a ticket for an approved card is kept
    by the device after its +10, and collects +5 for every 10 likes; { me } collects the +5 notes against
    the device's share code. $who (the salted hash) caps what one address collects in a day. */
function qf_claim(array $in, string $who = ''): array
{
    $db = qf_db();
    $now = time();
    $credits = 0;
    $approved = [];
    $done = [];
    $likes = 0;
    $friends = 0;
    $code = $in['code'] ?? null;
    if ($code !== null) {
        if (!qf_secret_ok($code)) { return [400, ['ok' => false, 'error' => 'code']]; }
        $q = $db->prepare('UPDATE codes SET used = ? WHERE hash = ? AND used IS NULL AND made > ?');
        $q->execute([$now, hash('sha256', $code), $now - QF_CODE_DAYS * 86400]);
        if ($q->rowCount() === 1) {
            $r = $db->prepare('SELECT credits FROM codes WHERE hash = ?');
            $r->execute([hash('sha256', $code)]);
            $credits += (int) $r->fetchColumn();
        }
    }
    $tickets = $in['tickets'] ?? [];
    if (!is_array($tickets) || count($tickets) > 20) { return [400, ['ok' => false, 'error' => 'tickets']]; }
    foreach (array_values($tickets) as $t) {
        if (!qf_secret_ok($t)) { $done[] = is_string($t) ? substr($t, 0, 40) : ''; continue; }
        $h = hash('sha256', $t);
        $q = $db->prepare('SELECT id, state, paid, likes_paid FROM submissions WHERE ticket = ?');
        $q->execute([$h]);
        $row = $q->fetch();
        if (!$row || $row['state'] === 'rejected' || $row['state'] === 'held') { $done[] = $t; continue; }
        if ($row['state'] !== 'approved') { continue; } // still waiting for Clive: the device keeps it
        if ((int) $row['paid'] === 0) {
            $u = $db->prepare('UPDATE submissions SET paid = 1 WHERE id = ? AND paid = 0');
            $u->execute([$row['id']]);
            if ($u->rowCount() === 1) { $credits += QF_APPROVE_CREDITS; $approved[] = 'QF-' . $row['id']; }
        }
        // THE LIKES REWARD: +5 for every 10 likes the approved card has had, each ten paid once.
        $l = $db->prepare('SELECT COALESCE(MAX(likes), 0) FROM songs WHERE submission = ?');
        $l->execute([$row['id']]);
        $due = intdiv((int) $l->fetchColumn(), QF_LIKES_PER_REWARD) - (int) $row['likes_paid'];
        if ($due > 0 && $who !== '') {
            $room = QF_LIKES_PAID_A_DAY - qf_rate_count($who, 'likes');
            $pay = min($due, max(0, $room));
            if ($pay > 0) {
                $u = $db->prepare('UPDATE submissions SET likes_paid = likes_paid + ? WHERE id = ? AND likes_paid = ?');
                $u->execute([$pay, $row['id'], (int) $row['likes_paid']]);
                if ($u->rowCount() === 1) {
                    for ($i = 0; $i < $pay; $i++) { qf_rate_add($who, 'likes'); }
                    $likes += $pay * QF_LIKES_CREDITS;
                }
            }
        }
    }
    // THE FRIENDS: the device proves it holds the secret behind its share code; the +5 notes are paid once.
    $me = $in['me'] ?? null;
    if ($me !== null) {
        if (!qf_secret_ok($me)) { return [400, ['ok' => false, 'error' => 'me']]; }
        $code = qf_share_code($me);
        $db->prepare('DELETE FROM friends WHERE made < ?')->execute([$now - QF_FRIEND_DAYS * 86400]);
        $p = $db->prepare('SELECT COUNT(*) FROM friends WHERE code = ? AND paid >= ?');
        $p->execute([$code, $now - 86400]);
        $room = QF_FRIENDS_A_DAY - (int) $p->fetchColumn();
        if ($room > 0) {
            $q = $db->prepare('SELECT rowid FROM friends WHERE code = ? AND paid IS NULL ORDER BY made LIMIT ' . (int) $room);
            $q->execute([$code]);
            $u = $db->prepare('UPDATE friends SET paid = ? WHERE rowid = ? AND paid IS NULL');
            foreach ($q->fetchAll() as $f) {
                $u->execute([$now, $f['rowid']]);
                if ($u->rowCount() === 1) { $friends += QF_FRIEND_CREDITS; }
            }
        }
    }
    // Old codes go: used or not, after 30 days nothing is kept.
    $db->prepare('DELETE FROM codes WHERE made < ?')->execute([$now - QF_CODE_DAYS * 86400]);
    return [200, ['ok' => true, 'credits' => $credits + $likes + $friends, 'approved' => $approved, 'done' => $done, 'likes' => $likes, 'friends' => $friends]];
}

/** The public share code for a device's secret: 16 letters that cannot be turned back into the secret. */
function qf_share_code(string $me): string
{
    return substr(hash('sha256', 'qf-share|' . $me), 0, 16);
}

/** A new player came through a share link and spun once: a +5 note against the code. Quiet whatever
    happens (the page never needs to know): one a day from one address, at most 3 a day to one code. */
function qf_arrive(array $in, string $who): array
{
    $code = $in['from'] ?? '';
    if (!is_string($code) || !preg_match('/^[a-f0-9]{16}$/', $code)) { return [400, ['ok' => false, 'error' => 'from']]; }
    if (!qf_room() || qf_rate_count($who, 'arrive') >= 1) { return [200, ['ok' => true]]; }
    qf_rate_add($who, 'arrive');
    $db = qf_db();
    $q = $db->prepare('SELECT COUNT(*) FROM friends WHERE code = ? AND made >= ?');
    $q->execute([$code, time() - 86400]);
    if ((int) $q->fetchColumn() >= QF_FRIENDS_A_DAY) { return [200, ['ok' => true]]; }
    $db->prepare('INSERT INTO friends (code, made) VALUES (?, ?)')->execute([$code, time()]);
    return [200, ['ok' => true]];
}

/** Leg 8 (brief 08, card 12): a note TYPED for a sealed spin. OFF: it answers "off" and reads nothing unless the
    host sets QF_TYPED_NOTES=1, because a clear note would reach a friend before Clive reads it. When on, the gate
    reads it here again. HELD: kept for Clive like any held message (no link, marked "a sealed spin note"), never
    shown, and the sender gets the gate's card. CLEAR: nothing is kept; the cleaned words are given back. */
const QF_NOTE_MAX = 80;
const QF_NOTES_A_DAY = 30;
function qf_note(array $in, string $who): array
{
    if (getenv('QF_TYPED_NOTES') !== '1') { return [404, ['ok' => false, 'error' => 'off']]; }
    $raw = qf_text($in, 'note', QF_NOTE_MAX) ?? '';
    $genre = qf_text($in, 'genre', 12) ?? '';
    if (!in_array($genre, QF_GENRES, true)) { $genre = ''; }
    $note = qf_clean_words($raw);
    $kind = qf_gate_worst(qf_gate_check($raw), qf_gate_check($note));
    if ($kind !== 'clear') {
        if (!qf_room() || qf_rate_count($who, 'held') >= QF_HELD_A_DAY) {
            return [200, ['ok' => true, 'kind' => $kind, 'held' => true, 'stored' => false]];
        }
        $db = qf_db();
        $db->prepare('INSERT INTO submissions (made, video, genre, message, nickname, nick_why, gate, gate_message, gate_nick, rude, state)
                      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)')
            ->execute([time(), '', $genre, $note, 'a sealed spin note', '', $kind, $kind, 'clear', qf_gate_rude($note) ? 1 : 0, 'held']);
        qf_rate_add($who, 'held');
        return [200, ['ok' => true, 'kind' => $kind, 'held' => true, 'stored' => true, 'ref' => 'QF-' . (int) $db->lastInsertId()]];
    }
    if (qf_gate_len($note) < 2) { return [400, ['ok' => false, 'error' => 'note', 'kind' => 'clear']]; }
    if (qf_gate_rude($note)) { return [400, ['ok' => false, 'error' => 'rude', 'kind' => 'clear']]; }
    if (qf_rate_count($who, 'note') >= QF_NOTES_A_DAY) { return [429, ['ok' => false, 'error' => 'limit', 'kind' => 'clear']]; }
    qf_rate_add($who, 'note');
    return [200, ['ok' => true, 'kind' => 'clear', 'held' => false, 'note' => $note]];
}

/** A song's counts, for anyone: each reaction's total, its likes, and its hottest 5 second slot (if it has
    at least 3 reactions). Read only. */
function qf_heat(array $in): array
{
    $song = $in['song'] ?? '';
    if (!is_string($song) || !preg_match('/^[A-Za-z0-9_-]{11}$/', $song)) { return [400, ['ok' => false, 'error' => 'song']]; }
    $db = qf_db();
    $kinds = ['core' => 0, 'laugh' => 0, 'heart' => 0, 'thanks' => 0, 'ohyeah' => 0, 'letsgo' => 0];
    $likes = 0;
    $q = $db->prepare('SELECT what, SUM(n) AS n FROM counts WHERE song = ? GROUP BY what');
    $q->execute([$song]);
    foreach ($q as $r) {
        if ($r['what'] === 'like') { $likes = (int) $r['n']; }
        elseif (strpos($r['what'], 'react:') === 0 && isset($kinds[substr($r['what'], 6)])) { $kinds[substr($r['what'], 6)] = (int) $r['n']; }
    }
    $h = $db->prepare("SELECT bucket, SUM(n) AS n FROM counts WHERE song = ? AND what LIKE 'react:%' AND bucket >= 0 GROUP BY bucket ORDER BY n DESC, bucket ASC LIMIT 1");
    $h->execute([$song]);
    $top = $h->fetch();
    $hot = $top && (int) $top['n'] >= QF_HOT_MIN ? ['at' => (int) $top['bucket'] * 5, 'n' => (int) $top['n']] : null;
    return [200, ['ok' => true, 'song' => $song, 'kinds' => $kinds, 'likes' => $likes, 'hot' => $hot]];
}

/** The weekly chart: the five songs with the most Hit My Core since Monday, only songs the machine plays. */
function qf_chart(): array
{
    $db = qf_db();
    $known = qf_known_songs();
    $hidden = [];
    foreach ($db->query('SELECT video FROM hidden') as $r) { $hidden[$r['video']] = true; }
    $db->prepare('DELETE FROM weekly WHERE week < ?')->execute([qf_week() - 8]); // only the last two months are kept
    $q = $db->prepare("SELECT song, n FROM weekly WHERE what = 'react:core' AND week = ? ORDER BY n DESC, song ASC LIMIT 40");
    $q->execute([qf_week()]);
    $out = [];
    foreach ($q as $r) {
        if (!isset($known[$r['song']]) || isset($hidden[$r['song']])) { continue; }
        $out[] = ['id' => $r['song'], 'n' => (int) $r['n']];
        if (count($out) === 5) { break; }
    }
    return [200, ['ok' => true, 'week' => qf_week(), 'songs' => $out]];
}

/** The songs Clive approved, still clean by today's gate, and the songs taken off. */
function qf_feed(): array
{
    $db = qf_db();
    $hidden = [];
    foreach ($db->query('SELECT video FROM hidden ORDER BY video') as $r) { $hidden[] = $r['video']; }
    $songs = [];
    $q = $db->query("SELECT s.id, s.submission, s.video, s.title, s.artist, s.genre, s.bpm, s.start, s.dark, s.message, s.nickname
                     FROM songs s JOIN submissions u ON u.id = s.submission
                     WHERE u.state = 'approved' AND u.gate = 'clear' ORDER BY s.id");
    foreach ($q as $r) {
        if (in_array($r['video'], $hidden, true)) { continue; }
        // Read by the gate again, every time: a phrase added since approval still keeps it off.
        if (qf_gate_check($r['message']) !== 'clear') { continue; }
        $n = qf_gate_nickname($r['nickname']);
        if ($n['kind'] !== 'clear') { continue; }
        $songs[] = [
            'id' => $r['video'], 'title' => $r['title'], 'artist' => $r['artist'], 'genre' => $r['genre'],
            'bpm' => (int) $r['bpm'], 'start' => (int) $r['start'], 'dark' => (bool) $r['dark'], 'jackpot' => false,
            'card' => $r['message'], 'by' => $n['shown'], 'ref' => 'QF-' . $r['submission'],
        ];
    }
    return [200, ['ok' => true, 'songs' => $songs, 'hidden' => $hidden]];
}

/** One count against a song: a play, a like, or a reaction in its 5 second slot (at: -1 is a reaction
    on the card, after the song: counted, but not part of any moment). Leg 6: Hit My Core is also counted
    by week (the chart); a like counts once a day per song from one address, and adds to an approved
    card's likes (its sender's reward). Nothing about who pressed is kept. */
function qf_count(array $in, string $what, string $who = ''): array
{
    $song = $in['song'] ?? '';
    if (!is_string($song) || !preg_match('/^[A-Za-z0-9_-]{11}$/', $song)) { return [400, ['ok' => false, 'error' => 'song']]; }
    if (!isset(qf_known_songs()[$song])) { return [404, ['ok' => false, 'error' => 'song']]; }
    $bucket = -1;
    $kind = $what;
    if ($what === 'react') {
        $k = $in['kind'] ?? '';
        $kinds = ['core', 'laugh', 'heart', 'thanks', 'ohyeah', 'letsgo'];
        if (!is_string($k) || !in_array($k, $kinds, true)) { return [400, ['ok' => false, 'error' => 'kind']]; }
        $at = $in['at'] ?? 0;
        if (!is_int($at) && !(is_string($at) && ctype_digit($at)) && !is_float($at)) { return [400, ['ok' => false, 'error' => 'at']]; }
        $onCard = $at === -1 || $at === '-1';
        $at = (int) $at;
        if (!$onCard && ($at < 0 || $at > 7200)) { return [400, ['ok' => false, 'error' => 'at']]; }
        $bucket = $onCard ? -1 : intdiv($at, 5);
        $kind = 'react:' . $k;
    }
    if (!qf_room()) { return [503, ['ok' => false, 'error' => 'full']]; }
    $db = qf_db();
    if ($what === 'like' && $who !== '') {
        if (qf_rate_count($who, 'like:' . $song) >= 1) { return [200, ['ok' => true, 'counted' => false]]; }
        qf_rate_add($who, 'like:' . $song);
    }
    $db->prepare('INSERT INTO counts (song, what, bucket, n) VALUES (?, ?, ?, 1) ON CONFLICT (song, what, bucket) DO UPDATE SET n = n + 1')
        ->execute([$song, $kind, $bucket]);
    if ($kind === 'react:core') {
        $db->prepare('INSERT INTO weekly (song, what, week, n) VALUES (?, ?, ?, 1) ON CONFLICT (song, what, week) DO UPDATE SET n = n + 1')
            ->execute([$song, $kind, qf_week()]);
    }
    if ($what === 'like') {
        $db->prepare('UPDATE songs SET likes = likes + 1 WHERE video = ?')->execute([$song]);
    }
    return [200, ['ok' => true, 'counted' => true]];
}
