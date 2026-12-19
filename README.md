# UndangKita - Web Pembuat & Penyebar Undangan Digital

## Cara Setup Cepat
1. Buat **Google Sheet** baru dengan nama tab sheet: `Undangan`.
2. Isi baris pertama (Header kolom A sampai J):
   `ID | Nama_Acara | Paket | Status_Bayar | Tema_BG | Font | Elemen_JSON | Konten_JSON | Waktu_Buat | Link_Share`
3. Buka menu **Extensions > Apps Script**, salin isi file `backend/Code.gs`, lalu klik **Deploy > New deployment > Web app** (Execute as: *Me*, Who has access: *Anyone*).
4. Salin URL Web App yang didapatkan, lalu tempelkan ke variabel `API_URL` di dalam file `js/config.js`.
5. Ganti `QRIS_IMAGE_URL` di `js/config.js` dengan link gambar QRIS milikmu.
6. Upload folder ini ke GitHub Pages, Netlify, atau buka langsung di browser.
