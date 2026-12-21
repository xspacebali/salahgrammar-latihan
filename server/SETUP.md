# Setup situs latihan (latihan.bahasalittleproject.com)

Situs = file statis di GitHub Pages. Isi buku lengkap TIDAK ada di situs; isi dikirim oleh server Apps Script setelah kode benar. Contoh gratis (Pelajaran 1–2) ada di `data/jp1-sample.json`.

## A. Server kode (Google Apps Script), sama seperti TOEFL ITP

Pakai akun Google yang menerima email penjualan Lynk.

1. Buat Google Sheet baru, nama: **salahgrammar latihan – kode**.
2. Menu **Extensions → Apps Script**. Hapus isi `Code.gs`, tempel isi `server/Code.gs`, simpan.
3. Upload `server/private/latihan-jp1-content.json` ke **Google Drive** (folder mana saja, jangan dibagikan).
4. **Deploy → New deployment → Web app**: *Execute as: Me*, *Who has access: Anyone*. Salin URL `.../exec`.
5. Tempel URL itu di `assets/app.js`, baris `var API = '';`.
6. Di editor Apps Script, jalankan sekali:
   - `checkSetup` (izinkan akses; cek log: "JP1 content OK: 60 lessons" dan tes pembaca email Lynk),
   - `setupTrigger` (cek email Lynk setiap 5 menit),
   - `makeCreatorCodes` (kode admin untuk Anda sendiri, tanpa batas perangkat).
7. Nama produk di Lynk harus memuat **"Bahasa Jepang Dasar"** (bundel: **"Paket Bahasa Jepang"**). Kalau nama lain, ubah `BOOKS` / `BUNDLES` di `Code.gs`.

Pengaturan di atas `Code.gs`:
- `MAX_DEVICES = 2` (HP + laptop).
- `EXPIRE_DAYS = 365` = akses 12 bulan sejak kode pertama dipakai (`0` = seumur hidup).
- Pembeli ganti HP: buka fungsi `resetDevices`, ganti kodenya, jalankan.

## B. Situs (GitHub Pages)

1. Repo baru (misalnya `salahgrammar-latihan`), upload semua isi folder `latihan-site/` **kecuali** `server/private/` (sudah ada di `.gitignore`).
2. Settings → Pages → Deploy from branch `main`, folder `/ (root)`.
3. File `CNAME` sudah berisi `latihan.bahasalittleproject.com`.
4. Di IDwebhost (DNS bahasalittleproject.com) tambahkan: **CNAME** `latihan` → `<username-github>.github.io`.
5. Setelah DNS aktif, centang **Enforce HTTPS** di GitHub Pages.

## C. Setelah buku berubah

```bash
~/.venvs/jp/bin/python tools/make_site.py jp1
```
Lalu upload ulang `server/private/latihan-jp1-content.json` ke Drive (ganti file lama, nama sama), dan commit folder `audio/` + `data/`. Naikkan `?v=` di `index.html` supaya browser memuat file baru.

## D. Tes lokal

```bash
python3 tools/mock_server.py 8765
```
Buka http://localhost:8765, di console: `localStorage.sg_api_dev='/api'`. Kode tes: `JP1-TEST-0001`.
