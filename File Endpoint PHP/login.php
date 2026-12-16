<?php
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Headers: *");
header("Content-Type: application/json; charset=UTF-8");

$servername = "localhost";
$db_user    = "hybrid_160424011";
$db_pass    = "ubaya";
$dbname     = "hybrid_160424011";

$conn = new mysqli($servername, $db_user, $db_pass, $dbname);
if ($conn->connect_error) {
    echo json_encode([
        "result" => "error",
        "message" => "Connection failed: " . $conn->connect_error
    ]);
    exit();
}

$username = isset($_POST['username']) ? $_POST['username'] : '';
$password = isset($_POST['password']) ? $_POST['password'] : '';

$stmt = $conn->prepare("SELECT u.*, c.nama AS nama_cabang
    FROM users u
    LEFT JOIN cabang c ON u.cabang_id = c.id
    WHERE u.username = ? AND u.password = ?");
$stmt->bind_param("ss", $username, $password);
$stmt->execute();
$result = $stmt->get_result();

if ($row = $result->fetch_assoc()) {
    unset($row['password']);

    echo json_encode([
        "result" => "success",
        "message" => "Login berhasil",
        "data" => $row
    ]);
} else {
    echo json_encode([
        "result" => "error",
        "message" => "Username atau password salah"
    ]);
}

$stmt->close();
$conn->close();
?>