<?php
// Validazione dei contenuti del catalogo e regole di coerenza tra le collezioni.
// Ogni dato che arriva dal pannello passa da qui: campi ammessi, lunghezze, formati, riferimenti.
declare(strict_types=1);

const COLLECTIONS = [
    'categories' => 'id',
    'lines' => 'id',
    'products' => 'id',
    'limited' => 'slug',
    'experienceCenters' => 'id',
    'partners' => 'id',
    'realizations' => 'id',
];

const BADGES = ['Nuovo', 'Pro', 'Best seller', 'B2B', 'Limited Edition', 'Usato'];
const LIMITED_STATUS = ['disponibile', 'in-arrivo', 'esaurito'];
const SLUG_RE = '/^[a-z0-9]+(?:-[a-z0-9]+)*$/';

final class Invalid extends RuntimeException
{
}

function invalid(string $message): void
{
    throw new Invalid($message);
}

function v_text($value, string $label, int $max, bool $required = true): string
{
    if ($value === null) {
        $value = '';
    }
    if (!is_string($value) && !is_int($value) && !is_float($value)) {
        invalid("$label: valore non valido.");
    }
    // Niente caratteri di controllo (tranne a capo), spazi ai bordi rimossi
    $value = trim((string) preg_replace('/[\x00-\x09\x0B\x0C\x0E-\x1F\x7F]/u', '', (string) $value));
    if ($required && $value === '') {
        invalid("$label è obbligatorio.");
    }
    if (text_len($value) > $max) {
        invalid("$label: massimo $max caratteri.");
    }
    return $value;
}

function v_slug($value, string $label): string
{
    $value = v_text($value, $label, 80);
    if (!preg_match(SLUG_RE, $value)) {
        invalid("$label: usa solo lettere minuscole, numeri e trattini (es. panca-piana).");
    }
    return $value;
}

function v_bool($value): bool
{
    return $value === true || $value === 1 || $value === '1' || $value === 'true';
}

function v_int($value, string $label, int $min, int $max): int
{
    if (is_string($value) && preg_match('/^-?\d+$/', trim($value))) {
        $value = (int) trim($value);
    }
    if (!is_int($value) || $value < $min || $value > $max) {
        invalid("$label: inserisci un numero tra $min e $max.");
    }
    return $value;
}

/** Percorso immagine: solo file del sito (foto originali o caricate dal pannello). */
function v_image($value, string $label, bool $required = false): ?string
{
    if ($value === null || $value === '') {
        if ($required) {
            invalid("$label è obbligatoria.");
        }
        return null;
    }
    if (!is_string($value) || strlen($value) > 200 || strpos($value, '..') !== false
        || !preg_match('#^/(images|content/uploads)/[A-Za-z0-9/_.\-]+\.(webp|jpe?g|png|avif)$#', $value)) {
        invalid("$label: immagine non valida.");
    }
    return $value;
}

function v_list($value, string $label, int $maxItems, int $maxLen): array
{
    if ($value === null) {
        return [];
    }
    if (!is_array($value)) {
        invalid("$label: elenco non valido.");
    }
    $out = [];
    foreach (array_values($value) as $i => $item) {
        $t = v_text($item, "$label (riga " . ($i + 1) . ')', $maxLen, false);
        if ($t !== '') {
            $out[] = $t;
        }
    }
    if (count($out) > $maxItems) {
        invalid("$label: massimo $maxItems voci.");
    }
    return $out;
}

function v_obj($value, string $label): array
{
    if (!is_array($value)) {
        invalid("$label: dati non validi.");
    }
    return $value;
}

function v_province($value): string
{
    $p = strtoupper(v_text($value, 'Provincia', 4));
    if (!preg_match('/^[A-Z]{2,4}$/', $p)) {
        invalid('Provincia: usa la sigla (es. MI).');
    }
    return $p;
}

/** Id stabile: se manca lo ricava dal testo indicato. */
function v_id($value, string $fallback): string
{
    $id = is_string($value) ? trim($value) : '';
    if ($id === '') {
        $id = slugify($fallback);
    }
    if ($id === '' || !preg_match('/^[a-z0-9][a-z0-9-]{0,79}$/', $id)) {
        invalid('Identificativo non valido.');
    }
    return $id;
}

