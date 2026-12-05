<?php
//  POST (JSON {"request_id":1})  donor       respond to an open blood request
//  GET                           coordinator view all responses
require __DIR__ . '/bootstrap.php';

$method = $_SERVER['REQUEST_METHOD'];

if ($method === 'GET') {
    requireRole('coordinator');
    $rows = db()->query('SELECT r.id, r.request_id, q.patient_name, q.blood_type AS request_blood_type,
                                r.donor_id, u.full_name AS donor_name, d.blood_type AS donor_blood_type,
                                d.barangay, d.contact_number
                         FROM responses r
                         JOIN blood_requests q ON q.id = r.request_id
                         JOIN donors d ON d.id = r.donor_id
                         JOIN users u ON u.id = d.user_id
                         ORDER BY r.id DESC')->fetchAll();
    respond(200, ['responses' => $rows]);
}

if ($method === 'POST') {
    $user = requireRole('donor');
    $donorId = myDonorId($user);

    $requestId = (int) (body()['request_id'] ?? 0);
    if ($requestId < 1) {
        respond(422, ['error' => 'request_id is required.']);
    }

    $st = db()->prepare('SELECT status FROM blood_requests WHERE id = ?');
    $st->execute([$requestId]);
    $status = $st->fetchColumn();
    if ($status === false) {
        respond(404, ['error' => 'Blood request not found.']);
    }
    if ($status !== 'open') {
        respond(409, ['error' => 'This blood request is not open.']);
    }

    // A donor responds to a request only once.
    $st = db()->prepare('SELECT id FROM responses WHERE request_id = ? AND donor_id = ?');
    $st->execute([$requestId, $donorId]);
    if ($st->fetch()) {
        respond(409, ['error' => 'You already responded to this request.']);
    }

    db()->prepare('INSERT INTO responses (request_id, donor_id) VALUES (?, ?)')->execute([$requestId, $donorId]);
    respond(201, ['message' => 'Response sent.', 'response_id' => (int) db()->lastInsertId()]);
}

respond(405, ['error' => 'Method not allowed.']);
