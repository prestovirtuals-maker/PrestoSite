/* Checklist sign-up: loads the EmailOctopus popup form only when someone clicks a [data-signup] button/link. */
(function () {
  var ID = '0a3f195c-efff-11f0-9e83-f76055af10fa';
  var loaded = false, loading = false;
  function load(done) {
    if (loaded) { done(); return; }
    if (loading) return;
    loading = true;
    var s = document.createElement('script');
    s.async = true;
    s.src = 'https://eocampaign1.com/form/' + ID + '.js';
    s.setAttribute('data-form', ID);
    s.onload = function () { loaded = true; loading = false; done(); };
    s.onerror = function () { loading = false; window.location.href = 'mailto:info@prestovirtuals.ca?subject=Please%20send%20me%20the%20Delegation%20Checklist'; };
    document.head.appendChild(s);
  }
  document.addEventListener('click', function (e) {
    var el = e.target.closest && e.target.closest('[data-signup]');
    if (!el) return;
    e.preventDefault();
    if (loaded) return; /* the form's own handler already opened it */
    load(function () { setTimeout(function () { el.click(); }, 150); });
  });
})();
