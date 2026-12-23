(() => {
'use strict';
const $ = (id) => document.getElementById(id);
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;' }[c]));
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const fine = matchMedia('(pointer: fine)').matches;
const html = document.documentElement;
let gl = null;
const hasGS = !reduce && window.gsap && window.ScrollTrigger;
if (hasGS) { gsap.registerPlugin(ScrollTrigger); html.classList.add('gs'); }

const WA = 'https://wa.me/6285648989767?text=' + encodeURIComponent('Halo, saya ingin konsultasi tentang RuangMS untuk sekolah kami.');
document.querySelectorAll('[data-wa]').forEach((a) => { a.href = WA; });
$('yr').textContent = new Date().getFullYear();

/* ---------- Data ---------- */
const P = [
  { id:'satria', name:'MS SATRIA', short:'SATRIA', full:'Sistem Administrasi Tata Usaha dan Arsip', role:'Data induk', logo:'img/satria.svg',
    c1:'#431407', c2:'#F97316', c3:'#FFEDD5', edge:'#7C2D12',
    line:'Sumber data siswa, rombel, guru, dan mapel untuk semua aplikasi, sekaligus arsip Tata Usaha.',
    feats:['Arsip siswa dan administrasi Tata Usaha','Surat bernomor otomatis, cetak PDF dengan kop','Kerja massal Excel: daftar ulang, kenaikan, kelulusan','Terhubung langsung ke aplikasi MS lainnya','Cadangan terenkripsi dan verifikasi dua langkah'] },
  { id:'siaga', name:'MS SIAGA', short:'SIAGA', full:'Sistem Informasi Absensi Guru & Anak didik', role:'Kehadiran', logo:'img/siaga.svg',
    c1:'#042F2E', c2:'#14B8A6', c3:'#CCFBF1', edge:'#0F766E',
    line:'Absen wajah di tablet, rekap otomatis, dan kabar kehadiran mingguan ke orang tua.',
    feats:['Absen wajah dengan cek wajah asli, bukan foto','Master jam, jadwal khusus, dan kalender libur','Rekap mingguan ke WhatsApp orang tua, lengkap dengan kartu gambar','Laporan Excel dan PDF per kelas atau per guru','Foto bukti absen terhapus otomatis setelah 90 hari'] },
  { id:'sakti', name:'MS SAKTI', short:'SAKTI', full:'Sistem Administrasi Keuangan Terintegrasi', role:'Keuangan', logo:'img/sakti.svg',
    c1:'#4A0412', c2:'#E9A41E', c3:'#FDECC8', edge:'#6E061D',
    line:'Tagihan, pembayaran loket, tabungan siswa, serta kas dan bank sekolah dalam satu buku.',
    feats:['Tagihan per pos biaya dan per siswa','Pembayaran loket dengan kuitansi','Tabungan siswa','Kas, bank, dan laporan keuangan','Pengingat tagihan lewat WhatsApp'] },
  { id:'smart', name:'MS Smart Test', short:'Smart Test', full:'Computer Based Test', role:'Ujian', logo:'img/smart.png',
    c1:'#0B3B1F', c2:'#4CAF50', c3:'#DCF5DD', edge:'#166534',
    line:'Ujian berbasis komputer yang aman, dari bank soal sampai nilai keluar.',
    feats:['Deteksi kecurangan dan aktivitas pindah tab','Penguncian browser selama ujian','Impor soal dari Excel, termasuk rumus matematika','Pantau peserta secara langsung dari aplikasi pengawas','Laporan nilai PDF dan Excel seketika'] },
];
const CHECK = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.5 10 17 19 7.5"/></svg>';
const row = (a, n, m, s, no) => `<div class="row">${a ? `<span class="av">${a}</span>` : ''}<div><b>${n}</b><div class="m">${m}</div></div><span class="pill${no ? ' no' : ''}">${s}</span></div>`;
const MOCK = {
  satria: `<div class="mock"><div class="kpis"><div><b>742</b><span>Siswa aktif</span></div><div><b>24</b><span>Rombel</span></div><div><b>61</b><span>Guru</span></div></div>
    ${row('AR','Aisyah Rahmawati','XI IPA 2 · NISN 0081234567','Aktif')}${row('MF','M. Fadil Akbar','X Agama 1 · NISN 0089876543','Aktif')}${row('NS','Nadia Salsabila','XII IPS 1 · NISN 0076543210','Mutasi',1)}
    <div class="row"><b>Surat Keterangan Aktif</b><span class="m">No. 112/MA/XII/2026</span><span class="pill">PDF</span></div></div>`,
  siaga: `<div class="mock"><div class="scan"><svg viewBox="0 0 120 120" fill="none" stroke="#CCFBF1" stroke-width="5" stroke-linecap="round"><path d="M14 38V14h24M82 14h24v24M14 82v24h24M106 82v24H82"/><path d="M42 60l13 13 25-27" stroke="#F5D10C" stroke-width="7"/></svg></div>
    ${row('RH','Rizky Hidayat','Masuk 06.48 · Wajah cocok','Hadir')}${row('SA','Siti Aminah','Masuk 07.21','Terlambat',1)}${row('DP','Dimas Prasetyo','Surat dari orang tua','Izin')}</div>`,
  sakti: `<div class="mock"><div class="kpis"><div><b>Rp84 jt</b><span>Diterima bulan ini</span></div><div><b>91%</b><span>Tagihan lunas</span></div><div><b>Rp12 jt</b><span>Tabungan</span></div></div>
    ${row('','SPP Desember','Aisyah Rahmawati · XI IPA 2','Lunas')}${row('','Daftar ulang','M. Fadil Akbar · X Agama 1','Cicilan 2/3',1)}${row('','Setoran tabungan','Nadia Salsabila · XII IPS 1','Rp50.000')}</div>`,
  smart: `<div class="mock"><div class="row"><b>Matematika · Soal 7 dari 30</b><span class="pill timer" id="timer">42:10</span></div>
    <div class="q">Jika f(x) = 2x² − 3x + 1, nilai f(3) adalah…</div>
    <div class="opts"><div>A. 8</div><div class="on">B. 10</div><div>C. 12</div><div>D. 14</div></div>
    <div class="row"><span class="m">Browser terkunci · 0 kali pindah tab</span><span class="pill">Aman</span></div></div>`,
};
let secs = 42 * 60 + 10;
setInterval(() => { secs = secs > 0 ? secs - 1 : 45 * 60; const t = $('timer'); if (t) t.textContent = `${String(Math.floor(secs / 60)).padStart(2, '0')}:${String(secs % 60).padStart(2, '0')}`; }, 1000);

/* ---------- Judul hero: dipecah per kata ---------- */
(() => {
  const h = $('h1'); let i = 0;
  const wrap = (txt, g) => txt.split(/(\s+)/).map((w) => /^\s+$/.test(w) || !w ? w : `<span class="w"><span class="${g ? 'g' : ''}" style="--i:${i++}">${esc(w)}</span></span>`).join('');
  h.innerHTML = [...h.childNodes].map((n) => n.nodeType === 3 ? wrap(n.textContent) : `<em>${wrap(n.textContent, true)}</em>`).join('');
})();

/* ---------- Badge, pita, kartu fitur, teks raksasa ---------- */
$('badges').innerHTML = P.map((p, i) => `<button type="button" data-go="${i}"><img src="${p.logo}" alt="">${esc(p.short)}</button>`).join('');
const marq = P.map((p) => `<span><img src="${p.logo}" alt="">${esc(p.name)}</span><span><b></b>${esc(p.role)}</span>`).join('');
$('track').innerHTML = marq + marq + marq + marq;
const LOCK = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg>';
const VIS = {
  doc: `<div class="v-doc"><div class="kop"><img src="img/satria.svg" alt=""><div><b>MA Contoh Nusantara</b><span>Jl. Pendidikan No. 1</span></div></div><div class="no">Nomor: 112/MA/XII/2026</div><h5>SURAT KETERANGAN AKTIF</h5><i style="width:94%"></i><i style="width:82%"></i><i style="width:88%"></i><i style="width:60%"></i><i style="width:76%"></i><span class="stamp">PDF</span></div>`,
  sheet: `<div class="v-sheet"><div class="h"><span>Nama</span><span>Kelas</span><span>Status</span></div>${[['Aisyah R.','X → XI'],['M. Fadil A.','X → XI'],['Nadia S.','XI → XII'],['Siti A.','XII']].map(([n, k], i) => `<div><span>${n}</span><span>${k}</span><em style="--k:${i}">${i === 3 ? 'Lulus' : 'Naik'}</em></div>`).join('')}</div><span class="v-badge">742 siswa sekaligus</span>`,
  face: `<div class="v-face"><svg viewBox="0 0 120 120" fill="none" stroke-linecap="round"><path d="M14 38V14h24M82 14h24v24M14 82v24h24M106 82v24H82" stroke="#CCFBF1" stroke-width="5"/><ellipse cx="60" cy="58" rx="22" ry="27" stroke="#5EEAD4" stroke-width="3"/><path d="M51 54h.01M69 54h.01" stroke="#5EEAD4" stroke-width="6"/><path d="M52 70q8 6 16 0" stroke="#5EEAD4" stroke-width="3"/></svg><span>Wajah asli · Hadir 06.48</span></div>`,
  chat: `<div class="v-chat"><div class="b" style="--d:.2s"><div class="card"><b>Rekap minggu ini</b>Rizky Hidayat · XI IPA 2<div class="days"><i>S</i><i>S</i><i class="t">R</i><i>K</i><i>J</i></div></div>Hadir 4 hari, terlambat 1 hari. Detail lengkap di tautan.<small>Jum 15.00</small></div><div class="b" style="--d:.55s">Terima kasih, Bu 🙏<small>Jum 15.04</small></div></div>`,
  rcpt: `<div class="v-rcpt"><h5>KUITANSI</h5><div><span>SPP Desember</span><b>Rp150.000</b></div><div><span>Daftar ulang</span><b>Rp300.000</b></div><div class="tot"><span>Total</span><span>Rp450.000</span></div><div><span>Aisyah R. · XI IPA 2</span></div><span class="lunas">LUNAS</span></div>`,
  chart: `<div class="v-chart"><div class="top"><span>Saldo tabungan siswa</span><b>Rp12 jt</b></div><div class="bars">${[38, 46, 42, 58, 64, 72, 88].map((h, i) => `<i style="--h:${h}%;--k:${i}"></i>`).join('')}</div><div class="lbl"><span>Jun</span><span>Jul</span><span>Agu</span><span>Sep</span><span>Okt</span><span>Nov</span><span>Des</span></div></div>`,
  lock: `<div class="v-win"><div class="tb"><i></i><i></i><i></i></div><div class="bd"><div class="lock">${LOCK}</div><b>Mode ujian terkunci</b><span style="color:#5b6466">Matematika · sisa 42:10</span><div class="toast">⚠ Peserta 14 pindah tab, tercatat</div></div></div>`,
  seats: `<div class="v-seats"><b>Ruang 3 · 32 peserta</b><div class="g">${Array.from({ length: 32 }, (_, i) => `<i class="${i === 13 ? 'w' : [3, 9, 20, 27].includes(i) ? 's' : ''}" style="--k:${i}"></i>`).join('')}</div><div class="lg"><span style="--b:#4CAF50">Mengerjakan 27</span><span style="--b:#C9CEC4">Selesai 4</span><span style="--b:#DC2626">Peringatan 1</span></div></div>`,
};
const FEATS = [
  [0, 'doc', 'Surat bernomor otomatis', 'Nomor urut, kop sekolah, dan PDF siap cetak dalam sekali klik.'],
  [0, 'sheet', 'Kerja massal lewat Excel', 'Daftar ulang, kenaikan kelas, dan kelulusan untuk ratusan siswa sekaligus.'],
  [1, 'face', 'Absen wajah, bukan foto', 'Tablet di gerbang mengenali wajah asli. Foto atau layar HP ditolak.'],
  [1, 'chat', 'Rekap mingguan ke orang tua', 'Kehadiran seminggu dikirim ke WhatsApp orang tua, lengkap dengan kartu gambar.'],
  [2, 'rcpt', 'Pembayaran loket dan kuitansi', 'Tagihan per siswa, cicilan, dan kuitansi tercetak di loket.'],
  [2, 'chart', 'Tabungan, kas, dan bank', 'Saldo tabungan siswa dan buku kas sekolah selalu terbaru.'],
  [3, 'lock', 'Ujian terkunci dan diawasi', 'Browser dikunci selama ujian, setiap pindah tab tercatat.'],
  [3, 'seats', 'Pantau peserta langsung', 'Pengawas melihat siapa yang mengerjakan, selesai, atau perlu diperhatikan.'],
];
$('htrack').innerHTML = FEATS.map(([pi, v, t, d]) => { const p = P[pi]; return `<article class="fcard" style="--c:${p.c1};--a:${p.c2}"><div class="fvis" aria-hidden="true">${VIS[v]}</div><img class="big" src="${p.logo}" alt=""><div class="fbody"><span class="tag"><img src="${p.logo}" alt="">${esc(p.short)}</span><h3>${esc(t)}</h3><p>${esc(d)}</p></div></article>`; }).join('');
{
  const fio = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('in'); fio.unobserve(e.target); } }), { threshold: .45 });
  document.querySelectorAll('.fcard').forEach((c) => (reduce ? c.classList.add('in') : fio.observe(c)));
}
const gw = ['RuangMS', 'SATRIA', 'SIAGA', 'SAKTI', 'Smart Test'].map((t) => `<span>${t}</span>`).join('');
$('giant').innerHTML = gw + gw;

