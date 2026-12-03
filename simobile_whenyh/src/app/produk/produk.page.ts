import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { Produk } from '../produk';
import { Keranjang } from '../keranjang';
import { AnimationController } from '@ionic/angular/lazy';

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



  constructor(private produk: Produk, private keranjang: Keranjang,
    private animationCtrl: AnimationController, private cdr: ChangeDetectorRef) { }

  ngOnInit() {

  }


  ionViewWillEnter() {
    this.muatProduk();
  }

  muatProduk() {
    this.isLoading = true;
    this.errorMessage = '';
    this.cdr.markForCheck();

    this.produk.produkList().subscribe(
      (data) => {
        this.semuaProduk = data;
        this.isLoading = false;
        this.cdr.markForCheck();
        this.munculkanProduk();
      },
      (error) => {
        this.isLoading = false;
        this.errorMessage = 'Gagal memuat data produk dari server.';
        this.cdr.markForCheck();
      }
    );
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
