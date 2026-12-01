(function (app) {
  'use strict';

  const STORAGE_KEY = 'kr-night';

  // localStorage throws when the browser blocks site data, so both calls are guarded.
  function loadPreference() {
    try {
      return localStorage.getItem(STORAGE_KEY) === '1';
    } catch {
      return false;
    }
  }

  function savePreference(isNight) {
    try {
      localStorage.setItem(STORAGE_KEY, isNight ? '1' : '0');
    } catch {
      // The choice just won't be remembered on the next visit.
    }
  }

  app.createTheme = function () {
    const toggle = document.getElementById('theme-toggle');
    let isNight = false;

    function setNight(value) {
      isNight = value;
      document.documentElement.classList.toggle('night', isNight);
      toggle.setAttribute('aria-pressed', String(isNight));
      savePreference(isNight);
    }

    setNight(loadPreference());
    toggle.addEventListener('click', () => setNight(!isNight));

    return { isNight: () => isNight };
  };
})((window.Portfolio = window.Portfolio || {}));