/* ---------- Manifesto ---------- */
(() => {
  const txt = 'Sekolah tidak perlu mengisi data yang sama berkali-kali. SATRIA menyimpan data induk, SIAGA mencatat kehadiran, SAKTI mengurus keuangan, Smart Test menjalankan ujian. Semuanya saling terhubung.';
  const col = { 'SATRIA':'#EA580C', 'SIAGA':'#0D9488', 'SAKTI':'#B3152F', 'Smart':'#3FA34D', 'Test':'#3FA34D' };
  $('mani').innerHTML = txt.split(' ').map((w) => { const k = w.replace(/[^A-Za-z]/g, ''); return col[k] ? `<span class="mw hl" style="--c:${col[k]}">${esc(w)}</span>` : `<span class="mw">${esc(w)}</span>`; }).join(' ');
})();

/* ---------- Produk ---------- */
$('tabs').innerHTML = P.map((p, i) => `<button type="button" role="tab" id="tab-${p.id}" data-go="${i}" aria-selected="false" aria-controls="ptext"><img src="${p.logo}" alt="">${esc(p.short)}</button>`).join('');
$('segs').innerHTML = P.map(() => '<span><b></b></span>').join('');
let cur = -1;
function pick(i) {
  if (i === cur) return;
  const first = cur < 0;
  cur = i;
  const p = P[i], st = html.style;
  st.setProperty('--p1', p.c1); st.setProperty('--p2', p.c2); st.setProperty('--p3', p.c3); st.setProperty('--pt', p.edge);
  document.querySelectorAll('#tabs button').forEach((b, k) => { b.setAttribute('aria-selected', k === i); b.tabIndex = k === i ? 0 : -1; });
  $('ptext').setAttribute('aria-labelledby', 'tab-' + p.id);
  $('pnum').textContent = `0${i + 1} / 0${P.length} · ${p.role}`;
  $('pname').textContent = p.name;
  $('pfull').textContent = p.full;
  $('pline').textContent = p.line;
  $('pfeats').innerHTML = p.feats.map((f, k) => `<li style="--i:${k}">${CHECK}<span>${esc(f)}</span></li>`).join('');
  $('pmore').href = (p.id === 'smart' ? 'smart-test' : p.id) + '/';
  $('pmore').textContent = `Selengkapnya tentang ${p.name}`;
  const s = $('screen');
  s.innerHTML = `<div class="bar"><img src="${p.logo}" alt="">${esc(p.name)}<span>${esc(p.role)}</span></div>` + MOCK[p.id];
  if (!first && !reduce) {
    const t = $('ptext');
    t.classList.remove('swapin'); s.classList.remove('swap'); void t.offsetWidth;
    t.classList.add('swapin'); s.classList.add('swap');
  }
  if (gl) gl.focus(i);
}
pick(0);