/** Normalizza un elemento di una collezione: tiene solo i campi previsti. */
function normalize_item(string $collection, $raw): array
{
    $r = v_obj($raw, 'Elemento');
    switch ($collection) {
        case 'categories':
            $slug = v_slug($r['slug'] ?? '', 'Slug');
            $subs = [];
            foreach (array_values(is_array($r['subs'] ?? null) ? $r['subs'] : []) as $i => $s) {
                $s = v_obj($s, 'Sottocategoria');
                $n = $i + 1;
                $subSlug = v_slug($s['slug'] ?? '', "Sottocategoria $n: slug");
                $sub = [
                    'id' => v_id($s['id'] ?? '', $subSlug),
                    'name' => v_text($s['name'] ?? '', "Sottocategoria $n: nome", 120),
                    'slug' => $subSlug,
                    'intro' => v_text($s['intro'] ?? '', "Sottocategoria $n: introduzione", 600, false),
                ];
                $img = v_image($s['image'] ?? null, "Sottocategoria $n: foto");
                if ($img) {
                    $sub['image'] = $img;
                }
                $subs[] = $sub;
            }
            return [
                'id' => v_id($r['id'] ?? '', $slug),
                'name' => v_text($r['name'] ?? '', 'Nome', 120),
                'short' => v_text($r['short'] ?? '', 'Nome breve', 40),
                'slug' => $slug,
                'intro' => v_text($r['intro'] ?? '', 'Introduzione', 600, false),
                'subs' => $subs,
            ];

        case 'lines':
            $slug = v_slug($r['slug'] ?? '', 'Slug');
            $product = $r['product'] ?? null;
            return [
                'id' => v_id($r['id'] ?? '', $slug),
                'name' => v_text($r['name'] ?? '', 'Nome', 120),
                'slug' => $slug,
                'image' => v_image($r['image'] ?? null, 'Foto'),
                'product' => ($product === null || $product === '') ? null : v_slug($product, 'Prodotto rappresentativo'),
                'alt' => v_text($r['alt'] ?? '', 'Descrizione foto', 200, false),
                'intro' => v_text($r['intro'] ?? '', 'Introduzione', 600, false),
            ];

        case 'products':
            $slug = v_slug($r['slug'] ?? '', 'Slug');
            $onRequest = v_bool($r['priceOnRequest'] ?? false);
            $price = $r['price'] ?? null;
            if ($price === '' || $price === null || $onRequest) {
                $price = null;
            } else {
                if (is_string($price)) {
                    $price = str_replace(['€', ' '], '', $price);
                    $price = str_replace(',', '.', $price);
                }
                if (!is_numeric($price) || (float) $price < 0 || (float) $price > 10000000) {
                    invalid('Prezzo non valido.');
                }
                $price = round((float) $price, 2);
                $price = floor($price) == $price ? (int) $price : $price;
            }
            if ($price === null) {
                $onRequest = true;
            }
            $images = [];
            foreach (array_values(is_array($r['images'] ?? null) ? $r['images'] : []) as $i => $img) {
                $images[] = v_image($img, 'Foto ' . ($i + 1), true);
            }
            if (count($images) > 12) {
                invalid('Massimo 12 foto per prodotto.');
            }
            $specs = is_array($r['specs'] ?? null) ? $r['specs'] : [];
            $badges = [];
            foreach (is_array($r['badges'] ?? null) ? $r['badges'] : [] as $b) {
                if (!in_array($b, BADGES, true)) {
                    invalid('Etichetta non valida.');
                }
                if (!in_array($b, $badges, true)) {
                    $badges[] = $b;
                }
            }
            $line = $r['line'] ?? null;
            return [
                'id' => v_id($r['id'] ?? '', 'p-' . $slug),
                'slug' => $slug,
                'name' => v_text($r['name'] ?? '', 'Nome', 160),
                'category' => v_text($r['category'] ?? '', 'Etichetta categoria', 80, false),
                'line' => ($line === null || $line === '') ? null : v_id($line, ''),
                'sub' => v_id($r['sub'] ?? '', ''),
                'description' => v_text($r['description'] ?? '', 'Descrizione', 4000, false),
                'price' => $price,
                'priceOnRequest' => $onRequest,
                'images' => $images,
                'specs' => [
                    'peso' => v_text($specs['peso'] ?? '', 'Peso', 120, false),
                    'ingombro' => v_text($specs['ingombro'] ?? '', 'Ingombro', 120, false),
                    'caricoMax' => v_text($specs['caricoMax'] ?? '', 'Carico max', 120, false),
                    'materiale' => v_text($specs['materiale'] ?? '', 'Materiale', 120, false),
                ],
                'badges' => $badges,
                'hidden' => v_bool($r['hidden'] ?? false),
            ];

        case 'limited':
            $status = $r['status'] ?? '';
            if (!in_array($status, LIMITED_STATUS, true)) {
                invalid('Stato non valido.');
            }
            return [
                'slug' => v_slug($r['slug'] ?? '', 'Prodotto'),
                'status' => $status,
                'pieces' => v_int($r['pieces'] ?? null, 'Pezzi', 0, 100000),
                'era' => v_text($r['era'] ?? '', 'Epoca', 80, false),
                'details' => v_list($r['details'] ?? [], 'Dettagli', 12, 200),
            ];

        case 'experienceCenters':
            $name = v_text($r['name'] ?? '', 'Nome', 120);
            return [
                'id' => v_id($r['id'] ?? '', $name),
                'name' => $name,
                'city' => v_text($r['city'] ?? '', 'Città', 80),
                'province' => v_province($r['province'] ?? ''),
                'soon' => v_bool($r['soon'] ?? false),
            ];

        case 'partners':
            $name = v_text($r['name'] ?? '', 'Nome', 120);
            return [
                'id' => v_id($r['id'] ?? '', $name),
                'region' => v_text($r['region'] ?? '', 'Regione', 60),
                'name' => $name,
                'city' => v_text($r['city'] ?? '', 'Città', 80),
                'province' => v_province($r['province'] ?? ''),
            ];

        case 'realizations':
            $name = v_text($r['name'] ?? '', 'Nome', 120);
            return [
                'id' => v_id($r['id'] ?? '', $name),
                'name' => $name,
                'city' => v_text($r['city'] ?? '', 'Città', 80),
                'year' => v_int($r['year'] ?? null, 'Anno', 1950, 2100),
                'image' => v_image($r['image'] ?? null, 'Foto'),
                'machines' => v_list($r['machines'] ?? [], 'Macchinari', 30, 160),
            ];
    }
    invalid('Collezione sconosciuta.');
    return [];
}

