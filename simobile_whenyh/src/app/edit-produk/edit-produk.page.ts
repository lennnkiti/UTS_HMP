import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { Produk } from '../produk';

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


  constructor(private produkService: Produk,
    private route: ActivatedRoute, private router: Router, private cdr: ChangeDetectorRef) { }

  ngOnInit() {
    this.route.params.subscribe(params => {
      const id = params['id'];
      if (id !== null) {
        this.produkId = id;
        this.isLoading = true;
        this.errorMessage = '';
        this.cdr.markForCheck();

        this.produkService.produkDetail(this.produkId).subscribe(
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
    });
  }

  simpanPerubahan() {
    this.isSubmit = true;
    this.errorMessage = '';

    if (this.nama !== '' && this.kategori !== '' && this.harga_beli > 0 && this.harga_jual > 0 && this.stok >= 0) {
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
        this.deskripsi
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
}
