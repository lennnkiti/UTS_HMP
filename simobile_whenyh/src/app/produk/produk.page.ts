import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { Produk } from '../produk';
import { Keranjang } from '../keranjang';
import { AnimationController } from '@ionic/angular/lazy';
import { Dexieservice } from '../dexieservice';
import { Auth } from '../auth';
import { interval, Subscription } from 'rxjs';

@Component({
  selector: 'app-produk',
  templateUrl: './produk.page.html',
  styleUrls: ['./produk.page.scss'],
  standalone: false,
})
export class ProdukPage implements OnInit {

  searchQuery: string = '';
  selectedCategory: string = 'Semua';
  semuaProduk: any[] = [];
  alertButtons = ['OK'];
  tampilkanAlert = false;
  isLoading: boolean = false;
  errorMessage: string = '';

  isOffline: boolean = false;

  daftarCabang: any[] = [];
  cabangDipilih: string = 'all';

  timerSync: Subscription | undefined;

  startSyncTimer() {
    if (this.timerSync) {
      return; // biar tidak dobel timer
    }
    this.timerSync = interval(3000).subscribe(() => {
      if (navigator.onLine && this.isOffline) {
        this.muatProduk();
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
    this.muatProduk();
  }

  private onOfflineHandler = () => {
    this.isOffline = true;
    this.startSyncTimer();
    this.cdr.markForCheck();
  }

  constructor(private produk: Produk, private keranjang: Keranjang,
    private animationCtrl: AnimationController, private cdr: ChangeDetectorRef,
    private dex: Dexieservice, public auth: Auth) { }

  ngOnInit() {

  }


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

    this.muatProduk();
  }

  ionViewWillLeave() {
    this.stopSyncTimer();
    window.removeEventListener('online', this.onOnlineHandler);
    window.removeEventListener('offline', this.onOfflineHandler);
  }


  gantiCabang() {
    this.auth.setCabangAktif(this.cabangDipilih);
    this.muatProduk();
  }

  muatProduk() {
    this.isLoading = true;
    this.errorMessage = '';
    this.cdr.markForCheck();

    this.produk.produkList(this.auth.getCabangAktif()).subscribe({
      next: async (data) => {
        this.semuaProduk = data;
        this.isOffline = false;
        this.stopSyncTimer();
        try {
          await this.dex.simpanSemuaProduk(data);
        } catch (e) {
          console.error('Gagal menyimpan cache produk ke IndexedDB:', e);
        }
        this.isLoading = false;
        this.cdr.markForCheck();
        this.munculkanProduk();
      },
      error: async () => {
        let adaCache = false;
        try {
          const cacheProduk = await this.dex.ambilSemuaProduk();
          if (cacheProduk.length > 0) {
            this.semuaProduk = cacheProduk;
            this.isOffline = true;
            this.errorMessage = '';
            adaCache = true;
          } else {
            this.errorMessage = 'Tidak ada koneksi internet dan belum ada data produk tersimpan.';
          }
        } catch (e) {
          this.errorMessage = 'Gagal memuat data produk dari server maupun penyimpanan lokal.';
        }

        if (!navigator.onLine) {
          this.isOffline = true;
          this.startSyncTimer();
        }
        
        this.isLoading = false;
        this.cdr.markForCheck();
        if (adaCache) {
          setTimeout(() => this.munculkanProduk(), 0);
        }
      },
    });
  }

  getFilteredProduk() {
    let hasilFilter = [];

    for (let i = 0; i < this.semuaProduk.length; i++) {
      let p = this.semuaProduk[i];

      let cocokNama = false;
      if (this.searchQuery === '') {
        cocokNama = true;
      } else if (p.nama.toLowerCase().includes(this.searchQuery.toLowerCase())) {
        cocokNama = true;
      }

      let cocokKategori = false;
      if (this.selectedCategory === 'Semua') {
        cocokKategori = true;
      } else if (p.kategori === this.selectedCategory) {
        cocokKategori = true;
      }

      if (cocokNama && cocokKategori) {
        hasilFilter.push(p);
      }
    }

    return hasilFilter;
  }


  chunkArray(arr: any[], chunkSize: number): any[][] {
    const result = [];
    for (let i = 0; i < arr.length; i += chunkSize) {
      result.push(arr.slice(i, i + chunkSize));
    }
    return result;
  }

  tambahKeKeranjang(item: any) {
    const sudahAda = this.getJumlahDiKeranjang(item.id) > 0;
    this.keranjang.addProduct(item);
    this.animasiKeranjang();
    if (!sudahAda) {
      this.tampilkanAlert = true;
    }
  }

  validasiJumlah(item: any) {
    const dikeranjang = this.keranjang.getItemKeranjang(item.id);
    if (!dikeranjang) {
      return;
    }

    if (dikeranjang.jumlah == null || dikeranjang.jumlah < 1) {
      dikeranjang.jumlah = 1;
    } else if (dikeranjang.jumlah > item.stok) {
      dikeranjang.jumlah = item.stok;
    }
  }

  keranjangItem(id: string) {
    return this.keranjang.getItemKeranjang(id)!;
  }

  kurangiDariKeranjang(item: any) {
    this.keranjang.kurangiProduct(item.id);
  }

  getJumlahDiKeranjang(id: string): number {
    const item = this.keranjang.getItemKeranjang(id);
    return item ? item.jumlah : 0;
  }

  getJumlahJenisKeranjang(): number {
    return this.keranjang.getItems().length;
  }

  ionViewDidEnter() {
    this.munculkanProduk();
  }

  munculkanProduk() {
    const kartu = document.querySelectorAll('.kartuProduk');
    console.log('jumlah kartu:', kartu.length);
    const animation = this.animationCtrl
      .create()
      .addElement(kartu)
      .duration(600)
      .iterations(1)
      .keyframes([
        { offset: 0, opacity: '0', transform: 'translateY(30px)' },
        { offset: 1, opacity: '1', transform: 'translateY(0px)' },
      ]);
    animation.play();
  }

  animasiKeranjang() {
    const tombol = document.querySelector('#btnKeranjang') as HTMLElement;
    const animation = this.animationCtrl
      .create()
      .addElement(tombol)
      .duration(400)
      .iterations(1)
      .keyframes([
        { offset: 0, transform: 'scale(1)' },
        { offset: 0.5, transform: 'scale(1.5)' },
        { offset: 1, transform: 'scale(1)' },
      ]);
    animation.play();
  }

}
