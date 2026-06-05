import './style.css';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';
import Lenis from 'lenis';

gsap.registerPlugin(ScrollTrigger, SplitText);

/* ═══════════════ Lenis smooth scroll ═══════════════ */
const lenis = new Lenis();
lenis.stop(); // locked until the loader is clicked

lenis.on('scroll', ScrollTrigger.update);
gsap.ticker.add((time) => {
  lenis.raf(time * 1000);
});
gsap.ticker.lagSmoothing(0);

/* ═══════════════ Custom cursor (lerp follow) ═══════════════ */
const cursor = document.getElementById('cursor');
if (cursor && window.matchMedia('(pointer: fine)').matches) {
  const mouse = { x: -100, y: -100 };
  const pos = { x: -100, y: -100 };

  document.addEventListener('mousemove', (e) => {
    mouse.x = e.clientX;
    mouse.y = e.clientY;
  });

  (function follow() {
    const ease = 6; // same lerp factor as the reference
    pos.x += (mouse.x - pos.x) / ease;
    pos.y += (mouse.y - pos.y) / ease;
    gsap.to(cursor, { x: pos.x, y: pos.y, duration: 0.1 });
    requestAnimationFrame(follow);
  })();

  // grow on interactive elements, hide on data-cursor="disable"
  document.querySelectorAll('a, button').forEach((el) => {
    el.addEventListener('mouseover', () => {
      if (el.dataset.cursor === 'disable') cursor.classList.add('cursor-disable');
      else cursor.classList.add('cursor-hover');
    });
    el.addEventListener('mouseout', () => {
      cursor.classList.remove('cursor-disable', 'cursor-hover');
    });
  });
}

/* ═══════════════ Loading screen (click to enter) ═══════════════ */
const loadingScreen = document.getElementById('loading-screen');
const loadingWrap = document.getElementById('loading-wrap');
const loadingButton = document.getElementById('loading-button');

// purple glow follows the mouse inside the pill (reference --mouse-x/--mouse-y)
loadingWrap?.addEventListener('mousemove', (e) => {
  const r = loadingWrap.getBoundingClientRect();
  loadingWrap.style.setProperty('--mouse-x', `${e.clientX - r.left}px`);
  loadingWrap.style.setProperty('--mouse-y', `${e.clientY - r.top}px`);
});

let entered = false;
loadingButton?.addEventListener('click', () => {
  if (entered) return;
  entered = true;

  loadingWrap.classList.add('loading-clicked');
  loadingScreen.classList.add('loader-out');

  // wait for the pill to swallow the screen, then reveal the site
  setTimeout(() => {
    loadingScreen.style.display = 'none';
    initialFX();
  }, 900);
});

/* ═══════════════ initialFX — hero entrance (exact reference recipe) ═══════════════ */
function initialFX() {
  document.body.style.overflowY = 'auto';
  lenis.start();
  document.getElementsByTagName('main')[0].classList.add('main-active');

  // settle the body on the light base after the black pill wipe
  gsap.to('body', { backgroundColor: '#eae5ec', duration: 0.5, delay: 0.1 });

  // char-split blur reveal on the intro text
  const introSplit = new SplitText(
    ['.landing-intro h2', '.landing-intro h1', '.landing-info h3'],
    { type: 'chars,lines', linesClass: 'split-line' }
  );
  gsap.fromTo(
    introSplit.chars,
    { opacity: 0, y: 80, filter: 'blur(5px)' },
    {
      opacity: 1,
      y: 0,
      filter: 'blur(0px)',
      duration: 1.2,
      ease: 'power3.inOut',
      stagger: 0.025,
      delay: 0.3,
    }
  );

  // nav, meta, buttons, portrait fade in
  gsap.fromTo(
    '.nav-fade',
    { opacity: 0 },
    { opacity: 1, duration: 1.2, ease: 'power1.inOut', delay: 0.8 }
  );

  // infinite rotating role text (reference's paired-SplitText loop)
  const rotA = new SplitText('.landing-h2-1', { type: 'chars,lines', linesClass: 'split-line' });
  const rotB = new SplitText('.landing-h2-2', { type: 'chars,lines', linesClass: 'split-line' });

  gsap.fromTo(
    rotA.chars,
    { opacity: 0, y: 80, filter: 'blur(5px)' },
    {
      opacity: 1, y: 0, filter: 'blur(0px)',
      duration: 1.2, ease: 'power3.inOut', stagger: 0.025, delay: 0.3,
    }
  );
  gsap.set(rotB.chars, { opacity: 1, y: 80 });

  gsap.timeline({ repeat: -1, repeatDelay: 1, delay: 2 })
    .fromTo(rotB.chars, { opacity: 0, y: 80 }, { opacity: 1, y: 0, duration: 1.2, ease: 'power3.inOut', stagger: 0.1, delay: 4 }, 0)
    .fromTo(rotA.chars, { y: 80 }, { y: 0, duration: 1.2, ease: 'power3.inOut', stagger: 0.1, delay: 9 }, 1)
    .fromTo(rotA.chars, { y: 0 }, { y: -80, duration: 1.2, ease: 'power3.inOut', stagger: 0.1, delay: 4 }, 0)
    .to(rotB.chars, { y: -80, duration: 1.2, ease: 'power3.inOut', stagger: 0.1, delay: 9 }, 1);

  setScrollAnimations();
}

