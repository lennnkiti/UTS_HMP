import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { Produk } from '../produk';
import { Camera, CameraResultType, CameraSource } from '@capacitor/camera';
import { Auth } from '../auth';

@Component({
  selector: 'app-tambah-produk',
  templateUrl: './tambah-produk.page.html',
  styleUrls: ['./tambah-produk.page.scss'],
  standalone: false,
})
export class TambahProdukPage implements OnInit {
  nama: string = '';
  kategori: string = '';
  harga_beli: number = 0;
  harga_jual: number = 0;
  stok: number = 0;
  gambar: string = '';
  deskripsi: string = '';

  isSubmit: boolean = false;

  imageType: string = 'URL';
  base64: string = '';
  pesanErrorKamera: string = '';
  isUploading: boolean = false;

  daftarCabang: any[] = [];
  cabangId: number = 1;

  constructor(private produkService: Produk, private router: Router, 
    private cdr: ChangeDetectorRef, public auth: Auth) { }

  ngOnInit() {
    if (this.auth.isAdmin()) {
      const aktif = this.auth.getCabangAktif();
      this.cabangId = (aktif !== 'all') ? Number(aktif) : 1;
      this.auth.cabangList().subscribe(
        (data: any[]) => {
          this.daftarCabang = data;
          this.cdr.markForCheck();
        },
        (error) => { }
      );
    } else {
      this.cabangId = Number(this.auth.getCabangAktif());
    }
  }

  simpan() {
    this.isSubmit = true;

    if (this.nama !== '' && this.kategori !== '' && this.harga_beli > 0 && this.harga_jual > 0 && this.stok >= 0) {
      if (this.imageType == 'Camera') {
        if (this.base64 == '') {
          this.pesanErrorKamera = 'Anda belum mengambil foto';
          return;
        }

        const namaFile = this.nama.trim().replace(/\s+/g, '_') + '_' + Date.now();
        this.isUploading = true;
        this.pesanErrorKamera = '';

        this.produkService.uploadImage(namaFile, this.base64).subscribe({
          next: (response: any) => {
            this.isUploading = false;
            if (response.result == 'success') {
              this.gambar = "https://ubaya.fun/hybrid/160424011/simobile_whenyh/images/" + namaFile + ".png";
              this.prosesSimpanProduk();
            } else {
              this.pesanErrorKamera = 'Gagal upload foto ke server!';
            }
            this.cdr.markForCheck();
          }, error: () => {
            this.isUploading = false;
            this.pesanErrorKamera = 'Gagal terhubung ke server saat upload foto';
            this.cdr.markForCheck();
          }
        });
      } else {
        this.prosesSimpanProduk();
      }
    }
  }

  prosesSimpanProduk() {
    this.isUploading = true;
    this.produkService.tambahProduk(
      this.nama,
      this.kategori,
      this.stok,
      this.harga_beli,
      this.harga_jual,
      this.gambar,
      this.deskripsi,
      this.cabangId
    ).subscribe({
      next: (response: any) => {
        this.isUploading = false;
        if (response.result === 'success') {
          this.resetForm();
          this.router.navigate(['/produk']);
        } else {
          this.pesanErrorKamera = response.message || 'Gagal menyimpan produk ke database';
        }
        this.cdr.markForCheck();
      },
      error: () => {
        this.isUploading = false;
        this.pesanErrorKamera = 'Gagal terhubung ke server saat menyimpan produk';
        this.cdr.markForCheck();
      }
    });
  }

  resetForm() {
    this.nama = '';
    this.kategori = '';
    this.harga_beli = 0;
    this.harga_jual = 0;
    this.stok = 0;
    this.gambar = '';
    this.deskripsi = '';
    this.base64 = '';
    this.imageType = 'URL';
    this.pesanErrorKamera = '';
    this.isSubmit = false;
  }

  async captureImage() {
    this.pesanErrorKamera = '';
    try {
      const image = await Camera.getPhoto({
        quality: 50,
        resultType: CameraResultType.Base64,
        source: CameraSource.Camera,
      });

      this.base64 = 'data:image/png;base64,' + image.base64String;
      this.cdr.markForCheck();
    } catch (err: any) {
      const pesan = (err?.message || String(err)).toLowerCase();

      if (pesan.includes('denied') || pesan.includes('notallowed') || pesan.includes('permission')) {
        this.pesanErrorKamera = 'Akses kamera ditolak! Mohon ijinkan akses kamera di pengaturan browser/hp anda, atau gunakan opsi URL gambar';
      } else if (pesan.includes('cancel')) {
        this.pesanErrorKamera = 'Anda membatalkan pengambilan foto';
      } else {
        this.pesanErrorKamera = 'Gagal mengakses kamera: ' + (err?.message || 'Kamera tidak tersedia');
      }
      this.cdr.markForCheck();
    }
  }
}
