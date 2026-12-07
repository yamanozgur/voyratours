<?php
/**
 * Voyra Tours admin API for classic PHP hosting (cPanel). PHP 7.4 or newer.
 *   GET  ?action=data    public: saved tours / destinations / hero slides (null = built-in list)
 *   GET  ?action=me      is the visitor logged in?
 *   POST ?action=contact {subject, fields}       public: e-mails a website form
 *   POST ?action=login   {password}
 *   POST ?action=logout
 *   POST ?action=save    {key, value, baseRev}   (logged in only)
 */
declare(strict_types=1);

const KEYS = ['tours', 'destinations', 'hero'];
const MAIL_TO = 'info@voyratours.com'; // website forms are delivered here
const DATA_DIR = __DIR__ . '/data';
const UPLOAD_DIR = __DIR__ . '/../uploads';
const UPLOAD_URL = './uploads';
const GUARD = "<?php exit; ?>\n"; // keeps data files unreadable even if .htaccess is ignored

ini_set('display_errors', '0');
header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');
header('X-Content-Type-Options: nosniff');

function reply(array $body, int $status = 200): void
{
    http_response_code($status);
    echo json_encode($body, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
    exit;
}

function fail(string $message, int $status): void
{
    reply(['ok' => false, 'error' => $message], $status);
}

function ensureDir(string $dir, string $htaccess): void
{
    if (!is_dir($dir) && !mkdir($dir, 0755, true) && !is_dir($dir)) {
        fail('Sunucuda klasör oluşturulamadı: ' . basename($dir), 500);
    }
    if (!is_file($dir . '/.htaccess')) {
        file_put_contents($dir . '/.htaccess', $htaccess);
    }
}

function dataDir(): void
{
    ensureDir(DATA_DIR, "<IfModule mod_authz_core.c>\nRequire all denied\n</IfModule>\n<IfModule !mod_authz_core.c>\nDeny from all\n</IfModule>\n");
}

function readStore(string $name): array
{
    $file = DATA_DIR . "/$name.json.php";
    if (!is_file($file)) {
        return ['rev' => 0, 'value' => null];
    }
    $data = json_decode(substr((string) file_get_contents($file), strlen(GUARD)), true);
    if (!is_array($data)) {
        fail('Kayıtlı veri okunamadı: ' . $name, 500);
    }
    return $data;
}

function writeStore(string $name, array $data): void
{
    $file = DATA_DIR . "/$name.json.php";
    if (is_file($file)) {
        @copy($file, DATA_DIR . "/$name.backup.json.php"); // previous version
    }
    $json = json_encode($data, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
    $tmp = $file . '.tmp.php';
    if ($json === false || file_put_contents($tmp, GUARD . $json, LOCK_EX) === false || !rename($tmp, $file)) {
        fail('Sunucuya yazılamadı. Klasör izinlerini kontrol edin.', 500);
    }
}

/** Turns "data:image/...;base64,..." strings into files under /uploads and returns their URL. */
function storeImages($node)
{
    if (is_array($node)) {
        foreach ($node as $k => $v) {
            $node[$k] = storeImages($v);
        }
        return $node;
    }
    if (!is_string($node) || strncmp($node, 'data:', 5) !== 0) {
        return $node;
    }
    if (!preg_match('#^data:image/(jpeg|png|webp|gif);base64,#', $node, $m)) {
        fail('Yalnızca JPG, PNG, WEBP veya GIF görsel yüklenebilir.', 400);
    }
    $bytes = base64_decode(substr($node, strlen($m[0])), true);
    $info = $bytes === false ? false : @getimagesizefromstring($bytes);
    $types = ['image/jpeg' => 'jpg', 'image/png' => 'png', 'image/webp' => 'webp', 'image/gif' => 'gif'];
    if ($info === false || !isset($types[$info['mime']]) || strlen($bytes) > 6 * 1024 * 1024) {
        fail('Görsel dosyası geçersiz veya çok büyük.', 400);
    }
    ensureDir(UPLOAD_DIR, "Options -Indexes\n<FilesMatch \"\\.(php|phtml|phar|cgi|pl)$\">\n<IfModule mod_authz_core.c>\nRequire all denied\n</IfModule>\n<IfModule !mod_authz_core.c>\nDeny from all\n</IfModule>\n</FilesMatch>\n");
    $name = sha1($bytes) . '.' . $types[$info['mime']];
    if (!is_file(UPLOAD_DIR . "/$name") && file_put_contents(UPLOAD_DIR . "/$name", $bytes) === false) {
        fail('Görsel kaydedilemedi. uploads klasörünün izinlerini kontrol edin.', 500);
    }
    return UPLOAD_URL . "/$name";
}

function startSession(): void
{
    $https = (!empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off');
    session_name('voyra_admin');
    session_set_cookie_params(['lifetime' => 0, 'path' => '/', 'secure' => $https, 'httponly' => true, 'samesite' => 'Strict']);
    session_start();
}

function isLoggedIn(): bool
{
    return !empty($_SESSION['admin']) && time() - ($_SESSION['seen'] ?? 0) < 4 * 3600;
}

function config(): array
{
    $file = __DIR__ . '/config.php';
    if (!is_file($file)) {
        fail('api/config.php bulunamadı. config.sample.php dosyasını kopyalayıp şifre belirleyin.', 500);
    }
    return require $file;
}

/** Allows 5 wrong passwords per address every 15 minutes. */
function loginAttempts(bool $failed): int
{
    $all = readStore('logins')['value'] ?? [];
    $who = sha1($_SERVER['REMOTE_ADDR'] ?? '');
    $now = time();
    foreach ($all as $k => $times) {
        $all[$k] = array_values(array_filter($times, function ($t) use ($now) { return $now - $t < 900; }));
        if (!$all[$k]) {
            unset($all[$k]);
        }
    }
    if ($failed) {
        $all[$who][] = $now;
        writeStore('logins', ['rev' => 0, 'value' => $all]);
    }
    return count($all[$who] ?? []);
}

/** Header-safe UTF-8 text (RFC 2047), split so no header line gets too long. */
function mimeHeader(string $text): string
{
    preg_match_all('/.{1,12}/u', $text, $m);
    return implode("\r\n ", array_map(function ($part) { return '=?UTF-8?B?' . base64_encode($part) . '?='; }, $m[0]));
}

/** Allows 5 messages per address every 10 minutes and 60 per hour in total. */
function mailLimit(): void
{
    dataDir();
    $lock = fopen(DATA_DIR . '/.lock', 'c');
    flock($lock, LOCK_EX);
    $now = time();
    $sent = array_values(array_filter(readStore('mail')['value'] ?? [], function ($e) use ($now) { return $now - $e[0] < 3600; }));
    $who = sha1($_SERVER['REMOTE_ADDR'] ?? '');
    $mine = array_filter($sent, function ($e) use ($now, $who) { return $e[1] === $who && $now - $e[0] < 600; });
    if (count($mine) >= 5 || count($sent) >= 60) {
        fail('Çok fazla mesaj gönderildi. Lütfen daha sonra tekrar deneyin.', 429);
    }
    $sent[] = [$now, $who];
    writeStore('mail', ['rev' => 0, 'value' => $sent]);
    flock($lock, LOCK_UN);
}

/**
 * Hosting has PHP mail() switched off, so we log in to our own mail account (SMTP over SSL).
 * Returns null on success, otherwise a short reason without server details or secrets.
 */
function smtpSend(string $subject, array $headers, string $body): ?string
{
    $file = __DIR__ . '/config.php';
    $conf = is_file($file) ? require $file : [];
    $pass = (string) ($conf['smtpPassword'] ?? '');
    if ($pass === '' || $pass === 'BURAYA-MAIL-SIFRESI') {
        return 'api/config.php içinde smtpPassword yok';
    }
    $host = (string) ($conf['smtpHost'] ?? 'voyratours.com');
    $port = (int) ($conf['smtpPort'] ?? 465);
    $user = (string) ($conf['smtpUser'] ?? MAIL_TO);
    $target = strpos($host, '://') === false ? 'ssl://' . $host : $host;
    $errno = 0;
    $errstr = '';
    if (function_exists('stream_socket_client')) {
        $socket = @stream_socket_client("$target:$port", $errno, $errstr, 20);
    } elseif (function_exists('fsockopen')) {
        $socket = @fsockopen($target, $port, $errno, $errstr, 20);
    } else {
        return 'sunucuda bağlantı fonksiyonları kapalı';
    }
    if (!$socket) {
        return 'posta sunucusuna bağlanılamadı';
    }
    stream_set_timeout($socket, 20);

    $message = implode("\r\n", array_merge([
        'Date: ' . date('r'),
        'To: ' . MAIL_TO,
        'Subject: ' . $subject,
        'Message-ID: <' . bin2hex(random_bytes(16)) . '@voyratours.com>',
    ], $headers)) . "\r\n\r\n" . $body; // base64 body: no line can start with a dot

    $steps = [
        ['karşılama', null, '220'],
        ['EHLO', 'EHLO voyratours.com', '250'],
        ['giriş', 'AUTH LOGIN', '334'],
        ['giriş', base64_encode($user), '334'],
        ['giriş', base64_encode($pass), '235'],
        ['gönderen', 'MAIL FROM:<' . $user . '>', '250'],
        ['alıcı', 'RCPT TO:<' . MAIL_TO . '>', '250'],
        ['veri', 'DATA', '354'],
        ['teslim', rtrim($message, "\r\n") . "\r\n.", '250'],
    ];
    $error = null;
    foreach ($steps as $step) {
        if ($step[1] !== null) {
            fwrite($socket, $step[1] . "\r\n");
        }
        do {
            $line = (string) fgets($socket, 1000);
        } while (strlen($line) > 3 && $line[3] === '-');
        if (substr($line, 0, 3) !== $step[2]) {
            $error = $step[0] . ' ' . (substr($line, 0, 3) ?: 'yanıt yok');
            break;
        }
    }
    fwrite($socket, "QUIT\r\n");
    fclose($socket);
    return $error;
}

/** E-mails a website form to our own inbox. The recipient is fixed, visitors cannot choose it. */
function sendForm(array $input): void
{
    $clean = function ($v, int $max): string {
        $v = is_scalar($v) ? trim((string) $v) : '';
        if (!preg_match('//u', $v)) {
            return '';
        }
        preg_match('/^.{0,' . $max . '}/su', $v, $m);
        return $m[0] ?? '';
    };
    $oneLine = function (string $v): string { return trim((string) preg_replace('/[\x00-\x1F\x7F]+/', ' ', $v)); };

    $fields = $input['fields'] ?? null;
    if (!is_array($fields) || !$fields || count($fields) > 30) {
        fail('Form boş veya geçersiz.', 400);
    }
    $lines = [];
    foreach ($fields as $name => $value) {
        $value = $clean($value, 4000);
        if ($value !== '') {
            $lines[] = $oneLine($clean($name, 40)) . ': ' . $value;
        }
    }
    if (!$lines) {
        fail('Form boş veya geçersiz.', 400);
    }
    mailLimit();

    $subject = $oneLine($clean($input['subject'] ?? '', 150));
    $headers = [
        'From: Voyra Tours <' . MAIL_TO . '>',
        'MIME-Version: 1.0',
        'Content-Type: text/plain; charset=utf-8',
        'Content-Transfer-Encoding: base64',
    ];
    $replyTo = $clean($fields['email'] ?? '', 200);
    if (filter_var($replyTo, FILTER_VALIDATE_EMAIL)) {
        $headers[] = 'Reply-To: ' . $replyTo;
    }
    $subject = mimeHeader('Voyra Tours: ' . ($subject === '' ? 'Web formu' : $subject));
    $body = chunk_split(base64_encode(implode("\r\n\r\n", $lines) . "\r\n"));
    $error = smtpSend($subject, $headers, $body);
    if ($error !== null) {
        fail('E-posta gönderilemedi (' . $error . ').', 500);
    }
    reply(['ok' => true]);
}

$action = $_GET['action'] ?? '';
$method = $_SERVER['REQUEST_METHOD'] ?? 'GET';

// Public form delivery: no session or cookie for visitors.
if ($action === 'contact') {
    if ($method !== 'POST' || ($_SERVER['HTTP_X_VOYRA'] ?? '') !== '1') {
        fail('Geçersiz istek.', 405);
    }
    $input = json_decode((string) file_get_contents('php://input', false, null, 0, 100000), true);
    sendForm(is_array($input) ? $input : []);
}

if ($action === 'data' && $method === 'GET') {
    $body = ['ok' => true, 'revs' => []];
    foreach (KEYS as $key) {
        $store = readStore($key);
        $body[$key] = $store['value'];
        $body['revs'][$key] = $store['rev'];
    }
    reply($body);
}

startSession();

if ($action === 'me' && $method === 'GET') {
    reply(['ok' => true, 'loggedIn' => isLoggedIn()]);
}

// Everything below changes state: require POST and a header other sites cannot send.
if ($method !== 'POST' || ($_SERVER['HTTP_X_VOYRA'] ?? '') !== '1') {
    fail('Geçersiz istek.', 405);
}

$raw = (string) file_get_contents('php://input');
$input = $raw === '' ? [] : json_decode($raw, true);
if (!is_array($input)) {
    fail('İstek okunamadı. Dosya sunucu sınırından (post_max_size) büyük olabilir.', 400);
}

if ($action === 'login') {
    $password = (string) (config()['password'] ?? '');
    if (strlen($password) < 8 || $password === 'BURAYA-YENI-SIFRE') {
        fail('api/config.php içinde en az 8 karakterlik bir şifre belirleyin.', 500);
    }
    dataDir();
    if (loginAttempts(false) >= 5) {
        fail('Çok fazla hatalı deneme. 15 dakika sonra tekrar deneyin.', 429);
    }
    if (!hash_equals($password, (string) ($input['password'] ?? ''))) {
        loginAttempts(true);
        fail('Şifre yanlış.', 401);
    }
    session_regenerate_id(true);
    $_SESSION['admin'] = true;
    $_SESSION['seen'] = time();
    reply(['ok' => true]);
}

if ($action === 'logout') {
    $_SESSION = [];
    session_destroy();
    reply(['ok' => true]);
}

if ($action === 'save') {
    if (!isLoggedIn()) {
        fail('Oturum süresi doldu. Tekrar giriş yapın.', 401);
    }
    $_SESSION['seen'] = time();
    $key = $input['key'] ?? '';
    if (!in_array($key, KEYS, true) || !array_key_exists('value', $input)) {
        fail('Geçersiz kayıt isteği.', 400);
    }
    $value = $input['value'];
    if ($value !== null && !is_array($value)) {
        fail('Geçersiz veri.', 400);
    }
    dataDir();
    $lock = fopen(DATA_DIR . '/.lock', 'c');
    flock($lock, LOCK_EX);
    $current = readStore($key);
    if ((int) ($input['baseRev'] ?? -1) !== (int) $current['rev']) {
        fail('Bu liste başka bir yerden değiştirilmiş. Sayfayı yenileyip değişikliği tekrar yapın.', 409);
    }
    $value = $value === null ? null : storeImages($value);
    $rev = (int) $current['rev'] + 1;
    writeStore($key, ['rev' => $rev, 'value' => $value]);
    reply(['ok' => true, 'rev' => $rev, 'value' => $value]);
}

fail('Bilinmeyen işlem.', 404);