$('tabs').addEventListener('keydown', (e) => {
  const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (!d) return;
  e.preventDefault(); const n = (cur + d + P.length) % P.length; gotoProduct(n); $('tabs').children[n].focus();
});

/* Kemiringan layar contoh mengikuti kursor */
if (fine && !reduce) {
  $('produk').addEventListener('pointermove', (e) => {
    const r = $('produk').getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
    $('screen').style.setProperty('--ty', `${-12 + (x - .5) * 16}deg`);
    $('screen').style.setProperty('--tx', `${6 - (y - .5) * 10}deg`);
    $('produk').style.setProperty('--mx', `${x * 100}%`); $('produk').style.setProperty('--my', `${y * 100}%`);
  });
}

/* ---------- Ekosistem ---------- */
const NODES = [
  { id:'satria', x:50, y:46, img:'img/satria.svg', label:'MS SATRIA' },
  { id:'siaga', x:14, y:14, img:'img/siaga.svg', label:'MS SIAGA' },
  { id:'sakti', x:86, y:14, img:'img/sakti.svg', label:'MS SAKTI' },
  { id:'smart', x:50, y:88, img:'img/smart.png', label:'MS Smart Test' },
  { id:'ortu', x:14, y:82, ext:'WA', label:'Orang tua' },
  { id:'loket', x:86, y:82, ext:'Kuitansi', label:'Loket & wali' },
];
const FLOWS = [
  { a:'satria', b:'siaga', c:'#14B8A6', t:'SATRIA → SIAGA', d:'Siswa, rombel, guru, dan pengampu, disinkronkan tiap jam.' },
  { a:'satria', b:'sakti', c:'#E9A41E', t:'SATRIA → SAKTI', d:'Siswa dan kelas untuk tagihan dan tabungan.' },
  { a:'satria', b:'smart', c:'#4CAF50', t:'SATRIA ↔ Smart Test', d:'Peserta, mapel, dan pengampu. Data awal siswa diambil dari Smart Test.' },
  { a:'siaga', b:'ortu', c:'#14B8A6', t:'SIAGA → Orang tua', d:'Rekap kehadiran mingguan lewat WhatsApp, dengan link detail dan foto.' },
  { a:'sakti', b:'loket', c:'#E9A41E', t:'SAKTI → Loket & wali', d:'Kuitansi pembayaran dan pengingat tagihan.' },
];
const map = $('map'), H = 87;
const pos = (id) => { const n = NODES.find((n) => n.id === id); return [n.x, n.y * H / 100]; };
$('lines').innerHTML = FLOWS.map((f, i) => {
  const [x1, y1] = pos(f.a), [x2, y2] = pos(f.b);
  const d = `M${x1} ${y1} Q${(x1 + x2) / 2} ${(y1 + y2) / 2 - 6} ${x2} ${y2}`;
  return `<path class="ln" d="${d}" pathLength="1" vector-effect="non-scaling-stroke"/><path class="fl" data-f="${i}" d="${d}" style="--lc:${f.c}" vector-effect="non-scaling-stroke"/>`;
}).join('');
map.insertAdjacentHTML('beforeend', NODES.map((n) => `<button type="button" class="node${n.ext ? ' ext' : ''}" data-n="${n.id}" aria-pressed="false" style="left:${n.x}%;top:${n.y}%">${n.ext ? `<span class="ic">${esc(n.ext)}</span>` : `<img src="${n.img}" alt="">`}<span>${esc(n.label)}</span></button>`).join(''));
$('flows').innerHTML = FLOWS.map((f, i) => `<li class="rv" data-f="${i}" style="--lc:${f.c};--dl:${(i * .08).toFixed(2)}s"><i></i><b>${esc(f.t)}</b><span>${esc(f.d)}</span></li>`).join('');
let locked = null;
function focusNode(id) {
  const on = (f) => !id || f.a === id || f.b === id;
  FLOWS.forEach((f, i) => document.querySelectorAll(`[data-f="${i}"]`).forEach((el) => el.classList.toggle('dim', !on(f))));
  map.querySelectorAll('.node').forEach((b) => b.setAttribute('aria-pressed', b.dataset.n === id));
}
map.addEventListener('pointerover', (e) => { const b = e.target.closest('.node'); if (b && !locked) focusNode(b.dataset.n); });
map.addEventListener('pointerleave', () => { if (!locked) focusNode(null); });
map.addEventListener('click', (e) => { const b = e.target.closest('.node'); locked = b && locked !== b.dataset.n ? b.dataset.n : null; focusNode(locked); });

