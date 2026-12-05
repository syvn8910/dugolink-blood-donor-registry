<?php
// POST: log out (ends the session).
require __DIR__ . '/../bootstrap.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    respond(405, ['error' => 'Use POST.']);
}

$_SESSION = [];
session_destroy();

respond(200, ['message' => 'Logged out.']);
