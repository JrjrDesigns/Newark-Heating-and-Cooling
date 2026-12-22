(function () {
  var toggle = document.querySelector('.menu-toggle');
  var nav = document.getElementById('mobile-nav');
  if (toggle && nav) {
    toggle.addEventListener('click', function () {
      var open = nav.classList.toggle('is-open');
      toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
      toggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    });
  }

  var TS_SITE_KEY = '0x4AAAAAAG81QZijTufLmI4t';
  function loadTurnstile(cb) {
    if (window.turnstile) { cb(); return; }
    if (window.__tsLoading) { window.__tsCbs.push(cb); return; }
    window.__tsLoading = true;
    window.__tsCbs = [cb];
    var s = document.createElement('script');
    s.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js';
    s.async = true;
    s.defer = true;
    s.onload = function () { window.__tsCbs.forEach(function (f) { f(); }); };
    document.head.appendChild(s);
  }

  var forms = document.querySelectorAll('form.lead-form');
  Array.prototype.forEach.call(forms, function (form) {
    var hp = document.createElement('input');
    hp.type = 'text';
    hp.name = 'website';
    hp.autocomplete = 'off';
    hp.tabIndex = -1;
    hp.setAttribute('aria-hidden', 'true');
    hp.style.cssText = 'position:absolute;left:-9999px;top:-9999px;width:1px;height:1px;opacity:0;';
    form.appendChild(hp);

    var slot = document.createElement('div');
    form.appendChild(slot);
    var token = '';
    loadTurnstile(function () {
      try {
        window.turnstile.render(slot, {
          sitekey: TS_SITE_KEY,
          size: 'invisible',
          callback: function (t) { token = t; },
          'error-callback': function () { token = 'err'; },
          'timeout-callback': function () { token = 'err'; }
        });
      } catch (e) { token = 'err'; }
    });

    form.addEventListener('submit', function (e) {
      if (!window.fetch || !window.URLSearchParams) return;
      e.preventDefault();
      if (hp.value) { window.location.href = '/thank-you.html'; return; }
      var btn = form.querySelector('button[type="submit"]');
      var origText = btn ? btn.textContent : '';
      var done = function () { window.location.href = '/thank-you.html'; };
      var send = function () {
        var data = new URLSearchParams(new FormData(form));
        data.set('page', window.location.href);
        if (btn) { btn.disabled = true; btn.textContent = 'Sending...'; }
        fetch(form.action, { method: 'POST', body: data }).then(done, done);
      };
      if (token) { send(); return; }
      if (btn) { btn.disabled = true; btn.textContent = 'Verifying...'; }
      var waited = 0;
      var poll = setInterval(function () {
        waited += 200;
        if (token || waited >= 6000) {
          clearInterval(poll);
          if (btn) { btn.disabled = false; btn.textContent = origText; }
          send();
        }
      }, 200);
    });
  });

  var yr = document.getElementById('year');
  if (yr) yr.textContent = new Date().getFullYear();
})();
