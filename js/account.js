// RannaRong — restore and display the signed-in user's compact profile in the header.
(() => {
  'use strict';
  const client = window.rannaRongSupabase;
  const loginLink = document.querySelector('.header-login');
  const profile = document.getElementById('accountProfile');
  const avatar = document.getElementById('accountAvatar');
  const initial = document.getElementById('accountInitial');
  const emailLabel = document.getElementById('accountEmail');
  const adminLink = document.getElementById('headerAdminLink');
  if (!client || !loginLink || !profile || !avatar || !initial || !emailLabel) return;

  async function renderAccount(user) {
    const email = user && user.email ? user.email : '';
    if (!email) {
      profile.hidden = true;
      if (adminLink) adminLink.hidden = true;
      loginLink.hidden = false;
      avatar.removeAttribute('src');
      avatar.hidden = true;
      initial.hidden = false;
      return;
    }

    const metadata = user.user_metadata || {};
    const photoUrl = metadata.avatar_url || metadata.picture || metadata.photo_url || '';
    const shortEmail = email.length > 22 ? email.slice(0, 19) + '…' : email;
    emailLabel.textContent = shortEmail;
    profile.title = 'Signed in as ' + email;
    profile.setAttribute('aria-label', 'Signed in as ' + email);
    initial.textContent = (metadata.full_name || metadata.name || email).trim().charAt(0).toUpperCase();

    if (photoUrl) {
      avatar.onload = () => { avatar.hidden = false; initial.hidden = true; };
      avatar.onerror = () => { avatar.hidden = true; initial.hidden = false; };
      avatar.src = photoUrl;
    } else {
      avatar.removeAttribute('src');
      avatar.hidden = true;
      initial.hidden = false;
    }
    profile.hidden = false;
    loginLink.hidden = true;
    if (adminLink) {
      adminLink.hidden = true;
      try {
        const { data, error } = await client.from('admin_users').select('user_id').eq('user_id', user.id).maybeSingle();
        if (!error && data && data.user_id === user.id) adminLink.hidden = false;
      } catch (error) {
        console.warn('Could not verify admin shortcut:', error);
      }
    }
  }

  // Subscribe first, then read the persisted session to avoid missing auth changes.
  client.auth.onAuthStateChange((_event, session) => {
    renderAccount(session ? session.user : null);
  });
  client.auth.getSession().then(({ data, error }) => {
    if (error) {
      console.warn('Could not restore RannaRong session:', error.message);
      renderAccount(null);
      return;
    }
    renderAccount(data && data.session ? data.session.user : null);
  }).catch((error) => {
    console.warn('Could not restore RannaRong session:', error);
    renderAccount(null);
  });
})();
