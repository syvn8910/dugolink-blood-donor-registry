<?php
//  GET                  donor: open requests only / coordinator: all requests
//  POST (JSON)          coordinator post a blood request
//  PUT ?id=1 (JSON)     coordinator edit a request
//  DELETE ?id=1         coordinator delete a request
require __DIR__ . '/bootstrap.php';

$method = $_SERVER['REQUEST_METHOD'];

if ($method === 'GET') {
    $user = requireLogin();
    $sql = 'SELECT id, patient_name, blood_type, barangay, status FROM blood_requests';
    if ($user['role'] === 'donor') {
        $sql .= " WHERE status = 'open'";
    }
    $rows = db()->query($sql . ' ORDER BY id DESC')->fetchAll();
    respond(200, ['requests' => $rows]);
}

requireRole('coordinator');
$in = body();

if ($method === 'POST') {
    $patient = text($in['patient_name'] ?? null);
    $bloodType = bloodType($in['blood_type'] ?? null);
    $barangay = text($in['barangay'] ?? null);

    if ($patient === '' || $bloodType === '' || $barangay === '') {
        respond(422, ['error' => 'patient_name, blood_type and barangay are required.']);
    }
    db()->prepare("INSERT INTO blood_requests (patient_name, blood_type, barangay, status) VALUES (?, ?, ?, 'open')")
        ->execute([$patient, $bloodType, $barangay]);
    respond(201, ['message' => 'Blood request posted.', 'request_id' => (int) db()->lastInsertId()]);
}

$id = (int) ($_GET['id'] ?? 0);
if ($id < 1) {
    respond(400, ['error' => 'id is required, e.g. ?id=1']);
}
$st = db()->prepare('SELECT * FROM blood_requests WHERE id = ?');
$st->execute([$id]);
$cur = $st->fetch();
if (!$cur) {
    respond(404, ['error' => 'Blood request not found.']);
}

if ($method === 'PUT') {
    $patient = text($in['patient_name'] ?? $cur['patient_name']);
    $bloodType = bloodType($in['blood_type'] ?? $cur['blood_type']);
    $barangay = text($in['barangay'] ?? $cur['barangay']);
    $status = $in['status'] ?? $cur['status'];

    if ($patient === '' || $bloodType === '' || $barangay === '' || !in_array($status, ['open', 'closed'], true)) {
        respond(422, ['error' => "Fields cannot be empty and status must be 'open' or 'closed'."]);
    }
    db()->prepare('UPDATE blood_requests SET patient_name = ?, blood_type = ?, barangay = ?, status = ? WHERE id = ?')
        ->execute([$patient, $bloodType, $barangay, $status, $id]);
    respond(200, ['message' => 'Blood request updated.']);
}

if ($method === 'DELETE') {
    db()->prepare('DELETE FROM blood_requests WHERE id = ?')->execute([$id]);
    respond(200, ['message' => 'Blood request deleted.']);
}

respond(405, ['error' => 'Method not allowed.']);
