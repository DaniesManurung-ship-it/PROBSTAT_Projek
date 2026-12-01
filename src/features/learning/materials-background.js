const page = document.querySelector('#page-learning');
const atmosphere = page?.querySelector('.materials-atmosphere');

if (!page || !atmosphere) {
  console.error('Latar materi tidak dapat dimulai: #page-learning atau layer dekorasi tidak ditemukan.');
} else {
  const decorativeObjects = [...atmosphere.querySelectorAll('[data-parallax-speed]')];
  const parallaxLayers = [
    {
      element: page,
      property: '--materials-background-parallax-y',
      speed: 0.018,
      limit: 14,
      offsetAffectsBounds: false,
    },
    ...decorativeObjects.map((element) => ({
      element,
      property: '--materials-parallax-y',
      speed: Number(element.dataset.parallaxSpeed),
      limit: Number(element.dataset.parallaxLimit),
      offsetAffectsBounds: true,
    })),
  ].map((layer) => ({ ...layer, offset: 0 }));
  const invalidLayer = parallaxLayers.find((layer) => (
    !Number.isFinite(layer.speed)
    || !Number.isFinite(layer.limit)
    || layer.limit < 0
  ));

  if (invalidLayer) {
    console.error('Latar materi tidak dapat dimulai: konfigurasi parallax dekorasi tidak valid.');
  } else {
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    let frame = 0;

    function renderParallax() {
      frame = 0;

      if (reduceMotion.matches || page.hidden) {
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
}
