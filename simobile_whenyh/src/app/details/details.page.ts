import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { Produk } from '../produk';
import { Keranjang } from '../keranjang';
import { Auth } from '../auth';

@Component({
  selector: 'app-details',
  templateUrl: './details.page.html',
  styleUrls: ['./details.page.scss'],
  standalone: false,
})
export class DetailsPage implements OnInit {

  produkId: string = '';
  produkDetail: any = null;
  alertButtons = ['OK'];
  tampilkanAlert = false;

  isLoading: boolean = false;
  isDeleting: boolean = false;
  errorMessage: string = '';

  constructor(
    private route: ActivatedRoute,
    private produkService: Produk,
    private keranjang: Keranjang,
    private cdr: ChangeDetectorRef,
    private router: Router,
    public auth: Auth
  ) { }

  ngOnInit() {
    this.route.params.subscribe(params => {
      this.produkId = params['id'];
      this.muatDetail();
    });
  }

  muatDetail() {
    this.isLoading = true;
    this.errorMessage = '';
    this.cdr.markForCheck();

    this.produkService.produkDetail(this.produkId, this.auth.getCabangAktif()).subscribe(
      (data) => {
        this.produkDetail = data;
        this.isLoading = false;
        this.cdr.markForCheck();
      },
      (error) => {
        this.isLoading = false;
        this.errorMessage = 'Gagal memuat detail produk dari server.';
        this.cdr.markForCheck();
      }
    );
  }

  hapusProduk() {
    this.isDeleting = true;
    this.errorMessage = '';
    this.cdr.markForCheck();

    this.produkService.hapusProduk(this.produkId).subscribe(
      (response: any) => {
        this.isDeleting = false;
        if (response.result === 'success') {
          alert('Produk berhasil dihapus');
          this.router.navigate(['/produk']);
        } else {
          this.errorMessage = response.message || 'Gagal menghapus produk.';
          alert(this.errorMessage);
        }
        this.cdr.markForCheck();
      },
      (error) => {
        this.isDeleting = false;
        this.errorMessage = 'Gagal terhubung ke server saat menghapus produk.';
        alert(this.errorMessage);
        this.cdr.markForCheck();
      }
    );
  }

  tambahKeKeranjang() {
    if (this.produkDetail && this.produkDetail.stok > 0) {
      this.keranjang.addProduct(this.produkDetail);
      this.tampilkanAlert = true;
    }
  }

}
