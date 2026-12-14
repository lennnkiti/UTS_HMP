import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { TransaksiService, Transaksi } from '../transaksi.service';
import { Auth } from '../auth';

@Component({
  selector: 'app-transaksi',
  templateUrl: './transaksi.page.html',
  styleUrls: ['./transaksi.page.scss'],
  standalone: false,
})
export class TransaksiPage implements OnInit {
  daftarTransaksi: Transaksi[] = [];
  isLoading: boolean = false;
  errorMessage: string = '';

  daftarCabang: any[] = [];
  cabangDipilih: string = 'all';

  constructor(
    private transaksiService: TransaksiService,
    private cdr: ChangeDetectorRef,
    public auth: Auth
  ) { }

  ngOnInit() { }

  ionViewWillEnter() {
    this.cabangDipilih = this.auth.getCabangAktif().toString();
    this.cdr.markForCheck();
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

  gantiCabang() {
    this.auth.setCabangAktif(this.cabangDipilih);
    this.muatUlang();
  }

  muatUlang() {
    this.isLoading = true;
    this.errorMessage = '';
    this.cdr.markForCheck();

    this.transaksiService.transaksiList(this.auth.getCabangAktif()).subscribe({
      next: (data) => {
        this.daftarTransaksi = data;
        this.isLoading = false;
        this.cdr.markForCheck();
      },
      error: () => {
        this.isLoading = false;         
        this.errorMessage = 'Gagal memuat riwayat transaksi dari server.';
        this.cdr.markForCheck();
      }
    });
  }
}