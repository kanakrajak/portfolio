(function (app) {
  'use strict';

  const lenis = app.initScroll();
  const chapters = app.createChapterTracker();
  const theme = app.createTheme();

  app.initEntrances();
  app.initGauges();
  app.initCopyEmail();

  try {
    app.startViewer({ lenis, chapters, theme });
  } catch (error) {
    // No WebGL, or Three.js failed to load: the page still works without the model.
    console.warn('3D viewer unavailable:', error);
    document.body.classList.add('no-webgl');

    const onFrame = () => {
      chapters.highlightNav(chapters.getProgress());
      requestAnimationFrame(onFrame);
    };
    onFrame();
  }
})(window.Portfolio);
