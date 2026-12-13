import { useEffect, useState } from 'react';
import '../styles/auth.css';

const API_BASE = 'https://mdwirmjgwa.execute-api.us-east-1.amazonaws.com';
const TOKEN_KEYS = {
  access: 'luiso.auth.accessToken',
  id: 'luiso.auth.idToken',
  refresh: 'luiso.auth.refreshToken',
};
const RESEND_SECONDS = 60;

function isObject(value) {
  return Boolean(value) && typeof value === 'object' && !Array.isArray(value);
}

function findValue(source, keys, depth = 0) {
  if (!isObject(source) || depth > 5) return '';
  for (const key of keys) {
    const value = source[key];
    if (typeof value === 'string' && value.trim()) return value.trim();
    if (Array.isArray(value) && value.length) return value.join(', ');
  }
  for (const value of Object.values(source)) {
    if (isObject(value)) {
      const found = findValue(value, keys, depth + 1);
      if (found) return found;
    }
  }
  return '';
}

function extractTokens(data) {
  return {
    access: findValue(data, ['accessToken', 'AccessToken', 'access_token']),
    id: findValue(data, ['idToken', 'IdToken', 'id_token']),
    refresh: findValue(data, ['refreshToken', 'RefreshToken', 'refresh_token']),
  };
}

function normalizeProfile(source) {
  if (!isObject(source)) return null;
  const profile = {
    name: findValue(source, ['name', 'fullName', 'displayName', 'username', 'cognito:username']),
    email: findValue(source, ['email', 'emailAddress']),
    phone: findValue(source, ['phone', 'phoneNumber', 'phone_number']),
    role: findValue(source, ['role', 'custom:role', 'groups', 'cognito:groups']),
    status: findValue(source, ['status', 'userStatus', 'UserStatus']),
    sub: findValue(source, ['sub', 'userSub', 'id']),
  };
  if (!profile.name && !profile.email && !profile.role && !profile.sub) return null;
  if (!profile.name) profile.name = profile.email || 'Luiso member';
  if (!profile.role) profile.role = 'member';
  return profile;
}

function extractProfile(data) {
  if (!isObject(data)) return null;
  const candidates = [data.profile, data.user, data.claims, data.data, data.result, data];
  for (const candidate of candidates) {
    const profile = normalizeProfile(candidate);
    if (profile && (profile.email || profile.role !== 'member' || candidate === data)) {
      if (profile.email || profile.name !== 'Luiso member') return profile;
    }
  }
  return normalizeProfile(data);
}

function readTokens() {
  try {
    return {
      access: window.sessionStorage.getItem(TOKEN_KEYS.access) || '',
      id: window.sessionStorage.getItem(TOKEN_KEYS.id) || '',
      refresh: window.sessionStorage.getItem(TOKEN_KEYS.refresh) || '',
    };
  } catch {
    return { access: '', id: '', refresh: '' };
  }
}

function storeTokens(tokens) {
  try {
    if (tokens.access) window.sessionStorage.setItem(TOKEN_KEYS.access, tokens.access);
    if (tokens.id) window.sessionStorage.setItem(TOKEN_KEYS.id, tokens.id);
    if (tokens.refresh) window.sessionStorage.setItem(TOKEN_KEYS.refresh, tokens.refresh);
  } catch {
    // Session storage can be unavailable in some private browsing modes.
  }
}

function clearTokens() {
  try {
    Object.values(TOKEN_KEYS).forEach((key) => window.sessionStorage.removeItem(key));
  } catch {
    // Nothing else to clear if session storage is unavailable.
  }
}

