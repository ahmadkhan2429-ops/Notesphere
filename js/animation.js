/* NoteSphere Scroll, Micro-Interactions & UI Animations */
document.addEventListener('DOMContentLoaded', () => {
  // 1. Scroll Progress Bar & Floating Navbar Behavior
  const progressBar = document.getElementById('scroll-progress');
  const navbar = document.getElementById('navbar');
  const backToTopBtn = document.getElementById('back-to-top');

  let lastScrollY = window.scrollY;

  window.addEventListener('scroll', () => {
    const currentScrollY = window.scrollY;
    const windowHeight = document.documentElement.scrollHeight - document.documentElement.clientHeight;

    // Update Progress Bar
    if (progressBar && windowHeight > 0) {
      const scrollPercent = (currentScrollY / windowHeight) * 100;
      progressBar.style.width = `${scrollPercent}%`;
    }

    // Navbar Hide on Scroll Down, Show on Scroll Up
    if (navbar) {
      if (currentScrollY > 100 && currentScrollY > lastScrollY) {
        navbar.classList.add('-translate-y-24');
      } else {
        navbar.classList.remove('-translate-y-24');
      }
    }

    // Back to top button visibility
    if (backToTopBtn) {
      if (currentScrollY > 400) {
        backToTopBtn.classList.remove('opacity-0', 'pointer-events-none');
        backToTopBtn.classList.add('opacity-100');
      } else {
        backToTopBtn.classList.add('opacity-0', 'pointer-events-none');
        backToTopBtn.classList.remove('opacity-100');
      }
    }

    lastScrollY = currentScrollY;
  });

  if (backToTopBtn) {
    backToTopBtn.addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

  // 2. Click Ripple Effect
  document.addEventListener('click', (e) => {
    const target = e.target.closest('.ripple');
    if (!target) return;

    const rect = target.getBoundingClientRect();
    const circle = document.createElement('span');
    const diameter = Math.max(rect.width, rect.height);
    const radius = diameter / 2;

    circle.style.width = circle.style.height = `${diameter}px`;
    circle.style.left = `${e.clientX - rect.left - radius}px`;
    circle.style.top = `${e.clientY - rect.top - radius}px`;
    circle.classList.add('ripple-wave');

    const existingWave = target.querySelector('.ripple-wave');
    if (existingWave) existingWave.remove();

    target.appendChild(circle);

    setTimeout(() => {
      circle.remove();
    }, 600);
  });

  // 3. FAQ Accordion Helper
  const accordions = document.querySelectorAll('.faq-accordion-header');
  accordions.forEach(header => {
    header.addEventListener('click', () => {
      const body = header.nextElementSibling;
      const icon = header.querySelector('.faq-icon');
      
      const isOpen = !body.classList.contains('hidden');

      // Close all accordions in group
      const parentGroup = header.closest('.faq-group');
      if (parentGroup) {
        parentGroup.querySelectorAll('.faq-accordion-body').forEach(b => b.classList.add('hidden'));
        parentGroup.querySelectorAll('.faq-icon').forEach(i => i.classList.remove('rotate-180'));
      }

      if (!isOpen) {
        body.classList.remove('hidden');
        if (icon) icon.classList.add('rotate-180');
      }
    });
  });
});
