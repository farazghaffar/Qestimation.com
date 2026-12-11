(function () {
  'use strict';
  var $ = function (s, r) { return (r || document).querySelector(s); };

  /* Footer year */
  var y = $('#year');
  if (y) y.textContent = new Date().getFullYear();

  /* Send helper: POST to endpoint if set, else open the visitor's email app */
  function send(endpoint, email, subject, fields) {
    if (endpoint) {
      var fd = new FormData();
      Object.keys(fields).forEach(function (k) { fd.append(k, fields[k]); });
      fd.append('_subject', subject);
      return fetch(endpoint, { method: 'POST', body: fd, headers: { Accept: 'application/json' } })
        .then(function (r) { if (!r.ok) throw new Error('HTTP ' + r.status); });
    }
    var body = Object.keys(fields).map(function (k) { return k + ': ' + fields[k]; }).join('\n');
    window.location.href = 'mailto:' + email + '?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(body);
    return Promise.resolve();
  }

  /* Contact form */
  var form = $('#contact-form');
  if (form) {
    var msg = $('.form-msg', form);
    var emailField = $('#f-email', form);
    var emailWrap = emailField.closest('.field');
    var emailErr = $('.field__err', emailWrap);
    var validEmail = function (v) { return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v); };

    emailField.addEventListener('input', function () {
      if (emailWrap.classList.contains('is-invalid') && validEmail(emailField.value.trim())) {
        emailWrap.classList.remove('is-invalid'); emailErr.textContent = '';
      }
    });

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      msg.textContent = ''; msg.className = 'form-msg';
      if (form.elements._gotcha.value) return; // bot
      var email = emailField.value.trim();
      if (!validEmail(email)) {
        emailWrap.classList.add('is-invalid');
        emailErr.textContent = email ? 'Please enter a valid email address.' : 'This field is required.';
        emailField.focus();
        return;
      }
      var btn = $('button[type=submit]', form);
      btn.disabled = true;
      var fields = {
        name: form.elements.name.value.trim(),
        email: email,
        message: form.elements.message.value.trim(),
        newsletter: form.elements.newsletter.checked ? 'yes' : 'no'
      };
      send(form.dataset.endpoint, form.dataset.email, 'Website enquiry' + (fields.name ? ' from ' + fields.name : ''), fields)
        .then(function () {
          msg.textContent = 'Thank you for your message. We will get back to you shortly.';
          msg.classList.add('ok');
          form.reset();
        })
        .catch(function () {
          msg.textContent = 'Sorry, something went wrong. Please email us at ' + form.dataset.email + '.';
          msg.classList.add('err');
        })
        .then(function () { btn.disabled = false; });
    });
  }

  /* Chat bubble */
  var chatBtn = $('#chat-btn'), chat = $('#chat-panel'), chatForm = $('#chat-form');
  function toggleChat(open) {
    chat.hidden = !open;
    chatBtn.setAttribute('aria-expanded', String(open));
    if (open) { var t = $('textarea', chat); t && t.focus(); }
  }
  if (chatBtn && chat) {
    chatBtn.addEventListener('click', function () { toggleChat(chat.hidden); });
    $('#chat-close').addEventListener('click', function () { toggleChat(false); chatBtn.focus(); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !chat.hidden) toggleChat(false); });
    chatForm.addEventListener('submit', function (e) {
      e.preventDefault();
      if (!chatForm.checkValidity()) { chatForm.reportValidity(); return; }
      var text = chatForm.elements.message.value.trim();
      var body = $('.chat__body', chat);
      var me = document.createElement('p');
      me.className = 'chat__msg chat__msg--me'; me.textContent = text; body.appendChild(me);
      var fields = { email: chatForm.elements.email.value.trim(), message: text };
      send(form ? form.dataset.endpoint : '', form ? form.dataset.email : '', 'Website chat message', fields)
        .then(function () {
          var r = document.createElement('p');
          r.className = 'chat__msg'; r.textContent = "Thanks! We've got your message and will reply by email.";
          body.appendChild(r); body.scrollTop = body.scrollHeight;
          chatForm.reset();
        });
    });
  }

  /* Cookie banner */
  var cookie = $('#cookie'), KEY = 'qe_cookie_ok';
  var accepted = false;
  try { accepted = localStorage.getItem(KEY) === '1'; } catch (err) {}
  if (cookie && !accepted) {
    cookie.hidden = false; document.body.classList.add('has-cookie');
    $('#cookie-accept').addEventListener('click', function () {
      try { localStorage.setItem(KEY, '1'); } catch (err) {}
      cookie.hidden = true; document.body.classList.remove('has-cookie');
    });
  }
})();