/* ═══════════════ Scroll-triggered animations ═══════════════ */
function setScrollAnimations() {
  // section titles: char-split rise (reference's per-section reveal)
  document.querySelectorAll('.split-reveal').forEach((el) => {
    const split = new SplitText(el, { type: 'chars,lines', linesClass: 'split-line' });
    gsap.fromTo(
      split.chars,
      { autoAlpha: 0, y: 80 },
      {
        autoAlpha: 1,
        y: 0,
        duration: 1,
        ease: 'power3.out',
        stagger: 0.02,
        scrollTrigger: {
          trigger: el,
          start: 'top 85%',
          toggleActions: 'play none none none',
        },
      }
    );
  });

  // generic fade-up groups
  document.querySelectorAll('.anim').forEach((el) => {
    gsap.fromTo(
      el,
      { autoAlpha: 0, y: 60 },
      {
        autoAlpha: 1,
        y: 0,
        duration: 0.9,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: el,
          start: 'top 85%',
          toggleActions: 'play none none none',
        },
      }
    );
  });

  // tech stack pyramid: title + tiles pop in with stagger
  gsap.fromTo(
    '.techstack-content h2',
    { autoAlpha: 0, y: 60 },
    {
      autoAlpha: 1, y: 0, duration: 0.9, ease: 'power3.out',
      scrollTrigger: { trigger: '.techstack-new', start: 'top 70%', toggleActions: 'play none none none' },
    }
  );
  gsap.fromTo(
    '.techstack-item',
    { autoAlpha: 0, y: 40, scale: 0.8 },
    {
      autoAlpha: 1, y: 0, scale: 1, duration: 0.6, ease: 'power3.out', stagger: 0.04,
      scrollTrigger: { trigger: '.techstack-pyramid', start: 'top 80%', toggleActions: 'play none none none' },
    }
  );

  // contact section (reference's contact timeline)
  const contactTl = gsap.timeline({
    scrollTrigger: {
      trigger: '.contact-section',
      start: 'top 80%',
      end: 'bottom center',
      toggleActions: 'play none none none',
    },
  });
  contactTl
    .fromTo('.contact-section h3', { opacity: 0, y: 50 }, { opacity: 1, y: 0, duration: 0.8, ease: 'power3.out' })
    .fromTo('.contact-box', { opacity: 0, y: 50 }, { opacity: 1, y: 0, duration: 0.6, stagger: 0.15, ease: 'power3.out' }, '<0.2');

  // ── horizontal-scroll projects (reference's pinned work section) ──
  ScrollTrigger.matchMedia({
    '(min-width: 900px)': function () {
      const workFlex = document.getElementById('work-flex');
      if (!workFlex) return;

      const getDistance = () =>
        Math.max(0, workFlex.scrollWidth - document.documentElement.clientWidth);

      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: '.work-section',
          start: 'top top',
          end: () => `+=${getDistance()}`,
          scrub: 1,
          pin: true,
          pinSpacing: true,
          anticipatePin: 1,
          id: 'work',
          invalidateOnRefresh: true,
        },
      });
      tl.to('.work-flex', { x: () => -getDistance(), ease: 'none' });

      return () => {
        tl.kill();
        ScrollTrigger.getById('work')?.kill();
      };
    },
  });

  ScrollTrigger.refresh();
}

/* ═══════════════ Tech stack: click one → only it shows color ═══════════════ */
const techItems = document.querySelectorAll('.techstack-item');
techItems.forEach((item) => {
  item.addEventListener('click', () => {
    const wasActive = item.classList.contains('active');
    techItems.forEach((i) => i.classList.remove('active'));
    if (!wasActive) item.classList.add('active');
  });
});

/* ═══════════════ Mobile menu ═══════════════ */
const hamburger = document.getElementById('nav-hamburger');
const navMenu = document.getElementById('nav-menu');

hamburger?.addEventListener('click', () => {
  navMenu?.classList.toggle('open');
});

document.querySelectorAll('.nav-link').forEach((link) => {
  link.addEventListener('click', () => {
    navMenu?.classList.remove('open');
  });
});

/* anchor links scroll via Lenis for the smooth glide */
document.querySelectorAll('a[href^="#"]').forEach((a) => {
  a.addEventListener('click', (e) => {
    const id = a.getAttribute('href');
    if (id && id.length > 1) {
      e.preventDefault();
      lenis.scrollTo(id, { offset: -80 });
    }
  });
});

/* ═══════════════ Navbar on scroll ═══════════════ */
const navbar = document.getElementById('navbar');
window.addEventListener(
  'scroll',
  () => {
    if (window.scrollY > 50) {
      navbar.style.background = 'rgba(234, 229, 236, 0.92)';
    } else {
      navbar.style.background = 'rgba(234, 229, 236, 0.65)';
    }
  },
  { passive: true }
);

/* ═══════════════ Contact form ═══════════════ */
const form = document.getElementById('contact-form');
form?.addEventListener('submit', (e) => {
  e.preventDefault();
  const btn = form.querySelector('.btn');
  if (!btn) return;

  const originalContent = btn.innerHTML;
  btn.innerHTML = '<span><i class="fas fa-check"></i> Sent!</span>';
  btn.style.background = '#c2a4ff';

  setTimeout(() => {
    btn.innerHTML = originalContent;
    btn.style.background = '';
    form.reset();
  }, 3000);
});
