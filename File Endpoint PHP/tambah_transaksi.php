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

$cabang_id      = isset($_POST['cabang_id']) ? (int)$_POST['cabang_id'] : 1;
$tanggal        = isset($_POST['tanggal']) ? $_POST['tanggal'] : '';
$nama_pelanggan = isset($_POST['nama_pelanggan']) ? trim($_POST['nama_pelanggan']) : '';
$no_hp          = isset($_POST['no_hp']) ? trim($_POST['no_hp']) : '-';
$total_harga    = isset($_POST['total_harga']) ? (int)$_POST['total_harga'] : 0;
$items_json     = isset($_POST['items']) ? $_POST['items'] : '[]';

$items = json_decode($items_json, true);

if ($cabang_id <= 0) {
    echo json_encode(["result" => "error", "message" => "Cabang transaksi tidak valid"]);
    $conn->close();
    exit();
}

if (!is_array($items) || count($items) === 0) {
    echo json_encode(["result" => "error", "message" => "Daftar item transaksi tidak boleh kosong"]);
    $conn->close();
    exit();
}

if ($nama_pelanggan === '') {
    $nama_pelanggan = 'Pelanggan Umum';
}

$stmtTrx = $conn->prepare(
    "INSERT INTO transaksi (cabang_id, tanggal, nama_pelanggan, no_hp, total_harga) VALUES (?, ?, ?, ?, ?)"
);
$stmtTrx->bind_param("isssi", $cabang_id, $tanggal, $nama_pelanggan, $no_hp, $total_harga);

if (!$stmtTrx->execute()) {
    echo json_encode(["result" => "error", "message" => "Gagal menyimpan transaksi"]);
    $stmtTrx->close();
    $conn->close();
    exit();
}

$transaksi_id = $conn->insert_id;
$stmtTrx->close();

$stmtDet = $conn->prepare(
    "INSERT INTO detail_transaksi (transaksi_id, produk_id, jumlah, harga) VALUES (?, ?, ?, ?)"
);
$stmtStokCabang = $conn->prepare(
    "UPDATE stok_cabang SET stok = GREATEST(stok - ?, 0) WHERE produk_id = ? AND cabang_id = ?"
);
$stmtTerjual = $conn->prepare(
    "UPDATE produk SET terjual = terjual + ? WHERE id = ?"
);

foreach ($items as $item) {
    $produk_id = (int)$item['produk_id'];
    $jumlah    = (int)$item['jumlah'];
    $harga     = (int)$item['harga'];

    $stmtDet->bind_param("iiii", $transaksi_id, $produk_id, $jumlah, $harga);
    $stmtDet->execute();

    $stmtStokCabang->bind_param("iii", $jumlah, $produk_id, $cabang_id);
    $stmtStokCabang->execute();

    $stmtTerjual->bind_param("ii", $jumlah, $produk_id);
    $stmtTerjual->execute();
}

$stmtDet->close();
$stmtStokCabang->close();
$stmtTerjual->close();

echo json_encode(["result" => "success", "id" => $transaksi_id]);
$conn->close();
?>