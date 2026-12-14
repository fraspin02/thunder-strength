<?php
// Accesso al pannello: un solo utente, sessione protetta, CSRF, blocco dei tentativi ripetuti.
declare(strict_types=1);

const SESSION_IDLE = 7200;        // 2 ore di inattività
const LOGIN_WINDOW = 900;         // 15 minuti
const LOGIN_MAX_PER_IP = 8;
const LOGIN_MAX_GLOBAL = 60;
const MIN_PASSWORD = 10;

function start_session(): void
{
    if (session_status() === PHP_SESSION_ACTIVE) {
        return;
    }
    $dir = ensure_dir(data_dir() . '/sessions');
    session_save_path($dir);
    ini_set('session.use_strict_mode', '1');
    ini_set('session.use_only_cookies', '1');
    ini_set('session.gc_maxlifetime', (string) SESSION_IDLE);
    ini_set('session.gc_probability', '1');
    ini_set('session.gc_divisor', '50');
    session_name('thunder_admin');
    session_set_cookie_params([
        'lifetime' => 0,
        'path' => '/',
        'secure' => is_https(),
        'httponly' => true,
        'samesite' => 'Strict',
    ]);
    session_start();
    $last = (int) ($_SESSION['last'] ?? 0);
    if ($last && time() - $last > SESSION_IDLE) {
        $_SESSION = [];
        session_regenerate_id(true);
    }
    $_SESSION['last'] = time();
}

function current_user(): ?string
{
    start_session();
    return isset($_SESSION['user']) ? (string) $_SESSION['user'] : null;
}

function csrf_token(): string
{
    start_session();
    if (empty($_SESSION['csrf'])) {
        $_SESSION['csrf'] = bin2hex(random_bytes(32));
    }
    return $_SESSION['csrf'];
}

function require_user(): string
{
    $user = current_user();
    if ($user === null) {
        fail('Sessione scaduta: accedi di nuovo.', 401);
    }
    return $user;
}

/** Richieste che modificano dati: token CSRF e stessa origine. */
function require_write(): string
{
    $user = require_user();
    $sent = (string) ($_SERVER['HTTP_X_CSRF_TOKEN'] ?? '');
    if ($sent === '' || !hash_equals(csrf_token(), $sent)) {
        fail('Sessione non valida: ricarica la pagina.', 403);
    }
    check_origin();
    return $user;
}

function check_origin(): void
{
    $origin = (string) ($_SERVER['HTTP_ORIGIN'] ?? '');
    if ($origin === '') {
        return;
    }
    $host = (string) ($_SERVER['HTTP_HOST'] ?? '');
    if (strcasecmp((string) parse_url($origin, PHP_URL_HOST) . (parse_url($origin, PHP_URL_PORT) ? ':' . parse_url($origin, PHP_URL_PORT) : ''), $host) !== 0) {
        fail('Origine non consentita.', 403);
    }
}

function login_blocked(): bool
{
    $db = db();
    $since = time() - LOGIN_WINDOW;
    $db->prepare('DELETE FROM login_attempts WHERE at < ?')->execute([$since]);
    $ip = $db->prepare('SELECT COUNT(*) FROM login_attempts WHERE ip = ? AND at >= ?');
    $ip->execute([client_ip(), $since]);
    $all = $db->prepare('SELECT COUNT(*) FROM login_attempts WHERE at >= ?');
    $all->execute([$since]);
    return (int) $ip->fetchColumn() >= LOGIN_MAX_PER_IP || (int) $all->fetchColumn() >= LOGIN_MAX_GLOBAL;
}

/** Hash iniziale scritto nel config da scripts/package.mjs: pbkdf2$sha256$iterazioni$salt$hash (base64). */
function verify_initial(string $password, string $stored): bool
{
    $parts = explode('$', $stored);
    if (count($parts) !== 5 || $parts[0] !== 'pbkdf2' || $parts[1] !== 'sha256') {
        return false;
    }
    $salt = base64_decode($parts[3], true);
    $hash = base64_decode($parts[4], true);
    if ($salt === false || $hash === false) {
        return false;
    }
    $calc = hash_pbkdf2('sha256', $password, $salt, (int) $parts[2], strlen($hash), true);
    return hash_equals($hash, $calc);
}

function attempt_login(string $username, string $password): bool
{
    $db = db();
    $row = $db->query('SELECT id, username, hash FROM users LIMIT 1')->fetch();
    $ok = false;
    if ($row) {
        $ok = hash_equals(strtolower($row['username']), strtolower($username)) && password_verify($password, $row['hash']);
        if ($ok && password_needs_rehash($row['hash'], PASSWORD_DEFAULT)) {
            $db->prepare('UPDATE users SET hash = ?, updated_at = ? WHERE id = ?')->execute([password_hash($password, PASSWORD_DEFAULT), now_iso(), $row['id']]);
        }
    } else {
        // Primo accesso: credenziali iniziali dal config, poi salvate nel database
        $initialUser = (string) cfg('admin_user', '');
        $initialHash = (string) cfg('admin_initial_hash', '');
        if ($initialUser === '' || $initialHash === '') {
            fail('Credenziali iniziali non configurate (api/config.php).', 500);
        }
        $ok = hash_equals(strtolower($initialUser), strtolower($username)) && verify_initial($password, $initialHash);
        if ($ok) {
            $db->prepare('INSERT INTO users (username, hash, updated_at) VALUES (?, ?, ?)')->execute([$initialUser, password_hash($password, PASSWORD_DEFAULT), now_iso()]);
            $username = $initialUser;
        }
    }
    if (!$ok) {
        $db->prepare('INSERT INTO login_attempts (ip, at) VALUES (?, ?)')->execute([client_ip(), time()]);
        usleep(400000);
        return false;
    }
    $db->prepare('DELETE FROM login_attempts WHERE ip = ?')->execute([client_ip()]);
    start_session();
    session_regenerate_id(true);
    $_SESSION['user'] = $row['username'] ?? $username;
    $_SESSION['csrf'] = bin2hex(random_bytes(32));
    return true;
}

function logout(): void
{
    start_session();
    $_SESSION = [];
    if (ini_get('session.use_cookies')) {
        $p = session_get_cookie_params();
        setcookie(session_name(), '', ['expires' => time() - 3600, 'path' => $p['path'], 'secure' => $p['secure'], 'httponly' => true, 'samesite' => 'Strict']);
    }
    session_destroy();
}

function change_password(string $current, string $new): void
{
    $db = db();
    $row = $db->query('SELECT id, hash FROM users LIMIT 1')->fetch();
    if (!$row || !password_verify($current, $row['hash'])) {
        fail('La password attuale non è corretta.');
    }
    if (text_len($new) < MIN_PASSWORD) {
        fail('La nuova password deve avere almeno ' . MIN_PASSWORD . ' caratteri.');
    }
    $db->prepare('UPDATE users SET hash = ?, updated_at = ? WHERE id = ?')->execute([password_hash($new, PASSWORD_DEFAULT), now_iso(), $row['id']]);
    session_regenerate_id(true);
}
