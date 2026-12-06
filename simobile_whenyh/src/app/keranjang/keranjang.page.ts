import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { ItemKeranjang, Keranjang } from '../keranjang';
import { ItemBelanja, Pelanggan, TransaksiService } from '../transaksi.service';
import { Produk } from '../produk';
import { Auth } from '../auth';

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

  constructor(
    private keranjangService: Keranjang,
    private transaksiService: TransaksiService,
    private produkService: Produk,
    private auth: Auth,
    private router: Router,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit() {
    this.items = this.keranjangService.getItems();
  }

  ionViewWillEnter() {
    this.items = this.keranjangService.getItems();
    this.muatStokDariServer();
  }

  muatStokDariServer() {
    this.isLoadingStok = true;
    this.errorMessage = '';
    this.cdr.markForCheck();

    this.produkService.produkList().subscribe({
      next: (data) => {
        this.daftarProduk = data;
        this.isLoadingStok = false;
        this.cdr.markForCheck();
      },
      error: () => {
        this.isLoadingStok = false;
        this.errorMessage = 'Gagal mengambil data stok terbaru dari server.';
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

    this.transaksiService.tambahTransaksi(pelanggan, itemBelanja, this.getTotal()).subscribe({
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