/* Halaman produk dan kebijakan privasi: tautan WhatsApp, navigasi, dan kemunculan saat digulir. */
(() => {
'use strict';
const $$ = (s) => [...document.querySelectorAll(s)];
const nav = document.getElementById('nav'), prog = document.getElementById('prog'), fab = document.getElementById('fab');
const nama = document.body.dataset.produk || 'RuangMS';
$$('[data-wa]').forEach((a) => { a.href = 'https://wa.me/6285648989767?text=' + encodeURIComponent(`Halo, saya ingin konsultasi tentang ${nama} untuk sekolah kami.`); });
document.getElementById('yr').textContent = new Date().getFullYear();


const toc = $$('.toc a').map((a) => [a, document.getElementById(a.hash.slice(1))]);
function gulir() {
  const y = scrollY, max = document.documentElement.scrollHeight - innerHeight;
  prog.style.setProperty('--p', Math.min(1, Math.max(0, y / (max || 1))));
  nav.classList.toggle('sc', y > 20);
  if (fab) fab.classList.toggle('show', y > innerHeight * .8 && y < max - 420);
  if (toc.length) {
    let on = toc[0][0];
    toc.forEach(([a, s]) => { if (s.getBoundingClientRect().top < 160) on = a; });
    if (y >= max - 4) on = toc[toc.length - 1][0];
    toc.forEach(([a]) => a.classList.toggle('on', a === on));
  }

}
addEventListener('scroll', gulir, { passive: true });
gulir();

/* Daftar isi: terbuka di layar lebar, terlipat di HP */
const daftar = document.querySelector('.toc');
if (daftar) { const mq = matchMedia('(min-width: 941px)'); const atur = () => { daftar.open = mq.matches; }; atur(); mq.addEventListener('change', atur); }

/* Menu HP tertutup saat mengetuk di luar atau menekan Esc */
const menu = document.querySelector('.menu');
document.addEventListener('click', (e) => { if (menu.open && !menu.contains(e.target)) menu.open = false; });
document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && menu.open) { menu.open = false; menu.querySelector('summary').focus(); } });

const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('on'); io.unobserve(e.target); } }), { threshold: .12 });
$$('.rv').forEach((el) => io.observe(el));
})();
