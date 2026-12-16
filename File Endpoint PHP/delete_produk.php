<?php
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Headers: *");

$servername = "localhost";
$username = "hybrid_160424011";
$password = "ubaya";
$dbname = "hybrid_160424011";

$conn = new mysqli($servername, $username, $password, $dbname);
if ($conn->connect_error) {
    echo json_encode(["result" => "error", "message" => "Koneksi database gagal"]);
    exit();
}

$id = $_POST['id'] ?? '';
$stmt = $conn->prepare("DELETE FROM produk WHERE id = ?");
$stmt->bind_param("i", $id);

if ($stmt->execute()) {
    echo json_encode(["result" => "success"]);
} else {
    echo json_encode(["result" => "error", "message" => "Gagal menghapus produk"]);
}

$stmtCek = $conn->prepare("SELECT COUNT(*) AS total FROM detail_transaksi WHERE produk_id = ?");
$stmtCek->bind_param("i", $id);
$stmtCek->execute();
$rowCek = $stmtCek->get_result()->fetch_assoc();
$stmtCek->close();

if ((int)$rowCek['total'] > 0) {
    echo json_encode([
        "result" => "error",
        "message" => "Produk tidak dapat dihapus karena sudah ada dalam riwayat transaksi!"
    ]);
    $conn->close();
    exit();
}

$stmt->close();
$conn->close();
?>