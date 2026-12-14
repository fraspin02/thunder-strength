<?php
// API del pannello di amministrazione: api/index.php?r=<azione>
declare(strict_types=1);

ini_set('display_errors', '0');
error_reporting(E_ALL);

require __DIR__ . '/lib/core.php';
require __DIR__ . '/lib/auth.php';
require __DIR__ . '/lib/schema.php';
require __DIR__ . '/lib/store.php';
require __DIR__ . '/lib/images.php';

header('X-Frame-Options: DENY');
header('Referrer-Policy: same-origin');

$route = (string) ($_GET['r'] ?? '');
$method = $_SERVER['REQUEST_METHOD'] ?? 'GET';

const LABELS = [
    'categories' => 'categoria',
    'lines' => 'linea',
    'products' => 'prodotto',
    'limited' => 'Limited Edition',
    'experienceCenters' => 'experience center',
    'partners' => 'partner',
    'realizations' => 'realizzazione',
];

function item_label(string $collection, array $item): string
{
    return $item['name'] ?? $item['slug'] ?? $item['id'] ?? '';
}

try {
    switch ("$method $route") {
        case 'GET me':
            $user = current_user();
            if ($user === null) {
                json_out(['user' => null]);
            }
            json_out(['user' => $user, 'csrf' => csrf_token()]);

        case 'POST login':
            check_origin();
            if (login_blocked()) {
                fail('Troppi tentativi: riprova tra 15 minuti.', 429);
            }
            $in = request_json();
            $ok = attempt_login(substr((string) ($in['username'] ?? ''), 0, 100), substr((string) ($in['password'] ?? ''), 0, 200));
            if (!$ok) {
                fail('Nome utente o password non corretti.', 401);
            }
            json_out(['user' => current_user(), 'csrf' => csrf_token()]);

        case 'POST logout':
            require_write();
            logout();
            json_out(['ok' => true]);

        case 'POST password':
            require_write();
            $in = request_json();
            change_password((string) ($in['current'] ?? ''), (string) ($in['password'] ?? ''));
            json_out(['ok' => true, 'csrf' => csrf_token()]);

        case 'GET catalog':
            require_user();
            json_out(load_catalog());

        case 'POST save':
            require_write();
            $in = request_json();
            $collection = (string) ($in['collection'] ?? '');
            $original = isset($in['originalKey']) && $in['originalKey'] !== '' ? (string) $in['originalKey'] : null;
            [$catalog, $saved] = op_save(load_catalog(), $collection, $in['item'] ?? null, $original);
            // Prodotto: la scheda Limited Edition arriva insieme al prodotto (null = non fa parte)
            if ($collection === 'products' && is_array($in['item'] ?? null) && array_key_exists('limited', $in['item'])) {
                $catalog = op_set_limited($catalog, $saved['slug'], $in['item']['limited']);
            }
            $key = COLLECTIONS[$collection];
            $verb = $original === null ? 'Aggiunto' : 'Modificato';
            $catalog = commit($catalog, "$verb " . LABELS[$collection] . ': ' . item_label($collection, $saved));
            json_out(['catalog' => $catalog, 'key' => $saved[$key] ?? null]);

        case 'POST delete':
            require_write();
            $in = request_json();
            $collection = (string) ($in['collection'] ?? '');
            $keyValue = (string) ($in['key'] ?? '');
            $before = load_catalog();
            $label = '';
            if (isset(COLLECTIONS[$collection])) {
                $idx = find_index($before[$collection], COLLECTIONS[$collection], $keyValue);
                $label = $idx >= 0 ? item_label($collection, $before[$collection][$idx]) : '';
            }
            $catalog = commit(op_delete($before, $collection, $keyValue), 'Eliminato ' . (LABELS[$collection] ?? '') . ": $label");
            json_out(['catalog' => $catalog]);

        case 'POST reorder':
            require_write();
            $in = request_json();
            $collection = (string) ($in['collection'] ?? '');
            $catalog = commit(op_reorder(load_catalog(), $collection, $in['keys'] ?? null), 'Cambiato ordine: ' . (LABELS[$collection] ?? ''));
            json_out(['catalog' => $catalog]);

        case 'POST upload':
            require_write();
            json_out(['path' => handle_upload()]);

        case 'GET revisions':
            require_user();
            json_out(['revisions' => list_revisions()]);

        case 'POST revert':
            require_write();
            $in = request_json();
            [$data, $createdAt] = revision_data((int) ($in['id'] ?? 0));
            $catalog = commit(normalize_catalog($data), 'Ripristinata la versione del ' . $createdAt);
            json_out(['catalog' => $catalog]);

        case 'GET backup':
            require_user();
            send_backup();

        case 'POST import':
            require_write();
            $catalog = commit(normalize_catalog(request_json()), 'Importato catalogo da backup');
            json_out(['catalog' => $catalog]);
    }
    fail('Azione sconosciuta.', 404);
} catch (Invalid $e) {
    fail($e->getMessage(), 422);
} catch (Throwable $e) {
    error_log('[thunder-admin] ' . $e->getMessage() . ' @ ' . $e->getFile() . ':' . $e->getLine());
    fail('Errore del server: riprova. Se il problema continua, scarica un backup.', 500);
}

/** Backup: catalogo completo + foto caricate in uno ZIP (solo JSON se ZipArchive non c'è). */
function send_backup(): void
{
    $catalog = load_catalog();
    $json = json_encode($catalog, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES | JSON_PRETTY_PRINT);
    $stamp = gmdate('Y-m-d-His');
    header('Cache-Control: no-store');
    header('X-Content-Type-Options: nosniff');
    if (!class_exists('ZipArchive')) {
        header('Content-Type: application/json; charset=utf-8');
        header("Content-Disposition: attachment; filename=\"thunder-backup-$stamp.json\"");
        echo $json;
        exit;
    }
    $tmp = tempnam(sys_get_temp_dir(), 'thb');
    $zip = new ZipArchive();
    $zip->open($tmp, ZipArchive::OVERWRITE);
    $zip->addFromString('catalog.json', $json);
    $uploads = content_dir() . '/uploads';
    if (is_dir($uploads)) {
        $it = new RecursiveIteratorIterator(new RecursiveDirectoryIterator($uploads, FilesystemIterator::SKIP_DOTS));
        foreach ($it as $file) {
            if ($file->isFile() && preg_match('/\.(webp|jpe?g|png)$/i', $file->getFilename())) {
                $rel = 'content/uploads/' . str_replace('\\', '/', substr($file->getPathname(), strlen($uploads) + 1));
                $zip->addFile($file->getPathname(), $rel);
            }
        }
    }
    $zip->close();
    header('Content-Type: application/zip');
    header("Content-Disposition: attachment; filename=\"thunder-backup-$stamp.zip\"");
    header('Content-Length: ' . filesize($tmp));
    readfile($tmp);
    @unlink($tmp);
    exit;
}
