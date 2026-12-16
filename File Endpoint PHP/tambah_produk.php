<?php
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Headers: Content-Type");
header("Content-Type: application/json; charset=UTF-8");

$conn = new mysqli("localhost", "hybrid_160424011", "ubaya", "hybrid_160424011");

$nama = $_POST['nama'] ?? '';
$kategori = $_POST['kategori'] ?? '';
$stok = (int)($_POST['stok'] ?? 0);
$harga_beli = (int)($_POST['harga_beli'] ?? 0);
$harga_jual = (int)($_POST['harga_jual'] ?? 0);
$gambar = $_POST['gambar'] ?? '';
$deskripsi = $_POST['deskripsi'] ?? '';
$cabang_id = (int)($_POST['cabang_id'] ?? 1);

$stmt = $conn->prepare("INSERT INTO produk (nama, kategori, stok, harga_beli, harga_jual, terjual, gambar, deskripsi) VALUES (?, ?, ?, ?, ?, 0, ?, ?)");
$stmt->bind_param("ssiiiss", $nama, $kategori, $stok, $harga_beli, $harga_jual, $gambar, $deskripsi);

if ($stmt->execute()) {
    $produk_id = $conn->insert_id;

$resCabang = $conn->query("SELECT id FROM cabang ORDER BY id ASC");
    $stmtStok = $conn->prepare("INSERT INTO stok_cabang (produk_id, cabang_id, stok) VALUES (?, ?, ?)");
    
    while ($c = $resCabang->fetch_assoc()) {
        $cid = (int)$c['id'];
        $stokAwal = ($cid === $cabang_id) ? $stok : 0;
        $stmtStok->bind_param("iii", $produk_id, $cid, $stokAwal);
        $stmtStok->execute();
    }

    echo json_encode(["result" => "success", "id" => $produk_id]);
} else {
    echo json_encode(["result" => "error", "message" => $conn->error]);
}

$conn->close();
?>