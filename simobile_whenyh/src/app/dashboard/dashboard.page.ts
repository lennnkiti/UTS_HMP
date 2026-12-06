import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { Produk } from '../produk';
import { Auth } from '../auth';
import { Transaksi, TransaksiService } from '../transaksi.service';

@Component({
  selector: 'app-dashboard',
  templateUrl: './dashboard.page.html',
  styleUrls: ['./dashboard.page.scss'],
  standalone: false,
})
export class DashboardPage implements OnInit {
  totalProduk: number = 0;
  produkTerlaris: any = null;
  totalTransaksi: number = 0;
  totalPenjualan: number = 0;

  isLoading: boolean = false;
  errorMessage: string = '';

  constructor(
    public auth: Auth,
    private produk: Produk,
    private transaksi: TransaksiService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit() {}

  ionViewWillEnter() {
    this.muatUlang();
  }

  muatUlang() {
    this.isLoading = true;
    this.errorMessage = '';
    this.cdr.markForCheck();

    this.produk.produkList().subscribe({
      next: (produkData: any[]) => {
        const daftarProduk = produkData || [];
        this.totalProduk = daftarProduk.length;

        if (daftarProduk.length > 0) {
          let terlaris = daftarProduk[0];
          for (let p of daftarProduk) {
            if (Number(p.terjual) > Number(terlaris.terjual)) {
              terlaris = p;
            }
          }
          this.produkTerlaris = terlaris;
        } else {
          this.produkTerlaris = null;
        }

        this.transaksi.transaksiList().subscribe({
          next: (trxData: Transaksi[]) => {
            const hariIni = this.transaksi.getTanggalHariIni();
            let jumlahTrx = 0;
            let totalJual = 0;

            for (let t of trxData || []) {
              if (t.tanggal === hariIni) {
                jumlahTrx++;
                totalJual += Number(t.total_harga);
              }
            }

            this.totalTransaksi = jumlahTrx;
            this.totalPenjualan = totalJual;
            this.isLoading = false;
            this.cdr.markForCheck();
          },
          error: () => {
            this.isLoading = false;
            this.errorMessage = 'Gagal memuat data transaksi di dashboard.';
            this.cdr.markForCheck();
          }
        });
      },
      error: () => {
        this.isLoading = false;
        this.errorMessage = 'Gagal memuat data produk di dashboard.';
        this.cdr.markForCheck();
      }
    });
  }
}