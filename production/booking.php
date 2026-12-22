<?php
declare(strict_types=1);
/*
 * Dalbråten — bokningsförfrågningar. Kräver PHP 8.1+.
 * Konfigurera DALBRATEN_MAIL_FROM (verifierad avsändare), DALBRATEN_MAIL_TO
 * samt antingen DALBRATEN_RESEND_API_KEY eller DALBRATEN_USE_PHP_MAIL=1.
 * En förfrågan är inte en bokning. Inga kontaktuppgifter går till loggfil.
 */
header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');
header('X-Content-Type-Options: nosniff');

function result(int $code, bool $ok, string $message): never {
    http_response_code($code);
    echo json_encode(['ok' => $ok, 'message' => $message], JSON_UNESCAPED_UNICODE | JSON_INVALID_UTF8_SUBSTITUTE);
    exit;
}
function field(string $key): string {
    $value = $_POST[$key] ?? '';
    return is_string($value) ? trim($value) : '';
}
function safeLine(string $value, int $max): bool {
    return strlen($value) <= $max && !preg_match('/[\r\n\x00]/', $value);
}
if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST') {
    header('Allow: POST'); result(405, false, 'Använd bokningsformuläret.');
}
if (($_SERVER['HTTP_SEC_FETCH_SITE'] ?? '') === 'cross-site') {
    result(403, false, 'Öppna formuläret på Dalbråtens webbplats.');
}
if ((int) ($_SERVER['CONTENT_LENGTH'] ?? 0) > 16000) {
    result(413, false, 'Förfrågan är för stor.');
}
if (field('company') !== '') { result(400, false, 'Förfrågan kunde inte behandlas.'); }

$name = field('name'); $email = field('email'); $phone = field('phone');
$date = field('date'); $start = field('start'); $end = field('end');
$activity = field('activity'); $message = field('message');
if ($name === '' || !safeLine($name, 400) || !safeLine($email, 254)
    || !filter_var($email, FILTER_VALIDATE_EMAIL) || !safeLine($phone, 160)
    || strlen($message) > 6000 || str_contains($message, "\0")
    || field('privacy') !== 'yes') {
    result(422, false, 'Kontrollera namn, e-post, meddelande och obligatoriska fält.');
}
$tz = new DateTimeZone('Europe/Stockholm');
$bookingDate = DateTimeImmutable::createFromFormat('!Y-m-d', $date, $tz);
if (!$bookingDate || $bookingDate->format('Y-m-d') !== $date
    || $bookingDate < new DateTimeImmutable('today', $tz)
    || $bookingDate > new DateTimeImmutable('+2 years', $tz)
    || !preg_match('/^(?:[01]\d|2[0-3]):[0-5]\d$/', $start)
    || !preg_match('/^(?:[01]\d|2[0-3]):[0-5]\d$/', $end)
    || $start >= $end
    || !in_array($activity, ['Vanlig ridning', 'Enskild aktivitet', 'Annat'], true)) {
    result(422, false, 'Kontrollera datum, klockslag och typ av aktivitet.');
}
$to = getenv('DALBRATEN_MAIL_TO') ?: 'kjell@dalbraten.se';
$from = getenv('DALBRATEN_MAIL_FROM') ?: '';
$key = getenv('DALBRATEN_RESEND_API_KEY') ?: '';
$native = getenv('DALBRATEN_USE_PHP_MAIL') === '1';
if (!filter_var($to, FILTER_VALIDATE_EMAIL) || !filter_var($from, FILTER_VALIDATE_EMAIL)
    || (!$key && !$native)) {
    result(503, false, 'Bokningsmejlet är inte aktiverat än.');
}

/* Enkel serverbaserad spamspärr. Filer innehåller enbart tidstämplar och
   måste ligga utanför dokumentroten; värden kan ställas in på webbhotellet. */
$dir = getenv('DALBRATEN_RATE_DIR') ?: sys_get_temp_dir() . '/dalbraten-booking-rate';
if ((!is_dir($dir) && !@mkdir($dir, 0700, true)) || is_link($dir)) {
    result(503, false, 'Bokningsformuläret är tillfälligt otillgängligt.');
}
$ip = $_SERVER['REMOTE_ADDR'] ?? 'unknown';
$rate = $dir . '/' . hash('sha256', $ip) . '.json';
$handle = @fopen($rate, 'c+');
if (!$handle || !flock($handle, LOCK_EX)) { result(503, false, 'Försök igen senare.'); }
$now = time(); $history = json_decode(stream_get_contents($handle) ?: '[]', true);
$history = is_array($history) ? array_values(array_filter($history, static fn($t) => is_int($t) && $t > $now - 3600)) : [];
if (count($history) >= 5 || ($history && max($history) > $now - 15)) {
    flock($handle, LOCK_UN); fclose($handle); result(429, false, 'Vänta en stund innan du skickar en ny förfrågan.');
}
$history[] = $now;
rewind($handle); ftruncate($handle, 0); fwrite($handle, json_encode($history)); fflush($handle);
flock($handle, LOCK_UN); fclose($handle);
$subject = 'Bokningsförfrågan ridhuset – ' . $date;
$body = implode("\n", ['Ny bokningsförfrågan via dalbraten.se', '', 'Namn: ' . $name,
 'E-post: ' . $email, 'Telefon: ' . ($phone ?: 'Ej angiven'), 'Datum: ' . $date,
 'Tid: ' . $start . '–' . $end, 'Aktivitet: ' . $activity,
 '', 'Meddelande:', $message ?: 'Inget meddelande', '',
 'Svara på detta mejl för att bekräfta eller föreslå annan tid.']);
$sent = false;
if ($key !== '' && function_exists('curl_init')) {
    $ch = curl_init('https://api.resend.com/emails');
    curl_setopt_array($ch, [
      CURLOPT_POST => true, CURLOPT_RETURNTRANSFER => true, CURLOPT_TIMEOUT => 15,
      CURLOPT_HTTPHEADER => ['Authorization: Bearer ' . $key, 'Content-Type: application/json'],
      CURLOPT_POSTFIELDS => json_encode(['from' => $from, 'to' => [$to],
       'reply_to' => $email, 'subject' => $subject, 'text' => $body], JSON_UNESCAPED_UNICODE),
    ]);
    $response = curl_exec($ch); $http = (int) curl_getinfo($ch, CURLINFO_RESPONSE_CODE);
    curl_close($ch);
    $responseBody = is_string($response) ? json_decode($response, true) : null;
    $sent = $http >= 200 && $http < 300 && is_array($responseBody) && !empty($responseBody['id']);
} elseif ($native) {
    $encoded = '=?UTF-8?B?' . base64_encode($subject) . '?=';
    /* Avsändare och mottagare kommer aldrig från besökarens inmatning. */
    $headers = ['From' => $from, 'Reply-To' => $email,
      'MIME-Version' => '1.0', 'Content-Type' => 'text/plain; charset=UTF-8',
      'Content-Transfer-Encoding' => '8bit'];
    $sent = @mail($to, $encoded, $body, $headers);
}
if (!$sent) { result(502, false, 'Förfrågan kunde inte skickas just nu.'); }
result(200, true, 'Förfrågan har skickats. Invänta svar från Dalbråten.');
