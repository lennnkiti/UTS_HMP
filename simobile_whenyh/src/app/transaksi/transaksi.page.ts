import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { TransaksiService, Transaksi } from '../transaksi.service';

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

  constructor(
    private transaksiService: TransaksiService,
    private cdr: ChangeDetectorRef
  ) { }

  ngOnInit() { }

  ionViewWillEnter() {
    this.muatUlang();
  }

  muatUlang() {
    this.isLoading = true;
    this.errorMessage = '';
    this.cdr.markForCheck();

    this.transaksiService.transaksiList().subscribe({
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