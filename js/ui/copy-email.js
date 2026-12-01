(function (app) {
  'use strict';

  const RESET_DELAY_MS = 1800;

  function selectText(element) {
    const range = document.createRange();
    range.selectNodeContents(element);

    const selection = window.getSelection();
    selection.removeAllRanges();
    selection.addRange(range);
  }

  app.initCopyEmail = function () {
    const email = document.getElementById('email');
    const button = document.getElementById('copy-email');

    button.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(email.textContent);
        button.textContent = 'Copied';
      } catch {
        // Clipboard access denied: select the address so it can be copied by hand.
        selectText(email);
        button.textContent = 'Ctrl+C';
      }

      setTimeout(() => {
        button.textContent = 'Copy';
      }, RESET_DELAY_MS);
    });
  };
})((window.Portfolio = window.Portfolio || {}));
