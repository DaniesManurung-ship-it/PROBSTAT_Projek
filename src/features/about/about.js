export function initAboutPage() {
  const about = document.querySelector('.about-page');
  if (!about) return;

  const targets = about.querySelectorAll(
    '.about-hero__copy, .about-visual, .about-story, .about-feature, .about-team',
  );

  if (!('IntersectionObserver' in window)) {
    targets.forEach((target) => target.classList.add('is-visible'));
    return;
  }

  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -40px' });

  targets.forEach((target) => observer.observe(target));
}
