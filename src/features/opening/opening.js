const stage = document.querySelector('#opening-stage');

if (stage) {
  const screen = stage.querySelector('.opening-screen');
  const copy = stage.querySelector('.opening-copy');
  const sample = stage.querySelector('.opening-sample');
  const decorations = stage.querySelectorAll('.opening-decoration');
  const card = stage.querySelector('.opening-card');
  const scrollButton = stage.querySelector('.opening-scroll');
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  let progress = 0;
  let stageTop = 0;
  let stageHeight = 0;
  let scrollDistance = 0;
  let frame = 0;
  let transitionStarted = false;
  let openingFinished = false;
  let screenFadeFinished = false;
  let homeRevealFinished = false;

  function clamp(value) {
    return Math.min(1, Math.max(0, value));
  }

  function render() {
    frame = 0;
    if (reduceMotion.matches) return;

    const sceneProgress = clamp((progress - 0.18) / 0.42);
    const spinProgress = clamp((progress - 0.1) / 0.78);
    const moveProgress = clamp((progress - 0.66) / 0.28);
    const parallaxProgress = clamp(progress / 0.62);
    const parallaxScale = window.innerWidth <= 780 ? 0.65 : 1;

    copy.style.setProperty('--opening-title-y', `${-progress * 54}px`);
    copy.style.setProperty('--opening-title-opacity', String(1 - sceneProgress));
    screen.style.setProperty(
      '--opening-background-y',
      `${-14 * parallaxProgress * parallaxScale}px`,
    );
    screen.style.setProperty(
      '--opening-ring-y',
      `${22 * parallaxProgress * parallaxScale}px`,
    );
    sample.style.setProperty(
      '--opening-sample-y',
      `${-26 * parallaxProgress * parallaxScale}px`,
    );
    sample.style.setProperty('--opening-art-opacity', String(1 - sceneProgress * 0.9));
    decorations.forEach((decoration, index) => {
      decoration.style.setProperty('--opening-art-opacity', String(1 - sceneProgress));
      const direction = index === 0 ? -1 : 1;
      decoration.style.setProperty(
        '--opening-decoration-y',
        `${direction * 34 * parallaxProgress * parallaxScale}px`,
      );
    });
    card.style.setProperty('--opening-card-rotation', `${spinProgress * 360}deg`);
    card.style.setProperty('--opening-card-x', `${-window.innerWidth * 0.25 * moveProgress}px`);
    card.style.setProperty(
      '--opening-card-y',
      `${-window.innerHeight * (window.innerWidth <= 780 ? 0.14 : 0.025) * moveProgress}px`,
    );
    card.style.setProperty('--opening-card-scale', String(1 + moveProgress * 0.18));
    card.style.setProperty('--opening-card-tilt', `${9 * (1 - moveProgress)}deg`);
    scrollButton.style.setProperty('--opening-scroll-opacity', String(1 - clamp(progress / 0.18)));
    stage.classList.toggle('is-scrolling', progress > 0.015);
  }

  function scheduleRender() {
    if (!frame) frame = window.requestAnimationFrame(render);
  }

  function finishOpening() {
    if (openingFinished) return;
    openingFinished = true;
    stage.hidden = true;
    stage.inert = false;
    stage.removeAttribute('aria-hidden');
  }

  function finishTransitionIfReady() {
    if (screenFadeFinished && homeRevealFinished) {
      document.documentElement.classList.replace(
        'is-opening-home-transition',
        'is-opening-home-revealed',
      );
      finishOpening();
    }
  }

  function handleTransitionEnd(event) {
    if (
      transitionStarted
      && event.target === screen
      && event.propertyName === 'opacity'
    ) {
      screenFadeFinished = true;
      finishTransitionIfReady();
    }
  }

  function handleHomeRevealEnd(event) {
    if (
      transitionStarted
      && event.target instanceof Element
      && event.target.id === 'page-home'
      && event.animationName === 'opening-home-reveal'
    ) {
      homeRevealFinished = true;
      finishTransitionIfReady();
    }
  }

  function beginHomeTransition() {
    if (transitionStarted || openingFinished) return;
    transitionStarted = true;
    if (frame) window.cancelAnimationFrame(frame);
    render();
    stage.inert = true;
    stage.setAttribute('aria-hidden', 'true');
    stage.classList.add('is-entering-home');
    document.documentElement.classList.add('is-opening-home-transition');
    window.scrollTo({ top: 0, behavior: 'instant' });
  }

  function updateProgress() {
    if (openingFinished || transitionStarted) return;

    progress = scrollDistance > 0
      ? clamp((window.scrollY - stageTop) / scrollDistance)
      : 1;
    scheduleRender();

    if (
      progress >= 0.985
      || (reduceMotion.matches && window.scrollY >= stageTop + stageHeight)
    ) {
      beginHomeTransition();
    }
  }

  function measureStage() {
    stageTop = stage.getBoundingClientRect().top + window.scrollY;
    stageHeight = stage.offsetHeight;
    scrollDistance = reduceMotion.matches
      ? stageHeight
      : Math.max(0, stageHeight - window.innerHeight);
  }

  function handleResize() {
    measureStage();
    updateProgress();
  }

  function scrollToHome() {
    const target = stageTop + scrollDistance;
    window.scrollTo({ top: target, behavior: reduceMotion.matches ? 'auto' : 'smooth' });
  }

  function handleNavigationClick(event) {
    if (!(event.target instanceof Element)) return;

    const routeLink = event.target.closest('a[href^="#page-"]');
    if (routeLink && routeLink.getAttribute('href') !== '#page-home') {
      document.documentElement.classList.remove('is-opening-home-revealed');
    }

    if (
      event.target.closest(
        '.top-nav [data-page-link], .mobile-bottom-nav [data-page-link], '
          + '.mobile-nav-more-menu [data-page-link], .opening-stage [data-page-link]',
      )
    ) {
      finishOpening();
    }
  }

  window.addEventListener('scroll', updateProgress, { passive: true });
  window.addEventListener('resize', handleResize, { passive: true });
  document.addEventListener('click', handleNavigationClick);
  scrollButton.addEventListener('click', scrollToHome);
  screen.addEventListener('transitionend', handleTransitionEnd);
  screen.addEventListener('transitioncancel', handleTransitionEnd);
  document.addEventListener('animationend', handleHomeRevealEnd);
  measureStage();
  updateProgress();

  window.addEventListener('pagehide', () => {
    window.removeEventListener('scroll', updateProgress);
    window.removeEventListener('resize', handleResize);
    document.removeEventListener('click', handleNavigationClick);
    scrollButton.removeEventListener('click', scrollToHome);
    screen.removeEventListener('transitionend', handleTransitionEnd);
    screen.removeEventListener('transitioncancel', handleTransitionEnd);
    document.removeEventListener('animationend', handleHomeRevealEnd);
  }, { once: true });
} else {
  console.error('Opening page tidak dapat dimulai: #opening-stage tidak ditemukan.');
}
