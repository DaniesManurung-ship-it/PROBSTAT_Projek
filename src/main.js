import { renderPages } from './pages/render-pages.js';

renderPages();

await import('./pages/home.js');
await import('./features/opening/opening.js');

const { initApp } = await import('./app/app.js');
initApp();
await import('./features/site-atmosphere.js');
await import('./features/home-parallax.js');
await import('./features/learning/materials-background.js');
document.documentElement.classList.add('app-ready');

await import('./features/coin/coin-lab.js');
await import('./features/cards/cards-lab.js');
await import('./features/balls/balls-lab.js');
await import('./features/solver/probability-solver.js');
await import('./features/solver/guided-learning.js');
await import('./features/quiz/quiz-system.js');
await import('./features/distributions/distributions-controller.js');
await import('./features/distributions/continuous/continuous-controller.js');
await import('./features/about/about.js').then(({ initAboutPage }) => initAboutPage());
