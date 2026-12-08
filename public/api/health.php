<?php
// The server check: three facts about this server, as JSON, and nothing else.
//   php       the version of PHP, as two numbers
//   sqlite    can PHP open a SQLite database (through PDO)?
//   writable  can PHP make a file in ../data/, where the database will live?
// It keeps nothing, reads nothing a visitor sends, and tells nothing about who asked.
declare(strict_types=1);

header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');
header('X-Robots-Tag: noindex');

$sqlite = extension_loaded('pdo_sqlite')
    && class_exists('PDO')
    && in_array('sqlite', PDO::getAvailableDrivers(), true);

// Really try it: make a small file in the data folder and take it away again.
$writable = false;
$dir = dirname(__DIR__) . '/data';
if (is_dir($dir)) {
    $probe = $dir . '/.health-' . bin2hex(random_bytes(6));
    if (@file_put_contents($probe, 'x') !== false) {
        $writable = true;
        @unlink($probe);
    }
}

echo json_encode([
    'php' => PHP_MAJOR_VERSION . '.' . PHP_MINOR_VERSION,
    'sqlite' => $sqlite,
    'writable' => $writable,
]);
