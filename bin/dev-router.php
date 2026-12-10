<?php

// Local PHP built-in server router: serve existing static files directly,
// and forward /api/* (and non-file routes) to Symfony's public/index.php.
$path = parse_url($_SERVER['REQUEST_URI'] ?? '/', PHP_URL_PATH) ?: '/';
$file = __DIR__ . '/../public' . $path;

if ($path !== '/' && (is_file($file) || (is_dir($file) && is_file(rtrim($file, '/') . '/index.html')))) {
    return false;
}

if ($path === '/' && is_file(__DIR__ . '/../public/index.html')) {
    return false;
}

require __DIR__ . '/../public/index.php';
