<?php
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Headers: *');

$base64Image = $_POST['base64'];
list($type, $base64Image) = explode(';', $base64Image);
list(, $base64Image) = explode(',', $base64Image);
$imageData = base64_decode($base64Image);

$filename = $_POST['name'] . '.png';
$savePath = 'images/';

if (file_put_contents($savePath . $filename, $imageData)) {
    echo json_encode(array('result' => 'success'));
} else {
    echo json_encode(array('result' => 'fail', 'error' => 'Gagal menyimpan foto di server'));
}
?>