function unique_or_fail(array $values, string $message): void
{
    $seen = [];
    foreach ($values as $v) {
        if (isset($seen[$v])) {
            invalid(sprintf($message, $v));
        }
        $seen[$v] = true;
    }
}

/** Controlla l'intero catalogo: duplicati e riferimenti tra collezioni. */
function check_catalog(array $c): void
{
    foreach (COLLECTIONS as $name => $key) {
        if (!isset($c[$name]) || !is_array($c[$name])) {
            invalid("Catalogo incompleto: manca $name.");
        }
        unique_or_fail(array_column($c[$name], $key), 'Identificativo duplicato: %s.');
    }
    $catSlugs = [];
    $subIds = [];
    foreach ($c['categories'] as $cat) {
        $catSlugs[] = $cat['slug'];
        foreach ($cat['subs'] as $s) {
            $catSlugs[] = $s['slug'];
            $subIds[] = $s['id'];
        }
    }
    unique_or_fail($catSlugs, 'Lo slug "%s" è già usato da un\'altra categoria.');
    unique_or_fail($subIds, 'Sottocategoria duplicata: %s.');
    unique_or_fail(array_column($c['products'], 'slug'), 'Lo slug "%s" è già usato da un altro prodotto.');
    unique_or_fail(array_column($c['lines'], 'slug'), 'Lo slug "%s" è già usato da un\'altra linea.');

    $lineIds = array_column($c['lines'], 'id');
    $productSlugs = array_column($c['products'], 'slug');
    foreach ($c['products'] as $p) {
        if (!in_array($p['sub'], $subIds, true)) {
            invalid("Il prodotto \"{$p['name']}\" non ha una sottocategoria valida.");
        }
        if ($p['line'] !== null && !in_array($p['line'], $lineIds, true)) {
            invalid("Il prodotto \"{$p['name']}\" fa riferimento a una linea inesistente.");
        }
    }
    foreach ($c['lines'] as $l) {
        if ($l['product'] !== null && !in_array($l['product'], $productSlugs, true)) {
            invalid("La linea \"{$l['name']}\" fa riferimento a un prodotto inesistente.");
        }
    }
    foreach ($c['limited'] as $l) {
        if (!in_array($l['slug'], $productSlugs, true)) {
            invalid('Un elemento della Limited Edition fa riferimento a un prodotto inesistente.');
        }
    }
}

function find_index(array $list, string $key, string $value): int
{
    foreach ($list as $i => $item) {
        if (($item[$key] ?? null) === $value) {
            return $i;
        }
    }
    return -1;
}

