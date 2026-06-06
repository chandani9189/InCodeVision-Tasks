/* â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•
   CHANDANI YADAV â€” PORTFOLIO  |  script.js
â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â• */

'use strict';

/* â”€â”€â”€ 1. CUSTOM CURSOR â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€ */
const cursor      = document.getElementById('cursor');
const cursorTrail = document.getElementById('cursorTrail');

let mouseX = 0, mouseY = 0;
let trailX = 0, trailY = 0;

document.addEventListener('mousemove', e => {
  mouseX = e.clientX;
  mouseY = e.clientY;
  cursor.style.left = mouseX + 'px';
  cursor.style.top  = mouseY + 'px';
});

(function animateTrail() {
  trailX += (mouseX - trailX) * 0.14;
  trailY += (mouseY - trailY) * 0.14;
  cursorTrail.style.left = trailX + 'px';
  cursorTrail.style.top  = trailY + 'px';
  requestAnimationFrame(animateTrail);
})();

// Scale cursor on hover over clickables
document.querySelectorAll('a, button, .tech-tag, .sk-pill, .pp, .proj-card').forEach(el => {
  el.addEventListener('mouseenter', () => {
    cursor.style.transform      = 'translate(-50%, -50%) scale(1.8)';
    cursorTrail.style.transform = 'translate(-50%, -50%) scale(0.6)';
    cursorTrail.style.opacity   = '0.7';
  });
  el.addEventListener('mouseleave', () => {
    cursor.style.transform      = 'translate(-50%, -50%) scale(1)';
    cursorTrail.style.transform = 'translate(-50%, -50%) scale(1)';
    cursorTrail.style.opacity   = '0.4';
  });
});


/* â”€â”€â”€ 2. NAVBAR SCROLL SHADOW â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€ */
const navbar = document.getElementById('navbar');
window.addEventListener('scroll', () => {
  navbar.classList.toggle('scrolled', window.scrollY > 20);
  updateActiveNav();
}, { passive: true });


/* â”€â”€â”€ 3. ACTIVE NAV LINK â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€ */
const sections  = document.querySelectorAll('section[id]');
const navLinks  = document.querySelectorAll('.nav-link');

navLinks.forEach(link => {
  link.addEventListener('click', () => {
    link.classList.add('is-clicked');
    window.setTimeout(() => link.classList.remove('is-clicked'), 280);
  });
});

function updateActiveNav() {
  const scrollY = window.scrollY + 100;
  let current = '';
  sections.forEach(sec => {
    if (scrollY >= sec.offsetTop) current = sec.id;
  });
  navLinks.forEach(link => {
    link.classList.toggle('active', link.getAttribute('href') === '#' + current);
  });
}
updateActiveNav();


/* â”€â”€â”€ 4. SCROLL REVEAL (IntersectionObserver) â”€â”€ */
const revealEls = document.querySelectorAll('[data-reveal]');

const revealObs = new IntersectionObserver((entries) => {
  entries.forEach((entry, i) => {
    if (!entry.isIntersecting) return;
    const el    = entry.target;
    const delay = parseFloat(el.dataset.delay || 0) * 100;
    setTimeout(() => el.classList.add('revealed'), delay);
    revealObs.unobserve(el);
  });
}, { threshold: 0.12 });

revealEls.forEach(el => revealObs.observe(el));

// Hero items: animate directly on load (not intersection)
document.querySelectorAll('#home [data-reveal]').forEach(el => {
  const delay = parseFloat(el.dataset.delay || 0) * 80 + 300;
  setTimeout(() => el.classList.add('revealed'), delay);
});


/* Contact form validation and submit */
const contactForm = document.getElementById('contactForm');
const formSuccess = document.getElementById('formSuccess');

contactForm.addEventListener('submit', e => {
  e.preventDefault();

  let isValid = true;
  contactForm.querySelectorAll('.form-group').forEach(group => {
    const field = group.querySelector('input, textarea');
    if (!field) return;
    const fieldValid = field.checkValidity();
    group.classList.toggle('has-error', !fieldValid);
    if (!fieldValid) isValid = false;
  });

  if (!isValid) {
    const firstInvalid = contactForm.querySelector(':invalid');
    if (firstInvalid) firstInvalid.focus();
    return;
  }

  const btn = contactForm.querySelector('.btn-send');
  btn.innerHTML = '<i class="ti ti-loader-2" style="animation:spin 0.8s linear infinite"></i> Sending...';
  btn.disabled = true;
  formSuccess.classList.remove('hidden');
  contactForm.submit();
});


/* â”€â”€â”€ 8. SMOOTH SCROLL (polyfill fallback) â”€â”€ */
document.querySelectorAll('a[href^="#"]').forEach(a => {
  a.addEventListener('click', e => {
    const id  = a.getAttribute('href');
    const target = document.querySelector(id);
    if (!target) return;
    e.preventDefault();
    const top = target.getBoundingClientRect().top + window.scrollY - 64;
    window.scrollTo({ top, behavior: 'smooth' });
  });
});


/* â”€â”€â”€ 9. SKILL PILL TILT EFFECT â”€â”€â”€â”€â”€â”€â”€â”€â”€ */
document.querySelectorAll('.proj-card').forEach(card => {
  card.addEventListener('mousemove', e => {
    const rect  = card.getBoundingClientRect();
    const cx    = rect.left + rect.width  / 2;
    const cy    = rect.top  + rect.height / 2;
    const dx    = (e.clientX - cx) / (rect.width  / 2);
    const dy    = (e.clientY - cy) / (rect.height / 2);
    card.style.transform = `translateY(-8px) rotateX(${-dy * 4}deg) rotateY(${dx * 4}deg)`;
  });
  card.addEventListener('mouseleave', () => {
    card.style.transform = '';
    card.style.transition = 'transform 0.4s cubic-bezier(.4,0,.2,1), box-shadow 0.3s';
  });
  card.addEventListener('mouseenter', () => {
    card.style.transition = 'transform 0.1s, box-shadow 0.3s';
  });
});


/* â”€â”€â”€ 10. INJECT KEYFRAMES â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€ */
const style = document.createElement('style');
style.textContent = `
  @keyframes photoIn {
    from { opacity:0; transform:scale(0.88); }
    to   { opacity:1; transform:scale(1); }
  }
  @keyframes spin {
    to { transform: rotate(360deg); }
  }
`;
document.head.appendChild(style);
