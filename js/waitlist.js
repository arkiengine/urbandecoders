// Post to the public Kit form. A verification challenge is not a completed signup.
(function () {
  'use strict';

  var form = document.getElementById('waitlist-form');
  var status = document.getElementById('waitlist-status');
  if (!form || !status) return;

  // Only the explicit all-courses shortcut selects every track. Consent stays separate.
  function selectAllCourses() {
    if (location.hash !== '#waitlist-all') return;
    form.querySelectorAll('.wl__checks input[type="checkbox"]').forEach(function (input) {
      input.checked = true;
    });
  }
  selectAllCourses();
  window.addEventListener('hashchange', selectAllCourses);
  document.querySelectorAll('a[href="#waitlist-all"]').forEach(function (link) {
    link.addEventListener('click', selectAllCourses);
  });

  var btn = form.querySelector('button[type="submit"]');
  var label = btn.innerHTML;
  var honey = form.elements['website'];
  var MAILTO = 'info@urbandecoders.com';
  var configured = /^\d+$/.test(form.dataset.kitForm) &&
    form.action === 'https://app.kit.com/forms/' + form.dataset.kitForm + '/subscriptions';

  function say(msg, ok) {
    status.hidden = false;
    status.textContent = msg;
    status.className = 'form-status ' + (ok ? 'is-ok' : 'is-err');
  }

  function tracksChosen() {
    return form.querySelectorAll('.wl__checks input:checked').length > 0;
  }

  // Keep the existing Kit fields. Additional course interests share the note field.
  form.addEventListener('formdata', function (event) {
    var data = event.formData;
    var interests = [];
    form.querySelectorAll('.wl__checks input:checked').forEach(function (input) {
      if (input.name === 'fields[track_apartment]' || input.name.startsWith('course_')) {
        interests.push('Course ' + input.nextElementSibling.textContent.trim());
        data.delete(input.name);
      }
    });
    if (interests.length) {
      var note = data.get('fields[note]');
      if (note) interests.push(note);
      data.set('fields[note]', interests.join('\n'));
    }
  });

  function honeyFilled() {
    return !!(honey && honey.value && honey.value.trim());
  }

  let guard;
  function accepted() {
    guard = null;
    form.reset();
    selectAllCourses();
    say('Kit received your request. Check your inbox and spam folder for a confirmation link.', true);
  }

  // Kit may require a visitor to complete a challenge before accepting the signup.
  window.addEventListener('message', function (event) {
    if (!guard || event.source !== guard.contentWindow || event.origin !== new URL(guard.src).origin) return;
    if (event.data?.name === 'ckjs:guard:confirmed') accepted();
    if (event.data?.name === 'ckjs:guard:size' && Number(event.data.height) > 0) {
      guard.height = Math.min(800, Math.max(100, Number(event.data.height)));
    }
  });

  form.addEventListener('submit', async function (e) {
    /* The hidden 'website' field is a bot trap: people never see it, so
       anything in it means we do not post to Kit. We say so rather than
       faking success, because a password manager can fill a field with
       this name and a real person must not be dropped on the floor. */
    if (honeyFilled()) {
      e.preventDefault();
      say('We could not submit that automatically — please email ' + MAILTO + ' and we will add you by hand.', false);
      return;
    }
    if (!tracksChosen()) {
      e.preventDefault();
      say('Choose at least one course to join the waiting list.', false);
      return;
    }
    if (!configured) {
      e.preventDefault();
      say('The list isn’t connected yet — please email ' + MAILTO + ' and we’ll add you by hand.', false);
      return;
    }
    if (!form.reportValidity()) { e.preventDefault(); return; }

    e.preventDefault();
    if (btn.disabled) return;
    btn.disabled = true;
    btn.textContent = 'Joining…';
    guard = null;
    status.replaceChildren();
    status.hidden = true;
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 25000);
    try {
      const response = await fetch(form.action, {
        method: 'POST',
        body: new FormData(form),
        headers: { Accept: 'application/json' },
        signal: controller.signal
      });
      const result = await response.json();
      if (response.ok && result.status === 'success') {
        accepted();
      } else if (result.status === 'quarantined' && result.url) {
        const verification = new URL(result.url, form.action);
        if (verification.protocol !== 'https:' ||
            !/(^|\.)(kit\.com|convertkit\.com)$/.test(verification.hostname)) {
          throw new Error('Unrecognised verification link');
        }
        say('Complete the verification below to finish your signup.', false);
        guard = document.createElement('iframe');
        guard.title = 'Kit signup verification';
        guard.width = '100%';
        guard.height = 320;
        guard.style.cssText = 'display:block;border:0;margin:12px auto;background:white';
        guard.src = verification.href;
        status.append(guard);
        const link = document.createElement('a');
        link.href = verification.href;
        link.textContent = 'Open verification directly on Kit';
        link.style.textDecoration = 'underline';
        status.append(link);
        status.scrollIntoView({block:'center'});
      } else {
        const messages = result.errors?.messages || result.errors;
        const reason = Array.isArray(messages) && typeof messages[0] === 'string' ? messages[0] : '';
        say(reason || 'Kit did not accept the signup. Please check your details or email ' + MAILTO + '.', false);
      }
    } catch {
      say('We couldn’t confirm your signup. Check your inbox before trying again, or email ' + MAILTO + '.', false);
    } finally {
      clearTimeout(timeout);
      btn.disabled = false;
      btn.innerHTML = label;
    }
  });
})();