function formatApiError(data) { const parts = []; const collect = (value) => { if (typeof value === 'string' && value.trim()) { parts.push(value.trim()); return; } if (Array.isArray(value)) { value.forEach(collect); return; } if (isObject(value)) { const field = value.field || value.path || value.name || value.param; const msg = value.message || value.error || value.detail; if (field && msg) { parts.push(`${field}: ${msg}`); return; } Object.entries(value).forEach(([key, entry]) => { if (typeof entry === 'string' && entry.trim()) parts.push(`${key}: ${entry.trim()}`); else collect(entry); }); } }; collect(data?.errors); collect(data?.fieldErrors); collect(data?.validationErrors); collect(data?.details); const message = findValue(data, ['message', 'errorMessage', 'error', 'detail']); const unique = [...new Set(parts)]; if (unique.length && message && !unique.join(' ').includes(message)) return `${message} ${unique.join(' ')}`; if (unique.length) return unique.join(' '); return message; } async function postAuth(path, payload, token) {
  let response;
  try {
    response = await fetch(`${API_BASE}${path}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: JSON.stringify(payload || {}),
    });
  } catch {
    throw new Error('We could not reach the sign-in service. Check your connection and try again.');
  }
  const text = await response.text();
  let data = {};
  if (text) {
    try {
      data = JSON.parse(text);
    } catch {
      data = { message: text };
    }
  }
  if (!response.ok) {
    const message =
      formatApiError(data) ||
      'Something went wrong. Please try again.';
    throw new Error(message);
  }
  return data;
}

function normalizePhone(value) {
  let phone = String(value || '').trim().replace(/[\s().-]/g, '');
  if (phone.startsWith('00')) phone = `+${phone.slice(2)}`;
  if (/^\d{10}$/.test(phone)) phone = `+1${phone}`;
  if (/^1\d{10}$/.test(phone)) phone = `+${phone}`;
  return phone;
}

function isValidEmail(value) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(value || '').trim());
}

function validateSignup({ name, email, phone, password }) {
  if (name.trim().length < 2) return 'Please enter your full name.';
  if (!isValidEmail(email)) return 'Please enter a valid email address.';
  if (phone.trim() && !/^\+[1-9]\d{7,14}$/.test(normalizePhone(phone))) {
    return 'Please enter a valid phone number, including country code (for example +1 305 555 0123).';
  }
  if (password.length < 12) return 'Your password must be at least 12 characters.';
  if (!/[a-z]/.test(password) || !/[A-Z]/.test(password) || !/\d/.test(password) || !/[^A-Za-z0-9]/.test(password)) {
    return 'Your password needs an uppercase letter, a lowercase letter, a number, and a symbol.';
  }
  return '';
}

const PASSWORD_REQUIREMENTS = [{ label: 'At least 12 characters', test: (value) => value.length >= 12 }, { label: 'Uppercase letter', test: (value) => /[A-Z]/.test(value) }, { label: 'Lowercase letter', test: (value) => /[a-z]/.test(value) }, { label: 'Number', test: (value) => /\d/.test(value) }, { label: 'Symbol', test: (value) => /[^A-Za-z0-9]/.test(value) }]; function passwordMeetsRequirements(password) { return PASSWORD_REQUIREMENTS.every((requirement) => requirement.test(password)); } function PasswordRequirements({ password }) { return (<ul className="luiso-auth-requirements" aria-label="Password requirements">{PASSWORD_REQUIREMENTS.map((requirement) => { const met = requirement.test(password); return (<li key={requirement.label} className={met ? 'is-met' : ''} aria-label={`${requirement.label}: ${met ? 'met' : 'not met'}`}><span aria-hidden="true">{met ? '✓' : '○'}</span>{requirement.label}</li>); })}</ul>); } function PasswordInput({ id, autoComplete, placeholder, value, onChange }) { const [visible, setVisible] = useState(false); const label = visible ? 'Hide password' : 'Show password'; return (<div className="luiso-auth-password-wrap"><input id={id} name="password" type={visible ? 'text' : 'password'} autoComplete={autoComplete} value={value} onChange={onChange} placeholder={placeholder} /><button type="button" className="luiso-auth-eye" onClick={() => setVisible((current) => !current)} aria-label={label} aria-pressed={visible} title={label}>{visible ? (<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false"><path d="M9.88 9.88a3 3 0 1 0 4.24 4.24" /><path d="M10.73 5.08A10.43 10.43 0 0 1 12 5c7 0 11 7 11 7a13.16 13.16 0 0 1-1.67 2.68" /><path d="M6.61 6.61A13.526 13.526 0 0 0 2 12s3 7 10 7a9.74 9.74 0 0 0 5.39-1.61" /><line x1="2" y1="2" x2="22" y2="22" /></svg>) : (<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false"><path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z" /><circle cx="12" cy="12" r="3" /></svg>)}</button></div>); } /* Delivery copy follows the API's actual medium/destination. */ function parseDelivery(data) {   const delivery = data?.delivery || {};   const medium = String(data?.verificationMedium || delivery.medium || delivery.DeliveryMedium || '').toUpperCase();   const destination = data?.maskedDestination || delivery.destination || delivery.Destination || '';   return { medium, destination: typeof destination === 'string' ? destination : '' }; } function deliverySentence(delivery, lead) {   if (delivery?.medium === 'SMS') {     return `${lead} by text message${delivery.destination ? ` to ${delivery.destination}` : ''}.`;   }   return `${lead} to your email${delivery?.destination ? ` (${delivery.destination})` : ''}.`; } export default function AuthPanel() {
  const [open, setOpen] = useState(false);
  const [mode, setMode] = useState('login');
  const [profile, setProfile] = useState(null);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [code, setCode] = useState(''); const [newPassword, setNewPassword] = useState('');
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [busy, setBusy] = useState(false);
  const [resendIn, setResendIn] = useState(0);  const [verificationDelivery, setVerificationDelivery] = useState(null);

  useEffect(() => {
    if (resendIn <= 0) return undefined;
    const timer = window.setInterval(() => {
      setResendIn((seconds) => Math.max(0, seconds - 1));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [resendIn > 0]);

  useEffect(() => {
    if (!open) return undefined;
    const onKeyDown = (event) => {
      if (event.key === 'Escape') setOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open]);

  useEffect(() => {
    let cancelled = false;
    async function restoreSession() {
      const tokens = readTokens();
      const token = tokens.access || tokens.id;
      if (!token && !tokens.refresh) return;
      try {
        let data = token ? await postAuth('/auth/me', {}, token) : null;
        if (!data && tokens.refresh) {
          const refreshed = await postAuth('/auth/login', { refreshToken: tokens.refresh });
          const nextTokens = extractTokens(refreshed);
          storeTokens(nextTokens);
          data = await postAuth('/auth/me', {}, nextTokens.access || nextTokens.id);
        }
        if (!cancelled) {
          const restored = extractProfile(data);
          if (restored) {
            setProfile(restored);
            setMode('profile');
          }
        }
      } catch {
        if (!cancelled) {
          clearTokens();
          setProfile(null);
        }
      }
    }
    restoreSession();
    return () => {
      cancelled = true;
    };
  }, []);

  function switchMode(nextMode) {
    setMode(nextMode);
    setError('');
    setNotice('');
    setPassword('');
    setCode('');
  }

  function openPanel() {
    setMode(profile ? 'profile' : mode === 'profile' ? 'login' : mode);
    setOpen(true);
  }

  async function handleSignup(event) {
    event.preventDefault();
    const cleanEmail = email.trim().toLowerCase();
    const validation = validateSignup({ name, email: cleanEmail, phone, password });
    if (validation) {
      setNotice('');
      setError(validation);
      return;
    }
    setBusy(true);
    setError('');
    setNotice('');
    try {
      const data = await postAuth('/auth/signup', {
        email: cleanEmail,
        phone: normalizePhone(phone),
        name: name.trim(),
        password,
      });
      const delivery = parseDelivery(data);      setVerificationDelivery(delivery);
      setEmail(cleanEmail);
      setIdentifier(cleanEmail);
      setPassword('');
      setMode('confirm');
      setResendIn(RESEND_SECONDS);
      setNotice(
        delivery
          ? `${deliverySentence(delivery, 'We sent a verification code')} Enter it below to confirm your account.` : ''
          ,
      );
    } catch (err) {
      setError(err.message || 'We could not create your account. Please try again.');
    } finally {
      setBusy(false);
    }
  }

  async function handleConfirm(event) {
    event.preventDefault();
    const cleanEmail = email.trim().toLowerCase();
    const cleanCode = code.replace(/\s/g, '');
    if (!isValidEmail(cleanEmail)) {
      setError('Please enter the email address you signed up with.');
      return;
    }
    if (!/^\d{4,8}$/.test(cleanCode)) {
      setError('Please enter the verification code we sent you.');
      return;
    }
    setBusy(true);
    setError('');
    setNotice('');
    try {
      await postAuth('/auth/confirm', { email: cleanEmail, code: cleanCode });
      setCode('');
      setIdentifier(cleanEmail);
      setMode('login');
      setNotice('Your account is confirmed. Log in to continue.');
    } catch (err) {
      setError(err.message || 'That code could not be confirmed. Please try again.');
    } finally {
      setBusy(false);
    }
  }

  async function handleResend() {
    if (resendIn > 0 || busy) return;
    const cleanEmail = email.trim().toLowerCase();
    if (!isValidEmail(cleanEmail)) {
      setNotice('');
      setError('Please enter the email address you signed up with, then resend the code.');
      return;
    }
    setBusy(true);
    setError('');
    setNotice('');
    try {
      const data = await postAuth('/auth/confirm', { email: cleanEmail, resend: true }); const delivery = parseDelivery(data); setVerificationDelivery(delivery);
      setResendIn(RESEND_SECONDS);
      setNotice(deliverySentence(delivery, 'A new verification code is on its way'));
    } catch (err) {
      setError(err.message || 'We could not resend the code. Please try again.');
    } finally {
      setBusy(false);
    }
  }

  async function requestResetCode(cleanEmail) { const data = await postAuth('/auth/forgot', { email: cleanEmail }); const delivery = parseDelivery(data); setVerificationDelivery(delivery); setResendIn(RESEND_SECONDS); return data; } async function handleForgot(event) { event.preventDefault(); const cleanEmail = email.trim().toLowerCase(); if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) { setError('Please enter a valid email address.'); return; } setBusy(true); setError(''); setNotice(''); try { await requestResetCode(cleanEmail); setEmail(cleanEmail); setIdentifier(cleanEmail); setCode(''); setNewPassword(''); setMode('reset'); setNotice('If an account exists for that email, a password reset code is on its way. Enter it below with a new password.'); } catch (err) { setError(err.message || 'We could not send a reset code. Please try again.'); } finally { setBusy(false); } } async function handleResendReset() { const cleanEmail = email.trim().toLowerCase(); if (!cleanEmail || resendIn > 0) return; setBusy(true); setError(''); setNotice(''); try { await requestResetCode(cleanEmail); setNotice('If an account exists for that email, a new password reset code is on its way.'); } catch (err) { setError(err.message || 'We could not send a new reset code. Please try again.'); } finally { setBusy(false); } } async function handleReset(event) { event.preventDefault(); const cleanEmail = email.trim().toLowerCase(); const cleanCode = code.replace(/\D/g, ''); if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) { setError('Please enter a valid email address.'); return; } if (cleanCode.length !== 6) { setError('Enter the 6-digit code from your email.'); return; } if (!PASSWORD_REQUIREMENTS.every((requirement) => requirement.test(newPassword))) { setError('Your new password does not meet all the requirements below.'); return; } setBusy(true); setError(''); setNotice(''); try { await postAuth('/auth/reset', { email: cleanEmail, code: cleanCode, password: newPassword }); setIdentifier(cleanEmail); setPassword(''); setNewPassword(''); setCode(''); setMode('login'); setNotice('Your password has been reset. Log in with your new password.'); } catch (err) { setError(err.message || 'We could not reset your password. Please try again.'); } finally { setBusy(false); } } async function handleLogin(event) {
    event.preventDefault();
    const cleanIdentifier = identifier.trim();
    if (!cleanIdentifier) {
      setError('Please enter your email address.');
      return;
    }
    if (cleanIdentifier.includes('@') && !isValidEmail(cleanIdentifier)) {
      setError('Please enter a valid email address.');
      return;
    }
    if (!password) {
      setError('Please enter your password.');
      return;
    }
    const payload = cleanIdentifier.includes('@')
      ? { email: cleanIdentifier.toLowerCase(), password }
      : /^\+?[\d\s().-]+$/.test(cleanIdentifier)
        ? { phone: normalizePhone(cleanIdentifier), password }
        : { username: cleanIdentifier, password };
    setBusy(true);
    setError('');
    setNotice('');
    try {
      const data = await postAuth('/auth/login', payload);
      const tokens = extractTokens(data);
      if (!tokens.access && !tokens.id) {
        throw new Error('Login succeeded, but no session token was returned. Please try again.');
      }
      storeTokens(tokens);
      let nextProfile = extractProfile(data);
      try {
        const me = await postAuth('/auth/me', {}, tokens.access || tokens.id);
        nextProfile = extractProfile(me) || nextProfile;
      } catch {
        // The login response profile is enough if the profile lookup is unavailable.
      }
      setProfile(nextProfile || { name: cleanIdentifier, email: '', phone: '', role: 'member', status: '' });
      setPassword('');
      setMode('profile');
      setNotice('Welcome back to Luiso.');
    } catch (err) {
      setError(err.message || 'We could not log you in. Please check your details and try again.');
    } finally {
      setBusy(false);
    }
  }

  function handleLogout() {
    clearTokens();
    setProfile(null);
    setPassword('');
    setCode('');
    setMode('login');
    setError('');
    setNotice('You have been logged out.');
  }

  const displayName = profile?.name || 'Luiso member';
  const displayRole = profile?.role || 'member';
  const launchLabel = profile ? `${displayName.split(' ')[0]} \u00b7 ${displayRole}` : 'Log in \u00b7 Sign up';

  return (
    <div className="luiso-auth">
      <button type="button" className="luiso-auth-launch" onClick={openPanel} aria-haspopup="dialog">
        <span className="luiso-auth-launch-mark" aria-hidden="true">L</span>
        <span>{launchLabel}</span>
      </button>

      {open && (
        <div
          className="luiso-auth-overlay"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) setOpen(false);
          }}
        >
          <section className="luiso-auth-card" role="dialog" aria-modal="true" aria-label="Luiso account">
            <button type="button" className="luiso-auth-close" onClick={() => setOpen(false)} aria-label="Close account panel">
              \u00d7
            </button>
            <p className="luiso-auth-eyebrow">Luiso.ai</p>
            <h2 className="luiso-auth-title">
              {mode === 'signup' && 'Create your account'}
              {mode === 'login' && 'Welcome back'}
              {mode === 'confirm' && 'Verify your account'} {mode === 'forgot' && 'Forgot your password?'} {mode === 'reset' && 'Reset your password'}
              {mode === 'profile' && 'Your Luiso profile'}
            </h2>
            <p className="luiso-auth-subtitle">
              {mode === 'signup' && 'One account for stays, tables, yachts, and every Miami plan in between.'}
              {mode === 'login' && 'Log in to pick up right where you left off.'}
              {mode === 'confirm' && deliverySentence(verificationDelivery, 'Enter the verification code we sent')}
              {mode === 'forgot' && 'Enter your email and we will send you a reset code.'} {mode === 'reset' && deliverySentence(verificationDelivery, 'Enter the reset code we sent')} {mode === 'profile' && 'You are signed in for this browser session.'}
            </p>

            {(mode === 'login' || mode === 'signup') && (
              <div className="luiso-auth-tabs" role="tablist" aria-label="Account options">
                <button type="button" role="tab" aria-selected={mode === 'login'} className={mode === 'login' ? 'is-active' : ''} onClick={() => switchMode('login')}>
                  Log in
                </button>
                <button type="button" role="tab" aria-selected={mode === 'signup'} className={mode === 'signup' ? 'is-active' : ''} onClick={() => switchMode('signup')}>
                  Sign up
                </button>
              </div>
            )}

            {error && <p className="luiso-auth-message is-error" role="alert">{error}</p>}
            {notice && <p className="luiso-auth-message is-notice" aria-live="polite">{notice}</p>}

            {mode === 'signup' && (
              <form className="luiso-auth-form" onSubmit={handleSignup} noValidate>
                <label htmlFor="luiso-auth-name">Full name</label>
                <input id="luiso-auth-name" name="name" type="text" autoComplete="name" value={name} onChange={(event) => setName(event.target.value)} placeholder="Your name" />
                <label htmlFor="luiso-auth-email">Email</label>
                <input id="luiso-auth-email" name="email" type="email" autoComplete="email" value={email} onChange={(event) => setEmail(event.target.value)} placeholder="you@example.com" />
                <label htmlFor="luiso-auth-phone">Phone (optional)</label>
                <input id="luiso-auth-phone" name="phone" type="tel" autoComplete="tel" value={phone} onChange={(event) => setPhone(event.target.value)} placeholder="+1 305 555 0123" />
                <label htmlFor="luiso-auth-password">Password</label>
                <PasswordInput id="luiso-auth-password" autoComplete="new-password" value={password} onChange={(event) => setPassword(event.target.value)} placeholder="Create a password" />
                <PasswordRequirements password={password} />
                <button type="submit" className="luiso-auth-primary" disabled={busy || !passwordMeetsRequirements(password)}>{busy ? 'Creating account\u2026' : 'Create account'}</button>
                <button type="button" className="luiso-auth-link" onClick={() => switchMode('confirm')}>Already have a verification code?</button>
              </form>
            )}

            {mode === 'confirm' && (
              <form className="luiso-auth-form" onSubmit={handleConfirm} noValidate>
                <label htmlFor="luiso-auth-confirm-email">Email</label>
                <input id="luiso-auth-confirm-email" name="email" type="email" autoComplete="email" value={email} onChange={(event) => setEmail(event.target.value)} placeholder="you@example.com" />
                <label htmlFor="luiso-auth-code">Verification code</label>
                <input id="luiso-auth-code" className="luiso-auth-code" name="code" type="text" inputMode="numeric" autoComplete="one-time-code" maxLength="8" value={code} onChange={(event) => setCode(event.target.value.replace(/[^\d\s]/g, ''))} placeholder="123456" />
                <button type="submit" className="luiso-auth-primary" disabled={busy}>{busy ? 'Verifying\u2026' : 'Verify account'}</button>
                <button type="button" className="luiso-auth-secondary" onClick={handleResend} disabled={busy || resendIn > 0}>
                  {resendIn > 0 ? `Resend code in ${resendIn}s` : 'Resend code'}
                </button>
                <button type="button" className="luiso-auth-link" onClick={() => switchMode('login')}>Back to log in</button>
              </form>
            )}

            {mode === 'login' && (
              <form className="luiso-auth-form" onSubmit={handleLogin} noValidate>
                <label htmlFor="luiso-auth-identifier">Email</label>
                <input id="luiso-auth-identifier" name="identifier" type="text" autoComplete="username" value={identifier} onChange={(event) => setIdentifier(event.target.value)} placeholder="you@example.com" />
                <label htmlFor="luiso-auth-login-password">Password</label>
                <PasswordInput id="luiso-auth-login-password" autoComplete="current-password" value={password} onChange={(event) => setPassword(event.target.value)} placeholder="Your password" />
                <button type="submit" className="luiso-auth-primary" disabled={busy}>{busy ? 'Logging in\u2026' : 'Log in'}</button>
                <button type="button" className="luiso-auth-link" onClick={() => switchMode('confirm')}>Need to confirm your account?</button> <button type="button" className="luiso-auth-link" onClick={() => { setEmail(identifier.trim().toLowerCase()); switchMode('forgot'); }}>Forgot password?</button>
              </form>
            )}

            {mode === 'forgot' && (<form className="luiso-auth-form" onSubmit={handleForgot} noValidate><div className="luiso-auth-field"><label htmlFor="luiso-auth-forgot-email">Email</label><input id="luiso-auth-forgot-email" type="email" autoComplete="email" placeholder="you@example.com" value={email} onChange={(event) => setEmail(event.target.value)} required /></div><button type="submit" className="luiso-auth-primary" disabled={busy}>{busy ? 'Sending code...' : 'Send reset code'}</button><button type="button" className="luiso-auth-link" onClick={() => switchMode('login')}>Back to login</button></form>)} {mode === 'reset' && (<form className="luiso-auth-form" onSubmit={handleReset} noValidate><div className="luiso-auth-field"><label htmlFor="luiso-auth-reset-email">Email</label><input id="luiso-auth-reset-email" type="email" autoComplete="email" placeholder="you@example.com" value={email} onChange={(event) => setEmail(event.target.value)} required /></div><div className="luiso-auth-field"><label htmlFor="luiso-auth-reset-code">Reset code</label><input id="luiso-auth-reset-code" type="text" inputMode="numeric" autoComplete="one-time-code" placeholder="123456" maxLength={6} value={code} onChange={(event) => setCode(event.target.value.replace(/\D/g, '').slice(0, 6))} required /></div><div className="luiso-auth-field"><label htmlFor="luiso-auth-new-password">New password</label><PasswordInput id="luiso-auth-new-password" autoComplete="new-password" placeholder="Create a strong password" value={newPassword} onChange={(event) => setNewPassword(event.target.value)} /><ul className="luiso-auth-checklist" aria-live="polite">{PASSWORD_REQUIREMENTS.map((requirement) => { const met = requirement.test(newPassword); return (<li key={requirement.label} className={met ? 'is-met' : ''}><span aria-hidden="true">{met ? '✓' : '○'}</span>{requirement.label}</li>); })}</ul></div><button type="submit" className="luiso-auth-primary" disabled={busy}>{busy ? 'Resetting password...' : 'Reset password'}</button><button type="button" className="luiso-auth-link" onClick={handleResendReset} disabled={busy || resendIn > 0}>{resendIn > 0 ? `Resend code in ${resendIn}s` : 'Resend code'}</button><button type="button" className="luiso-auth-link" onClick={() => switchMode('login')}>Back to login</button></form>)} {mode === 'profile' && profile && (
              <div className="luiso-auth-profile">
                <div className="luiso-auth-avatar" aria-hidden="true">{displayName.charAt(0).toUpperCase()}</div>
                <h3>{displayName}</h3>
                <p className="luiso-auth-role">{displayRole}</p>
                <dl>
                  {profile.email && (<><dt>Email</dt><dd>{profile.email}</dd></>)}
                  {profile.phone && (<><dt>Phone</dt><dd>{profile.phone}</dd></>)}
                  {profile.status && (<><dt>Status</dt><dd>{profile.status}</dd></>)}
                </dl>
                <button type="button" className="luiso-auth-primary" onClick={() => setOpen(false)}>Continue browsing</button>
                <button type="button" className="luiso-auth-secondary" onClick={handleLogout}>Log out</button>
              </div>
            )}
          </section>
        </div>
      )}
    </div>
  );
}
