// Every script attaches what it exports to window.Portfolio. Plain scripts are
// used instead of ES modules so the site still works when index.html is opened
// straight from disk (browsers block module imports on file:// URLs).
(function (app) {
  'use strict';

  app.prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  app.clamp = (value, min, max) => Math.max(min, Math.min(max, value));

  app.lerp = (from, to, t) => from * (1 - t) + to * t;

  app.smoothstep = (t) => t * t * (3 - 2 * t);
})((window.Portfolio = window.Portfolio || {}));
