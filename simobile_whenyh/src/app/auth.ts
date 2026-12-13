import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class Auth {
  public isLoggedIn: boolean = false;
  public activeUser: any = null;
  public cabangTerpilih: any = 'all';

  constructor(private http: HttpClient) {
    // Cek Local Storage saat aplikasi dibuka/direfresh
    const savedUser = localStorage.getItem('simobile_user');
    if (savedUser) {
      this.activeUser = JSON.parse(savedUser);
      this.isLoggedIn = true;

      if (this.isAdmin()) {
        const savedCabang = localStorage.getItem('simobile_cabang_aktif');
        this.cabangTerpilih = savedCabang ? savedCabang : 'all';
      } else {
        this.cabangTerpilih = Number(this.activeUser.cabang_id);
      }
    }
  }

  login(user: string, pass: string): Observable<any> {
    const headers = new HttpHeaders({ 'Content-Type': 'application/x-www-form-urlencoded' });
    const body = new URLSearchParams();
    body.set('username', user);
    body.set('password', pass);
    const urlEncodedData = body.toString();
    return this.http.post(
      "https://ubaya.fun/hybrid/160424011/simobile_whenyh/login.php",
      urlEncodedData,
      { headers }
    );
  }

  setSession(userData: any) {
    this.isLoggedIn = true;
    this.activeUser = userData;
    localStorage.setItem('simobile_user', JSON.stringify(userData));

    if (this.isAdmin()) {
      this.cabangTerpilih = 'all';
      localStorage.setItem('simobile_cabang_aktif', 'all');
    } else {
      this.cabangTerpilih = Number(userData.cabang_id);
    }
  }

  cabangList(): Observable<any> {
    return this.http.get("https://ubaya.fun/hybrid/160424011/simobile_whenyh/cabang_list.php");
  }

  isAdmin(): boolean {
    return this.activeUser != null && (this.activeUser.cabang_id == null || this.activeUser.cabang_id === '');
  }

  getCabangAktif(): any {
    if (!this.activeUser) {
      return 'all';
    }
    if (this.isAdmin()) {
      return this.cabangTerpilih;
    }
    return Number(this.activeUser.cabang_id);
  }

  setCabangAktif(cabangId: any) {
    if (this.isAdmin()) {
      this.cabangTerpilih = cabangId;
      localStorage.setItem('simobile_cabang_aktif', cabangId.toString());
    }
  }

  logout() {
    this.isLoggedIn = false;
    this.activeUser = null;
    this.cabangTerpilih = 'all';
    localStorage.removeItem('simobile_user');
    localStorage.removeItem('simobile_cabang_aktif');
  }
}
