import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import * as L from 'leaflet';
import { Cabang, CabangToko } from '../cabang';

@Component({
  selector: 'app-cabang',
  templateUrl: './cabang.page.html',
  styleUrls: ['./cabang.page.scss'],
  standalone: false,
})
export class CabangPage implements OnInit {
  lat: number = -7.3201;
  lon: number = 112.7676;

  map: any;
  markerLokasi: any;
  markerCabang: any[] = [];
  isInit: boolean = false;

  daftarCabang: CabangToko[] = [];
  isLoading: boolean = false;
  errorMessage: string = '';
  pesanLokasi: string = '';

  constructor(
    private cabangService: Cabang,
    private cdr: ChangeDetectorRef
  ) { }

  ngOnInit() {
    this.getCoordinates();
  }

  getCoordinates() {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          this.lat = position.coords.latitude;
          this.lon = position.coords.longitude;
          this.pesanLokasi = '';
          this.siapkanPeta();
          this.cdr.markForCheck();
        },
        (error) => {
          console.error('Error getting location', error);
          this.pesanLokasi = 'Izin lokasi tidak aktif. Peta diarahkan ke area cabang Surabaya.';
          this.siapkanPeta();
          this.cdr.markForCheck();
        }
      );
    } else {
      console.error('Geolocation is not supported in this browser.');
      this.pesanLokasi = 'Browser tidak mendukung Geolocation. Peta diarahkan ke area cabang Surabaya.';
      this.siapkanPeta();
      this.cdr.markForCheck();
    }
  }
  siapkanPeta() {
    if (!this.isInit) {
      this.initializeMap();
      this.isInit = true;
    }
    this.muatCabang();
  }
  initializeMap() {
    this.map = L.map('map').setView([this.lat, this.lon], 13);
    const googleStreets = L.tileLayer(
      'https://{s}.google.com/vt/lyrs=m&x={x}&y={y}&z={z}',
      { maxZoom: 20, subdomains: ['mt0', 'mt1', 'mt2', 'mt3'] }
    );
    googleStreets.addTo(this.map);
    var markerIconUser = L.icon({
      iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-blue.png',
      iconSize: [25, 41],
      iconAnchor: [12, 41],
      popupAnchor: [1, -34],
    });
    this.markerLokasi = L.marker([this.lat, this.lon], { icon: markerIconUser });
    this.markerLokasi.bindPopup('<b>Lokasi Anda Saat Ini</b>');
    this.markerLokasi.addTo(this.map);
  }

  muatCabang() {
    this.isLoading = true;
    this.errorMessage = '';
    this.cdr.markForCheck();
    this.cabangService.cabangList().subscribe({
      next: (data) => {
        this.daftarCabang = data;
        this.tampilkanMarker();
        this.isLoading = false;
        this.cdr.markForCheck();
      },
      error: () => {
        this.isLoading = false;
        this.errorMessage = 'Gagal memuat data lokasi cabang dari server.';
        this.cdr.markForCheck();
      }
    });
  }

  tampilkanMarker() {
    var markerIconCabang = L.icon({
      iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-red.png',
      iconSize: [25, 41],
      iconAnchor: [12, 41],
      popupAnchor: [1, -34],
    });
    this.markerCabang = [];
    for (let c of this.daftarCabang) {
      const marker = L.marker([c.latitude, c.longitude], { icon: markerIconCabang });
      marker.bindPopup(
        '<b>' + c.nama + '</b><br>' +
        'Alamat: ' + c.alamat + '<br>' +
        'Jam Operasional: ' + c.jam_operasional + '<br>' +
        'Pemilik: ' + c.nama_pemilik
      );
      marker.addTo(this.map);
      this.markerCabang.push(marker);
    }
    if (this.daftarCabang.length > 0) {
      this.map.flyTo([this.daftarCabang[0].latitude, this.daftarCabang[0].longitude], 13);
    }
  }

  fokusCabang(c: CabangToko, index: number) {
    if (this.map) {
      this.map.flyTo([c.latitude, c.longitude], 16);
      if (this.markerCabang[index]) {
        this.markerCabang[index].openPopup();
      }
    }
  }
}