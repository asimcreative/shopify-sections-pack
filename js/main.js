// Preview page helpers. The section behaviour itself comes from js/sections.js,
// which is copied from the {% javascript %} tags of the sections.
(function () {
  'use strict';

  // Theme toggle (the initial theme is set in <head> to avoid a flash).
  var root = document.documentElement;
  var toggle = document.getElementById('theme-toggle');
  function syncToggle() {
    var dark = root.getAttribute('data-theme') === 'dark';
    toggle.setAttribute('aria-label', dark ? 'Switch to light theme' : 'Switch to dark theme');
    toggle.setAttribute('aria-pressed', String(dark));
  }
  if (toggle) {
    syncToggle();
    toggle.addEventListener('click', function () {
      var next = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
      root.setAttribute('data-theme', next);
      try { localStorage.setItem('ssp-preview-theme', next); } catch (e) {}
      syncToggle();
    });
  }

  // Countdown: end three days, four hours and twelve minutes from now, written
  // as an ISO date with a +05:00 offset, the same format the section renders.
  var countdown = document.getElementById('pv-countdown');
  if (countdown) {
    var end = new Date(Date.now() + ((3 * 24 + 4) * 60 + 12) * 60 * 1000);
    var pkt = new Date(end.getTime() + 5 * 60 * 60 * 1000);
    var iso = pkt.toISOString().slice(0, 16) + ':00+05:00';
    countdown.setAttribute('data-end', iso);
    var sr = document.getElementById('pv-countdown-sr');
    if (sr) sr.textContent = 'Ends on ' + iso.slice(0, 10) + ' at ' + iso.slice(11, 16) + ' (UTC+05:00)';
  }

  // Newsletter: in a store, Shopify handles the form and re-renders the
  // section with form.posted_successfully?. Here the success state is swapped
  // in locally so the code reveal and copy button can be tried.
  var form = document.getElementById('pv-newsletter-form');
  var success = document.getElementById('pv-news-success');
  if (form && success) {
    form.addEventListener('submit', function (event) {
      event.preventDefault();
      var email = form.querySelector('input[type="email"]');
      var error = document.getElementById('pv-news-error');
      if (!email.value || !email.checkValidity()) {
        error.hidden = false;
        error.textContent = 'Please enter a valid email address, for example you@example.com.';
        email.setAttribute('aria-invalid', 'true');
        email.setAttribute('aria-describedby', 'pv-news-error');
        email.focus();
        return;
      }
      var host = form.closest('ssp-newsletter');
      var content = success.content.cloneNode(true);
      form.replaceWith(content);
      if (host && typeof host.connectedCallback === 'function') {
        host.ready = false;
        host.connectedCallback();
      }
      var result = host && host.querySelector('[data-ssp-success]');
      if (result) result.focus();
    });
  }
})();
