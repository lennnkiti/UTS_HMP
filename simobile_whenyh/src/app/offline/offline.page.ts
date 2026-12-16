import { Component,OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { Auth } from '../auth';

@Component({
  selector: 'app-offline',
  templateUrl: './offline.page.html',
  styleUrls: ['./offline.page.scss'],
  standalone: false,
})
export class OfflinePage implements OnInit {

  private onOnlineHandler = () => {
    this.backOnline();
  }

  constructor(private router: Router, public auth:Auth) { }

  ngOnInit() {
  }

  ionViewWillEnter() { 
    window.addEventListener('online', this.onOnlineHandler);
  }

  ionViewWillLeave() {
    window.removeEventListener('online', this.onOnlineHandler);
  }

  cobaLagi() {
    if (navigator.onLine) {
      this.backOnline();
    } else {
      alert('Masih ada masalah koneksi internet. Silakan coba lagi nanti');
    }
  }

  backOnline() {
    if (this.auth.isLoggedIn) {
      this.router.navigate(['/dashboard']);
    } else {
      this.router.navigate(['/login']);
    }
  }

}
