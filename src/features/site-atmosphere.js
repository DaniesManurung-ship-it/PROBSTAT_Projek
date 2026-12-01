const atmosphere = document.querySelector('#site-atmosphere');

if (!atmosphere) {
  console.error('Background interaktif tidak dapat dimulai: #site-atmosphere tidak ditemukan.');
} else {
  const glow = atmosphere.querySelector('.site-atmosphere__cursor-glow');
  const objects = [...atmosphere.querySelectorAll('[data-site-object]')].map((element) => ({
    element,
    speed: Number(element.dataset.siteSpeed),
    limit: Number(element.dataset.siteLimit),
    depth: Number(element.dataset.siteDepth),
  }));
  const invalidObject = objects.find((object) => (
    !Number.isFinite(object.speed)
    || !Number.isFinite(object.limit)
    || !Number.isFinite(object.depth)
    || object.limit < 0
    || object.depth < 0
  ));

  if (!glow || invalidObject) {
    console.error('Background interaktif tidak dapat dimulai: elemen glow atau konfigurasi dekorasi tidak valid.');
  } else {
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)');
    let targetX = window.innerWidth / 2;
    let targetY = window.innerHeight / 2;
    let cursorX = targetX;
    let cursorY = targetY;
    let pointerActive = false;
    let frame = 0;

    function clearOffsets() {
      objects.forEach(({ element }) => {
        element.style.removeProperty('--site-scroll-y');
        element.style.removeProperty('--site-cursor-x');
        element.style.removeProperty('--site-cursor-y');
      });
    }

    function renderAtmosphere() {
      frame = 0;

      if (reduceMotion.matches) {
        clearOffsets();
        atmosphere.classList.remove('has-pointer');
        return;
      }

      const mobileScale = window.innerWidth <= 780 ? 0.58 : 1;
      const offsets = objects.map((object) => {
        const rect = object.element.getBoundingClientRect();
        const centerX = rect.left + rect.width / 2;
        const centerY = rect.top + rect.height / 2;
        const deltaX = (cursorX - centerX) / Math.max(window.innerWidth / 2, 1);
        const deltaY = (cursorY - centerY) / Math.max(window.innerHeight / 2, 1);
        const distance = Math.hypot(cursorX - centerX, cursorY - centerY);
        const proximity = pointerActive ? Math.max(0, 1 - distance / 520) : 0;
        return {
          scrollY: Math.max(-object.limit, Math.min(object.limit, -window.scrollY * object.speed)) * mobileScale,
          cursorX: Math.max(-1, Math.min(1, deltaX)) * object.depth * 7 * proximity * mobileScale,
          cursorY: Math.max(-1, Math.min(1, deltaY)) * object.depth * 6 * proximity * mobileScale,
        };
      });

      objects.forEach(({ element }, index) => {
        const offset = offsets[index];
        element.style.setProperty('--site-scroll-y', `${offset.scrollY.toFixed(2)}px`);
        element.style.setProperty('--site-cursor-x', `${offset.cursorX.toFixed(2)}px`);
        element.style.setProperty('--site-cursor-y', `${offset.cursorY.toFixed(2)}px`);
      });

      if (finePointer.matches && pointerActive) {
        cursorX += (targetX - cursorX) * 0.12;
        cursorY += (targetY - cursorY) * 0.12;
        glow.style.transform = `translate3d(${(cursorX - glow.offsetWidth / 2).toFixed(1)}px, ${(cursorY - glow.offsetHeight / 2).toFixed(1)}px, 0)`;

        if (Math.abs(targetX - cursorX) > 0.35 || Math.abs(targetY - cursorY) > 0.35) {
          scheduleRender();
        }
      }
    }

    function scheduleRender() {
      if (!frame) frame = window.requestAnimationFrame(renderAtmosphere);
    }

    function handlePointerMove(event) {
      if (!finePointer.matches || event.pointerType === 'touch' || reduceMotion.matches) return;
      targetX = event.clientX;
      targetY = event.clientY;
      pointerActive = true;
      atmosphere.classList.add('has-pointer');
      scheduleRender();
    }

    function handleResize() {
      targetX = Math.min(targetX, window.innerWidth);
      targetY = Math.min(targetY, window.innerHeight);
      scheduleRender();
    }

    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    window.addEventListener('scroll', scheduleRender, { passive: true });
    window.addEventListener('resize', handleResize, { passive: true });
    reduceMotion.addEventListener('change', scheduleRender);
    finePointer.addEventListener('change', scheduleRender);
    scheduleRender();

    window.addEventListener('pagehide', () => {
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('scroll', scheduleRender);
      window.removeEventListener('resize', handleResize);
      reduceMotion.removeEventListener('change', scheduleRender);
      finePointer.removeEventListener('change', scheduleRender);
      if (frame) window.cancelAnimationFrame(frame);
      clearOffsets();
      glow.style.removeProperty('transform');
    }, { once: true });
  }
}
