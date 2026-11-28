<?php
require_once __DIR__ . '/db.php';   // professor's file: db(), json_in(), json_out()

// Days a donor must wait after a donation before donating again.
// (The README does not give a number: change this to your own rule.)
const DONATION_INTERVAL_DAYS = 90;

date_default_timezone_set('Asia/Manila');
if (session_status() !== PHP_SESSION_ACTIVE) {
    session_start();
}

function respond(int $status, array $data): void
{
    json_out($data, $status);
}

function body(): array
{
    $data = json_in();
    return is_array($data) ? $data : [];
}

// Role check, done on the server for every endpoint.
function requireRole(string $role): array
{
    $user = $_SESSION['user'] ?? null;
    if (!$user) {
        respond(401, ['error' => 'You must log in first.']);
    }
    if ($user['role'] !== $role) {
        respond(403, ['error' => "Only a $role can do this."]);
    }
    return $user;
}

function requireLogin(): array
{
    $user = $_SESSION['user'] ?? null;
    if (!$user) {
        respond(401, ['error' => 'You must log in first.']);
    }
    return $user;
}

// The donors.id of the logged-in donor (taken from the session, not from the request).
function myDonorId(array $user): int
{
    $st = db()->prepare('SELECT id FROM donors WHERE user_id = ?');
    $st->execute([$user['id']]);
    $id = $st->fetchColumn();
    if (!$id) {
        respond(403, ['error' => 'No donor profile for this account.']);
    }
    return (int) $id;
}

function text($value): string
{
    return is_string($value) ? trim($value) : '';
}

// "+" in a URL arrives as a space, so O+ would become "O ".
function bloodType($value): string
{
    return strtoupper(str_replace(' ', '+', text($value)));
}

// Next eligible date = last donation date + DONATION_INTERVAL_DAYS.
// null means the donor never donated, so they can donate now.
function nextEligibleDate(int $donorId, ?int $ignoreDonationId = null): ?string
{
    $sql = 'SELECT MAX(donation_date) FROM donations WHERE donor_id = ?';
    $args = [$donorId];
    if ($ignoreDonationId !== null) {
        $sql .= ' AND id <> ?';
        $args[] = $ignoreDonationId;
    }
    $st = db()->prepare($sql);
    $st->execute($args);
    $last = $st->fetchColumn();
    return $last
        ? date('Y-m-d', strtotime($last . ' +' . DONATION_INTERVAL_DAYS . ' days'))
        : null;
}

// Blocks a donation made before the donor's next eligible date.
function rejectIfNotEligible(int $donorId, string $date, ?int $ignoreDonationId = null): void
{
    $next = nextEligibleDate($donorId, $ignoreDonationId);
    if ($next !== null && $date < $next) {
        respond(422, ['error' => 'Donor is not eligible to donate yet.', 'next_eligible_date' => $next]);
    }
}