/* ---------- Garis waktu ---------- */
const STEPS = [
  ['Pahami kebutuhan', 'Duduk bersama TU, bendahara, guru, dan kepala sekolah. Alur yang sudah berjalan dicatat lebih dulu.'],
  ['Bangun bertahap', 'Fitur paling penting dulu, diuji dengan data contoh, lalu ditunjukkan ke pengguna sebelum lanjut.'],
  ['Pasang dengan domain sekolah', 'Aplikasi berjalan di alamat milik sekolah. Data tetap milik sekolah.'],
  ['Dampingi dan rawat', 'Pelatihan pengguna, cadangan harian, dan pembaruan saat kebutuhan berubah.'],
];
$('tl').insertAdjacentHTML('beforeend', STEPS.map(([t, d], k) => `<div class="tstep"><span class="dot">${k + 1}</span><div class="card"><h3>${esc(t)}</h3><p>${esc(d)}</p></div></div>`).join(''));

/* ---------- Cahaya kursor di kartu ---------- */
const glow = (el) => el.addEventListener('pointermove', (e) => {
  const r = el.getBoundingClientRect();
  el.style.setProperty('--mx', `${e.clientX - r.left}px`); el.style.setProperty('--my', `${e.clientY - r.top}px`);
});
document.querySelectorAll('.bx').forEach(glow);
glow($('kontak'));

/* ---------- Kode verifikasi yang terisi berulang ---------- */
{
  const otp = $('otp'), box = otp.querySelectorAll('span'), code = '482915';
  let k = 0, run = false;
  const step = () => {
    if (k < 6) { box.forEach((b, j) => { b.textContent = j < k + 1 ? code[j] : ''; b.classList.toggle('on', j === k); }); k++; setTimeout(step, 380); }
    else if (k === 6) { box.forEach((b) => b.classList.remove('on')); otp.classList.add('ok'); k++; setTimeout(step, 2600); }
    else { otp.classList.remove('ok'); box.forEach((b) => { b.textContent = ''; }); k = 0; setTimeout(step, 700); }
  };
  if (reduce) { box.forEach((b, j) => { b.textContent = code[j]; }); otp.classList.add('ok'); }
  else new IntersectionObserver((es, o) => { if (es[0].isIntersecting && !run) { run = true; o.disconnect(); step(); } }, { threshold: .5 }).observe(otp);
}

/* ---------- Kursor dan tombol magnet ---------- */
if (fine && !reduce) {
  const c = $('cur'); let cx = -100, cy = -100, tx = -100, ty = -100;
  addEventListener('pointermove', (e) => { tx = e.clientX; ty = e.clientY; c.classList.add('on'); c.classList.toggle('big', !!e.target.closest('a,button,.gl')); }, { passive: true });
  document.addEventListener('pointerleave', () => c.classList.remove('on'));
  (function loop() { cx += (tx - cx) * .2; cy += (ty - cy) * .2; c.style.transform = `translate(${cx}px,${cy}px)`; requestAnimationFrame(loop); })();
  document.querySelectorAll('.mag').forEach((b) => {
    b.addEventListener('pointermove', (e) => { const r = b.getBoundingClientRect(); b.style.transform = `translate(${(e.clientX - r.left - r.width / 2) * .25}px,${(e.clientY - r.top - r.height / 2) * .35}px)`; });
    b.addEventListener('pointerleave', () => { b.style.transform = ''; });
  });
}

/* ---------- Navigasi, progres, tombol WA ---------- */
const nav = $('nav'), fab = $('fab'), prog = $('prog');
const secs2 = [...document.querySelectorAll('nav .links a')].map((a) => [a, document.querySelector(a.getAttribute('href'))]);
let lastY = 0;
function onScroll(y) {
  const max = document.documentElement.scrollHeight - innerHeight;
  prog.style.setProperty('--p', Math.min(1, Math.max(0, y / (max || 1))));
  nav.classList.toggle('sc', y > 20);
  nav.classList.toggle('hide', y > 300 && y > lastY + 2 && !document.querySelector('.menu').open);
  if (y < lastY - 2) nav.classList.remove('hide');
  lastY = y;
  fab.classList.toggle('show', y > innerHeight * .8 && y < max - 500);
  let on = null;
  secs2.forEach(([a, s]) => { if (s && s.getBoundingClientRect().top < innerHeight * .4) on = a; });
  secs2.forEach(([a]) => a.classList.toggle('on', a === on));
}