/** Inserisce o aggiorna un elemento. $originalKey = chiave prima della modifica (null se nuovo). */
/** @return array{0: array, 1: array} catalogo aggiornato ed elemento salvato */
function op_save(array $c, string $collection, $raw, ?string $originalKey): array
{
    if (!isset(COLLECTIONS[$collection])) {
        invalid('Collezione sconosciuta.');
    }
    $key = COLLECTIONS[$collection];
    $item = normalize_item($collection, $raw);
    $list = $c[$collection];

    if ($originalKey === null) {
        // Nuovo: id univoco aggiungendo un suffisso se serve
        if ($key === 'id') {
            $base = $item['id'];
            $n = 2;
            while (find_index($list, 'id', $item['id']) >= 0) {
                $item['id'] = substr($base, 0, 74) . '-' . $n++;
            }
        } elseif (find_index($list, $key, $item[$key]) >= 0) {
            invalid('Questo prodotto è già nella Limited Edition.');
        }
        $list[] = $item;
        $c[$collection] = $list;
        return [$c, $item];
    }

    $idx = find_index($list, $key, $originalKey);
    if ($idx < 0) {
        invalid("L'elemento non esiste più: ricarica la pagina.");
    }
    if ($key === 'id') {
        $item['id'] = $originalKey; // l'id non cambia mai
    }
    $old = $list[$idx];
    $list[$idx] = $item;
    $c[$collection] = $list;

    // Slug del prodotto cambiato: aggiorna i riferimenti
    if ($collection === 'products' && $old['slug'] !== $item['slug']) {
        foreach ($c['lines'] as &$l) {
            if ($l['product'] === $old['slug']) {
                $l['product'] = $item['slug'];
            }
        }
        unset($l);
        foreach ($c['limited'] as &$li) {
            if ($li['slug'] === $old['slug']) {
                $li['slug'] = $item['slug'];
            }
        }
        unset($li);
    }
    // Sottocategorie rimosse: non devono contenere prodotti
    if ($collection === 'categories') {
        $kept = array_column($item['subs'], 'id');
        foreach ($old['subs'] as $s) {
            if (!in_array($s['id'], $kept, true)) {
                assert_sub_empty($c, $s);
            }
        }
    }
    return [$c, $item];
}

/** Imposta (o toglie, con null) la scheda Limited Edition di un prodotto, mantenendo la posizione. */
function op_set_limited(array $c, string $slug, $raw): array
{
    $idx = find_index($c['limited'], 'slug', $slug);
    if ($raw === null || $raw === false) {
        if ($idx >= 0) {
            array_splice($c['limited'], $idx, 1);
        }
        return $c;
    }
    $item = normalize_item('limited', array_merge(v_obj($raw, 'Limited Edition'), ['slug' => $slug]));
    if ($idx >= 0) {
        $c['limited'][$idx] = $item;
    } else {
        $c['limited'][] = $item;
    }
    return $c;
}

function assert_sub_empty(array $c, array $sub): void
{
    $n = count(array_filter($c['products'], fn ($p) => $p['sub'] === $sub['id']));
    if ($n > 0) {
        invalid("La sottocategoria \"{$sub['name']}\" contiene $n " . ($n === 1 ? 'prodotto: spostalo' : 'prodotti: spostali') . ' prima di eliminarla.');
    }
}

function op_delete(array $c, string $collection, string $keyValue): array
{
    if (!isset(COLLECTIONS[$collection])) {
        invalid('Collezione sconosciuta.');
    }
    $key = COLLECTIONS[$collection];
    $idx = find_index($c[$collection], $key, $keyValue);
    if ($idx < 0) {
        invalid("L'elemento non esiste più: ricarica la pagina.");
    }
    $item = $c[$collection][$idx];

    if ($collection === 'categories') {
        foreach ($item['subs'] as $s) {
            assert_sub_empty($c, $s);
        }
    }
    if ($collection === 'lines') {
        foreach ($c['products'] as &$p) {
            if ($p['line'] === $item['id']) {
                $p['line'] = null;
            }
        }
        unset($p);
    }
    if ($collection === 'products') {
        $c['limited'] = array_values(array_filter($c['limited'], fn ($l) => $l['slug'] !== $item['slug']));
        foreach ($c['lines'] as &$l) {
            if ($l['product'] === $item['slug']) {
                $l['product'] = null;
            }
        }
        unset($l);
    }
    array_splice($c[$collection], $idx, 1);
    return $c;
}

function op_reorder(array $c, string $collection, $keys): array
{
    if (!isset(COLLECTIONS[$collection]) || !is_array($keys)) {
        invalid('Ordine non valido.');
    }
    $key = COLLECTIONS[$collection];
    $current = array_column($c[$collection], null, $key);
    $sortedKeys = array_map('strval', $keys);
    $a = $sortedKeys;
    $b = array_keys($current);
    sort($a);
    sort($b);
    if ($a !== array_map('strval', $b)) {
        invalid("L'elenco è cambiato: ricarica la pagina.");
    }
    $c[$collection] = array_map(fn ($k) => $current[$k], $sortedKeys);
    return $c;
}

/** Normalizza un catalogo completo (importazione da backup o seed). */
function normalize_catalog($raw): array
{
    $raw = v_obj($raw, 'Catalogo');
    $c = ['version' => 1, 'updatedAt' => now_iso()];
    foreach (COLLECTIONS as $name => $_) {
        $list = $raw[$name] ?? null;
        if (!is_array($list)) {
            invalid("Catalogo incompleto: manca $name.");
        }
        $c[$name] = array_map(fn ($item) => normalize_item($name, $item), array_values($list));
    }
    check_catalog($c);
    return $c;
}
