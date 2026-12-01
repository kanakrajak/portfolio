(function (app) {
  'use strict';

  // Where the needle points for each skill level, from 0 (empty) to 1 (full).
  const LEVELS = {
    basic: { label: 'Basic', value: 0.26 },
    working: { label: 'Working', value: 0.58 },
    advanced: { label: 'Advanced', value: 0.86 },
  };

  // Dial geometry, in SVG units. The dial sweeps 240° clockwise from lower left.
  const CENTER_X = 60;
  const CENTER_Y = 62;
  const RADIUS = 46;
  const START_ANGLE = 210;
  const SWEEP = 240;
  const TICK_COUNT = 12;
  const MAJOR_TICK_EVERY = 4;

  const STAGGER_MS = 90;
  const WOBBLE_INTERVAL_MS = 1400;
  const WOBBLE_AMOUNT = 0.012;

  function pointOnDial(value, radius) {
    const angle = ((START_ANGLE - SWEEP * value) * Math.PI) / 180;
    return {
      x: Number((CENTER_X + radius * Math.cos(angle)).toFixed(2)),
      y: Number((CENTER_Y - radius * Math.sin(angle)).toFixed(2)),
    };
  }

  function renderTicks() {
    let ticks = '';
    for (let i = 0; i <= TICK_COUNT; i++) {
      const isMajor = i % MAJOR_TICK_EVERY === 0;
      const outer = pointOnDial(i / TICK_COUNT, RADIUS - 12);
      const inner = pointOnDial(i / TICK_COUNT, RADIUS - (isMajor ? 20 : 16));
      const className = isMajor ? 'gauge__tick gauge__tick--major' : 'gauge__tick';
      ticks += `<line class="${className}" x1="${outer.x}" y1="${outer.y}" x2="${inner.x}" y2="${inner.y}"/>`;
    }
    return ticks;
  }

  function renderDial(label) {
    const start = pointOnDial(0, RADIUS);
    const end = pointOnDial(1, RADIUS);
    const needle = pointOnDial(0, RADIUS - 14);
    const arc = `M${start.x} ${start.y}A${RADIUS} ${RADIUS} 0 1 1 ${end.x} ${end.y}`;

    // B, W and A mark the Basic, Working and Advanced ends of the dial.
    const basic = pointOnDial(0, RADIUS + 9);
    const working = pointOnDial(0.5, RADIUS + 9);
    const advanced = pointOnDial(1, RADIUS + 9);

    return `
      <svg viewBox="0 2 120 92" aria-hidden="true">
        <path class="gauge__track" d="${arc}"/>
        <path class="gauge__value" pathLength="100" d="${arc}"/>
        ${renderTicks()}
        <text class="gauge__mark" x="${basic.x}" y="${basic.y + 4}">B</text>
        <text class="gauge__mark" x="${working.x}" y="${working.y - 1}">W</text>
        <text class="gauge__mark" x="${advanced.x}" y="${advanced.y + 4}">A</text>
        <line class="gauge__needle" x1="${CENTER_X}" y1="${CENTER_Y}" x2="${needle.x}" y2="${needle.y}"/>
        <circle class="gauge__hub" cx="${CENTER_X}" cy="${CENTER_Y}" r="5"/>
        <circle class="gauge__hub-cap" cx="${CENTER_X}" cy="${CENTER_Y}" r="2"/>
        <text class="gauge__level" x="${CENTER_X}" y="${CENTER_Y + 24}">${label}</text>
      </svg>`;
  }

  function createGauge(element) {
    const { label, value } = LEVELS[element.dataset.level];
    const skill = element.querySelector('span').textContent;

    element.insertAdjacentHTML('afterbegin', renderDial(label));
    element.setAttribute('aria-label', `${skill}: ${label}`);

    const needle = element.querySelector('.gauge__needle');
    const arc = element.querySelector('.gauge__value');

    const pointNeedle = (reading) => needle.style.setProperty('--angle', `${SWEEP * reading}deg`);

    return {
      setReading(reading) {
        pointNeedle(reading);
        arc.style.strokeDashoffset = 100 - reading * 100;
      },
      wobble() {
        pointNeedle(value + (Math.random() - 0.5) * WOBBLE_AMOUNT);
      },
      value,
    };
  }

  // Draws the skill dials, sweeps the needles up when they scroll into view and
  // keeps them trembling slightly, like a running engine.
  app.initGauges = function () {
    const container = document.getElementById('gauges');
    const gauges = [...container.querySelectorAll('.gauge')].map(createGauge);
    let isRunning = false;
    let wobbleTimer = null;

    function setRunning(shouldRun) {
      if (shouldRun === isRunning) return;
      isRunning = shouldRun;

      gauges.forEach((gauge, index) => {
        const delay = shouldRun && !app.prefersReducedMotion ? index * STAGGER_MS : 0;
        setTimeout(() => gauge.setReading(shouldRun ? gauge.value : 0), delay);
      });

      clearInterval(wobbleTimer);
      if (shouldRun && !app.prefersReducedMotion) {
        wobbleTimer = setInterval(
          () => gauges.forEach((gauge) => gauge.wobble()),
          WOBBLE_INTERVAL_MS
        );
      }
    }

    const observer = new IntersectionObserver(
      (entries) => entries.forEach((entry) => setRunning(entry.isIntersecting)),
      { threshold: 0.35 }
    );
    observer.observe(container);
  };
})((window.Portfolio = window.Portfolio || {}));
