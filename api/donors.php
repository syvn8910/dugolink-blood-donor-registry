<?php
// Coordinator only.
//  GET                                        view all donors
//  GET ?eligible=1&blood_type=O%2B&barangay=X search donors who can donate right now
//  PUT ?id=1  (JSON)                          edit a donor
//  DELETE ?id=1                               delete a donor
require __DIR__ . '/bootstrap.php';

requireRole('coordinator');
$method = $_SERVER['REQUEST_METHOD'];

$select = 'SELECT d.id AS donor_id, u.full_name, u.email, d.blood_type, d.barangay, d.contact_number,
                  MAX(n.donation_date) AS last_donation_date
           FROM donors d
           JOIN users u ON u.id = d.user_id
           LEFT JOIN donations n ON n.donor_id = d.id';
$group = ' GROUP BY d.id, u.full_name, u.email, d.blood_type, d.barangay, d.contact_number';

if ($method === 'GET') {
    $where = [];
    $args = [];
    $having = '';

    if (isset($_GET['eligible'])) {
        if (!empty($_GET['blood_type'])) {
            $where[] = 'd.blood_type = ?';
            $args[] = bloodType($_GET['blood_type']);
        }
        if (!empty($_GET['barangay'])) {
            $where[] = 'd.barangay = ?';
            $args[] = text($_GET['barangay']);
        }
        // Eligible = never donated, or next eligible date is today or earlier.
        $having = ' HAVING last_donation_date IS NULL
                    OR DATE_ADD(last_donation_date, INTERVAL ' . (int) DONATION_INTERVAL_DAYS . ' DAY) <= ?';
        $args[] = date('Y-m-d');
    }

    $sql = $select . ($where ? ' WHERE ' . implode(' AND ', $where) : '') . $group . $having . ' ORDER BY u.full_name';
    $st = db()->prepare($sql);
    $st->execute($args);
    $donors = $st->fetchAll();

    foreach ($donors as &$d) {
        $d['next_eligible_date'] = $d['last_donation_date']
            ? date('Y-m-d', strtotime($d['last_donation_date'] . ' +' . DONATION_INTERVAL_DAYS . ' days'))
            : null;
    }
    respond(200, ['donors' => $donors]);
}

$id = (int) ($_GET['id'] ?? 0);
if ($id < 1) {
    respond(400, ['error' => 'id is required, e.g. ?id=1']);
}

if ($method === 'PUT') {
    $st = db()->prepare('SELECT d.id, d.user_id, u.full_name, u.email, d.blood_type, d.barangay, d.contact_number
                         FROM donors d JOIN users u ON u.id = d.user_id WHERE d.id = ?');
    $st->execute([$id]);
    $cur = $st->fetch();
    if (!$cur) {
        respond(404, ['error' => 'Donor not found.']);
    }

    $in = body();
    $fullName = text($in['full_name'] ?? $cur['full_name']);
    $email = strtolower(text($in['email'] ?? $cur['email']));
    $bloodType = bloodType($in['blood_type'] ?? $cur['blood_type']);
    $barangay = text($in['barangay'] ?? $cur['barangay']);
    $contact = text($in['contact_number'] ?? $cur['contact_number']);

    if ($fullName === '' || $email === '' || $bloodType === '' || $barangay === '' || $contact === '') {
        respond(422, ['error' => 'Fields cannot be empty.']);
    }

    $dup = db()->prepare('SELECT id FROM users WHERE email = ? AND id <> ?');
    $dup->execute([$email, $cur['user_id']]);
    if ($dup->fetch()) {
        respond(409, ['error' => 'Email is already used by another account.']);
    }

    db()->prepare('UPDATE users SET full_name = ?, email = ? WHERE id = ?')->execute([$fullName, $email, $cur['user_id']]);
    db()->prepare('UPDATE donors SET blood_type = ?, barangay = ?, contact_number = ? WHERE id = ?')
        ->execute([$bloodType, $barangay, $contact, $id]);
    respond(200, ['message' => 'Donor updated.']);
}

if ($method === 'DELETE') {
    $st = db()->prepare('SELECT user_id FROM donors WHERE id = ?');
    $st->execute([$id]);
    $userId = $st->fetchColumn();
    if (!$userId) {
        respond(404, ['error' => 'Donor not found.']);
    }
    // Deleting the user also deletes the donor, their donations and responses.
    db()->prepare('DELETE FROM users WHERE id = ?')->execute([$userId]);
    respond(200, ['message' => 'Donor deleted.']);
}

respond(405, ['error' => 'Method not allowed.']);
