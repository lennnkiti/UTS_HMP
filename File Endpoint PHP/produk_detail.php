<?php
header("Access-Control-Allow-Origin: *");
header("Content-Type: application/json; charset=UTF-8");

$conn = new mysqli("localhost", "hybrid_160424011", "ubaya", "hybrid_160424011");
$id = isset($_GET['id']) ? (int)$_GET['id'] : 0;
$cabang_id = isset($_GET['cabang_id']) ? $_GET['cabang_id'] : 'all';

if ($cabang_id === 'all' || $cabang_id === '') {
    $stmt = $conn->prepare("
        SELECT p.id, p.nama, p.kategori, COALESCE(SUM(sc.stok), 0) AS stok,
               p.harga_beli, p.harga_jual, p.terjual, p.gambar, p.deskripsi
        FROM produk p
        LEFT JOIN stok_cabang sc ON p.id = sc.produk_id
        WHERE p.id = ?
        GROUP BY p.id
    ");
    $stmt->bind_param("i", $id);
} else {
    $cid = (int)$cabang_id;
    $stmt = $conn->prepare("
        SELECT p.id, p.nama, p.kategori, COALESCE(sc.stok, 0) AS stok,
               p.harga_beli, p.harga_jual, p.terjual, p.gambar, p.deskripsi
        FROM produk p
        LEFT JOIN stok_cabang sc ON p.id = sc.produk_id AND sc.cabang_id = ?
        WHERE p.id = ?
    ");
    $stmt->bind_param("ii", $cid, $id);
}

$stmt->execute();
$res = $stmt->get_result();
$produk = $res->fetch_assoc();

if ($produk) {
    $produk['id'] = (int)$produk['id'];
    $produk['stok'] = (int)$produk['stok'];
    $produk['harga_beli'] = (int)$produk['harga_beli'];
    $produk['harga_jual'] = (int)$produk['harga_jual'];
    $produk['terjual'] = (int)$produk['terjual'];

    $stmtCabang = $conn->prepare("
        SELECT c.id AS cabang_id, c.nama AS nama_cabang, COALESCE(sc.stok, 0) AS stok
        FROM cabang c
        LEFT JOIN stok_cabang sc ON c.id = sc.cabang_id AND sc.produk_id = ?
        ORDER BY c.id ASC
    ");
    $stmtCabang->bind_param("i", $id);
    $stmtCabang->execute();
    $resCabang = $stmtCabang->get_result();

    $stokCabang = [];
    while ($rowC = $resCabang->fetch_assoc()) {
        $rowC['cabang_id'] = (int)$rowC['cabang_id'];
        $rowC['stok'] = (int)$rowC['stok'];
        $stokCabang[] = $rowC;
    }
    $produk['stok_cabang'] = $stokCabang;

    
$stmtCek = $conn->prepare("SELECT COUNT(*) AS total FROM detail_transaksi WHERE produk_id = ?");
    $stmtCek->bind_param("i", $id);
    $stmtCek->execute();
    $rowCek = $stmtCek->get_result()->fetch_assoc();
    $stmtCek->close();

    $produk['bisa_dihapus'] = ((int)$rowCek['total'] === 0);
}


echo json_encode($produk);
$conn->close();
?>