<?php
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Headers: Content-Type");
header("Content-Type: application/json; charset=UTF-8");

$conn = new mysqli("localhost", "hybrid_160424011", "ubaya", "hybrid_160424011");

$id = (int)($_POST['id'] ?? 0);
$nama = $_POST['nama'] ?? '';
$kategori = $_POST['kategori'] ?? '';
$stok = (int)($_POST['stok'] ?? 0);
$harga_beli = (int)($_POST['harga_beli'] ?? 0);
$harga_jual = (int)($_POST['harga_jual'] ?? 0);
$gambar = $_POST['gambar'] ?? '';
$deskripsi = $_POST['deskripsi'] ?? '';
$cabang_id = (int)($_POST['cabang_id'] ?? 0);

$stmt = $conn->prepare("UPDATE produk SET nama=?, kategori=?, harga_beli=?, harga_jual=?, gambar=?, deskripsi=? WHERE id=?");
$stmt->bind_param("ssiissi", $nama, $kategori, $harga_beli, $harga_jual, $gambar, $deskripsi, $id);

if ($stmt->execute()) {
    if ($cabang_id > 0) {
        $stmtStok = $conn->prepare("
            INSERT INTO stok_cabang (produk_id, cabang_id, stok)
            VALUES (?, ?, ?)
            ON DUPLICATE KEY UPDATE stok = VALUES(stok)
        ");
        $stmtStok->bind_param("iii", $id, $cabang_id, $stok);
        $stmtStok->execute();
    }
    echo json_encode(["result" => "success"]);
} else {
    echo json_encode(["result" => "error", "message" => $conn->error]);
}

$conn->close();
?>