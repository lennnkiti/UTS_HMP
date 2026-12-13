import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { Produk } from '../produk';
import { Camera, CameraResultType, CameraSource } from '@capacitor/camera';
import { Auth } from '../auth';

@Component({
  selector: 'app-edit-produk',
  templateUrl: './edit-produk.page.html',
  styleUrls: ['./edit-produk.page.scss'],
  standalone: false,
})
export class EditProdukPage implements OnInit {

  produkId: string = '';

  nama: string = '';
  kategori: string = '';
  harga_beli: number = 0;
  harga_jual: number = 0;
  stok: number = 0;
  gambar: string = '';
  deskripsi: string = '';

  isSubmit: boolean = false;
  isLoading: boolean = false;
  isSaving: boolean = false;
  errorMessage: string = '';

  imageType: string = 'URL';
  base64: string = '';
  pesanErrorKamera: string = '';

  daftarCabang: any[] = [];
  cabangId: number = 1;

  constructor(
    private produkService: Produk,
    private route: ActivatedRoute,
    private router: Router,
    private cdr: ChangeDetectorRef,
    public auth: Auth
  ) { }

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

    this.route.params.subscribe(params => {
      const id = params['id'];
      if (id !== null) {
        this.produkId = id;
        this.muatDetailProduk();
      }
    });
  }

  muatDetailProduk() {
    this.isLoading = true;
    this.errorMessage = '';
    this.cdr.markForCheck();

    this.produkService.produkDetail(this.produkId, this.cabangId).subscribe(
      (data) => {
        this.isLoading = false;
        if (data) {
          this.nama = data.nama;
          this.kategori = data.kategori;
          this.harga_beli = data.harga_beli;
          this.harga_jual = data.harga_jual;
          this.stok = data.stok;
          this.gambar = data.gambar;
          this.deskripsi = data.deskripsi;
        }
        this.cdr.markForCheck();
      },
      (error) => {
        this.isLoading = false;
        this.errorMessage = 'Gagal mengambil data produk dari server.';
        this.cdr.markForCheck();
      }
    );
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
        this.pesanErrorKamera = 'Akses kamera ditolak! Mohon ijinkan akses kamera di pengaturan browser/HP Anda, atau gunakan opsi URL gambar.';
      } else if (pesan.includes('cancel')) {
        this.pesanErrorKamera = 'Anda membatalkan pengambilan foto.';
      } else {
        this.pesanErrorKamera = 'Gagal mengakses kamera: ' + (err?.message || 'Kamera tidak tersedia');
      }
      this.cdr.markForCheck();
    }
  }

  simpanPerubahan() {
    this.isSubmit = true;
    this.errorMessage = '';

    if (this.nama !== '' && this.kategori !== '' && this.harga_beli > 0 && this.harga_jual > 0 && this.stok >= 0) {
      if (this.imageType === 'Camera') {
        if (this.base64 === '') {
          this.pesanErrorKamera = 'Anda belum mengambil foto baru.';
          return;
        }

        const namaFile = this.nama.trim().replace(/\s+/g, '_') + '_' + Date.now();
        this.isSaving = true;
        this.pesanErrorKamera = '';
        this.cdr.markForCheck();

        this.produkService.uploadImage(namaFile, this.base64).subscribe(
          (response: any) => {
            if (response.result === 'success') {
              this.gambar = 'https://ubaya.fun/hybrid/160424011/simobile_whenyh/images/' + namaFile + '.png';
              this.prosesUpdateProduk();
            } else {
              this.isSaving = false;
              this.pesanErrorKamera = 'Gagal upload foto ke server!';
              this.cdr.markForCheck();
            }
          },
          (error) => {
            this.isSaving = false;
            this.pesanErrorKamera = 'Gagal terhubung ke server saat upload foto.';
            this.cdr.markForCheck();
          }
        );
      } else {
        this.prosesUpdateProduk();
      }
    }
  }

  prosesUpdateProduk() {
    this.isSaving = true;
    this.cdr.markForCheck();

    this.produkService.updateProduk(
      this.produkId,
      this.nama,
      this.kategori,
      this.stok,
      this.harga_beli,
      this.harga_jual,
      this.gambar,
      this.deskripsi,
      this.cabangId
    ).subscribe(
      (response: any) => {
        this.isSaving = false;
        if (response.result === 'success') {
          this.isSubmit = false;
          alert('Produk berhasil diperbarui');
          this.router.navigate(['/produk']);
        } else {
          this.errorMessage = response.message || 'Gagal memperbarui produk.';
          alert(this.errorMessage);
        }
        this.cdr.markForCheck();
      },
      (error) => {
        this.isSaving = false;
        this.errorMessage = 'Gagal terhubung ke server saat memperbarui produk.';
        alert(this.errorMessage);
        this.cdr.markForCheck();
      }
    );
  }
}