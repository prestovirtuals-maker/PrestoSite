/* Referral form: one question at a time. Sends to the same Google Apps Script
   endpoint as the website chat (Sheet + email), with a mailto fallback. */
(function () {
  var cfg = window.PRESTO_CHAT || {};
  var ENDPOINT = cfg.endpoint || '';
  var OWNER = cfg.ownerEmail || 'info@prestovirtuals.ca';

  var form = document.getElementById('rf-form');
  if (!form) return;
  document.documentElement.classList.add('rf-js');

  var intro = document.getElementById('rf-intro');
  var steps = [].slice.call(form.querySelectorAll('.rf-step'));
  var bar = document.getElementById('rf-bar');
  var count = document.getElementById('rf-count');
  var err = document.getElementById('rf-error');
  var next = document.getElementById('rf-next');
  var back = document.getElementById('rf-back');
  var submit = document.getElementById('rf-submit');
  var key = document.getElementById('rf-key');
  var done = document.getElementById('rf-done');
  var fallback = document.getElementById('rf-fallback');
  var cur = 0, sending = false;

  var emailRe = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

  function field(step) { return step.querySelector('input, textarea'); }

  function show(i) {
    cur = i;
    steps.forEach(function (s, n) { s.hidden = n !== i; });
    var last = i === steps.length - 1;
    next.hidden = last;
    submit.hidden = !last;
    back.hidden = i === 0;
    key.hidden = last;
    bar.style.width = ((i + 1) / steps.length * 100) + '%';
    count.textContent = 'Question ' + (i + 1) + ' of ' + steps.length;
    err.hidden = true;
    var f = field(steps[i]);
    if (f && f.type !== 'checkbox') { try { f.focus({ preventScroll: true }); } catch (e) { f.focus(); } }
  }

  function validate(i) {
    var f = field(steps[i]);
    var v = (f.type === 'checkbox' ? f.checked : f.value.trim());
    if (f.required && !v) {
      return f.type === 'checkbox' ? 'Please confirm to continue.' : 'This one is required.';
    }
    if (f.type === 'email' && v && !emailRe.test(v)) return 'Please enter a valid email address.';
    return '';
  }

  function advance() {
    var m = validate(cur);
    if (m) { err.textContent = m; err.hidden = false; field(steps[cur]).focus(); return; }
    if (cur < steps.length - 1) show(cur + 1);
  }

  document.getElementById('rf-start').addEventListener('click', function () {
    intro.hidden = true; form.hidden = false; form.classList.add('rf-open'); show(0);
    form.scrollIntoView({ behavior: 'smooth', block: 'center' });
  });
  next.addEventListener('click', advance);
  back.addEventListener('click', function () { if (cur > 0) show(cur - 1); });

  form.addEventListener('keydown', function (e) {
    if (e.key !== 'Enter' || e.target.tagName === 'TEXTAREA' || e.target.type === 'checkbox') return;
    e.preventDefault();
    if (cur < steps.length - 1) advance(); else form.requestSubmit ? form.requestSubmit() : submit.click();
  });

  function val(n) { return (form.elements[n].value || '').trim(); }

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    if (sending) return;
    for (var i = 0; i < steps.length; i++) {
      var m = validate(i);
      if (m) { show(i); err.textContent = m; err.hidden = false; return; }
    }
    if (val('website')) { finish(true); return; }               // honeypot
    var lines = [
      'REFERRAL SUBMISSION',
      '',
      'Referred by: ' + val('name') + ' <' + val('email') + '>',
      'Referred person: ' + val('rname'),
      'Their email: ' + val('remail'),
      'Their phone: ' + (val('rphone') || '(not given)'),
      'What they might need: ' + (val('note') || '(not given)'),
      '',
      'Referrer confirmed they have let this person know: yes'
    ];
    var payload = { name: val('name'), email: val('email'), phone: '', message: lines.join('\n'), page: '/referral.html', website: '' };
    sending = true; submit.disabled = true; submit.textContent = 'Sending...';
    if (!ENDPOINT) { finish(false, lines); return; }
    fetch(ENDPOINT, { method: 'POST', mode: 'no-cors', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(payload) })
      .then(function () { finish(true); })
      .catch(function () { finish(false, lines); });
  });

  function finish(ok, lines) {
    sending = false;
    form.hidden = true;
    if (ok) {
      done.hidden = false; done.setAttribute('tabindex', '-1'); done.focus();
    } else {
      var href = 'mailto:' + OWNER + '?subject=' + encodeURIComponent('Referral from ' + val('name')) + '&body=' + encodeURIComponent((lines || []).join('\n'));
      document.getElementById('rf-mailto').href = href;
      fallback.hidden = false;
    }
  }

  /* hidden until the visitor starts (the no-JS view shows everything) */
  form.hidden = true;
})();
