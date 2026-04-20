/* ─── Mobile nav ──────────────────────────────────────────────── */
const hamburger = document.querySelector('.nav-hamburger');
const mobileMenu = document.getElementById('mobile-menu');

hamburger?.addEventListener('click', () => {
  const isOpen = hamburger.getAttribute('aria-expanded') === 'true';
  hamburger.setAttribute('aria-expanded', String(!isOpen));
  if (isOpen) {
    mobileMenu.hidden = true;
  } else {
    mobileMenu.hidden = false;
    mobileMenu.querySelector('a')?.focus();
  }
});

// Close mobile menu when a link is clicked
mobileMenu?.querySelectorAll('a').forEach(link => {
  link.addEventListener('click', () => {
    mobileMenu.hidden = true;
    hamburger?.setAttribute('aria-expanded', 'false');
  });
});

// Close mobile menu on outside click
document.addEventListener('click', e => {
  if (!hamburger?.contains(e.target) && !mobileMenu?.contains(e.target)) {
    mobileMenu && (mobileMenu.hidden = true);
    hamburger?.setAttribute('aria-expanded', 'false');
  }
});

/* ─── Lightbox ─────────────────────────────────────────────────── */
const lightbox         = document.getElementById('lightbox');
const lightboxBackdrop = document.getElementById('lightbox-backdrop');
const lightboxImg      = lightbox?.querySelector('.lightbox-img');
const lightboxCaption  = lightbox?.querySelector('.lightbox-caption');
const lightboxClose    = lightbox?.querySelector('.lightbox-close');
const lightboxPrev     = lightbox?.querySelector('.lightbox-prev');
const lightboxNext     = lightbox?.querySelector('.lightbox-next');

const galleryItems = Array.from(document.querySelectorAll('.gallery-img-wrap'));
let currentIndex = 0;
let lastFocused = null;

function openLightbox(index) {
  currentIndex = index;
  showSlide(index);
  lightbox.hidden = false;
  lightboxBackdrop.hidden = false;
  document.body.style.overflow = 'hidden';
  lightboxClose?.focus();
}

function closeLightbox() {
  lightbox.hidden = true;
  lightboxBackdrop.hidden = true;
  document.body.style.overflow = '';
  lastFocused?.focus();
}

function showSlide(index) {
  const wrap    = galleryItems[index];
  const img     = wrap.querySelector('.gallery-img');
  const caption = wrap.closest('figure')?.querySelector('.gallery-caption');
  if (lightboxImg) {
    lightboxImg.src = img.src;
    lightboxImg.alt = img.alt;
  }
  if (lightboxCaption) lightboxCaption.textContent = caption?.textContent || '';
}

galleryItems.forEach((wrap, i) => {
  wrap.addEventListener('click', () => {
    lastFocused = document.activeElement;
    openLightbox(i);
  });
  wrap.addEventListener('keydown', e => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      lastFocused = document.activeElement;
      openLightbox(i);
    }
  });
  wrap.setAttribute('tabindex', '0');
  wrap.setAttribute('role', 'button');
  wrap.setAttribute('aria-label', 'Open screenshot in viewer');
});

lightboxClose?.addEventListener('click', closeLightbox);
lightboxBackdrop?.addEventListener('click', closeLightbox);

lightboxPrev?.addEventListener('click', () => {
  currentIndex = (currentIndex - 1 + galleryItems.length) % galleryItems.length;
  showSlide(currentIndex);
});

lightboxNext?.addEventListener('click', () => {
  currentIndex = (currentIndex + 1) % galleryItems.length;
  showSlide(currentIndex);
});

document.addEventListener('keydown', e => {
  if (lightbox?.hidden === false) {
    if (e.key === 'Escape') closeLightbox();
    if (e.key === 'ArrowLeft')  { currentIndex = (currentIndex - 1 + galleryItems.length) % galleryItems.length; showSlide(currentIndex); }
    if (e.key === 'ArrowRight') { currentIndex = (currentIndex + 1) % galleryItems.length; showSlide(currentIndex); }
  }
});

/* Focus trap inside lightbox */
lightbox?.addEventListener('keydown', e => {
  if (e.key !== 'Tab') return;
  const focusable = Array.from(lightbox.querySelectorAll('button, [href], [tabindex]:not([tabindex="-1"])'));
  const first = focusable[0];
  const last  = focusable[focusable.length - 1];
  if (e.shiftKey) {
    if (document.activeElement === first) { e.preventDefault(); last.focus(); }
  } else {
    if (document.activeElement === last)  { e.preventDefault(); first.focus(); }
  }
});

/* ─── Smooth scroll nav offset ────────────────────────────────── */
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
  anchor.addEventListener('click', e => {
    const target = document.querySelector(anchor.getAttribute('href'));
    if (!target) return;
    e.preventDefault();
    const navH = document.querySelector('.nav-wrapper')?.offsetHeight || 64;
    const top  = target.getBoundingClientRect().top + window.scrollY - navH - 16;
    window.scrollTo({ top, behavior: 'smooth' });
  });
});

/* ─── Intersection observer — fade-in on scroll ───────────────── */
const observer = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add('is-visible');
      observer.unobserve(entry.target);
    }
  });
}, { threshold: 0.1 });

document.querySelectorAll(
  '.feature-row, .highlight-card, .access-card, .pillar-card, .gallery-item, .pain-card'
).forEach(el => {
  el.classList.add('fade-in');
  observer.observe(el);
});

/* ─── Inject fade-in CSS dynamically ─────────────────────────── */
const fadeStyle = document.createElement('style');
fadeStyle.textContent = `
  .fade-in { opacity: 0; transform: translateY(24px); transition: opacity .5s ease, transform .5s ease; }
  .fade-in.is-visible { opacity: 1; transform: translateY(0); }
  @media (prefers-reduced-motion: reduce) { .fade-in, .fade-in.is-visible { opacity: 1; transform: none; transition: none; } }
`;
document.head.appendChild(fadeStyle);
