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
  constructor(private produkService: Produk,
    private route: ActivatedRoute, private router: Router, private cdr: ChangeDetectorRef) { }

  ngOnInit() {
    this.route.params.subscribe(params => {
      let id = params['id'];

      if (id !== null) {
        this.produkId = id;

        let produkLama = this.produkService.getProdukById(this.produkId);

        this.produkService.produkDetail(this.produkId).subscribe((data) => {
          if (data) {
            this.nama = data.nama;
            this.kategori = data.kategori;
            this.harga_beli = data.harga_beli;
            this.harga_jual = data.harga_jual;
            this.stok = data.stok;
            this.gambar = data.gambar;
            this.deskripsi = data.deskripsi;
            this.cdr.markForCheck();
          }
        });
        if (produkLama) {
          this.nama = produkLama.nama;
          this.kategori = produkLama.kategori;
          this.harga_beli = produkLama.harga_beli;
          this.harga_jual = produkLama.harga_jual;
          this.stok = produkLama.stok;
          this.gambar = produkLama.gambar;
          this.deskripsi = produkLama.deskripsi;
        }
      }
    });
  }

  simpanPerubahan() {
    this.isSubmit = true;

    if (this.nama !== '' && this.kategori !== '' && this.harga_beli > 0 && this.harga_jual > 0 && this.stok >= 0) {

      this.produkService.updateProduk(
        this.produkId,
        this.nama,
        this.kategori,
        this.stok,
        this.harga_beli,
        this.harga_jual,
        this.gambar,
        this.deskripsi
      ).subscribe((response: any) => {
        if (response.result === 'success') {
          this.isSubmit = false;
          this.router.navigate(['/produk']);
        }
        this.cdr.markForCheck();
      });
    }
  }
}
