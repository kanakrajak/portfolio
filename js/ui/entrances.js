(function (app) {
  'use strict';

  // Fades the hero and the chapter cards in as they come into view.
  app.initEntrances = function () {
    if (!window.gsap || !window.ScrollTrigger) return;

    gsap.registerPlugin(ScrollTrigger);
    window.addEventListener('load', () => ScrollTrigger.refresh());

    if (app.prefersReducedMotion) return;

    gsap.from('.hero__content > *', {
      opacity: 0,
      y: 24,
      duration: 1,
      ease: 'power3.out',
      stagger: 0.08,
      delay: 0.15,
    });

    document.querySelectorAll('.chapter .card').forEach((card) => {
      gsap.from(card, {
        opacity: 0,
        y: 40,
        duration: 0.9,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: card.parentElement,
          start: 'top 70%',
          toggleActions: 'play none none reverse',
        },
      });
    });
  };
})((window.Portfolio = window.Portfolio || {}));
