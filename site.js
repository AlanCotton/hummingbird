(function () {
  var yr = document.getElementById('yr') || document.getElementById('year');
  if (yr) yr.textContent = new Date().getFullYear();

  // Hero video: keep it muted and playing, but respect reduced-motion settings
  var v = document.getElementById('heroVideo');
  if (v) {
    v.muted = true;
    if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) { v.removeAttribute('autoplay'); v.pause(); }
    else { var p = v.play(); if (p && p.catch) p.catch(function () {}); }
  }

  // Enquiry form -> shared HubSpot "Website enquiry" form (enquiry_brand = hummingbird)
  var form = document.getElementById('enquiryForm');
  if (!form) return;
  var PORTAL = '149559148', FORM_ID = '7f54c12e-0cf7-4caf-b25c-6c6dab495e3f';
  var HOSTS = ['https://api.hsforms.com', 'https://api-eu1.hsforms.com'];
  var BOOKING = 'https://calendar.app.google/36cKDgewPTFvcCmB8?source=hummingbird-site';
  var hint = document.getElementById('efHint');
  var setHint = function (msg, ok) { if (hint) { hint.textContent = msg; hint.style.color = ok ? '#3C9F4A' : '#C2186F'; } };
  var v_ = function (n) { return (form.elements[n] && form.elements[n].value || '').trim(); };
  function send(i, payload) {
    return fetch(HOSTS[i] + '/submissions/v3/integration/submit/' + PORTAL + '/' + FORM_ID, {
      method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload)
    }).then(function (r) {
      if (r.ok) return r;
      if (i + 1 < HOSTS.length) return send(i + 1, payload);
      throw new Error('status ' + r.status);
    }, function (err) { if (i + 1 < HOSTS.length) return send(i + 1, payload); throw err; });
  }
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    if (v_('bot-field')) return;
    if (!form.checkValidity()) { form.reportValidity(); return; }
    var name = v_('name').split(/\s+/), first = name.shift() || '', last = name.join(' ');
    var fields = [['firstname', first], ['lastname', last], ['email', v_('email')], ['company', v_('business')], ['message', v_('message')], ['enquiry_brand', 'hummingbird']]
      .filter(function (f) { return f[1]; })
      .map(function (f) { return { objectTypeId: '0-1', name: f[0], value: f[1] }; });
    var ctx = { pageUri: location.href, pageName: document.title };
    var m = document.cookie.match(/(?:^|; )hubspotutk=([^;]*)/); if (m) ctx.hutk = decodeURIComponent(m[1]);
    // Open the calendar during the click itself so pop-up blockers allow it
    window.open(BOOKING, '_blank', 'noopener');
    setHint('Sending…');
    send(0, { fields: fields, context: ctx })
      .then(function () { form.reset(); setHint('Thanks – Jane has your message. Pick a time in the calendar we just opened.', true); })
      .catch(function () {
        setHint('Sorry, that didn’t send. Your email app will open with your message instead.');
        var body = 'Name: ' + v_('name') + '\nEmail: ' + v_('email') + '\nBusiness: ' + (v_('business') || '-') + '\n\n' + v_('message');
        window.location.href = 'mailto:jane@hummingbirdconsultancy.com?subject=' + encodeURIComponent('Enquiry from ' + (v_('name') || 'the website')) + '&body=' + encodeURIComponent(body);
      });
  });
})();
