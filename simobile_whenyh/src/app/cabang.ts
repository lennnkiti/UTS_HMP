import { Service, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface CabangToko {
    id: number;
    username: string;
    nama_pemilik: string;
    telp_pemilik: string;
    nama: string;
    alamat: string;
    jam_operasional: string;
    latitude: number;
    longitude: number;
}

@Service()
export class Cabang {
    private readonly http = inject(HttpClient);

    cabangList(): Observable<CabangToko[]> {
        return this.http.get<CabangToko[]>(
            "https://ubaya.fun/hybrid/160424011/simobile_whenyh/cabang_list.php"
        );
    }
}