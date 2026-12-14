<?php
// Caricamento foto: controllo del formato reale, ricodifica in WebP (elimina qualsiasi contenuto
// estraneo nel file), raddrizzamento delle foto da smartphone e ridimensionamento.
declare(strict_types=1);

const MAX_UPLOAD_BYTES = 15 * 1024 * 1024;
const MAX_SIDE = 2000;
const MAX_PIXELS = 60_000_000;

function handle_upload(): string
{
    if (!extension_loaded('gd')) {
        fail("L'hosting non ha l'estensione GD per le immagini.", 500);
    }
    $f = $_FILES['file'] ?? null;
    if (!is_array($f) || !isset($f['error']) || is_array($f['error'])) {
        fail('Nessun file ricevuto.');
    }
    if ($f['error'] === UPLOAD_ERR_INI_SIZE || $f['error'] === UPLOAD_ERR_FORM_SIZE) {
        fail('File troppo grande.');
    }
    if ($f['error'] !== UPLOAD_ERR_OK || !is_uploaded_file($f['tmp_name'])) {
        fail('Caricamento non riuscito.');
    }
    if ($f['size'] > MAX_UPLOAD_BYTES) {
        fail('File troppo grande (massimo 15 MB).');
    }
    $info = @getimagesize($f['tmp_name']);
    $allowed = [IMAGETYPE_JPEG, IMAGETYPE_PNG, IMAGETYPE_WEBP, IMAGETYPE_GIF];
    if (!$info || !in_array($info[2], $allowed, true)) {
        fail('Formato non supportato: usa foto JPG, PNG o WebP.');
    }
    [$w, $h] = $info;
    if ($w < 1 || $h < 1 || $w * $h > MAX_PIXELS) {
        fail('Immagine troppo grande in pixel.');
    }
    @ini_set('memory_limit', '512M');
    $src = @imagecreatefromstring((string) file_get_contents($f['tmp_name']));
    if (!$src) {
        fail('Impossibile leggere l\'immagine.');
    }

    // Orientamento EXIF (foto da smartphone)
    if ($info[2] === IMAGETYPE_JPEG && function_exists('exif_read_data')) {
        $exif = @exif_read_data($f['tmp_name']);
        $rot = [3 => 180, 6 => -90, 8 => 90][(int) ($exif['Orientation'] ?? 1)] ?? 0;
        if ($rot) {
            $r = imagerotate($src, $rot, 0);
            if ($r) {
                $src = $r;
            }
        }
    }

    $w = imagesx($src);
    $h = imagesy($src);
    $scale = min(1, MAX_SIDE / max($w, $h));
    $nw = max(1, (int) round($w * $scale));
    $nh = max(1, (int) round($h * $scale));
    $dst = imagecreatetruecolor($nw, $nh);
    imagealphablending($dst, false);
    imagesavealpha($dst, true);
    imagefill($dst, 0, 0, imagecolorallocatealpha($dst, 0, 0, 0, 127));
    imagecopyresampled($dst, $src, 0, 0, 0, 0, $nw, $nh, $w, $h);

    $sub = gmdate('Y/m');
    $dir = ensure_dir(content_dir() . "/uploads/$sub");
    $base = slugify(pathinfo((string) $f['name'], PATHINFO_FILENAME)) ?: 'foto';
    $base = substr($base, 0, 50) . '-' . bin2hex(random_bytes(4));

    if (function_exists('imagewebp')) {
        $name = "$base.webp";
        $ok = imagewebp($dst, "$dir/$name", 82);
    } else {
        $name = "$base.jpg";
        $flat = imagecreatetruecolor($nw, $nh);
        imagefill($flat, 0, 0, imagecolorallocate($flat, 11, 13, 18));
        imagecopy($flat, $dst, 0, 0, 0, 0, $nw, $nh);
        $ok = imagejpeg($flat, "$dir/$name", 85);
    }
    if (!$ok) {
        fail('Impossibile salvare l\'immagine.', 500);
    }
    @chmod("$dir/$name", 0644);
    return "/content/uploads/$sub/$name";
}
