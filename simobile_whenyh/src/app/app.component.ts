import { ChangeDetectorRef, Component } from '@angular/core';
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

  isOffline: boolean = !navigator.onLine;

  constructor(public auth: Auth, private router: Router, private theme: Theme, private keranjang: Keranjang, private cdr: ChangeDetectorRef) {

    window.addEventListener('online', () => {
      this.isOffline = false;
      this.cdr.markForCheck();
    });
    window.addEventListener('offline', () => {
      this.isOffline = true;
      this.router.navigate(['/offline']);
      this.cdr.markForCheck();
    });

    defineCustomElements(window);

    if (!navigator.onLine) {
      this.router.navigate(['/offline']);
    } else if (!this.auth.isLoggedIn) {
      this.router.navigate(['/login']);
    }
  }


  logout() {
    this.auth.logout();
    this.keranjang.muatDariLocal();

    if (!navigator.onLine) {
      this.router.navigate(['/offline']);
    } else if (!this.auth.isLoggedIn) {
      this.router.navigate(['/login']);
    }
  }
}