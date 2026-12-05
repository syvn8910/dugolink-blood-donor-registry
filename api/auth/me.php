<?php
// GET: who is logged in? React calls this when the page loads.
// Returns {"user": {...}} when logged in, or {"user": null} when not.
require __DIR__ . '/../bootstrap.php';

respond(200, ['user' => $_SESSION['user'] ?? null]);
