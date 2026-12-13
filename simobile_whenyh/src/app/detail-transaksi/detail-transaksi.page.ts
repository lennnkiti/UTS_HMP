import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { TransaksiService, Transaksi } from '../transaksi.service';
import { Auth } from '../auth';

@Component({
  selector: 'app-detail-transaksi',
  templateUrl: './detail-transaksi.page.html',
  styleUrls: ['./detail-transaksi.page.scss'],
  standalone: false,
})
export class DetailTransaksiPage implements OnInit {
  transaksiId: string = '';
  transaksi: Transaksi | null = null;
  isLoading: boolean = false;
  errorMessage: string = '';

  constructor(
    private route: ActivatedRoute,
    private transaksiService: TransaksiService,
    private cdr: ChangeDetectorRef,
    public auth: Auth
  ) {}

  ngOnInit() {
    this.route.params.subscribe(params => {
      this.transaksiId = params['id'];
      this.muatDetail();
    });
  }

  muatDetail() {
    this.isLoading = true;
    this.errorMessage = '';
    this.cdr.markForCheck();

    this.transaksiService.transaksiDetail(this.transaksiId).subscribe({
      next: (data: any) => {
        this.isLoading = false;
        if (data && data.result === 'error') {
          this.errorMessage = data.message || 'Transaksi tidak ditemukan.';
          this.transaksi = null;
        } else {
          this.transaksi = data;
        }
        this.cdr.markForCheck();
      },
      error: () => {
        this.isLoading = false;
        this.errorMessage = 'Gagal memuat detail transaksi dari server.';
        this.cdr.markForCheck();
      }
    });
  }
}