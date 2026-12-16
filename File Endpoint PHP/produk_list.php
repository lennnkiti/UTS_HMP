<?php
header("Access-Control-Allow-Origin: *");
header("Content-Type: application/json; charset=UTF-8");

$conn = new mysqli("localhost", "hybrid_160424011", "ubaya", "hybrid_160424011");
$cabang_id = isset($_GET['cabang_id']) ? $_GET['cabang_id'] : 'all';

$stmtCabang = null;

if ($cabang_id === 'all' || $cabang_id === '') {
    $sql = "SELECT p.id, p.nama, p.kategori, COALESCE(SUM(sc.stok), 0) AS stok,
                   p.harga_beli, p.harga_jual, p.terjual, p.gambar, p.deskripsi
            FROM produk p
            LEFT JOIN stok_cabang sc ON p.id = sc.produk_id
            GROUP BY p.id
            ORDER BY p.id DESC";
    $res = $conn->query($sql);

    
    $stmtCabang = $conn->prepare("
        SELECT c.id AS cabang_id, c.nama AS nama_cabang, COALESCE(sc.stok, 0) AS stok
        FROM cabang c
        LEFT JOIN stok_cabang sc ON c.id = sc.cabang_id AND sc.produk_id = ?
        ORDER BY c.id ASC
    ");
} else {
    $cid = (int) $cabang_id;
    $stmt = $conn->prepare("
        SELECT p.id, p.nama, p.kategori, COALESCE(sc.stok, 0) AS stok,
               p.harga_beli, p.harga_jual, p.terjual, p.gambar, p.deskripsi
        FROM produk p
        LEFT JOIN stok_cabang sc ON p.id = sc.produk_id AND sc.cabang_id = ?
        ORDER BY p.id DESC
    ");
    $stmt->bind_param("i", $cid);
    $stmt->execute();
    $res = $stmt->get_result();
}

$data = [];
while ($row = $res->fetch_assoc()) {
    $row['id'] = (int) $row['id'];
    $row['stok'] = (int) $row['stok'];
    $row['harga_beli'] = (int) $row['harga_beli'];
    $row['harga_jual'] = (int) $row['harga_jual'];
    $row['terjual'] = (int) $row['terjual'];

    if (($cabang_id === 'all' || $cabang_id === '') && $stmtCabang) {
        $stmtCabang->bind_param("i", $row['id']);
        $stmtCabang->execute();
        $resC = $stmtCabang->get_result();
        $rincian = [];
        while ($c = $resC->fetch_assoc()) {
            $rincian[] = [
                "cabang_id" => (int) $c['cabang_id'],
                "nama_cabang" => $c['nama_cabang'],
                "stok" => (int) $c['stok']
            ];
        }
        $row['stok_cabang'] = $rincian;
    }

    $data[] = $row;
}

echo json_encode($data);
$conn->close();
?>