/* Menu HP: tertutup setelah memilih, mengetuk di luar, menggulir, atau menekan Esc */
const menu = document.querySelector('.menu');
document.addEventListener('click', (e) => { if (menu.open && (!menu.contains(e.target) || e.target.closest('.panel a'))) menu.open = false; });
document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && menu.open) { menu.open = false; menu.querySelector('summary').focus(); } });

/* ---------- Gulir halus ---------- */
let lenis = null;
if (hasGS && window.Lenis) {
  lenis = new Lenis({ duration: 1.15, easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)), smoothWheel: true });
  lenis.on('scroll', (e) => { ScrollTrigger.update(); onScroll(e.scroll); });
  gsap.ticker.add((t) => lenis.raf(t * 1000));
  gsap.ticker.lagSmoothing(0);
} else {
  addEventListener('scroll', () => onScroll(scrollY), { passive: true });
}
onScroll(scrollY);
const scrollToY = (y) => lenis ? lenis.scrollTo(y, { duration: 1.4 }) : scrollTo({ top: y, behavior: reduce ? 'auto' : 'smooth' });
document.addEventListener('click', (e) => {
  const a = e.target.closest('a[href^="#"]'); if (!a) return;
  const t = document.querySelector(a.getAttribute('href')); if (!t) return;
  e.preventDefault(); scrollToY(t.getBoundingClientRect().top + scrollY - (a.getAttribute('href') === '#atas' ? 0 : 0));
});

/* Lompat ke produk tertentu */
let storyST = null;
function gotoProduct(i) {
  if (storyST) {
    const y = storyST.start + (storyST.end - storyST.start) * ((i + .5) / P.length);
    scrollToY(y);
  } else {
    pick(i);
    const top = $('produk').getBoundingClientRect().top + scrollY;
    if (Math.abs(top - scrollY) > 40) scrollToY(top);
  }
}
document.addEventListener('click', (e) => { const b = e.target.closest('[data-go]'); if (b) gotoProduct(+b.dataset.go); });

/* ---------- Animasi gulir ---------- */
if (hasGS) {
  /* Pita berjalan: kecepatan ikut kecepatan gulir */
  const track = $('track'); let mx = 0, dir = 1, boost = 0, w = 0, tampak = false;
  /* Lebar diukur saat berubah saja; mengukur di setiap frame memperlambat halaman */
  new ResizeObserver(() => { w = track.scrollWidth / 4; }).observe(track);
  new IntersectionObserver((es) => { tampak = es[0].isIntersecting; }).observe(track.parentElement);
  ScrollTrigger.create({ onUpdate: (s) => { dir = s.direction; boost = Math.min(Math.abs(s.getVelocity()) / 120, 18); } });
  gsap.ticker.add(() => {
    if (!tampak || !w) return;
    mx -= (0.6 + boost) * dir; boost *= .92;
    if (mx <= -w) mx += w; if (mx > 0) mx -= w;
    track.style.transform = `translate3d(${mx}px,0,0)`;
  });
  /* Teks raksasa di kontak */
  gsap.fromTo('#giant', { xPercent: 0 }, { xPercent: -50, ease: 'none', scrollTrigger: { trigger: '#kontak', start: 'top bottom', end: 'bottom top', scrub: true } });

  /* Hero: teks menjauh saat digulir */
  gsap.to('#herotext', { yPercent: -18, opacity: .15, ease: 'none', scrollTrigger: { trigger: 'header', start: 'top top', end: 'bottom top', scrub: true } });

  /* Manifesto */
  gsap.to('#mani .mw', { opacity: 1, stagger: .08, ease: 'none', scrollTrigger: { trigger: '#manifesto', start: 'top 75%', end: 'bottom 55%', scrub: true } });

  const mm = gsap.matchMedia();
  mm.add('(min-width: 901px)', () => {
    html.classList.add('pin');
    /* Produk menempel, berganti per bagian gulir */
    storyST = ScrollTrigger.create({
      trigger: '#storyin', start: 'top top', end: () => '+=' + innerHeight * P.length * .9, pin: true, anticipatePin: 1,
      onUpdate: (s) => {
        const p = s.progress * P.length;
        pick(Math.min(P.length - 1, Math.floor(p)));
        document.querySelectorAll('#segs b').forEach((b, k) => b.style.setProperty('--f', `${Math.max(0, Math.min(1, p - k)) * 100}%`));
      },
    });
    /* Fitur bergeser ke samping */
    const ht = $('htrack');
    const dist = () => Math.max(0, ht.scrollWidth - innerWidth);
    const hsTween = gsap.to(ht, { x: () => -dist(), ease: 'none', scrollTrigger: { trigger: '.hs-in', start: 'top top', end: () => '+=' + dist(), pin: true, scrub: 1, invalidateOnRefresh: true, anticipatePin: 1 } });
    const cards = gsap.utils.toArray('.fcard');
    const tilt = () => {
      const mid = innerWidth / 2;
      cards.forEach((c) => {
        const r = c.getBoundingClientRect(); const d = (r.left + r.width / 2 - mid) / mid;
        const k = gsap.utils.clamp(-1, 1, d);
        c.style.transform = `translateY(${Math.abs(k) * 18}px) rotate(${k * 2.5}deg) scale(${1 - Math.abs(k) * .06})`;
      });
    };
    gsap.ticker.add(tilt);
    return () => { html.classList.remove('pin'); storyST = null; gsap.ticker.remove(tilt); cards.forEach((c) => { c.style.transform = ''; }); hsTween.kill(); };
  });
  mm.add('(max-width: 900px)', () => {
    /* HP: tanpa menempel, ganti produk lewat tab; kartu muncul bertahap */
    return () => {};
  });

  /* Ekosistem: garis tergambar, simpul muncul */
  gsap.from('.node', { scale: 0, opacity: 0, stagger: .1, duration: .7, ease: 'back.out(1.8)', scrollTrigger: { trigger: '#map', start: 'top 75%' } });
  gsap.to('.map .ln', { strokeDashoffset: 0, stagger: .15, ease: 'none', scrollTrigger: { trigger: '#map', start: 'top 70%', end: 'center 60%', scrub: true, onUpdate: (st) => map.classList.toggle('lit', st.progress > .9) } });

  /* Garis waktu */
  gsap.to('#tlfill', { scaleY: 1, ease: 'none', scrollTrigger: { trigger: '#tl', start: 'top 65%', end: 'bottom 60%', scrub: true } });
  gsap.utils.toArray('.tstep').forEach((s, k) => {
    gsap.from(s.querySelector('.card'), { x: (k % 2 ? -1 : 1) * Math.min(80, innerWidth * .08), rotateY: k % 2 ? 12 : -12, opacity: 0, duration: 1, ease: 'power3.out', clearProps: 'transform,opacity', scrollTrigger: { trigger: s, start: 'top 80%' } });
    gsap.from(s.querySelector('.dot'), { scale: 0, duration: .6, ease: 'back.out(2)', scrollTrigger: { trigger: s, start: 'top 75%' } });
  });

  /* Bento: masuk dengan sedikit putaran */
  gsap.utils.toArray('.bx').forEach((b, k) => b.style.setProperty('--dl', `${(k % 3) * .1}s`));
  gsap.from('.mx tbody tr', { x: -24, opacity: 0, stagger: .07, duration: .55, ease: 'power2.out', scrollTrigger: { trigger: '.b1', start: 'top 70%' } });
} else {
  map.classList.add('on', 'lit');
}

