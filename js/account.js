// RannaRong — show the signed-in user's email in the main site header.
(() => {
  'use strict';
  const client = window.rannaRongSupabase;
  const loginLink = document.querySelector('.header-login');
  const accountEmail = document.getElementById('accountEmail');
  if (!client || !loginLink || !accountEmail) return;

  function renderAccount(user) {
    const email = user && user.email ? user.email : '';
    if (email) {
      accountEmail.textContent = email;
      accountEmail.title = 'Signed in as ' + email;
      accountEmail.setAttribute('aria-label', 'Signed in as ' + email);
      accountEmail.hidden = false;
      loginLink.hidden = true;
    } else {
      accountEmail.textContent = '';
      accountEmail.title = '';
      accountEmail.hidden = true;
      loginLink.hidden = false;
    }
  }

  client.auth.getSession().then(({ data, error }) => {
    if (error) {
      console.warn('Could not read RannaRong session:', error.message);
      renderAccount(null);
      return;
    }
    renderAccount(data.session ? data.session.user : null);
  }).catch(() => renderAccount(null));

  client.auth.onAuthStateChange((_event, session) => {
    renderAccount(session ? session.user : null);
  });
})();
