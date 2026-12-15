import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { ItemKeranjang, Keranjang } from '../keranjang';
import { ItemBelanja, Pelanggan, TransaksiService } from '../transaksi.service';
import { Produk } from '../produk';
import { Auth } from '../auth';
import { Dexieservice } from '../dexieservice';
import { interval, Subscription } from 'rxjs';

@Component({
  selector: 'app-keranjang',
  templateUrl: './keranjang.page.html',
  styleUrls: ['./keranjang.page.scss'],
  standalone: false,
})
export class KeranjangPage implements OnInit {
  items: ItemKeranjang[] = [];
  daftarProduk: any[] = [];

  namaPelanggan: string = '';
  noHpPelanggan: string = '';

  gagalCheckout: boolean = false;
  alertButtons = ['OK'];

  isLoadingStok: boolean = false;
  isSubmitting: boolean = false;
  errorMessage: string = '';

  isOffline: boolean = false;

  daftarCabang: any[] = [];
  cabangCheckout: number = 1;

  timerSync: Subscription | undefined;

  startSyncTimer() {
    if (this.timerSync) {
      return;
    }
    this.timerSync = interval(3000).subscribe(() => {
      if (navigator.onLine && this.isOffline) {
        this.muatStokDariServer();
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
    this.muatStokDariServer();
  };

  private onOfflineHandler = () => {
    this.isOffline = true;
    this.startSyncTimer();
    this.cdr.markForCheck();
  };

  constructor(
    private keranjangService: Keranjang,
    private transaksiService: TransaksiService,
    private produkService: Produk,
    public auth: Auth,
    private router: Router,
    private cdr: ChangeDetectorRef,
    private dex: Dexieservice
  ) { }

  ngOnInit() {
    this.items = this.keranjangService.getItems();
  }

  ionViewWillEnter() {
    window.addEventListener('online', this.onOnlineHandler);
    window.addEventListener('offline', this.onOfflineHandler);
    this.items = this.keranjangService.getItems();

    if (this.auth.isAdmin()) {
      const aktif = this.auth.getCabangAktif();
      this.cabangCheckout = (aktif !== 'all') ? Number(aktif) : 1;
      this.auth.cabangList().subscribe(
        (data: any[]) => {
          this.daftarCabang = data;
          this.cdr.markForCheck();
        },
        (error) => { }
      );
    } else {
      this.cabangCheckout = Number(this.auth.getCabangAktif());
    }

    this.muatStokDariServer();
  }

  ionViewWillLeave() {
    this.stopSyncTimer();
    window.removeEventListener('online', this.onOnlineHandler);
    window.removeEventListener('offline', this.onOfflineHandler);
  }

  muatStokDariServer() {
    this.isLoadingStok = true;
    this.errorMessage = '';
    this.cdr.markForCheck();

    this.produkService.produkList(this.cabangCheckout).subscribe({
      next: async (data) => {
        this.daftarProduk = data;
        this.isOffline = false;
        this.stopSyncTimer();
        try {
          await this.dex.simpanSemuaProduk(data);
        } catch (e) {
          console.error('Gagal menyimpan cache stok ke IndexedDB:', e);
        }
        this.isLoadingStok = false;
        this.cdr.markForCheck();
      },
      error: async () => {
        try {
          const cacheProduk = await this.dex.ambilSemuaProduk();
          if (cacheProduk.length > 0) {
            this.daftarProduk = cacheProduk;
            this.isOffline = true;
            this.errorMessage = '';
          } else {
            this.errorMessage = 'Gagal mengambil data stok terbaru dari server.';
          }
        } catch (e) {
          this.errorMessage = 'Gagal mengambil data stok terbaru dari server.';
        }
        if (!navigator.onLine) {
          this.isOffline = true;
          this.startSyncTimer();
        }
        this.isLoadingStok = false;
        this.cdr.markForCheck();
      }
    });
  }

  getStok(id: any): number {
    const prod = this.daftarProduk.find(p => p.id == id);
    return prod ? Number(prod.stok) : 0;
  }

  getTotal() {
    return this.keranjangService.getTotal();
  }

  hapus(id: string) {
    this.keranjangService.hapusItem(id);
  }

  tambah(item: any) {
    if (item.jumlah < 100) {
      const stokProduk = this.getStok(item.id);
      if (item.jumlah < stokProduk) {
        item.jumlah++;
        this.keranjangService.simpanKeLocal();
      }
    }
  }

  kurang(item: any) {
    this.keranjangService.kurangiProduct(item.id);
  }

  validasiJumlah(item: any) {
    const stokTersedia = this.getStok(item.id);
    if (item.jumlah < 1 || item.jumlah == null) {
      item.jumlah = 1;
    } else if (stokTersedia > 0 && item.jumlah > stokTersedia) {
      item.jumlah = stokTersedia;
    }
    this.keranjangService.simpanKeLocal();
  }

  stokTidakCukup(): boolean {
    for (let item of this.items) {
      if (item.jumlah > this.getStok(item.id)) {
        return true;
      }
    }
    return false;
  }

  konfirmasiTransaksi() {
    this.errorMessage = '';

    if (this.isOffline) {
      this.errorMessage = 'Checkout membutuhkan koneksi internet. Data akan sinkron otomatis saat online.';
      this.cdr.markForCheck();
      return;
    }

    if (this.daftarProduk.length === 0) {
      this.errorMessage = 'Data stok belum termuat dari server. Silakan muat ulang.';
      this.cdr.markForCheck();
      return;
    }

    if (this.stokTidakCukup()) {
      this.gagalCheckout = true;
      return;
    }

    const itemBelanja: ItemBelanja[] = this.items.map(i => ({
      produk_id: Number(i.id),
      nama: i.nama,
      jumlah: Number(i.jumlah),
      harga: Number(i.harga_jual)
    }));

    const pelanggan: Pelanggan = {
      nama: this.namaPelanggan.trim() || this.auth.activeUser?.nama || 'Pelanggan Umum',
      no_hp: this.noHpPelanggan.trim() || this.auth.activeUser?.noTelp || '-'
    };

    this.isSubmitting = true;
    this.cdr.markForCheck();

    this.transaksiService.tambahTransaksi(pelanggan, itemBelanja, this.getTotal(), this.cabangCheckout).subscribe({
      next: (response: any) => {
        this.isSubmitting = false;
        if (response.result === 'success') {
          this.keranjangService.hapusSemua();
          this.namaPelanggan = '';
          this.noHpPelanggan = '';
          alert('Transaksi berhasil disimpan ke server!');
          this.router.navigate(['/transaksi']);
        } else {
          this.errorMessage = response.message || 'Gagal menyimpan transaksi.';
        }
        this.cdr.markForCheck();
      },
      error: () => {
        this.isSubmitting = false;
        this.errorMessage = 'Gagal terhubung ke server saat memproses transaksi.';
        this.cdr.markForCheck();
      }
    });
  }
}