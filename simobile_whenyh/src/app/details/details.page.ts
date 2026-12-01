import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { Produk } from '../produk';
import { Keranjang } from '../keranjang';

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

  constructor(
    private route: ActivatedRoute,
    private produkService: Produk,
    private keranjang: Keranjang,
    private cdr: ChangeDetectorRef
  ) { }

  ngOnInit() {
    this.route.params.subscribe(params => {
      this.produkId = params['id'];
      this.produkService.produkDetail(this.produkId).subscribe((data) => {
        this.produkDetail = data;
        this.cdr.markForCheck();
      });
    });
  }

  tambahKeKeranjang() {
    if (this.produkDetail && this.produkDetail.stok > 0) {
      this.keranjang.addProduct(this.produkDetail);
      this.tampilkanAlert = true;
    }
  }

}
