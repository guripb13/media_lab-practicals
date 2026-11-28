// Navigation becomes a menu on small screens.
const nav = document.querySelector('#main-nav');
const menu = document.querySelector('.menu-toggle');
function closeMenu() { nav.classList.remove('open'); menu.setAttribute('aria-expanded', 'false'); }
menu.addEventListener('click', () => { const open = nav.classList.toggle('open'); menu.setAttribute('aria-expanded', String(open)); });
nav.querySelectorAll('a').forEach(link => link.addEventListener('click', closeMenu));
document.addEventListener('click', event => { if (!event.target.closest('.header-inner')) closeMenu(); });
document.addEventListener('keydown', event => { if (event.key === 'Escape') closeMenu(); });
window.matchMedia('(max-width: 680px)').addEventListener('change', closeMenu);
const sections = [...document.querySelectorAll('main section[id]')];
function updateNav() {
  let id = 'discover';
  sections.forEach(section => { if (section.getBoundingClientRect().top <= 170) id = section.id; });
  nav.querySelectorAll('a').forEach(link => { if (link.hash === '#' + id) link.setAttribute('aria-current', 'location'); else link.removeAttribute('aria-current'); });
}
let waiting = false;
window.addEventListener('scroll', () => { if (!waiting) { requestAnimationFrame(() => { updateNav(); waiting = false; }); waiting = true; } }, { passive: true });
updateNav();

// Visitor-controlled photographic slideshow.
const cards = [...document.querySelectorAll('.monument-card')];
const slides = cards.map(card => ({ image: card.querySelector('img').getAttribute('src'), alt: card.querySelector('img').alt, title: card.querySelector('h3').textContent, place: card.querySelector('.card-topline span').textContent }));
let slideIndex = 0;
function showSlide(index) {
  slideIndex = (index + slides.length) % slides.length;
  const slide = slides[slideIndex];
  document.querySelector('#hero-image').src = slide.image;
  document.querySelector('#hero-image').alt = slide.alt;
  document.querySelector('#hero-monument').textContent = slide.title;
  document.querySelector('#hero-place').textContent = slide.place;
  document.querySelector('#slide-number').textContent = String(slideIndex + 1).padStart(2, '0');
}
document.querySelector('#previous-slide').addEventListener('click', () => showSlide(slideIndex - 1));
document.querySelector('#next-slide').addEventListener('click', () => showSlide(slideIndex + 1));

// Photo enlargement uses a native accessible dialog.
const dialog = document.querySelector('#photo-dialog');
cards.forEach(card => card.querySelector('.photo-button').addEventListener('click', () => {
  const photo = card.querySelector('img');
  const bigPhoto = document.querySelector('#dialog-image');
  bigPhoto.src = photo.src; bigPhoto.alt = photo.alt;
  document.querySelector('#dialog-title').textContent = card.querySelector('h3').textContent;
  document.querySelector('#dialog-place').textContent = card.querySelector('.card-topline span').textContent;
  document.querySelector('#dialog-description').textContent = card.querySelector('p').textContent;
  dialog.showModal(); document.body.classList.add('no-scroll');
}));
document.querySelector('.dialog-close').addEventListener('click', () => dialog.close());
dialog.addEventListener('close', () => document.body.classList.remove('no-scroll'));
dialog.addEventListener('click', event => { const b = dialog.getBoundingClientRect(); if (event.clientX < b.left || event.clientX > b.right || event.clientY < b.top || event.clientY > b.bottom) dialog.close(); });

// Keep audio/video playback under the visitor's control.
const audio = document.querySelector('#monument-audio');
const video = document.querySelector('#monument-video');
const audioPanel = document.querySelector('#audio-panel');
const status = document.querySelector('#audio-status');
audio.addEventListener('play', () => { video.pause(); audioPanel.classList.add('playing'); status.textContent = 'Now playing'; });
audio.addEventListener('pause', () => { audioPanel.classList.remove('playing'); status.textContent = audio.ended ? 'Listen again' : 'Paused'; });
audio.addEventListener('ended', () => { audioPanel.classList.remove('playing'); status.textContent = 'Listen again'; });
video.addEventListener('play', () => audio.pause());
[['audio', audio], ['video', video]].forEach(([type, player]) => {
  const showError = () => document.querySelector('#' + type + '-error').hidden = false;
  player.addEventListener('error', showError); player.querySelector('source').addEventListener('error', showError);
});
