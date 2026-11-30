import { Injectable } from '@angular/core';
import { Auth } from './auth';



export interface ItemKeranjang {
    id: string;
    nama: string;
    harga_jual: number;
    jumlah: number;
    gambar: string;
}
@Injectable({ providedIn: 'root' })

export class Keranjang {
    private items: ItemKeranjang[] = [];

    constructor(private auth: Auth) {
        this.muatDariLocal();
    }

    // ambil id yang lagi login
    getIdUser(): string {
        if (this.auth.activeUser) {
            return this.auth.activeUser.username || this.auth.activeUser.email || this.auth.activeUser.nama;
        }
        return '';
    }

    // baca keranjang dari user yang aktif
    muatDariLocal() {
        this.items.length = 0;
        const idUser = this.getIdUser();
        if (idUser != '') {
            const stored = localStorage.getItem('simobile_keranjang');
            const semuaKeranjang = stored ? JSON.parse(stored) : {};
            const keranjangUser = semuaKeranjang[idUser] ? semuaKeranjang[idUser] : [];
            for (let item of keranjangUser) {
                this.items.push(item);
            }
        }
    }

    // method pembantu buat simpen perubahan keranjang ke local
    simpanKeLocal() {
        const idUser = this.getIdUser();
        if (idUser != '') {
            const stored = localStorage.getItem('simobile_keranjang');
            const semuaKeranjang = stored ? JSON.parse(stored) : {};
            semuaKeranjang[idUser] = this.items;
            localStorage.setItem('simobile_keranjang', JSON.stringify(semuaKeranjang));
        }

    }

    addProduct(produk: any) {
        const exsisting = this.items.find(i => i.id == produk.id);
        if (exsisting) {
            exsisting.jumlah++;
        } else {
            this.items.push({
                id: produk.id,
                nama: produk.nama,
                harga_jual: produk.harga_jual,
                gambar: produk.gambar,
                jumlah: 1
            });
        }
        this.simpanKeLocal();
    }

    getItems(): ItemKeranjang[] {
        return this.items;
    }

    getTotal(): number {
        let total = 0;
        for (let item of this.items) {
            total += item.harga_jual * item.jumlah;
        }
        return total;
    }

    hapusItem(id: string) {
        let itemsBaru: ItemKeranjang[] = [];
        for (let item of this.items) {
            if (item.id != id) {
                itemsBaru.push(item);
            }
        }

        this.items.length = 0;
        for (let item of itemsBaru) {
            this.items.push(item);
        }
        this.simpanKeLocal();
    }

    hapusSemua() {
        this.items.length = 0;
        const idUser = this.getIdUser();
        if (idUser != '') {
            const stored = localStorage.getItem('simobile_keranjang');
            const semuaKeranjang = stored ? JSON.parse(stored) : {};

            delete semuaKeranjang[idUser];
            localStorage.setItem('simobile_keranjang', JSON.stringify(semuaKeranjang));
        }
    }

    getJumlahItem(): number {
        let jumlah = 0;
        for (let item of this.items) {
            jumlah += item.jumlah;
        }
        return jumlah;
    }

    getItemKeranjang(id: string): ItemKeranjang | undefined {
        return this.items.find(i => i.id == id);
    }

    kurangiProduct(id: string) {
        const item = this.items.find(i => i.id == id);
        if (item) {
            item.jumlah--;
            if (item.jumlah <= 0) {
                this.hapusItem(id);
            } else {
                this.simpanKeLocal();
            }
        }
    }
}