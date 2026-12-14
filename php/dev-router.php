<?php
// Solo per le prove in locale con il server integrato di PHP (non va caricato sull'hosting):
//   php -S localhost:8080 -t release/public_html php/dev-router.php
// Riproduce le regole del .htaccess.
$root = rtrim($_SERVER['DOCUMENT_ROOT'], '/\\');
$path = rawurldecode(parse_url($_SERVER['REQUEST_URI'], PHP_URL_PATH) ?: '/');

if (preg_match('#^/(_private(/|$)|api/(lib/|seed\.json$|config\.php$))#', $path) || strpos($path, '..') !== false) {
    http_response_code(403);
    echo 'Forbidden';
    return true;
}
if ($path === '/sitemap.xml') {
    header('Content-Type: application/xml');
    readfile("$root/content/sitemap.xml");
    return true;
}
if (preg_match('#^/(prodotti|categoria|linee)/([a-z0-9-]+)$#', $path, $m)) {
    header("Location: /$m[1]/$m[2]/", true, 301);
    return true;
}
if (preg_match('#^/(prodotti|categoria|linee)/([a-z0-9-]+)/$#', $path, $m)) {
    $_GET['type'] = $m[1];
    $_GET['slug'] = $m[2];
    require "$root/api/page.php";
    return true;
}
if (preg_match('#^/api/(index|page)\.php$#', $path)) {
    return false;
}
$file = $root . $path;
if (is_dir($file)) {
    $file = rtrim($file, '/\\') . '/index.html';
}
if (is_file($file)) {
    if (substr($file, -5) === '.html') {
        header('Content-Type: text/html; charset=utf-8');
        readfile($file);
        return true;
    }
    return false;
}
http_response_code(404);
readfile("$root/404.html");
return true;
