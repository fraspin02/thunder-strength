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

    }
    fail('Azione sconosciuta.', 404);
} catch (Invalid $e) {
    fail($e->getMessage(), 422);
} catch (Throwable $e) {
    error_log('[thunder-admin] ' . $e->getMessage() . ' @ ' . $e->getFile() . ':' . $e->getLine());
    fail('Errore del server: riprova tra poco.', 500);
}
