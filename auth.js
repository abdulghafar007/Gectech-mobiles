// Email-code sign up and login. The publishable key is meant to be public.
const API = 'https://umddjqgknvamncimtdjn.supabase.co/auth/v1';
const KEY = 'sb_publishable_7dcyzw5DSP-b_YHCH1ehvg_Md6NrB0t';

async function api(path, body) {
  let res, data;
  try {
    res = await fetch(API + path, {
      method: 'POST',
      headers: { apikey: KEY, 'Content-Type': 'application/json' },
      body: JSON.stringify(body)
    });
    data = await res.json();
  } catch (e) {
    throw new Error('Could not connect. Check your internet and try again.');
  }
  if (res.ok) return data;
  if (res.status === 429) throw new Error('Too many attempts. Please wait a few minutes and try again.');
  if (data.error_code === 'otp_disabled') throw new Error('No account found for this email. Please sign up first.');
  if (data.error_code === 'otp_expired') throw new Error('That code is wrong or has expired.');
  throw new Error(data.msg || data.message || 'Something went wrong. Please try again.');
}

const start = document.getElementById('start');
const verify = document.getElementById('verify');
const msg = document.getElementById('msg');
if (start) {
  const signingUp = start.dataset.mode === 'signup';
  let email, request;

  const run = async (button, task) => {
    button.disabled = true;
    msg.textContent = 'Please wait...';
    try { await task(); } catch (e) { msg.textContent = e.message; }
    button.disabled = false;
  };
  const send = async () => {
    await api('/otp', request);
    start.hidden = true;
    verify.hidden = false;
    msg.textContent = 'We sent a code to ' + email + '. Check your inbox and Spam folder.';
  };

  start.addEventListener('submit', (event) => {
    event.preventDefault();
    const f = new FormData(start);
    email = f.get('email').trim();
    request = { email: email, create_user: signingUp };
    if (signingUp) request.data = {
      first_name: f.get('first_name'),
      last_name: f.get('last_name'),
      phone_number: f.get('country_code') + ' ' + f.get('phone_number')
    };
    run(start.querySelector('button'), send);
  });

  verify.addEventListener('submit', (event) => {
    event.preventDefault();
    run(verify.querySelector('button'), async () => {
      const session = await api('/verify', { type: 'email', email: email, token: verify.code.value.trim() });
      const name = (session.user.user_metadata || {}).first_name || session.user.email;
      localStorage.setItem('gectechUser', name);
      location.href = 'index.html';
    });
  });

  document.getElementById('resend').addEventListener('click', (event) => run(event.target, send));
}

// Home page: greet a signed-in customer
const account = document.querySelector('.sec3');
let user = null;
try { user = localStorage.getItem('gectechUser'); } catch (e) {}
if (account && user) {
  const hello = document.createElement('span');
  hello.textContent = 'Hi, ' + user;
  const out = document.createElement('a');
  out.href = '#';
  out.className = 'log';
  out.textContent = 'Log out';
  out.onclick = (event) => { event.preventDefault(); localStorage.removeItem('gectechUser'); location.reload(); };
  account.replaceChildren(hello, out);
}
