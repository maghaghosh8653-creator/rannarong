// RannaRong — restore and display the signed-in user's compact profile in the header.
(() => {
  'use strict';
  const client = window.rannaRongSupabase;
  const loginLink = document.querySelector('.header-login');
  document.body.classList.add('rr-guest-mode', 'rr-auth-pending');
  const profile = document.getElementById('accountProfile');
  const avatar = document.getElementById('accountAvatar');
  const initial = document.getElementById('accountInitial');
  const emailLabel = document.getElementById('accountEmail');
  const adminLink = document.getElementById('headerAdminLink');
  const logoutButton = document.getElementById('accountLogoutButton');
  if (!client || !loginLink || !profile || !avatar || !initial || !emailLabel) return;

  async function renderAccount(user) {
    const email = user && user.email ? user.email : '';
    if (!email) {
      document.body.classList.add('rr-guest-mode');
      profile.hidden = true;
      if (adminLink) adminLink.hidden = true;
      if (logoutButton) logoutButton.hidden = true;
      loginLink.hidden = false;
      document.body.classList.remove('rr-auth-pending');
      avatar.removeAttribute('src');
      avatar.hidden = true;
      initial.hidden = false;
      return;
    }

    // Prevent browser scroll anchoring from jumping to the recipe section when guest-only
    // sections are restored after the saved session is detected.
    window.scrollTo(0, 0);
    document.body.classList.remove('rr-guest-mode');
    document.body.classList.remove('rr-auth-pending');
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
    if (logoutButton) logoutButton.hidden = false;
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

  // A local sign-out ends this browser session without deleting the user's account or data.
  if (logoutButton) {
    logoutButton.addEventListener('click', async () => {
      if (logoutButton.disabled) return;
      logoutButton.disabled = true;
      logoutButton.setAttribute('aria-busy', 'true');
      try {
        const { error } = await client.auth.signOut({ scope: 'local' });
        if (error) throw error;
        window.location.replace('auth.html?next=index.html');
      } catch (error) {
        console.error('RannaRong sign-out failed:', error);
        logoutButton.disabled = false;
        logoutButton.removeAttribute('aria-busy');
        window.alert('Could not sign out right now. Please check your connection and try again.');
      }
    });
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
