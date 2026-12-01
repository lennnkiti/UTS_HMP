import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { Auth } from './auth';
import { Theme } from './theme';
import { Keranjang } from './keranjang';
import { defineCustomElements } from '@ionic/pwa-elements/loader';

@Component({
  selector: 'app-root',
  templateUrl: 'app.component.html',
  styleUrls: ['app.component.scss'],
  standalone: false,
})
export class AppComponent {
  constructor(public auth: Auth, private router: Router, private theme: Theme, private keranjang: Keranjang) {
    defineCustomElements(window);
    if (!this.auth.isLoggedIn) {
      this.router.navigate(['/login']);
    }
  }


  logout() {
    this.auth.logout();
    this.keranjang.muatDariLocal();
    this.router.navigate(['/login']);
  }
}