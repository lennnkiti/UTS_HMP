import { Service } from '@angular/core';
import Dexie from 'dexie';

export interface Produk {
    id: number;
    nama: string;
    kategori: string;
    stok: number;
    harga_beli: number;
    harga_jual: number;
    terjual: number;
    gambar: string;
    deskripsi: string;
}

@Service()
export class Dexieservice extends Dexie {
    produkStore: Dexie.Table<Produk, number>;

    constructor() {
        super('MyDatabase');
        this.version(1).stores({
            produkStore:
                'id, nama, kategori',
        });
        this.produkStore = this.table('produkStore');
    }

    async ambilSemuaProduk(): Promise<any[]> {
        return this.produkStore.toArray();
    }

    async ambilProdukById(id: number): Promise<Produk | undefined> {
        return this.produkStore.get(id);
    }

    async simpanSemuaProduk(daftarProduk: any[]): Promise<void> {
        await this.produkStore.clear();
        for (let p of daftarProduk) {
            await this.produkStore.put({
                id: Number(p.id),
                nama: p.nama,
                kategori: p.kategori,
                stok: Number(p.stok),
                harga_beli: Number(p.harga_beli),
                harga_jual: Number(p.harga_jual),
                terjual: Number(p.terjual),
                gambar: p.gambar,
                deskripsi: p.deskripsi,
            });
        }
    }


}
