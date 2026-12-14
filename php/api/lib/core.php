<?php
// Funzioni di base: configurazione, cartella dati privata, database SQLite, risposte JSON, sessione.
// PHP puro (8.1+), nessuna dipendenza esterna: deve continuare a funzionare senza manutenzione.
declare(strict_types=1);

/** Cartella pubblica del sito (dove stanno index.html, api/, content/). */
define('THUNDER_ROOT', dirname(__DIR__, 2));

function cfg(string $key, $default = null)
{
    static $config = null;
    if ($config === null) {
        $file = dirname(__DIR__) . '/config.php';
        $config = is_file($file) ? (array) require $file : [];
    }
    return $config[$key] ?? $default;
}

/** Scrive .htaccess + index.html che impediscono l'accesso via web a una cartella. */
function protect_dir(string $dir): void
{
    if (!is_file("$dir/.htaccess")) {
        @file_put_contents("$dir/.htaccess", "<IfModule mod_authz_core.c>\n  Require all denied\n</IfModule>\n<IfModule !mod_authz_core.c>\n  Order allow,deny\n  Deny from all\n</IfModule>\n");
    }
    if (!is_file("$dir/index.html")) {
        @file_put_contents("$dir/index.html", '');
    }
}

function ensure_dir(string $dir): string
{
    if (!is_dir($dir) && !@mkdir($dir, 0755, true) && !is_dir($dir)) {
        fail("Impossibile creare la cartella $dir: controlla i permessi di scrittura.", 500);
    }
    return $dir;
}

/** Cartella privata: database, sessioni. Di default THUNDER_ROOT/_private, protetta da .htaccess. */
function data_dir(): string
{
    static $dir = null;
    if ($dir === null) {
        $dir = rtrim((string) (cfg('data_dir') ?: THUNDER_ROOT . '/_private'), '/\\');
        ensure_dir($dir);
        protect_dir($dir);
    }
    return $dir;
}

function db(): PDO
{
    static $pdo = null;
    if ($pdo) {
        return $pdo;
    }
    if (!extension_loaded('pdo_sqlite')) {
        fail("L'hosting non ha l'estensione SQLite (pdo_sqlite) attiva.", 500);
    }
    $pdo = new PDO('sqlite:' . data_dir() . '/thunder.sqlite', null, null, [
        PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
        PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
    ]);
    $pdo->exec('PRAGMA busy_timeout = 5000');
    $pdo->exec('PRAGMA foreign_keys = ON');
    $pdo->exec('CREATE TABLE IF NOT EXISTS revisions (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        created_at TEXT NOT NULL,
        summary TEXT NOT NULL,
        data TEXT NOT NULL
    )');
    $pdo->exec('CREATE TABLE IF NOT EXISTS users (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        username TEXT NOT NULL UNIQUE,
        hash TEXT NOT NULL,
        updated_at TEXT NOT NULL
    )');
    $pdo->exec('CREATE TABLE IF NOT EXISTS login_attempts (ip TEXT NOT NULL, at INTEGER NOT NULL)');
    $pdo->exec('CREATE INDEX IF NOT EXISTS login_attempts_at ON login_attempts (at)');
    return $pdo;
}

function now_iso(): string
{
    return gmdate('Y-m-d\TH:i:s\Z');
}

/** @return never */
function json_out($data, int $status = 200): void
{
    http_response_code($status);
    header('Content-Type: application/json; charset=utf-8');
    header('Cache-Control: no-store');
    header('X-Content-Type-Options: nosniff');
    echo json_encode($data, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
    exit;
}

/** Errore mostrato all'utente del pannello. @return never */
function fail(string $message, int $status = 400): void
{
    json_out(['error' => $message], $status);
}

function request_json(): array
{
    $raw = file_get_contents('php://input') ?: '';
    if (strlen($raw) > 5_000_000) {
        fail('Richiesta troppo grande.', 413);
    }
    $data = json_decode($raw, true);
    if (!is_array($data)) {
        fail('Richiesta non valida.');
    }
    return $data;
}

function is_https(): bool
{
    return (!empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off')
        || (($_SERVER['HTTP_X_FORWARDED_PROTO'] ?? '') === 'https')
        || ((int) ($_SERVER['SERVER_PORT'] ?? 0) === 443);
}

function site_url(): string
{
    $configured = (string) cfg('site_url', '');
    if ($configured !== '') {
        return rtrim($configured, '/');
    }
    $host = preg_replace('/[^A-Za-z0-9.\-:\[\]]/', '', (string) ($_SERVER['HTTP_HOST'] ?? 'localhost'));
    return (is_https() ? 'https' : 'http') . '://' . $host;
}

function client_ip(): string
{
    return substr((string) ($_SERVER['REMOTE_ADDR'] ?? 'unknown'), 0, 64);
}

/** Scrittura atomica: file temporaneo + rename, così chi legge non vede mai un file a metà. */
function write_atomic(string $path, string $content): void
{
    ensure_dir(dirname($path));
    $tmp = $path . '.' . bin2hex(random_bytes(4)) . '.tmp';
    if (file_put_contents($tmp, $content, LOCK_EX) === false) {
        fail("Impossibile scrivere $path: controlla i permessi.", 500);
    }
    if (!@rename($tmp, $path)) {
        // Windows non sovrascrive con rename
        @unlink($path);
        if (!@rename($tmp, $path)) {
            @unlink($tmp);
            fail("Impossibile aggiornare $path.", 500);
        }
    }
    @chmod($path, 0644);
}

function text_len(string $s): int
{
    return function_exists('mb_strlen') ? mb_strlen($s, 'UTF-8') : (int) preg_match_all('/./us', $s);
}

/** "Panca FID Regolabile" -> "panca-fid-regolabile" */
function slugify(string $s): string
{
    $map = ['à' => 'a', 'á' => 'a', 'â' => 'a', 'ä' => 'a', 'è' => 'e', 'é' => 'e', 'ê' => 'e', 'ë' => 'e', 'ì' => 'i', 'í' => 'i', 'î' => 'i', 'ï' => 'i', 'ò' => 'o', 'ó' => 'o', 'ô' => 'o', 'ö' => 'o', 'ù' => 'u', 'ú' => 'u', 'û' => 'u', 'ü' => 'u', 'ç' => 'c', 'ñ' => 'n', '×' => 'x'];
    $s = strtr(strtolower($s), $map);
    $s = (string) preg_replace('/[^a-z0-9]+/', '-', $s);
    return trim(substr(trim($s, '-'), 0, 80), '-');
}
