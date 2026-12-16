<?php
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Headers: *");
header("Content-Type: application/json; charset=UTF-8");

$servername = "localhost";
$username = "hybrid_160424011";
$password = "ubaya";
$dbname = "hybrid_160424011";

$conn = new mysqli($servername, $username, $password, $dbname);
if ($conn->connect_error) {
    echo json_encode(["result" => "error", "message" => "Connection failed: " . $conn->connect_error]);
    exit();
}

$sql = "SELECT c.id, c.username, u.nama AS nama_pemilik, u.noTelp AS telp_pemilik,
               c.nama, c.alamat, c.jam_operasional, c.latitude, c.longitude
        FROM cabang c
        INNER JOIN users u ON c.username = u.username
        ORDER BY c.id";

$result = $conn->query($sql);
$data = array();

if ($result && $result->num_rows > 0) {
    while ($row = $result->fetch_assoc()) {
        $row['id'] = (int)$row['id'];
        $row['latitude'] = (float)$row['latitude'];
        $row['longitude'] = (float)$row['longitude'];
        $data[] = $row;
    }
}

echo json_encode($data);
$conn->close();
?>