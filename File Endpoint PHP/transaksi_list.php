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

$cabang_id = isset($_GET['cabang_id']) ? $_GET['cabang_id'] : 'all';

if ($cabang_id === 'all' || $cabang_id === '') {
    $sql = "SELECT t.*, COALESCE(c.nama, '-') AS nama_cabang
            FROM transaksi t
            LEFT JOIN cabang c ON t.cabang_id = c.id
            ORDER BY t.id DESC";
    $result = $conn->query($sql);
} else {
    $cid = (int)$cabang_id;
    $stmtTrx = $conn->prepare(
        "SELECT t.*, COALESCE(c.nama, '-') AS nama_cabang
         FROM transaksi t
         LEFT JOIN cabang c ON t.cabang_id = c.id
         WHERE t.cabang_id = ?
         ORDER BY t.id DESC"
    );
    $stmtTrx->bind_param("i", $cid);
    $stmtTrx->execute();
    $result = $stmtTrx->get_result();
}

$data = array();

if ($result && $result->num_rows > 0) {
    $stmtItem = $conn->prepare(
        "SELECT dt.produk_id, COALESCE(p.nama, 'Produk Dihapus') AS nama, dt.jumlah, dt.harga
         FROM detail_transaksi dt
         LEFT JOIN produk p ON dt.produk_id = p.id
         WHERE dt.transaksi_id = ?"
    );

    while ($row = $result->fetch_assoc()) {
        $transaksiId = (int)$row['id'];

        $stmtItem->bind_param("i", $transaksiId);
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

        $data[] = [
            "id"          => $transaksiId,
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
    }

    $stmtItem->close();
}

if (isset($stmtTrx)) {
    $stmtTrx->close();
}

echo json_encode($data);
$conn->close();
?>