/* Muncul umum */
const rio = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('on'); rio.unobserve(e.target); } }), { threshold: .15, rootMargin: '0px 0px -8% 0px' });
document.querySelectorAll('.rv').forEach((el) => rio.observe(el));
if (!hasGS) new IntersectionObserver((es, o) => es.forEach((e) => { if (e.isIntersecting) { map.classList.add('on'); o.disconnect(); } }), { threshold: .3 }).observe(map);

/* ---------- Adegan 3D ---------- */
function initGL() {
  const box = $('gl');
  if (!window.THREE) { html.classList.add('nogl'); return Promise.resolve(); }
  let renderer;
  try { renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' }); }
  catch (e) { html.classList.add('nogl'); return Promise.resolve(); }
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.outputEncoding = THREE.sRGBEncoding;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  box.prepend(renderer.domElement);

  const scene = new THREE.Scene();
  const cam = new THREE.PerspectiveCamera(34, 1, .1, 100);
  cam.position.set(0, 3.4, 13.5); cam.lookAt(0, .5, 0);
  scene.add(new THREE.HemisphereLight(0xffffff, 0xDCE8F8, .75));
  const key = new THREE.DirectionalLight(0xffffff, .9);
  key.position.set(4, 8, 6); key.castShadow = true; key.shadow.mapSize.set(1024, 1024);
  Object.assign(key.shadow.camera, { left: -7, right: 7, top: 7, bottom: -7 }); key.shadow.radius = 8;
  scene.add(key);
  const rim = new THREE.DirectionalLight(0xFFF1C2, .45); rim.position.set(-6, 3, -5); scene.add(rim);
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(30, 30), new THREE.ShadowMaterial({ opacity: .08 }));
  ground.rotation.x = -Math.PI / 2; ground.position.y = -2.1; ground.receiveShadow = true;

  const rounded = (w, h, r) => {
    const s = new THREE.Shape(), x = -w / 2, y = -h / 2;
    s.moveTo(x + r, y); s.lineTo(x + w - r, y); s.quadraticCurveTo(x + w, y, x + w, y + r);
    s.lineTo(x + w, y + h - r); s.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    s.lineTo(x + r, y + h); s.quadraticCurveTo(x, y + h, x, y + h - r);
    s.lineTo(x, y + r); s.quadraticCurveTo(x, y, x + r, y); return s;
  };
  const loadImg = (src) => new Promise((res) => { const im = new Image(); im.onload = () => res(im); im.onerror = () => res(null); im.src = src; });
  const decal = (im, bg) => {
    const c = document.createElement('canvas'); c.width = c.height = 512; const x = c.getContext('2d');
    if (bg) { x.fillStyle = bg; x.fillRect(0, 0, 512, 512); }
    if (im) x.drawImage(im, 40, 40, 432, 432);
    const t = new THREE.CanvasTexture(c); t.encoding = THREE.sRGBEncoding; t.anisotropy = 8; return t;
  };

  const T = 1.55, tileGeo = new THREE.ExtrudeGeometry(rounded(T, T, .36), { depth: .26, bevelEnabled: true, bevelThickness: .08, bevelSize: .08, bevelSegments: 6, curveSegments: 16 });
  tileGeo.translate(0, 0, -.13);
  const decalGeo = new THREE.PlaneGeometry(T * .98, T * .98);
  const group = new THREE.Group(); scene.add(group);
  const ring = new THREE.Group(); group.add(ring);
  const tiles = [];
  const ready = Promise.all(P.map((p) => loadImg(p.logo))).then((ims) => {
    ims.forEach((im, i) => {
      const g = new THREE.Group();
      const body = new THREE.Mesh(tileGeo, new THREE.MeshPhysicalMaterial({ color: P[i].c1, roughness: .35, metalness: .05, clearcoat: 1, clearcoatRoughness: .2 }));
      body.castShadow = true;
      const face = new THREE.Mesh(decalGeo, new THREE.MeshBasicMaterial({ map: decal(im, '#FFFFFF'), transparent: false }));
      face.position.z = .215;
      const faceMask = rounded(T * .98, T * .98, .32);
      face.geometry = new THREE.ShapeGeometry(faceMask, 16);
      const uv = face.geometry.attributes.uv, pa = face.geometry.attributes.position;
      for (let k = 0; k < uv.count; k++) uv.setXY(k, pa.getX(k) / (T * .98) + .5, pa.getY(k) / (T * .98) + .5);
      const back = face.clone(); back.rotation.y = Math.PI; back.position.z = -.215;
      g.add(body, face, back);
      g.userData.i = i;
      ring.add(g); tiles.push(g);
    });
  });

  /* Pojok ruang tengah (logo RuangMS): dua dinding bergradien biru–cyan, lantai 2×2 ubin warna aplikasi,
     bola emas bercahaya melayang di atas titik temu ubin */
  const hub = new THREE.Group(); hub.scale.setScalar(1.32); group.add(hub);
  const room = new THREE.Group(); room.rotation.set(.5, -Math.PI / 4, 0, 'XYZ'); hub.add(room);
  let orb = null, glow = null;
  {
    const lin = (c) => new THREE.Color(c).convertSRGBToLinear();
    /* Balok bersudut membulat: bidang XY, tebal di sumbu Z */
    const rbox = (w, h, d, r) => {
      const g = new THREE.ExtrudeGeometry(rounded(w - 2 * r, h - 2 * r, Math.min(.06, (w - 2 * r) / 2 - .001, (h - 2 * r) / 2 - .001)),
        { depth: Math.max(.001, d - 2 * r), bevelEnabled: true, bevelThickness: r, bevelSize: r, bevelSegments: 5, curveSegments: 10 });
      g.translate(0, 0, -(d - 2 * r) / 2); return g;
    };
    /* Gradien warna per titik sudut, dari atas ke bawah (sedikit miring) */
    const grad = (geo, top, bot) => {
      geo.computeBoundingBox(); const bb = geo.boundingBox, pa = geo.attributes.position;
      const c1 = lin(top), c2 = lin(bot), tmp = new THREE.Color(), col = new Float32Array(pa.count * 3);
      for (let k = 0; k < pa.count; k++) {
        const ky = (pa.getY(k) - bb.min.y) / (bb.max.y - bb.min.y || 1), kx = (pa.getX(k) - bb.min.x) / (bb.max.x - bb.min.x || 1);
        tmp.copy(c2).lerp(c1, Math.min(1, Math.max(0, ky * .8 + (1 - kx) * .2))); col.set([tmp.r, tmp.g, tmp.b], k * 3);
      }
      geo.setAttribute('color', new THREE.BufferAttribute(col, 3)); return geo;
    };
    const glossy = (o) => new THREE.MeshPhysicalMaterial(Object.assign({ roughness: .22, metalness: 0, clearcoat: 1, clearcoatRoughness: .08 }, o));
    const put = (geo, mat, x, y, z) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; room.add(m); return m; };

    const U = .78, H = 1.55, W = 2 * U + .34, base = .14, wall = .11;
    /* Alas terang */
    const baseGeo = rbox(W, W, base, .05); baseGeo.rotateX(-Math.PI / 2);
    put(baseGeo, glossy({ color: lin('#F0F9FF'), roughness: .35 }), -.08, -base / 2, -.08);
    /* Dinding: belakang (cyan → biru tua) dan kiri (biru → cyan) */
    const back = grad(rbox(W, H, wall, .045), '#22D3EE', '#1E3A8A');
    put(back, glossy({ vertexColors: true }), -.08, H / 2 - base, -U - .17 + wall / 2 - .02);
    const left = grad(rbox(W, H, wall, .045), '#3B82F6', '#06B6D4'); left.rotateY(Math.PI / 2);
    put(left, glossy({ vertexColors: true }), -U - .17 + wall / 2 - .02, H / 2 - base, -.08);
    /* Lantai: empat ubin aplikasi dengan celah */
    [[0, 0, '#F97316'], [1, 0, '#14B8A6'], [0, 1, '#E11D48'], [1, 1, '#22C55E']].forEach(([a, b, c]) => {
      const g = rbox(U * .88, U * .88, .09, .03); g.rotateX(-Math.PI / 2);
      put(g, glossy({ color: lin(c) }), (a - .5) * U, .045, (b - .5) * U);
    });
    /* Bola emas + cahaya */
    orb = put(new THREE.SphereGeometry(.17, 48, 24), new THREE.MeshPhysicalMaterial({ color: lin('#FACC15'), emissive: lin('#F59E0B'), emissiveIntensity: .55, roughness: .15, clearcoat: 1 }), 0, .4, 0);
    const gc = document.createElement('canvas'); gc.width = gc.height = 128; const gx = gc.getContext('2d');
    const rg = gx.createRadialGradient(64, 64, 0, 64, 64, 64); rg.addColorStop(0, 'rgba(253,224,71,.85)'); rg.addColorStop(.35, 'rgba(250,204,21,.35)'); rg.addColorStop(1, 'rgba(250,204,21,0)');
    gx.fillStyle = rg; gx.fillRect(0, 0, 128, 128);
    glow = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(gc), transparent: true, depthWrite: false }));
    glow.scale.setScalar(1.3); room.add(glow);
    const warm = new THREE.PointLight(0xFACC15, .9, 2.6, 2); orb.add(warm);
    room.position.set(.05, -.3, 0);
  }

  /* Partikel */
  const pts = new THREE.BufferGeometry(), N = 140, arr = new Float32Array(N * 3), cols = new Float32Array(N * 3);
  const pal = ['#F97316', '#14B8A6', '#B3152F', '#3FA34D', '#F5D10C'].map((c) => new THREE.Color(c));
  for (let k = 0; k < N; k++) {
    const r = 3 + Math.random() * 3, a = Math.random() * Math.PI * 2;
    arr.set([Math.cos(a) * r, (Math.random() - .5) * 4, Math.sin(a) * r], k * 3);
    const c = pal[k % pal.length]; cols.set([c.r, c.g, c.b], k * 3);
  }
  pts.setAttribute('position', new THREE.BufferAttribute(arr, 3)); pts.setAttribute('color', new THREE.BufferAttribute(cols, 3));
  const dots = new THREE.Points(pts, new THREE.PointsMaterial({ size: .06, vertexColors: true, transparent: true, opacity: .7 }));
  group.add(dots);

  /* Interaksi */
  let rot = 0, vel = .004, target = null, drag = false, lx = 0, moved = 0, hover = null, scrollP = 0, visible = true;
  const mouse = new THREE.Vector2(9, 9), ray = new THREE.Raycaster();
  const resize = () => { const w = box.clientWidth, h = box.clientHeight; renderer.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); };
  resize(); new ResizeObserver(resize).observe(box);
  const setMouse = (e) => { const r = box.getBoundingClientRect(); mouse.set((e.clientX - r.left) / r.width * 2 - 1, -(e.clientY - r.top) / r.height * 2 + 1); };
  const hit = () => { ray.setFromCamera(mouse, cam); const h = ray.intersectObjects(tiles, true)[0]; let o = h && h.object; while (o && o.userData.i === undefined) o = o.parent; return o; };
  box.addEventListener('pointerdown', (e) => { drag = true; lx = e.clientX; moved = 0; target = null; if (e.pointerType !== 'touch') box.setPointerCapture(e.pointerId); });
  box.addEventListener('pointermove', (e) => {
    setMouse(e);
    if (drag) { const dx = e.clientX - lx; lx = e.clientX; moved += Math.abs(dx); vel = dx * .006; rot += vel; }
  });
  const up = (e) => {
    if (!drag) return; drag = false;
    if (moved < 6) { setMouse(e); const o = hit(); if (o) gotoProduct(o.userData.i); }
  };
  box.addEventListener('pointerup', up); box.addEventListener('pointercancel', () => { drag = false; });
  box.addEventListener('pointerleave', () => mouse.set(9, 9));
  new IntersectionObserver((es) => { visible = es[0].isIntersecting; }).observe(box);
  if (hasGS) ScrollTrigger.create({ trigger: 'header', start: 'top top', end: 'bottom top', scrub: true, onUpdate: (s) => { scrollP = s.progress; } });

  const step = Math.PI * 2 / P.length;
  const clock = new THREE.Clock();
  const tick = () => {
    requestAnimationFrame(tick);
    if (!visible) return;
    const t = clock.getElapsedTime();
    if (!drag) {
      if (target !== null) { const d = Math.atan2(Math.sin(target - rot), Math.cos(target - rot)); rot += d * .06; if (Math.abs(d) < .002) target = null; vel = 0; }
      else { vel += (.004 - vel) * .02; rot += reduce ? 0 : vel; }
    }
    const R = 2.9 + scrollP * .4;
    tiles.forEach((g, i) => {
      const a = rot + i * step;
      g.position.set(Math.sin(a) * R, Math.sin(t * 1.2 + i * 1.6) * .18 - .3, Math.cos(a) * R);
      g.rotation.y = Math.sin(a) * .45 + Math.sin(t * .6 + i) * .12;
      g.rotation.x = Math.sin(t * .8 + i) * .08;
      const s = g === hover ? 1.14 : 1; g.scale.lerp(new THREE.Vector3(s, s, s), .15);
    });
    hub.position.y = 1.75 + Math.sin(t * 1.4) * .14 + scrollP * 1.2;
    hub.rotation.y = Math.sin(t * .5) * .18 + mouse.x * .25 * (mouse.x < 5);
    hub.rotation.x = Math.sin(t * .7) * .04;
    if (orb) { orb.position.y = .55 + Math.sin(t * 2) * .08; glow.position.copy(orb.position); }
    dots.rotation.y = -t * .03;
    group.rotation.x = scrollP * .35;
    if (fine && !drag) { const o = mouse.x < 5 ? hit() : null; hover = o; box.style.cursor = o ? 'pointer' : 'grab'; }
    renderer.render(scene, cam);
  };
  tick();
  gl = { focus: (i) => { target = -i * step; } };
  return ready;
}

