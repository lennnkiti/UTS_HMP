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

$id = isset($_GET['id']) ? (int)$_GET['id'] : 0;

$stmt = $conn->prepare(
    "SELECT t.*, COALESCE(c.nama, '-') AS nama_cabang
     FROM transaksi t
     LEFT JOIN cabang c ON t.cabang_id = c.id
     WHERE t.id = ?"
);
$stmt->bind_param("i", $id);
$stmt->execute();
$result = $stmt->get_result();
$row = $result->fetch_assoc();
$stmt->close();

if (!$row) {
    echo json_encode(["result" => "error", "message" => "Transaksi tidak ditemukan"]);
    $conn->close();
    exit();
}

$stmtItem = $conn->prepare(
    "SELECT dt.produk_id, COALESCE(p.nama, 'Produk Dihapus') AS nama, dt.jumlah, dt.harga
     FROM detail_transaksi dt
     LEFT JOIN produk p ON dt.produk_id = p.id
     WHERE dt.transaksi_id = ?"
);
$stmtItem->bind_param("i", $id);
$stmtItem->execute();
$resItem = $stmtItem->get_result();

$items = array();
while ($item = $resItem->fetch_assoc()) {
    $items[] = [
        "produk_id" => (int)$item['produk_id'],
        "nama"      => $item['nama'],
        "jumlah"    => (int)$item['jumlah'],
        "harga"     => (int)$item['harga']
    ];
}
$stmtItem->close();

$data = [
    "id"          => (int)$row['id'],
    "cabang_id"   => (int)$row['cabang_id'],
    "nama_cabang" => $row['nama_cabang'],
    "tanggal"     => $row['tanggal'],
    "total_harga" => (int)$row['total_harga'],
    "pelanggan"   => [
        "nama"  => $row['nama_pelanggan'],
        "no_hp" => $row['no_hp']
    ],
    "items"       => $items
];

echo json_encode($data);
$conn->close();
?>