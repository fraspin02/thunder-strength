<?php
// Catalogo salvato come versioni (revisions) in SQLite: ogni modifica crea una nuova versione,
// le precedenti restano ripristinabili. Dopo ogni modifica si pubblicano content/catalog.json e la sitemap.
declare(strict_types=1);

const KEEP_REVISIONS = 200;

function content_dir(): string
{
    return THUNDER_ROOT . '/content';
}

/** Catalogo completo (anche prodotti nascosti). Al primo avvio lo importa da api/seed.json. */
function load_catalog(): array
{
    $row = db()->query('SELECT data FROM revisions ORDER BY id DESC LIMIT 1')->fetch();
    if ($row) {
        $data = json_decode($row['data'], true);
        if (is_array($data)) {
            return $data;
        }
    }
    $seedFile = dirname(__DIR__) . '/seed.json';
    if (!is_file($seedFile)) {
        fail('Catalogo iniziale mancante (api/seed.json).', 500);
    }
    try {
        $catalog = normalize_catalog(json_decode((string) file_get_contents($seedFile), true));
    } catch (Invalid $e) {
        fail('Catalogo iniziale non valido: ' . $e->getMessage(), 500);
    }
    return commit($catalog, 'Importazione iniziale del catalogo');
}

/** Salva una nuova versione e pubblica. Ritorna il catalogo salvato. */
function commit(array $catalog, string $summary): array
{
    check_catalog($catalog);
    $catalog['version'] = 1;
    $catalog['updatedAt'] = now_iso();
    $json = json_encode($catalog, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
    $db = db();
    $db->exec('BEGIN IMMEDIATE');
    try {
        $db->prepare('INSERT INTO revisions (created_at, summary, data) VALUES (?, ?, ?)')->execute([$catalog['updatedAt'], mb_safe_cut($summary, 200), $json]);
        $db->prepare('DELETE FROM revisions WHERE id <= (SELECT MAX(id) FROM revisions) - ?')->execute([KEEP_REVISIONS]);
        $db->exec('COMMIT');
    } catch (Throwable $e) {
        $db->exec('ROLLBACK');
        throw $e;
    }
    publish($catalog);
    return $catalog;
}

function mb_safe_cut(string $s, int $max): string
{
    return function_exists('mb_substr') ? mb_substr($s, 0, $max, 'UTF-8') : substr($s, 0, $max);
}

/** Versione pubblica: senza prodotti nascosti e senza i riferimenti a essi. */
function public_catalog(array $c): array
{
    $hidden = [];
    $products = [];
    foreach ($c['products'] as $p) {
        if (!empty($p['hidden'])) {
            $hidden[] = $p['slug'];
            continue;
        }
        unset($p['hidden']);
        $products[] = $p;
    }
    $c['products'] = $products;
    $c['limited'] = array_values(array_filter($c['limited'], fn ($l) => !in_array($l['slug'], $hidden, true)));
    $c['lines'] = array_map(function ($l) use ($hidden) {
        if ($l['product'] !== null && in_array($l['product'], $hidden, true)) {
            $l['product'] = null;
        }
        return $l;
    }, $c['lines']);
    return $c;
}

function publish(array $catalog): void
{
    $public = public_catalog($catalog);
    $dir = ensure_dir(content_dir());
    if (!is_file("$dir/.htaccess")) {
        @file_put_contents("$dir/.htaccess", "# Contenuti pubblicati dal pannello: nessuno script eseguibile\n<FilesMatch \"\\.(?i:php\\d?|phtml|phar|pl|py|cgi|sh|shtml)$\">\n  <IfModule mod_authz_core.c>\n    Require all denied\n  </IfModule>\n  <IfModule !mod_authz_core.c>\n    Order allow,deny\n    Deny from all\n  </IfModule>\n</FilesMatch>\n<IfModule mod_headers.c>\n  <FilesMatch \"\\.json$\">\n    Header set Cache-Control \"no-cache\"\n  </FilesMatch>\n</IfModule>\n");
    }
    write_atomic("$dir/catalog.json", json_encode($public, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES));
    write_atomic("$dir/sitemap.xml", sitemap($public));
}

function sitemap(array $c): string
{
    $base = site_url();
    $paths = ['/', '/prodotti/', '/limited-edition/', '/prova-i-nostri-prodotti/', '/chi-siamo/', '/realizzazioni/', '/contatti/'];
    foreach ($c['categories'] as $cat) {
        $paths[] = "/categoria/{$cat['slug']}/";
        foreach ($cat['subs'] as $s) {
            $paths[] = "/categoria/{$s['slug']}/";
        }
    }
    foreach ($c['lines'] as $l) {
        $paths[] = "/linee/{$l['slug']}/";
    }
    foreach ($c['products'] as $p) {
        $paths[] = "/prodotti/{$p['slug']}/";
    }
    $day = substr($c['updatedAt'], 0, 10);
    $xml = "<?xml version=\"1.0\" encoding=\"UTF-8\"?>\n<urlset xmlns=\"http://www.sitemaps.org/schemas/sitemap/0.9\">\n";
    foreach ($paths as $p) {
        $xml .= '  <url><loc>' . htmlspecialchars($base . $p, ENT_XML1) . "</loc><lastmod>$day</lastmod></url>\n";
    }
    return $xml . "</urlset>\n";
}

function list_revisions(): array
{
    return db()->query('SELECT id, created_at AS createdAt, summary FROM revisions ORDER BY id DESC LIMIT ' . KEEP_REVISIONS)->fetchAll();
}

function revision_data(int $id): array
{
    $st = db()->prepare('SELECT data, created_at FROM revisions WHERE id = ?');
    $st->execute([$id]);
    $row = $st->fetch();
    if (!$row) {
        invalid('Versione non trovata.');
    }
    return [json_decode($row['data'], true), $row['created_at']];
}

/** Legge il catalogo pubblico già pubblicato (veloce, senza database). */
function published_catalog(): array
{
    $file = content_dir() . '/catalog.json';
    if (is_file($file)) {
        $data = json_decode((string) file_get_contents($file), true);
        if (is_array($data)) {
            return $data;
        }
    }
    return public_catalog(load_catalog());
}
