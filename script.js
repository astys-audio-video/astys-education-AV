'use strict';

// ==========================================================================
// DOM References & Presentation State
// ==========================================================================

const slides = [...document.querySelectorAll('.slide')];
const progress = document.getElementById('reading-progress');
const controls = document.getElementById('deck-controls');
const picker = document.getElementById('slide-picker');
const prev = document.getElementById('prev');
const next = document.getElementById('next');

let current = 0;
let presenting = false;

// Populate the slide dropdown picker using each section's data-label
slides.forEach((slide, i) => {
  const option = document.createElement('option');
  option.value = i;
  option.textContent = slide.dataset.label;
  picker.appendChild(option);
});

// ==========================================================================
// Scroll Progress (Standard Scrolling Mode)
// ==========================================================================

function scrollProgress() {
  if (!presenting) {
    const top = window.scrollY;
    const max = document.documentElement.scrollHeight - innerHeight;
    progress.style.width = max > 0 ? Math.min(100, (top / max) * 100) + '%' : '0%';
  }
}

window.addEventListener('scroll', scrollProgress, { passive: true });

// ==========================================================================
// Presentation Deck Controls
// ==========================================================================

function show(i) {
  current = Math.max(0, Math.min(slides.length - 1, i));

  slides.forEach((s, n) => s.classList.toggle('active', n === current));
  picker.value = String(current);
  document.getElementById('slide-counter').textContent = (current + 1) + ' / ' + slides.length;
  prev.disabled = current === 0;
  next.disabled = current === slides.length - 1;
  progress.style.width = ((current + 1) / slides.length) * 100 + '%';

  window.scrollTo({ top: 0, behavior: 'instant' });
}

function start() {
  if (presenting) return;

  // Start on whichever slide currently spans 45% down the viewport
  const centered = slides.findIndex((s) => {
    const r = s.getBoundingClientRect();
    return r.top <= innerHeight * 0.45 && r.bottom > innerHeight * 0.45;
  });

  presenting = true;
  document.body.classList.add('presenting');
  controls.hidden = false;
  show(Math.max(0, centered));
  next.focus({ preventScroll: true });
}

function exit() {
  presenting = false;
  document.body.classList.remove('presenting');
  slides.forEach((s) => s.classList.remove('active'));
  controls.hidden = true;

  if (document.fullscreenElement) {
    document.exitFullscreen().catch(() => {});
  }

  slides[current].scrollIntoView({ behavior: 'instant' });
  scrollProgress();
  document.getElementById('start-presentation').focus({ preventScroll: true });
}

// ==========================================================================
// Event Listeners
// ==========================================================================

document.getElementById('start-presentation').addEventListener('click', start);
document.getElementById('hero-present').addEventListener('click', start);
document.getElementById('exit-presentation').addEventListener('click', exit);

prev.addEventListener('click', () => show(current - 1));
next.addEventListener('click', () => show(current + 1));
picker.addEventListener('change', () => show(Number(picker.value)));

document.getElementById('full-screen').addEventListener('click', () => {
  if (document.fullscreenElement) {
    document.exitFullscreen().catch(() => {});
  } else if (document.documentElement.requestFullscreen) {
    document.documentElement.requestFullscreen().catch(() => {});
  }
});

// Keyboard navigation while in presentation mode
document.addEventListener('keydown', (e) => {
  if (!presenting || /INPUT|SELECT|TEXTAREA/.test(e.target.tagName)) return;

  if (e.key === 'Escape') {
    exit();
  } else if (['ArrowRight', 'PageDown'].includes(e.key)) {
    e.preventDefault();
    show(current + 1);
  } else if (['ArrowLeft', 'PageUp'].includes(e.key)) {
    e.preventDefault();
    show(current - 1);
  } else if (e.key === 'Home') {
    e.preventDefault();
    show(0);
  } else if (e.key === 'End') {
    e.preventDefault();
    show(slides.length - 1);
  }
});

// Intercept in-page anchor links so they switch slides during presentation mode
document.querySelectorAll('a[href^="#"]').forEach((a) => {
  a.addEventListener('click', (e) => {
    if (presenting) {
      const n = slides.findIndex((s) => '#' + s.id === a.getAttribute('href'));
      if (n >= 0) {
        e.preventDefault();
        show(n);
      }
    }
  });
});

// Build and open a pre-filled WhatsApp enquiry message on form submit
document.getElementById('enquiry-form').addEventListener('submit', (e) => {
  e.preventDefault();

  const name = document.getElementById('institution').value.trim();
  const interest = document.getElementById('interest').value;
  const details = document.getElementById('details').value.trim();

  const text =
    'Hello Astys, I would like to discuss an AV site assessment.\n' +
    'Institution: ' + name + '\n' +
    'Area of interest: ' + interest +
    (details ? '\nRequirement: ' + details : '');

  window.open(
    'https://wa.me/919005460078?text=' + encodeURIComponent(text),
    '_blank',
    'noopener,noreferrer'
  );
});

// Hide fullscreen toggle if unsupported and initialize the progress bar
if (!document.documentElement.requestFullscreen) {
  document.getElementById('full-screen').hidden = true;
}
scrollProgress();
