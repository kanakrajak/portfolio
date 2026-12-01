(function (app) {
  'use strict';

  const SCROLL_DURATION = 1.8;

  // Returns a Lenis instance, or null if it is unavailable or motion is reduced.
  function createSmoothScroll() {
    if (!window.Lenis || app.prefersReducedMotion) return null;

    try {
      const lenis = new Lenis({ lerp: 0.085 });

      if (window.ScrollTrigger) lenis.on('scroll', ScrollTrigger.update);

      if (window.gsap) {
        gsap.ticker.add((seconds) => lenis.raf(seconds * 1000));
        gsap.ticker.lagSmoothing(0);
      } else {
        const onFrame = (time) => {
          lenis.raf(time);
          requestAnimationFrame(onFrame);
        };
        requestAnimationFrame(onFrame);
      }

      return lenis;
    } catch (error) {
      console.warn('Smooth scrolling unavailable:', error);
      return null;
    }
  }

  // Scroll position that puts the middle of a section in the middle of the screen.
  function getSectionScrollTop(section) {
    if (section.id === 'top') return 0;

    const top = section.getBoundingClientRect().top + window.scrollY;
    return top + (section.offsetHeight - window.innerHeight) / 2;
  }

  function scrollToSection(id, lenis) {
    const section = document.getElementById(id);
    if (!section) return;

    const top = getSectionScrollTop(section);
    if (lenis) {
      lenis.scrollTo(top, { duration: SCROLL_DURATION });
    } else {
      window.scrollTo({ top, behavior: app.prefersReducedMotion ? 'auto' : 'smooth' });
    }
  }

  // Sets up smooth scrolling, in-page links and the chapter navigation buttons.
  app.initScroll = function () {
    const lenis = createSmoothScroll();

    document.querySelectorAll('a[href^="#"]').forEach((link) => {
      link.addEventListener('click', (event) => {
        event.preventDefault();
        scrollToSection(link.getAttribute('href').slice(1), lenis);
      });
    });

    document.querySelectorAll('#chapter-nav button').forEach((button) => {
      button.addEventListener('click', () => scrollToSection(button.dataset.target, lenis));
    });

    return lenis;
  };
})((window.Portfolio = window.Portfolio || {}));
