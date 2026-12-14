<?php
// Pagine di prodotti, categorie e linee: serve la pagina generata da Next (o il "guscio" __ per gli
// elementi aggiunti dal pannello) con titolo, descrizione e anteprime social aggiornati dal catalogo.
// Chiamato dal .htaccess: /prodotti/<slug>/ -> api/page.php?type=prodotti&slug=<slug>
declare(strict_types=1);

ini_set('display_errors', '0');

require __DIR__ . '/lib/core.php';
require __DIR__ . '/lib/schema.php';
require __DIR__ . '/lib/store.php';

const BRAND = 'THUNDER STRENGTH';

$type = (string) ($_GET['type'] ?? '');
$slug = (string) ($_GET['slug'] ?? '');

function not_found(): void
{
    http_response_code(404);
    header('Content-Type: text/html; charset=utf-8');
    $file = THUNDER_ROOT . '/404.html';
    if (is_file($file)) {
        readfile($file);
    }
    exit;
}

if (!in_array($type, ['prodotti', 'categoria', 'linee'], true) || !preg_match(SLUG_RE, $slug)) {
    not_found();
}

try {
    $catalog = published_catalog();
} catch (Throwable $e) {
    error_log('[thunder-page] ' . $e->getMessage());
    $catalog = null;
}

$title = null;
$description = '';
$image = null;
$jsonLd = null;

if ($catalog !== null) {
    if ($type === 'prodotti') {
        foreach ($catalog['products'] as $p) {
            if ($p['slug'] === $slug) {
                $title = $p['name'];
                $description = $p['description'];
                $image = $p['images'][0] ?? null;
                $jsonLd = [
                    '@context' => 'https://schema.org',
                    '@type' => 'Product',
                    'name' => $p['name'],
                    'description' => $p['description'],
                    'brand' => ['@type' => 'Brand', 'name' => BRAND],
                    'image' => array_map(fn ($i) => site_url() . $i, $p['images']),
                ];
                if (!$p['priceOnRequest'] && $p['price'] !== null) {
                    $jsonLd['offers'] = ['@type' => 'Offer', 'price' => $p['price'], 'priceCurrency' => 'EUR', 'availability' => 'https://schema.org/InStock'];
                }
            }
        }
    } elseif ($type === 'categoria') {
        foreach ($catalog['categories'] as $c) {
            if ($c['slug'] === $slug) {
                [$title, $description] = [$c['name'], $c['intro']];
            }
            foreach ($c['subs'] as $s) {
                if ($s['slug'] === $slug) {
                    [$title, $description, $image] = [$s['name'], $s['intro'], $s['image'] ?? null];
                }
            }
        }
    } else {
        foreach ($catalog['lines'] as $l) {
            if ($l['slug'] === $slug) {
                [$title, $description, $image] = [$l['name'], $l['intro'], $l['image']];
            }
        }
    }
    if ($title === null) {
        not_found();
    }
}

// Pagina generata in fase di build se esiste, altrimenti il guscio che legge lo slug dall'indirizzo
$file = THUNDER_ROOT . "/$type/$slug/index.html";
if (!is_file($file)) {
    $file = THUNDER_ROOT . "/$type/__/index.html";
}
if (!is_file($file)) {
    not_found();
}
$html = (string) file_get_contents($file);

if ($title !== null) {
    $e = fn (string $s) => htmlspecialchars($s, ENT_QUOTES | ENT_HTML5, 'UTF-8');
    $fullTitle = $title . ' — ' . BRAND;
    $desc = trim((string) preg_replace('/\s+/u', ' ', $description));
    if (text_len($desc) > 300) {
        $desc = mb_safe_cut($desc, 297) . '…';
    }
    $url = site_url() . "/$type/$slug/";

    $html = (string) preg_replace('#<title>.*?</title>#s', '<title>' . $e($fullTitle) . '</title>', $html, 1);
    $html = (string) preg_replace('#<meta name="description" content="[^"]*"\s*/?>#', '', $html);
    $html = (string) preg_replace('#<link rel="canonical"[^>]*>#', '', $html);

    $head = '<meta name="description" content="' . $e($desc) . '"/>'
        . '<link rel="canonical" href="' . $e($url) . '"/>'
        . '<meta property="og:type" content="' . ($type === 'prodotti' ? 'product' : 'website') . '"/>'
        . '<meta property="og:site_name" content="' . BRAND . '"/>'
        . '<meta property="og:title" content="' . $e($fullTitle) . '"/>'
        . '<meta property="og:description" content="' . $e($desc) . '"/>'
        . '<meta property="og:url" content="' . $e($url) . '"/>';
    if ($image) {
        $head .= '<meta property="og:image" content="' . $e(site_url() . $image) . '"/>';
    }
    if ($jsonLd) {
        $head .= '<script type="application/ld+json">' . json_encode($jsonLd, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES | JSON_HEX_TAG | JSON_HEX_AMP) . '</script>';
    }
    $html = (string) preg_replace('#</head>#', $head . '</head>', $html, 1);
}

header('Content-Type: text/html; charset=utf-8');
header('Cache-Control: no-cache');
header('X-Content-Type-Options: nosniff');
echo $html;
