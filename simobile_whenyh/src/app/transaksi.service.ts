import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface Pelanggan {
    nama: string;
    no_hp: string;
}

export interface ItemBelanja {
    produk_id: number;
    nama: string;
    jumlah: number;
    harga: number;
}

export interface Transaksi {
    id: number;
    cabang_id?: number; 
    nama_cabang?: string;
    tanggal: string;
    total_harga: number;
    pelanggan: Pelanggan;
    items: ItemBelanja[];
}

@Injectable({ providedIn: 'root' })
export class TransaksiService {
    private baseUrl = 'https://ubaya.fun/hybrid/160424011/simobile_whenyh';

    private bulan = [
        'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
        'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'
    ];

    constructor(private http: HttpClient) { }

    getTanggalHariIni(): string {
        const sekarang = new Date();
        return sekarang.getDate() + ' ' + this.bulan[sekarang.getMonth()] + ' ' + sekarang.getFullYear();
    }

    transaksiList(cabangId: any = 'all'): Observable<any> {
        return this.http.get(`${this.baseUrl}/transaksi_list.php?cabang_id=${cabangId}`);
    }

    transaksiDetail(id: number | string): Observable<Transaksi> {
        return this.http.get<Transaksi>(`${this.baseUrl}/transaksi_detail.php?id=${id}`);
    }

    tambahTransaksi(
        pelanggan: Pelanggan,
        items: ItemBelanja[],
        totalHarga: number,
        cabangId: any = 1
    ): Observable<any> {
        const headers = new HttpHeaders({ 'Content-Type': 'application/x-www-form-urlencoded' });
        const body = new URLSearchParams();
        body.set('cabang_id', cabangId.toString());
        body.set('tanggal', this.getTanggalHariIni());
        body.set('nama_pelanggan', pelanggan.nama);
        body.set('no_hp', pelanggan.no_hp);
        body.set('total_harga', totalHarga.toString());
        body.set('items', JSON.stringify(items));

        return this.http.post(
            `${this.baseUrl}/tambah_transaksi.php`,
            body.toString(),
            { headers }
        );
    }
}