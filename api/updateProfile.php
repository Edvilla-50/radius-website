<?php
session_start();

if (!isset($_SESSION['userId'])) {
    http_response_code(401);
    exit("Not logged in");
}
$userId = (int)$_SESSION['userId'];

$data = json_decode(file_get_contents('php://input'), true);
$html = $data['html'] ?? null;

if (!is_string($html)) {
    http_response_code(400);
    exit("Missing html");
}

$backend = "https://radius-backend-0qv8.onrender.com";

$ch = curl_init("$backend/user/$userId/profile-html");
curl_setopt($ch, CURLOPT_CUSTOMREQUEST, "PUT");
curl_setopt($ch, CURLOPT_POSTFIELDS, json_encode(["html" => $html]));
curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
curl_setopt($ch, CURLOPT_HTTPHEADER, ["Content-Type: application/json"]);
$response = curl_exec($ch);
$httpCode = curl_getinfo($ch, CURLINFO_HTTP_CODE);
curl_close($ch);

http_response_code($httpCode ?: 502);
echo $response;