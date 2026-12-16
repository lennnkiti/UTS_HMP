# UAS Hybrid Mobile Programming (SIMOBILE - Toko Makmur Jaya)
Nama Kelompok : When Yh <br>
Anggota Kelompok : <br>
  1. Christopher Albert (160424028) <br>
  2. Valentino Fittivaldi Santoso (160424011) <br>
  3. Kelvin Adrian Revananda Gunawan (160424089) <br>
  4. Jovanka Natalie Swandito (160424104)

**URL PWA :** https://pwa160424011.ubaya.fun

## Prerequirement dan Install Dependensi
1. Install Node.js (https://nodejs.org/dist/v24.21.0/node-v24.21.0-x64.msi)
    - Buka command prompt dan install dependensi.
    - Jalankan perintah ``` npm install ```
    - jalankan perintah ``` npm install -g @ionic/cli ```
2. Install Capacitor Camera : ``` npm install @capacitor/core @capacitor/camera --force ```
3. Ionic PWA Elements : ``` npm install @ionic/pwa-elements --force ```
4. Dexie.js (IndexedDB) : ``` npm install dexie --force ```
5. Leaflet : ``` npm install leaflet --force ``` dan ``` npm install --save-dev @types/leaflet --force ```
6. Angular Service Worker : ``` npm install @angular/service-worker --force ```

## Cara Instalasi
1. Clone Repository
  - Buat 1 folder di komputer/laptop untuk menampung repositori yang akan di clone.
  - Clone repository bisa menggunakan github desktop atau git bash (terminal) pada folder yang sudah di buat. <br>
    ```bash
    git clone https://github.com/lennnkiti/UTS_HMP.git
    ```
## Menjalankan Aplikasi
**A. Menjalankan secara lokal**

1. Buka di Visual Studio Code
   - Buka menu File.
   - Pilih Open Folder.
   - Buka folder dari repositori yang sudah berhasil di clone
   - Pilih folder "simobile_whenyh" lalu open

2. Jalankan SIMOBILE
   - Buka menu Terminal.
   - Pilih New Terminal.
   - Jalankan perintah `ionic serve`.
   - Jika ditanya "? Install @angular/cli? (Y/n)" ketikkan Y lalu enter (hanya ditanya ketika pertama kali menjalankan aplikasi)
   - Website akan terbuka pada port 8100 dengan url "localhost:8100"

**B. Menjalankan yang sudah di-deploy (PWA)**

1. Akses langsung versi deploy: buka https://pwa160424011.ubaya.fun di browser lalu pilih Install App / Tambahkan ke Layar Utama.

## Konfigurasi Backend, Database, dan Kredensial
Aplikasi sudah terhubung langsung ke backend **REST API PHP + MySQL** yang di-hosting di server Ubaya, sehingga tidak perlu menjalankan server lokal tambahan saat aplikasi dibuka.

- **Base URL Backend API:** `https://ubaya.fun/hybrid/160424011/simobile_whenyh/`
- **Direktori Server (SFTP):** `/var/www/html/hybrid/160424011/simobile_whenyh/` (termasuk folder `images/` dengan permission `777` untuk menyimpan hasil upload foto kamera)
- **Database MySQL:** `hybrid_160424011` (dikelola melalui `https://ubaya.fun/phpmyadmin`)
- **Konfigurasi Endpoint di Frontend:** diatur pada service Angular di folder `src/app/` (`auth.ts`, `produk.ts`, `transaksi.service.ts`, dan `cabang.ts`).

## Struktur Tabel Database yang Digunakan
1. `users` : Digunakan menyimpan data akun pengguna (pemilik toko & kasir cabang) beserta relasi `cabang_id`.
2. `cabang` : Digunakan menyimpan data lokasi cabang Toko Makmur Jaya (`nama`, `alamat`, `jam_operasional`, `latitude`, `longitude`) yang berelasi dengan `users`.
3. `produk` : Digunakan menyimpan data data produk (`nama`, `kategori`, `harga_beli`, `harga_jual`, `terjual`, `gambar`, `deskripsi`).
4. `stok_cabang` : Digunakan menyimpan jumlah stok masing-masing produk pada setiap cabang.
5. `transaksi` : Digunakan menyimpan data header transaksi (`tanggal`, `cabang_id`, `nama_pelanggan`, `no_hp`, `total_harga`).
6. `detail_transaksi` : Digunakan untuk menyimpan rincian item produk untuk setiap transaksi (`transaksi_id`, `produk_id`, `jumlah`, `harga`).

## Akun Login Demo (Kredensial Pengujian)
| Username | Password | Role / Hak Akses |
| :--- | :--- | :--- |
| admin | 1234 | Pemilik Toko (**Bu Marni**) dapat memantau & memfilter seluruh cabang serta melihat stok di tiap cabang |
| valent | 123 | Kasir **Cabang Utama** |
| kelvin | 1234 | Kasir **Cabang B** |
| alberto | 1234 | Kasir **Cabang C** |

## Daftar Fitur
1. Struktur Navigasi
   - Tab Navigasi Utama : Terdapat di bawah pada halaman website lalu ada 4 menu yaitu Dashboard, Produk, Transaksi, dan Profil.
   - Side Drawer Menu : ada pada sisi kiri website yang dapat dibuka dengan klik garis 3 di pojok kiri atas atau slide layar dari kiri ke kanan yang berisi Pengaturan, Tentang Aplikasi, Cabang, dan Logout.
2. Halaman Dashboard Multi Cabang
   - Dapat menampilkan ringkasan penjualan harian secara real time, data yang ditampilkan meliputi Total keseluruhan produk, Total transaksi hari ini, Total penjualan hari ini, dan Produk terlaris.
   - Akun Pemilik Toko (admin) dapat memfilter ringkasan berdasarkan cabang tertentu atau seluruh cabang.
3. Pencarian Produk Real Time
   - Pencarian produk berdasarkan nama produk yang dapat diinputkan oleh pengguna.
   - Terdapat juga filter Kategori produk menggunakan radio button.
4. Detail Produk Via Route Parameter
   - Navigasi dinamis `/details/:id`.
   - Menampilkan rincian lengkap produk seperti : nama produk, stok tersisa, harga beli, harga jual, dan margin dari produk tersebut, serta **Stok di Masing-Masing Cabang** (untuk akun admin).
5. Form Tambah dan Edit Produk
   - Membuat form untuk menambahkan produk baru dan mengedit produk yang sudah ada menggunakan Angular Reactive Forms ('FormModule' menggunakan '[(ngModel)]').
   - Terdapat pesan error yang muncul di bawah field yang salah tanpa mereset isian form.
6. Toogle Dark Mode
   - Pergantian mode menjadi dark atau light yang bertujuan untuk kenyamanan penggunaan. Untuk menggunakan fitur ini dapat mencari tooglenya di halaman pengaturan.
7. Animasi
   - Animasi Profile : Terdapat animasi pada halaman profil dimana foto pengguna muncul dengan efek transisi membesar dari ukuran kecil ke besar.
   - Animasi Masuk Halaman Produk : Saat pengguna berpindah ke halaman produk, daftar produk muncul bergerak dari bawah ke atas secara perlahan.
   - Animasi Badge Keranjang : Saat pengguna menekan tombol "Tambah ke Keranjang" dan menambah jumlah produk yang ingin dibeli, terdapat ikon angka pada logo keranjang beranimasi yang menandakan produk tersebut berhasil ditambah.
8. Keranjang dan Checkout terintegrasi pada Server
   - Menampung produk sebelum checkout, memvalidasi stok terbaru dari server per cabang, input data pelanggan (dengan fallback ke data akun login), serta otomatis memotong stok dan mencatat transaksi ke database saat dikonfirmasi.
9. Riwayat dan Detail Transaksi
   - Menampilkan daftar seluruh transaksi yang pernah dilakukan
   - Setiap riwayat transaksi dapat di klik untuk melihat detail rincian produk yang dibeli.
10. Manajemen User
    - Terdapat fitur manajemen user dimana pengguna dapat login menggunakan username dan password yang sudah terdaftar.
    - Terdapat fitur logout yang dapat digunakan untuk keluar dari aplikasi.
11. Integrasi Web Service (REST API PHP + MySQL)
    - Seluruh sumber data di memory UTS (produk, stok, transaksi, autentikasi, dan cabang) telah diganti dengan konsumsi REST API menggunakan Angular HttpClient, RxJS Observable, dan ChangeDetectorRef.
    - Setiap pemanggilan API dilengkapi loading indicator (ion-spinner) dan pesan error yang jelas beserta tombol Coba Lagi.
12. Penanganan Nested JSON
    - Endpoint transaksi_list.php dan transaksi_detail.php mengembalikan struktur JSON bersarang (objek transaksi berisi objek pelanggan dan array items produk) yang menggunakan interface TypeScript (Transaksi, Pelanggan, ItemBelanja).
    - Endpoint produk_detail.php juga menyertakan nested array stok_cabang untuk menampilkan distribusi stok tiap cabang.
13. CRUD Produk via API
    - Fitur tambah (/tambah-produk), lihat detail (/details/:id), ubah (/edit-produk/:id), dan hapus produk tersimpan langsung ke database menggunakan PHP Prepared Statement (bind_param) menggunakan metode `POST` `x-www-form-urlencoded`.
    - Dilengkapi proteksi hapus produk: tombol hapus otomatis dinonaktifkan jika produk sudah tercatat pada riwayat transaksi.
14. Local Storage
    - Menyimpan sesi login pengguna, pilihan cabang aktif untuk admin, preferensi tema gelap/terang, dan isi keranjang yang belum dicheckout per pengguna agar tetap tersimpan saat aplikasi ditutup atau di refresh.
15. Camera Handling (Capacitor Camera API)
    - Fitur ambil foto produk langsung dari kamera perangkat pada halaman Tambah Produk dan Edit Produk menggunakan @capacitor/camera dan @ionic/pwa-elements.
    - Foto hasil tangkapan kamera dikonversi ke Base64 dan di upload ke server melalui upload_image.php.
    - Dilengkapi penanganan error apabila pengguna menolak izin akses kamera, membatalkan pengambilan foto, atau kamera tidak tersedia.
16. IndexedDB untuk Mode Offline & Auto-Sync (Dexie.js)
    - Daftar produk yang dimuat dari server otomatis masuk ke dalam cache di IndexedDB (IndexedDB - MyDatabase - produkStore).
    - Saat perangkat tidak memiliki koneksi internet (offline), halaman Produk, Dashboard, dan pengecekan stok Keranjang tetap menampilkan data produk terakhir dari cache disertai pemberitahuan mode offline.
    - Dilengkapi sinkronisasi otomatis ketika koneksi kembali tersedia menggunakan kombinasi browser event listener (`online`/`offline`) dan RxJS `interval(3000)`.
17. Peta Lokasi Cabang dengan Leaflet
    - Halaman Cabang (/cabang) menampilkan peta menggunakan Leaflet dengan layer Google Streets dan Geolocation perangkat (navigator.geolocation.getCurrentPosition).
    - Menampilkan 3 lokasi cabang Toko Makmur Jaya yang diambil dari tabel cabang, setiap marker dapat diklik untuk menampilkan popup berisi nama cabang, alamat, jam operasional, dan pemilik, serta daftar cabang di bawah peta dapat diklik untuk mengarahkan peta ke cabang terkait.
18. Konversi ke Progressive Web App (PWA)
    - Menggunakan @angular/pwa (ServiceWorkerModule / ngsw-config.json) dan manifest.webmanifest dengan identitas aplikasi SI Mobile serta ikon aplikasi (72×72 hingga 512×512) sehingga dapat di install ke home screen HP melalui https://pwa160424011.ubaya.fun. Serta halaman fallback (/offline) yang muncul saat aplikasi dibuka atau kehilangan koneksi internet, dengan tombol Coba Lagi dan pintasan ke Daftar Produk dengan cache IndexedDB.

## Daftar Endpoint PHP:
Base URL: `https://ubaya.fun/hybrid/160424011/simobile_whenyh/`
| No | Endpoint | Method | Parameter | Kegunaan |
| :--- | :--- | :--- | :--- | :--- |
| 1 | `login.php` | `POST` | `username`, `password` | Memverifikasi akun login dari tabel `users` (di-join dengan `cabang` untuk mengambil `nama_cabang`) dan mengembalikan data pengguna tanpa password. |
| 2 | `cabang_list.php` | `GET` | - | Mengambil seluruh daftar lokasi cabang dari tabel `cabang` beserta data pemilik dari `users` (`nama_pemilik`, `telp_pemilik`, `alamat`, `jam_operasional`, `latitude`, `longitude`) untuk filter cabang dan peta Leaflet. |
| 3 | `produk_list.php` | `GET` | `cabang_id` (`all` atau ID cabang) | Mengambil daftar produk beserta stok per cabang (`produk` + `stok_cabang`). Jika `cabang_id=all`, menghitung total stok seluruh cabang dan menyertakan nested array `stok_cabang` tiap cabang. |
| 4 | `produk_detail.php` | `GET` | `id`, `cabang_id` | Mengambil detail 1 produk lengkap dengan nested array rincian `stok_cabang` di semua cabang serta flag `bisa_dihapus` (mengecek apakah produk pernah masuk `detail_transaksi`). |
| 5 | `tambah_produk.php` | `POST` | `nama`, `kategori`, `stok`, `harga_beli`, `harga_jual`, `gambar`, `deskripsi`, `cabang_id` | Menambahkan produk baru ke tabel `produk` sekaligus membuat data stok awal pada `stok_cabang` untuk semua cabang (stok awal diisi pada `cabang_id` terpilih, cabang lain `0`). |
| 6 | `update_produk.php` | `POST` | `id`, `nama`, `kategori`, `stok`, `harga_beli`, `harga_jual`, `gambar`, `deskripsi`, `cabang_id` | Memperbarui data produk pada tabel `produk` berdasarkan `id`, serta memperbarui atau menyisipkan `stok` cabang di `stok_cabang` (`ON DUPLICATE KEY UPDATE`) jika `cabang_id > 0`. |
| 7 | `delete_produk.php` | `POST` | `id` | Menghapus data produk dari tabel `produk` berdasarkan `id` (serta melakukan pengecekan keterkaitan produk pada tabel `detail_transaksi`). |
| 8 | `upload_image.php` | `POST` | `name`, `base64` | Menerima gambar berformat Base64 dari hasil tangkapan kamera (Capacitor Camera), men-decode ke file `.png`, lalu menyimpannya ke folder `images/` di server. |
| 9 | `transaksi_list.php` | `GET` | `cabang_id` (`all` atau ID cabang) | Mengambil seluruh riwayat transaksi dalam struktur **Nested JSON** (header transaksi + `nama_cabang`, objek `pelanggan`, dan array `items` dari `detail_transaksi`). |
| 10 | `transaksi_detail.php` | `GET` | `id` | Mengambil detail 1 transaksi berdasarkan `id` dalam struktur **Nested JSON** (info transaksi, `nama_cabang`, objek `pelanggan`, dan array `items` produk yang dibeli). |
| 11 | `tambah_transaksi.php` | `POST` | `cabang_id`, `tanggal`, `nama_pelanggan`, `no_hp`, `total_harga`, `items` (JSON string) | Menyimpan transaksi baru ke tabel `transaksi` dan rincian item ke `detail_transaksi`, sekaligus mengurangi `stok` pada `stok_cabang` cabang terkait dan menambah `terjual` pada tabel `produk`. |

