import { Injectable } from '@angular/core';

@Injectable({
    providedIn: 'root'
})
export class Theme {
    public isDarkMode: boolean = false;

    constructor() {
        // Ambil preference theme saat app dibuka pertama kali
        const storedTheme = localStorage.getItem('simobile_dark_mode');
        this.isDarkMode = storedTheme ? JSON.parse(storedTheme) : false;
        this.applyTheme();
    }

    toggleTheme() {
        // Simpen pilihan tema terbaru ke local storage
        localStorage.setItem('simobile_dark_mode', JSON.stringify(this.isDarkMode))
        this.applyTheme();
    }

    applyTheme() {
        if (this.isDarkMode) {
            document.body.classList.add('tema-gelap');
        } else {
            document.body.classList.remove('tema-gelap');
        }
    }
}
