const slides = [...document.querySelectorAll('[data-slide]')];
const title = document.querySelector('[data-current-title]');
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
let index = 0;
let timer;

const homeMenuToggle = document.querySelector('.hl-home-menu-toggle');
const homeNav = document.querySelector('.hl-home-header nav');
homeMenuToggle?.addEventListener('click', () => {
  const isOpen = homeNav?.classList.toggle('is-open') ?? false;
  homeMenuToggle.setAttribute('aria-expanded', String(isOpen));
});
homeNav?.querySelectorAll('a').forEach((link) => {
  link.addEventListener('click', () => {
    homeNav.classList.remove('is-open');
    homeMenuToggle?.setAttribute('aria-expanded', 'false');
  });
});

function showSlide(next) {
  if (!slides.length) return;
  index = (next + slides.length) % slides.length;
  slides.forEach((slide, i) => {
    const video = slide.querySelector('video');
    const active = i === index;
    slide.classList.toggle('is-active', active);
    if (!video) return;
    if (active) video.play().catch(() => {});
    else video.pause();
  });
  if (index === 0) {
    title.innerHTML = '<img class="hl-home-current-logo" src="assets/urinetown-logo-generated.png" alt="Urinetown, el musical" />';
  } else if (index === 1) {
    title.innerHTML = '<img class="hl-home-current-logo" src="assets/luciernagas-logo-generated.png" alt="La extraña desaparición de las luciérnagas" />';
      } else if (index === 2) {
        title.innerHTML = '<img class="hl-home-current-logo" src="assets/acpt-logo-generated.png" alt="Premios ACPT 2026" />';
      } else if (index === 3) {
        title.innerHTML = '<img class="hl-home-current-logo" src="assets/bluecatz-logo-generated.png" alt="Big Band Blue Catz &amp; Friends" />';
      } else if (index === 4) {
        title.innerHTML = '<img class="hl-home-current-logo" src="assets/lovesick-logo-generated.png" alt="LoveSick / CDMX" />';
  } else {
    title.textContent = slides[index].dataset.title || '';
  }
  window.clearTimeout(timer);
    if (!reduceMotion.matches) timer = window.setTimeout(() => showSlide(index + 1), 10000);
}

document.querySelector('[data-prev]')?.addEventListener('click', () => showSlide(index - 1));
document.querySelector('[data-next]')?.addEventListener('click', () => showSlide(index + 1));
showSlide(0);

function initNativeScrollScene() {
  const hero = document.querySelector('.hl-home');
  const stage = hero?.querySelector('.hl-home-stage');
  const reel = hero?.querySelector('.hl-home-reel');
  const copy = hero?.querySelector('.hl-home-copy');
  const controls = hero?.querySelector('.hl-home-controls');
  const header = hero?.querySelector('.hl-home-header');
  const follow = document.querySelector('.hl-home-follow');
  if (!hero || !stage || !reel || !copy || reduceMotion.matches || hero.dataset.scrollSceneInitialized) return;

  hero.dataset.scrollSceneInitialized = 'true';
  const startOffset = hero.offsetTop;
  let frame = 0;
  const update = () => {
    frame = 0;
    // The scene uses the actual distance occupied by the sticky hero. This
    // keeps the animation consistent on short laptops and mobile browsers
    // where the viewport height changes while the browser chrome appears.
    const travel = Math.max(hero.offsetHeight - window.innerHeight, 1);
    const rawProgress = Math.max(0, (window.scrollY - startOffset) / travel);
    const progress = Math.min(rawProgress, 1);
    const mediaScale = 1 + progress * .04;
    // As the hero becomes a card, let it settle slightly lower in the viewport.
    // It reaches its final position before the end of the scene, leaving the
    // card visually anchored just above the first section.
    const cardProgress = Math.min(Math.max((progress - .22) / .7, 0), 1);
    const cardDrop = cardProgress * Math.min(window.innerHeight * .25, 220);
    const copyScale = 1 + progress * .08;
    const endFade = Math.min(Math.max((progress - .72) / .28, 0), 1);
    reel.style.setProperty('--reveal-progress', progress.toFixed(4));
    reel.style.transform = `translate3d(0, ${cardDrop.toFixed(2)}px, 0) scale(${mediaScale})`;
    copy.style.transform = `translateY(${-progress * 24}px) scale(${copyScale})`;
    copy.style.opacity = String(1 - endFade);
    if (controls) {
      controls.style.transform = `translateX(-50%) translateY(${progress * 8}px)`;
      controls.style.opacity = String(1 - endFade);
      controls.style.pointerEvents = endFade > .98 ? 'none' : 'auto';
    }
    if (header) {
      header.style.transform = `translateY(${-progress * 12}px)`;
      header.style.opacity = String(1 - endFade);
    }
    if (follow) {
      follow.style.setProperty('--follow-enter', String(progress));
    }
  };
  const scheduleUpdate = () => {
    if (!frame) frame = window.requestAnimationFrame(update);
  };
  window.addEventListener('scroll', scheduleUpdate, { passive: true });
  window.addEventListener('resize', scheduleUpdate, { passive: true });
  update();
}

function initScrollScene() {
  initNativeScrollScene();
}

initScrollScene();
window.addEventListener('load', initScrollScene, { once: true });

const homeRevealItems = document.querySelectorAll('.hl-home-reveal, .hl-home-intro');
if ('IntersectionObserver' in window && homeRevealItems.length) {
  const revealObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add('is-visible');
      observer.unobserve(entry.target);
    });
  }, { threshold: 0.16, rootMargin: '0px 0px -8% 0px' });
  homeRevealItems.forEach((item) => revealObserver.observe(item));
} else {
  homeRevealItems.forEach((item) => item.classList.add('is-visible'));
}

const lightbox = document.querySelector('[data-lightbox]');
const lightboxImage = lightbox?.querySelector('[data-lightbox-image]');
const lightboxClose = lightbox?.querySelector('[data-lightbox-close]');
const closingImages = document.querySelectorAll('.hl-home-closing-image:not([aria-hidden="true"])');
const lightboxBackground = [document.querySelector('main'), document.querySelector('.hl-shared-footer')].filter(Boolean);
let lightboxTrigger = null;

function closeLightbox() {
  if (!lightbox) return;
  lightbox.hidden = true;
  document.body.classList.remove('is-lightbox-open');
  lightboxBackground.forEach((element) => { element.inert = false; });
  lightboxTrigger?.focus();
  lightboxTrigger = null;
}

closingImages.forEach((image) => {
  image.setAttribute('role', 'button');
  image.setAttribute('tabindex', '0');
  image.addEventListener('click', () => {
    if (!lightbox || !lightboxImage) return;
    lightboxTrigger = image;
    lightboxImage.src = image.currentSrc || image.src;
    lightboxImage.alt = image.alt || 'Imagen de HL Producciones';
    lightbox.hidden = false;
    document.body.classList.add('is-lightbox-open');
    lightboxBackground.forEach((element) => { element.inert = true; });
    lightboxClose?.focus();
  });
  image.addEventListener('keydown', (event) => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      image.click();
    }
  });
});

lightboxClose?.addEventListener('click', closeLightbox);
lightbox?.addEventListener('click', (event) => {
  if (event.target === lightbox) closeLightbox();
});
document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && lightbox && !lightbox.hidden) closeLightbox();
  if (event.key === 'Tab' && lightbox && !lightbox.hidden) {
    event.preventDefault();
    lightboxClose?.focus();
  }
});

document.querySelectorAll('[data-year]').forEach((year) => {
  year.textContent = String(new Date().getFullYear());
});
