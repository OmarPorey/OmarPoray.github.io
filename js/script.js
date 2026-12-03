const menuButton = document.querySelector('.menu-toggle');
const nav = document.querySelector('.main-nav');

if (menuButton && nav) {
  menuButton.addEventListener('click', () => {
    const isOpen = nav.classList.toggle('is-open');
    menuButton.setAttribute('aria-expanded', String(isOpen));
    menuButton.setAttribute('aria-label', isOpen ? 'Close navigation' : 'Open navigation');
  });
  nav.querySelectorAll('a').forEach(link => link.addEventListener('click', () => {
    nav.classList.remove('is-open');
    menuButton.setAttribute('aria-expanded', 'false');
  }));
}

const carousel = document.querySelector('.video-carousel');
const cards = [...document.querySelectorAll('.video-card')];
const videos = cards.map(card => card.querySelector('video'));
const prevButton = document.querySelector('.carousel-arrow.prev');
const nextButton = document.querySelector('.carousel-arrow.next');
let activeIndex = 0;
let wheelLock = false;
let startX = 0;
let startY = 0;
let dragging = false;

function wrap(index) { return (index + cards.length) % cards.length; }
function renderCarousel() {
  cards.forEach((card, index) => {
    const delta = (index - activeIndex + cards.length) % cards.length;
    card.className = 'video-card';
    if (delta === 0) card.classList.add('is-active');
    else if (delta === 1) card.classList.add('is-next');
    else if (delta === cards.length - 1) card.classList.add('is-prev');
    else if (delta === 2) card.classList.add('is-far-next');
    else if (delta === cards.length - 2) card.classList.add('is-far-prev');
    if (delta !== 0) { videos[index].pause(); }
  });
  const current = videos[activeIndex];
  current.muted = true;
  const playPromise = current.play();
  if (playPromise && typeof playPromise.catch === 'function') playPromise.catch(() => {});
}
function go(step) {
  activeIndex = wrap(activeIndex + step);
  renderCarousel();
}
prevButton?.addEventListener('click', () => go(-1));
nextButton?.addEventListener('click', () => go(1));
cards.forEach((card, index) => card.addEventListener('click', () => {
  if (index === activeIndex) {
    const video = videos[index];
    if (video.paused) video.play().catch(() => {});
    else video.pause();
  } else {
    const forward = (index - activeIndex + cards.length) % cards.length;
    go(forward <= cards.length / 2 ? forward : forward - cards.length);
  }
}));
carousel?.addEventListener('wheel', event => {
  if (Math.abs(event.deltaY) < 8 && Math.abs(event.deltaX) < 8) return;
  event.preventDefault();
  if (wheelLock) return;
  wheelLock = true;
  go((event.deltaY + event.deltaX) > 0 ? 1 : -1);
  setTimeout(() => { wheelLock = false; }, 650);
}, { passive: false });
carousel?.addEventListener('keydown', event => {
  if (event.key === 'ArrowRight') { event.preventDefault(); go(1); }
  if (event.key === 'ArrowLeft') { event.preventDefault(); go(-1); }
});
carousel?.addEventListener('pointerdown', event => {
  startX = event.clientX; startY = event.clientY; dragging = true;
  carousel.classList.add('is-dragging');
});
window.addEventListener('pointerup', event => {
  if (!dragging) return;
  dragging = false; carousel?.classList.remove('is-dragging');
  const dx = event.clientX - startX;
  const dy = event.clientY - startY;
  if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy)) go(dx < 0 ? 1 : -1);
});
carousel?.addEventListener('pointercancel', () => { dragging = false; carousel.classList.remove('is-dragging'); });
const year = document.getElementById('year');
if (year) year.textContent = new Date().getFullYear();
renderCarousel();
