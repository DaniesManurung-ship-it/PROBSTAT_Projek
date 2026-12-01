const homePage = document.querySelector('#page-home');
const hero = homePage?.querySelector('.home-hero');
const quickCard = hero?.querySelector('.home-quick-card');

if (!homePage || !hero || !quickCard) {
  console.error('Parallax Home tidak dapat dimulai: elemen visual tidak ditemukan.');
} else {
  const parallaxLayers = [
    { element: hero, property: '--home-parallax-back-y', speed: 0.035, limit: 14 },
    { element: hero, property: '--home-parallax-front-y', speed: 0.065, limit: 22 },
    ...[...hero.querySelectorAll('.home-doodle')].map((element, index) => ({
      element,
      property: '--home-parallax-y',
      speed: [0.11, 0.14, 0.09][index % 3],
      limit: 28,
      offsetAffectsBounds: true,
    })),
    {
      element: quickCard,
      property: '--home-parallax-y',
      speed: -0.035,
      limit: 12,
      offsetAffectsBounds: true,
    },
  ].map((layer) => ({ ...layer, offset: 0 }));
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  let frame = 0;

  function renderParallax() {
    frame = 0;

    if (reduceMotion.matches || homePage.hidden) {
      parallaxLayers.forEach((layer) => {
        layer.offset = 0;
        layer.element.style.removeProperty(layer.property);
      });
      return;
    }

    const viewportCenter = window.innerHeight / 2;
    const mobileScale = window.innerWidth <= 780 ? 0.65 : 1;
    const offsets = parallaxLayers.map((layer) => {
      const { top, height } = layer.element.getBoundingClientRect();
      const center = top + height / 2
        - (layer.offsetAffectsBounds ? layer.offset : 0);
      const distance = (viewportCenter - center) * layer.speed * mobileScale;
      const limit = layer.limit * mobileScale;
      return Math.max(-limit, Math.min(limit, distance));
    });

    parallaxLayers.forEach((layer, index) => {
      layer.offset = offsets[index];
      layer.element.style.setProperty(layer.property, `${offsets[index].toFixed(2)}px`);
    });
  }

  function scheduleParallax() {
    if (!frame) frame = window.requestAnimationFrame(renderParallax);
  }

  function handleNavigationClick(event) {
    if (
      event.target instanceof Element
      && event.target.closest('a[href^="#page-"]')
    ) {
      scheduleParallax();
    }
  }

  window.addEventListener('scroll', scheduleParallax, { passive: true });
  window.addEventListener('resize', scheduleParallax, { passive: true });
  window.addEventListener('hashchange', scheduleParallax);
  window.addEventListener('popstate', scheduleParallax);
  document.addEventListener('click', handleNavigationClick);
  reduceMotion.addEventListener('change', scheduleParallax);
  scheduleParallax();

  window.addEventListener('pagehide', () => {
    window.removeEventListener('scroll', scheduleParallax);
    window.removeEventListener('resize', scheduleParallax);
    window.removeEventListener('hashchange', scheduleParallax);
    window.removeEventListener('popstate', scheduleParallax);
    document.removeEventListener('click', handleNavigationClick);
    reduceMotion.removeEventListener('change', scheduleParallax);
    if (frame) window.cancelAnimationFrame(frame);
    parallaxLayers.forEach((layer) => layer.element.style.removeProperty(layer.property));
  }, { once: true });
}
