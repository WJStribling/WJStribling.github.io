/* Click-to-play: swap a thumbnail for the real player only when asked,
   so no third-party embed loads until the visitor wants it. */
(function () {
  document.querySelectorAll('a.play[data-embed]').forEach(function (a) {
    a.addEventListener('click', function (e) {
      e.preventDefault();
      var src = a.getAttribute('data-embed');
      var ap = a.getAttribute('data-ap');
      if (ap) src += (src.indexOf('?') > -1 ? '&' : '?') + ap;
      var f = document.createElement('iframe');
      f.src = src;
      f.title = (a.getAttribute('aria-label') || '').replace(/^Play /, '');
      f.setAttribute('allow', 'autoplay; fullscreen; picture-in-picture; encrypted-media; clipboard-write');
      f.setAttribute('allowfullscreen', '');
      a.parentNode.replaceChild(f, a);
    });
  });
})();

/* Inquiry form: submit in place so the visitor never leaves the page.
   The form posts to a Google Apps Script that emails the inquiry.
   Without JS it still posts normally and shows a plain confirmation. */
(function () {
  var form = document.getElementById('inquiry');
  if (!form) return;
  var status = document.getElementById('inq-status');
  var button = form.querySelector('button[type=submit]');

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    status.className = 'x-p inq-status';
    status.textContent = 'Sending...';
    button.disabled = true;

    var data = new URLSearchParams(new FormData(form));
    data.set('ajax', '1');

    fetch(form.action, { method: 'POST', body: data })
      .then(function (r) { return r.json(); })
      .then(function (data) {
        if (String(data.success) !== 'true') throw new Error(data.message || 'failed');
        form.reset();
        status.className = 'x-p inq-status ok';
        status.textContent = 'Thanks. That came through, and I will get back to you shortly.';
      })
      .catch(function () {
        status.className = 'x-p inq-status bad';
        status.innerHTML = 'Something went wrong on my end. Please email me directly at ' +
          '<a class="inline" href="mailto:williamjstribling@gmail.com">williamjstribling@gmail.com</a>.';
      })
      .then(function () { button.disabled = false; });
  });
})();

/* Structural Integrity download: log name and email to the Google Sheet,
   then show the download links in place. */
(function () {
  var form = document.getElementById('si-form');
  if (!form) return;
  var status = document.getElementById('si-status');
  var files = document.getElementById('si-files');
  var button = form.querySelector('button[type=submit]');

  function reveal() {
    form.hidden = true;
    document.getElementById('si-intro').hidden = true;
    files.hidden = false;
    status.className = 'x-p inq-status ok';
    files.parentNode.insertBefore(status, files);
    status.textContent = 'Thanks. Your downloads are ready.';
  }

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    if (form._honey.value) return;
    status.className = 'x-p inq-status';
    status.textContent = 'One moment...';
    button.disabled = true;

    fetch(form.getAttribute('data-endpoint'), {
      method: 'POST',
      mode: 'no-cors',
      body: new URLSearchParams(new FormData(form))
    })
      .then(reveal)
      .catch(function () {
        button.disabled = false;
        status.className = 'x-p inq-status bad';
        status.innerHTML = 'Something went wrong. Please try again, or email me at ' +
          '<a class="inline" href="mailto:williamjstribling@gmail.com">williamjstribling@gmail.com</a>.';
      });
  });
})();
