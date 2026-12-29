// RannaRong authentication — Supabase email/password
(() => {
  'use strict';
  const client = window.rannaRongSupabase;
  const loginForm = document.getElementById('loginForm');
  const signupForm = document.getElementById('signupForm');
  const loginNotice = document.getElementById('loginNotice');
  const signupNotice = document.getElementById('signupNotice');
  if (!client) {
    loginNotice.textContent = 'Connection could not be started. Please refresh and try again.';
    signupNotice.textContent = 'Connection could not be started. Please refresh and try again.';
    return;
  }
  // Preserve the page the visitor wanted before authentication (for example admin.html).
  const params = new URLSearchParams(window.location.search);
  const requestedNext = params.get('next') || 'index.html';
  const safeNext = /^(index|admin)\\.html$/.test(requestedNext) ? requestedNext : 'index.html';
  const destination = new URL(safeNext, window.location.origin).href;
  let routing = false;
  function continueAfterLogin() {
    if (routing) return;
    routing = true;
    window.location.replace(destination);
  }

  const googleButton = document.getElementById('googleSignIn');
  const googleNotice = document.getElementById('googleNotice');
  if (googleButton) {
    googleButton.addEventListener('click', async () => {
      googleButton.disabled = true;
      googleNotice.textContent = 'Opening Google sign-in…';
      googleNotice.style.color = '#244d38';
      try {
        const { error } = await client.auth.signInWithOAuth({
          provider: 'google',
          options: {
            redirectTo: window.location.origin + '/auth.html?next=' + encodeURIComponent(safeNext),
            queryParams: { prompt: 'select_account' }
          }
        });
        if (error) throw error;
      } catch (error) {
        googleNotice.textContent = error.message || 'Google sign-in could not start. Please try again.';
        googleNotice.style.color = '#a33b2f';
        googleButton.disabled = false;
      }
    });
  }

  // Supabase completes the OAuth/email-confirmation callback and restores the session.
  const isAuthCallback = params.has('code') || params.has('token_hash') ||
    window.location.hash.includes('access_token=') || params.get('type') === 'signup';
  if (isAuthCallback) {
    client.auth.getSession().then(({ data, error }) => {
      if (!error && data.session) continueAfterLogin();
      else if (error) console.error('RannaRong sign-in callback:', error.message);
    });
  }

  const setBusy = (form, busy, label) => {
    const button = form.querySelector('button[type="submit"]');
    button.disabled = busy;
    button.textContent = busy ? 'Please wait…' : label;
    button.style.opacity = busy ? '.7' : '1';
  };
  const message = (node, text, isError=false) => {
    node.textContent = text;
    node.style.color = isError ? '#a33b2f' : '#244d38';
  };
  loginForm.addEventListener('submit', async event => {
    event.preventDefault();
    message(loginNotice, '');
    const email = document.getElementById('loginEmail').value.trim().toLowerCase();
    const password = document.getElementById('loginPassword').value;
    setBusy(loginForm, true, 'Log in');
    try {
      const { data, error } = await client.auth.signInWithPassword({ email, password });
      if (error) throw error;
      if (!data.session) throw new Error('Login could not be completed. Please try again.');
      message(loginNotice, 'Login successful! Taking you to RannaRong…');
      continueAfterLogin();
    } catch (error) {
      const text = error.message || 'Login failed. Please check your details.';
      message(loginNotice, text.includes('Email not confirmed') ? 'Please confirm your email from the verification message first.' : text, true);
      setBusy(loginForm, false, 'Log in');
    }
  });
  const resendButton = document.getElementById('resendVerification');
  if (resendButton) {
    resendButton.addEventListener('click', async () => {
      const email = document.getElementById('loginEmail').value.trim().toLowerCase();
      if (!email) {
        message(loginNotice, 'Enter your email address above first, then click Resend verification email.', true);
        document.getElementById('loginEmail').focus();
        return;
      }
      resendButton.disabled = true;
      const originalText = resendButton.textContent;
      resendButton.textContent = 'Sending…';
      try {
        const { error } = await client.auth.resend({
          type: 'signup',
          email,
          options: { emailRedirectTo: window.location.origin + '/auth.html?next=' + encodeURIComponent(safeNext) }
        });
        if (error) throw error;
        message(loginNotice, 'A verification email request was sent. Check your Inbox, Spam and Promotions folders. If the address is already confirmed, you can log in normally.');
      } catch (error) {
        message(loginNotice, error.message || 'Could not resend the verification email. Please wait a little and try again.', true);
      } finally {
        resendButton.disabled = false;
        resendButton.textContent = originalText;
      }
    });
  }

  signupForm.addEventListener('submit', async event => {
    event.preventDefault();
    message(signupNotice, '');
    const name = document.getElementById('signupName').value.trim();
    const email = document.getElementById('signupEmail').value.trim().toLowerCase();
    const password = document.getElementById('signupPassword').value;
    if (password.length < 8) {
      message(signupNotice, 'Please use a password with at least 8 characters.', true);
      return;
    }
    setBusy(signupForm, true, 'Create account');
    try {
      const { data, error } = await client.auth.signUp({
        email,
        password,
        options: {
          data: { full_name: name },
          emailRedirectTo: window.location.origin + '/auth.html'
        }
      });
      if (error) throw error;
      if (data.session) {
        message(signupNotice, 'Your account is ready! Taking you to RannaRong…');
        window.location.assign('index.html');
      } else {
        message(signupNotice, 'Account request received. Please check your email and confirm your address before logging in.');
        signupForm.reset();
        setBusy(signupForm, false, 'Create account');
      }
    } catch (error) {
      let text = error.message || 'Account creation failed. Please try again.';
      if (/already registered|already exists/i.test(text)) text = 'An account may already exist for this email. Try logging in instead.';
      message(signupNotice, text, true);
      setBusy(signupForm, false, 'Create account');
    }
  });
})();