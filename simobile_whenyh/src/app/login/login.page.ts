import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { Auth } from '../auth';
import { Keranjang } from '../keranjang';

@Component({
  selector: 'app-login',
  templateUrl: './login.page.html',
  styleUrls: ['./login.page.scss'],
  standalone: false,
})
export class LoginPage implements OnInit {

  username = '';
  password = '';
  isLoading = false;
  errorMessage = '';

  constructor(private auth: Auth, private router: Router, private keranjang: Keranjang, private cdr: ChangeDetectorRef) { }

  ngOnInit() {
    if (this.auth.isLoggedIn) {
      this.router.navigate(['/dashboard']);
    }
  }

  login() {
    this.errorMessage = '';

    if (this.username.trim() === '' || this.password.trim() === '') {
      this.errorMessage = 'Username dan password wajib diisi!';
      return;
    }

    this.isLoading = true;
    this.cdr.markForCheck();

    this.auth.login(this.username, this.password).subscribe(
      (response: any) => {
        this.isLoading = false;
        if (response.result === 'success') {
          this.auth.setSession(response.data);
          this.keranjang.muatDariLocal();
          this.router.navigate(['/dashboard']);
        } else {
          this.errorMessage = response.message || 'Username atau Password salah!';
        }
        this.cdr.markForCheck();
      },
      (error) => {
        this.isLoading = false;
        this.errorMessage = 'Gagal terhubung ke server. Periksa koneksi internet Anda.';
        this.cdr.markForCheck();
      }
    );
  }
}
