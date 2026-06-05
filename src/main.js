import './style.css';

// ─── Mobile Menu ───
const hamburger = document.getElementById('nav-hamburger');
const navMenu = document.getElementById('nav-menu');

hamburger?.addEventListener('click', () => {
  navMenu?.classList.toggle('open');
});

document.querySelectorAll('.nav-link').forEach(link => {
  link.addEventListener('click', () => {
    navMenu?.classList.remove('open');
  });
});

// ─── Navbar appearance on scroll ───
const navbar = document.getElementById('navbar');
window.addEventListener('scroll', () => {
  if (window.scrollY > 50) {
    navbar.style.background = 'rgba(250, 246, 240, 0.97)';
    navbar.style.boxShadow = '0 2px 18px rgba(28, 25, 23, 0.06)';
  } else {
    navbar.style.background = 'rgba(250, 246, 240, 0.9)';
    navbar.style.boxShadow = 'none';
  }
}, { passive: true });

// ─── Intersection Observer for Animations ───
const observerOptions = {
  threshold: 0.1,
  rootMargin: '0px 0px -50px 0px'
};

const animObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add('show');
      animObserver.unobserve(entry.target);
    }
  });
}, observerOptions);

// Observe elements with "anim" class
document.querySelectorAll('.anim').forEach(el => {
  animObserver.observe(el);
});

// ─── Staggered Delays for Skill Pills ───
document.querySelectorAll('.skill-list').forEach(list => {
  Array.from(list.children).forEach((item, i) => {
    item.style.transitionDelay = `${i * 60}ms`;
  });
});

// ─── Contact Form Handling ───
const form = document.getElementById('contact-form');
form?.addEventListener('submit', (e) => {
  e.preventDefault();
  const btn = form.querySelector('.btn');
  if (!btn) return;

  const originalContent = btn.innerHTML;
  btn.innerHTML = '<span><i class="fas fa-check"></i> Sent!</span>';
  btn.style.background = '#b45f3c';
  btn.style.borderColor = '#b45f3c';

  setTimeout(() => {
    btn.innerHTML = originalContent;
    btn.style.background = '';
    btn.style.borderColor = '';
    form.reset();
  }, 3000);
});
