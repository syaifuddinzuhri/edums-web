# EduMS · Company profile

Landing page statis untuk EduMS, produk sekolah dari RuangMS Labs: MS SATRIA, MS SIAGA, MS SAKTI, dan MS Smart Test.

- `index.html`: halaman dan gaya
- `js/main.js`: data produk, animasi gulir, dan adegan 3D (langsung jalan; gambar diam `img/edums-3d.webp` mengisi tempatnya selama Three.js diunduh atau kalau tidak ada kartu grafis)
- `vendor/`: Three.js r128, GSAP 3.12.5 + ScrollTrigger, Lenis 1.1.13
- `font/`: Plus Jakarta Sans (lisensi OFL), disimpan sendiri supaya tidak menunggu Google Fonts
- `img/`: logo aplikasi
- `satria/`, `siaga/`, `sakti/`, `smart-test/`: halaman produk, dengan kebijakan privasinya di folder `kebijakan-privasi/`
- `privasi/`: daftar kebijakan privasi dan kebijakan situs ini
- `img/bagikan/`: gambar pratinjau saat tautan dibagikan (1200x630), dibuat oleh `node alat/gambar-bagikan.mjs`. Domain sengaja tidak ditulis di gambar supaya pindah alamat tidak perlu membuat ulang
- `robots.txt`, `sitemap.xml`: untuk mesin pencari; tambahkan halaman dan gambar baru ke `sitemap.xml`, dan perbarui `lastmod` saat isi halaman berubah
- `.htaccess`: mengarahkan `www` dan `/index.html` ke satu alamat resmi
- `css/halaman.css`, `js/halaman.js`: gaya dan skrip bersama halaman produk dan privasi; halaman depan tetap memakai gaya di `index.html`. Naikkan angka `?v=` di tautan setiap kali `halaman.css` atau `main.js` berubah, karena browser menyimpannya 7 hari

Setiap halaman berupa `folder/index.html` supaya alamatnya bersih tanpa `.html`.

`https://edums.my.id/smart-test/kebijakan-privasi` dipakai di Play Console. Jangan pindahkan foldernya tanpa mengganti alamat di sana. `smart-test/privacy-policy.html` hanya meneruskan alamat lama.

Tidak perlu proses build. Unggah semua berkas apa adanya ke hosting statis, atau buka lokal lewat server sederhana:

```sh
python3 -m http.server 8000
```
