import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { Produk } from '../produk';
import { Auth } from '../auth';
import { Transaksi, TransaksiService } from '../transaksi.service';
import { Dexieservice } from '../dexieservice';
import { interval, Subscription } from 'rxjs';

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
  isOffline: boolean = false;

  daftarCabang: any[] = [];
  cabangDipilih: string = 'all';

  timerSync: Subscription | undefined;

  startSyncTimer() {
    if (this.timerSync) {
      return;
    }
    this.timerSync = interval(3000).subscribe(() => {
      if (navigator.onLine && this.isOffline) {
        this.muatUlang();
      }
    });
  }

  stopSyncTimer() {
    if (this.timerSync) {
      this.timerSync.unsubscribe();
      this.timerSync = undefined;
    }
  }

  private onOnlineHandler = () => {
    this.stopSyncTimer();
    this.isOffline = false;
    this.muatUlang();
  };

  private onOfflineHandler = () => {
    this.isOffline = true;
    this.startSyncTimer();
    this.cdr.markForCheck();
  };

  constructor(
    public auth: Auth,
    private produk: Produk,
    private transaksi: TransaksiService,
    private cdr: ChangeDetectorRef,
    private dex: Dexieservice
  ) { }

  ngOnInit() { }

  ionViewWillEnter() {
    window.addEventListener('online', this.onOnlineHandler);
    window.addEventListener('offline', this.onOfflineHandler);

    this.cabangDipilih = this.auth.getCabangAktif().toString();
    if (this.auth.isAdmin()) {
      this.auth.cabangList().subscribe(
        (data: any[]) => {
          this.daftarCabang = data;
          this.cdr.markForCheck();
        },
        (error) => { }
      );
    }

    this.muatUlang();
  }

  ionViewWillLeave() {
    this.stopSyncTimer();
    window.removeEventListener('online', this.onOnlineHandler);
    window.removeEventListener('offline', this.onOfflineHandler);
  }

  gantiCabang() {
    this.auth.setCabangAktif(this.cabangDipilih);
    this.muatUlang();
  }

  setRingkasanProduk(daftarProduk: any[]) {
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
  }

  muatUlang() {
    this.isLoading = true;
    this.errorMessage = '';
    this.cdr.markForCheck();

    this.produk.produkList(this.auth.getCabangAktif()).subscribe({
      next: async (produkData: any[]) => {
        const daftarProduk = produkData || [];
        this.isOffline = false;
        this.stopSyncTimer();
        this.setRingkasanProduk(daftarProduk);

        try {
          await this.dex.simpanSemuaProduk(daftarProduk);
        } catch (e) {
          console.error('Gagal menyimpan cache produk di dashboard:', e);
        }

        this.transaksi.transaksiList(this.auth.getCabangAktif()).subscribe({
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

            if (!navigator.onLine) {
              this.isOffline = true;
              this.startSyncTimer();
            }
            this.isLoading = false;
            this.errorMessage = 'Gagal memuat data transaksi di dashboard.';
            this.cdr.markForCheck();
          }
        });
      },
      error: async () => {
        try {
          const cacheProduk = await this.dex.ambilSemuaProduk();
          if (cacheProduk.length > 0) {
            this.setRingkasanProduk(cacheProduk);
            this.isOffline = true;
            this.errorMessage = '';
          } else {
            this.errorMessage = 'Gagal memuat data produk di dashboard.';
          }
        } catch (e) {
          this.errorMessage = 'Gagal memuat data produk di dashboard.';
        }
        if (!navigator.onLine) {
          this.isOffline = true;
          this.startSyncTimer();
        }
        this.isLoading = false;
        this.cdr.markForCheck();
      }
    });
  }
}