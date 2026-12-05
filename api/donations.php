<?php
//  GET ?me=1              donor       view my own donations and next eligible date
//  GET                    coordinator view all donations
//  POST (JSON)            coordinator record a donation (rejected if donor not eligible yet)
//  PUT ?id=1 (JSON)       coordinator edit a donation (same eligibility rule)
//  DELETE ?id=1           coordinator delete a donation
require __DIR__ . '/bootstrap.php';

$method = $_SERVER['REQUEST_METHOD'];

if ($method === 'GET') {
    // Donor: only my own donations. The donor id comes from the session, not the URL.
    if (isset($_GET['me'])) {
        $user = requireRole('donor');
        $donorId = myDonorId($user);

        $st = db()->prepare('SELECT id, donation_date FROM donations WHERE donor_id = ? ORDER BY donation_date DESC');
        $st->execute([$donorId]);
        respond(200, ['donations' => $st->fetchAll(), 'next_eligible_date' => nextEligibleDate($donorId)]);
    }

    // Coordinator: every donation, so they can edit or delete one.
    requireRole('coordinator');
    $rows = db()->query('SELECT n.id, n.donor_id, u.full_name AS donor_name, d.blood_type, n.donation_date
                         FROM donations n
                         JOIN donors d ON d.id = n.donor_id
                         JOIN users u ON u.id = d.user_id
                         ORDER BY n.donation_date DESC, n.id DESC')->fetchAll();
    respond(200, ['donations' => $rows]);
}

requireRole('coordinator');
$in = body();

if ($method === 'POST') {
    $donorId = (int) ($in['donor_id'] ?? 0);
    $date = text($in['donation_date'] ?? null);

    if ($donorId < 1 || !preg_match('/^\d{4}-\d{2}-\d{2}$/', $date)) {
        respond(422, ['error' => 'donor_id and donation_date (YYYY-MM-DD) are required.']);
    }
    $st = db()->prepare('SELECT id FROM donors WHERE id = ?');
    $st->execute([$donorId]);
    if (!$st->fetch()) {
        respond(404, ['error' => 'Donor not found.']);
    }

    rejectIfNotEligible($donorId, $date);

    db()->prepare('INSERT INTO donations (donor_id, donation_date) VALUES (?, ?)')->execute([$donorId, $date]);
    respond(201, [
        'message' => 'Donation recorded.',
        'donation_id' => (int) db()->lastInsertId(),
        'next_eligible_date' => nextEligibleDate($donorId),
    ]);
}

$id = (int) ($_GET['id'] ?? 0);
if ($id < 1) {
    respond(400, ['error' => 'id is required, e.g. ?id=1']);
}
$st = db()->prepare('SELECT donor_id FROM donations WHERE id = ?');
$st->execute([$id]);
$donorId = $st->fetchColumn();
if (!$donorId) {
    respond(404, ['error' => 'Donation not found.']);
}

if ($method === 'PUT') {
    $date = text($in['donation_date'] ?? null);
    if (!preg_match('/^\d{4}-\d{2}-\d{2}$/', $date)) {
        respond(422, ['error' => 'donation_date (YYYY-MM-DD) is required.']);
    }
    rejectIfNotEligible((int) $donorId, $date, $id);
    db()->prepare('UPDATE donations SET donation_date = ? WHERE id = ?')->execute([$date, $id]);
    respond(200, ['message' => 'Donation updated.']);
}

if ($method === 'DELETE') {
    db()->prepare('DELETE FROM donations WHERE id = ?')->execute([$id]);
    respond(200, ['message' => 'Donation deleted.']);
}

respond(405, ['error' => 'Method not allowed.']);
