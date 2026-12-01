(function (app) {
  'use strict';

  // Tracks how far through the story the page is scrolled. Progress is a decimal
  // chapter number: 2.5 is halfway between data-chapter="2" and data-chapter="3".
  app.createChapterTracker = function () {
    const sections = [...document.querySelectorAll('[data-chapter]')];
    const navButtons = [...document.querySelectorAll('#chapter-nav button')];
    let markers = [];

    function measure() {
      markers = sections
        .map((section) => {
          const { top, height } = section.getBoundingClientRect();
          const visibleHeight = Math.min(height, window.innerHeight * 1.4);
          return {
            chapter: Number(section.dataset.chapter),
            y: top + window.scrollY + visibleHeight / 2,
          };
        })
        .sort((a, b) => a.y - b.y);
    }

    function getProgress() {
      if (!markers.length) return 0;

      const y = window.scrollY + window.innerHeight / 2;
      const nextIndex = markers.findIndex((marker) => y < marker.y);
      if (nextIndex === 0) return markers[0].chapter;
      if (nextIndex === -1) return markers[markers.length - 1].chapter;

      const previous = markers[nextIndex - 1];
      const next = markers[nextIndex];
      const t = (y - previous.y) / (next.y - previous.y);
      return previous.chapter + (next.chapter - previous.chapter) * t;
    }

    function highlightNav(progress) {
      const activeIndex = Math.min(Math.round(progress), navButtons.length - 1);
      navButtons.forEach((button, index) => {
        button.classList.toggle('is-active', index === activeIndex);
      });
    }

    measure();
    window.addEventListener('resize', measure);
    window.addEventListener('load', measure);
    new ResizeObserver(measure).observe(document.body);

    return { getProgress, highlightNav };
  };
})((window.Portfolio = window.Portfolio || {}));
