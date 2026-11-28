<?php
// POST: log in as donor or coordinator.
require __DIR__ . '/../bootstrap.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    respond(405, ['error' => 'Use POST.']);
}

$in = body();
$email = strtolower(text($in['email'] ?? null));
$password = is_string($in['password'] ?? null) ? $in['password'] : '';

$st = db()->prepare('SELECT id, full_name, email, password_hash, role FROM users WHERE email = ?');
$st->execute([$email]);
$user = $st->fetch();

if (!$user || !password_verify($password, $user['password_hash'])) {
    respond(401, ['error' => 'Invalid email or password.']);
}

$_SESSION['user'] = [
    'id' => (int) $user['id'],
    'full_name' => $user['full_name'],
    'role' => $user['role'],
];

respond(200, ['message' => 'Logged in.', 'user' => $_SESSION['user']]);
