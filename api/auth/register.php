<?php
// POST: a donor registers. The role is always "donor".
require __DIR__ . '/../bootstrap.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    respond(405, ['error' => 'Use POST.']);
}

$in = body();
$fullName = text($in['full_name'] ?? null);
$email = strtolower(text($in['email'] ?? null));
$password = is_string($in['password'] ?? null) ? $in['password'] : '';
$bloodType = bloodType($in['blood_type'] ?? null);
$barangay = text($in['barangay'] ?? null);
$contact = text($in['contact_number'] ?? null);

if ($fullName === '' || $email === '' || $password === '' || $bloodType === '' || $barangay === '' || $contact === '') {
    respond(422, ['error' => 'full_name, email, password, blood_type, barangay and contact_number are required.']);
}

$st = db()->prepare('SELECT id FROM users WHERE email = ?');
$st->execute([$email]);
if ($st->fetch()) {
    respond(409, ['error' => 'Email is already registered.']);
}

$pdo = db();
$pdo->beginTransaction();
$pdo->prepare("INSERT INTO users (full_name, email, password_hash, role) VALUES (?, ?, ?, 'donor')")
    ->execute([$fullName, $email, password_hash($password, PASSWORD_DEFAULT)]);
$userId = (int) $pdo->lastInsertId();
$pdo->prepare('INSERT INTO donors (user_id, blood_type, barangay, contact_number) VALUES (?, ?, ?, ?)')
    ->execute([$userId, $bloodType, $barangay, $contact]);
$donorId = (int) $pdo->lastInsertId();
$pdo->commit();

respond(201, ['message' => 'Registered.', 'user_id' => $userId, 'donor_id' => $donorId]);
