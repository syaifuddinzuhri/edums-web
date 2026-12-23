/* Membuat img/bagikan/*.jpg (1200x630), gambar yang muncul saat tautan dibagikan.
 * Domain sengaja tidak ditulis di gambar, supaya pindah alamat tidak perlu membuat ulang.
 * Jalankan: node alat/gambar-bagikan.mjs   (butuh Google Chrome dan folder ../ruangmslabs-web yang sudah `npm install`) */
import { createRequire } from "node:module";
import { readFileSync } from "node:fs";
const { chromium } = createRequire(new URL("../../ruangmslabs-web/package.json", import.meta.url))("playwright-core");

const akar = new URL("../", import.meta.url).pathname;
const JENIS = { svg: "image/svg+xml", png: "image/png", webp: "image/webp", woff2: "font/woff2" };
const data = (f) => `data:${JENIS[f.split(".").pop()]};base64,${readFileSync(akar + f).toString("base64")}`;
const ubin = (f) => `<img class="ubin" src="${data(f)}">`; // berkas logo aplikasi sudah membawa ubinnya sendiri

const DAFTAR = [
  { nama: "edums", judul: "EduMS", isi: "Aplikasi sekolah yang saling terhubung", dasar: "#0b1b3f", atas: "#0a6586", bawah: "#0a3f63", logo: "img/edums.svg",
    kanan: `<div class="empat">${ubin("img/satria.svg")}${ubin("img/siaga.svg")}${ubin("img/sakti.svg")}${ubin("img/smart.png")}</div>` },
  { nama: "satria", judul: "MS SATRIA", isi: "Aplikasi tata usaha dan data siswa sekolah", dasar: "#431506", atas: "#9a4310", bawah: "#7e2e12", logo: "img/satria.svg", layar: "img/satria/dasbor.webp" },
  { nama: "siaga", judul: "MS SIAGA", isi: "Aplikasi absensi wajah siswa dan guru", dasar: "#03302d", atas: "#0f766e", bawah: "#0d5f58", logo: "img/siaga.svg", layar: "img/siaga/hadir.webp", utuh: true },
  { nama: "sakti", judul: "MS SAKTI", isi: "Aplikasi keuangan sekolah, SPP, dan tabungan", dasar: "#490512", atas: "#8a4a16", bawah: "#7c2d0f", logo: "img/sakti.svg", layar: "img/sakti/dasbor.webp" },
  { nama: "smart-test", judul: "MS Smart Test", isi: "Aplikasi ujian online sekolah (CBT)", dasar: "#0a3b1e", atas: "#2a7238", bawah: "#1a562a", logo: "img/smart.png", layar: "img/smart/statistik.webp" },
];

const GAYA = `@font-face{font-family:P;src:url(${data("font/plus-jakarta-sans.woff2")});font-weight:200 800}
*{box-sizing:border-box;margin:0}body{width:1200px;height:630px;overflow:hidden;position:relative;font-family:P;color:#fff}
.kiri{position:absolute;left:70px;top:0;height:630px;width:530px;display:flex;flex-direction:column;justify-content:center;align-items:flex-start}
.logo{height:104px;width:104px;display:block;object-fit:contain}
h1{font-size:88px;line-height:1;font-weight:800;letter-spacing:-.05em;white-space:nowrap;margin:38px 0 26px}
p{font-size:34px;line-height:1.32;font-weight:600;color:rgb(255 255 255/.86);width:460px;text-wrap:balance}
.layar{position:absolute;left:681px;top:106px;border:9px solid rgb(255 255 255/.16);border-radius:28px;box-shadow:0 40px 70px -20px rgb(0 0 0/.55);background-clip:padding-box}
.layar img{display:block;height:400px;border-radius:19px}.layar.utuh{left:591px;top:152px}.layar.utuh img{height:309px}
.empat{position:absolute;right:80px;top:115px;display:grid;grid-template-columns:188px 188px;gap:24px}
.ubin{width:188px;height:188px;object-fit:contain;filter:drop-shadow(0 18px 22px rgb(0 0 0/.4))}`;

const b = await chromium.launch({ channel: "chrome" });
try {
  await Promise.all(DAFTAR.map(async (d) => {
    const h = await b.newPage({ viewport: { width: 1200, height: 630 } });
    const kanan = d.kanan || `<div class="layar${d.utuh ? " utuh" : ""}"><img src="${data(d.layar)}"></div>`;
    await h.setContent(`<style>${GAYA}body{background:radial-gradient(circle at 96% 0,${d.atas},transparent 560px),radial-gradient(circle at 0 100%,${d.bawah},transparent 480px),${d.dasar}}</style>
<div class="kiri"><img class="logo" src="${data(d.logo)}"><h1>${d.judul}</h1><p>${d.isi}</p></div>${kanan}`);
    await h.evaluate(async () => { await document.fonts.ready; await Promise.all([...document.images].map((i) => i.decode())); });
    await h.screenshot({ path: `${akar}img/bagikan/${d.nama}.jpg`, type: "jpeg", quality: 88 });
  }));
} finally { await b.close(); }