/* ---------- Pemuat 3D ----------
   Three.js besar, jadi tidak ikut memuat halaman; gambar diam dari adegan yang sama (img/ruangms-3d.webp) tampil lebih dulu.
   Dimuat sendiri setelah JEDA, asal ada kartu grafis dan mode hemat data mati.
   Layar lebar: lebih cepat kalau pengunjung mulai bergerak (kursor, gulir, tombol).
   Tanpa kartu grafis: dimuat kalau areanya diklik.
   adaGPU() jangan dipanggil saat halaman dimuat: tanpa kartu grafis, pemeriksaannya sendiri makan beberapa detik. */
const adaGPU = () => {
  try {
    const g = document.createElement('canvas').getContext('webgl', { failIfMajorPerformanceCaveat: true });
    if (!g) return false;
    const i = g.getExtension('WEBGL_debug_renderer_info');
    const nama = String(g.getParameter(i ? i.UNMASKED_RENDERER_WEBGL : g.RENDERER));
    const x = g.getExtension('WEBGL_lose_context'); if (x) x.loseContext();
    return !/swiftshader|llvmpipe|software|basic render/i.test(nama);
  } catch (e) { return false; }
};
let gl3d = null;
const muat3D = () => gl3d || (gl3d = new Promise((ok, gagal) => {
  const s = document.createElement('script');
  s.src = 'vendor/three.min.js'; s.onload = ok; s.onerror = gagal; document.head.append(s);
}).then(initGL).then(() => {
  if (!gl) return;
  html.classList.add('gl3d'); $('glhint').textContent = fine ? 'Seret untuk memutar, klik logo untuk detail' : 'Geser untuk memutar, ketuk logo untuk detail';
}).catch(() => { $('glhint').textContent = ''; }));
if (reduce) $('glhint').textContent = '';
else {
  const lebar = fine && matchMedia('(min-width: 901px)').matches;
  if (!lebar) $('glhint').textContent = 'Ketuk untuk memutar';
  $('gl').addEventListener('click', () => { if (!gl3d) $('glhint').textContent = 'Memuat 3D…'; muat3D(); }, { once: true });
  /* Berputar sendiri setelah JEDA; di layar lebar lebih cepat kalau pengunjung sudah bergerak */
  const JEDA = 3000;
  const tanda = lebar ? ['pointermove', 'wheel', 'scroll', 'keydown'] : [];
  let sudah = false;
  const mulai = () => {
    if (sudah) return; sudah = true;
    tanda.forEach((t) => removeEventListener(t, mulai));
    (window.requestIdleCallback || setTimeout)(() => { if (!gl3d && adaGPU()) muat3D(); });
  };
  tanda.forEach((t) => addEventListener(t, mulai, { passive: true }));
  const hemat = navigator.connection && navigator.connection.saveData;
  const hitung = () => { if (!hemat) setTimeout(mulai, JEDA); };
  if (document.readyState === 'complete') hitung(); else addEventListener('load', hitung);
}
addEventListener('load', () => hasGS && ScrollTrigger.refresh());
if (document.fonts) document.fonts.ready.then(() => hasGS && ScrollTrigger.refresh());
})();
