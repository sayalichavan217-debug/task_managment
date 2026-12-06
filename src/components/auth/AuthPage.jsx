import React, { useState, useRef } from 'react';
import { useAuth } from '../../context/AuthContext';
import { authApi } from '../../api/taskApi';
import { isValidPasswordFormat, PASSWORD_RULE_MESSAGE } from '../../constants/data';
import { Lock, Mail, User, KeyRound, ArrowLeft, CheckCircle2, AlertCircle, Eye, EyeOff, X } from 'lucide-react';

const ROLES = ['Admin', 'Project Manager', 'Developer', 'Tester'];

const DEMO_ACCOUNTS = [
  { label: 'Admin', email: 'sarah.c@jira.internal', role: 'Admin', color: '#7C3AED' },
  { label: 'PM', email: 'alex.m@jira.internal', role: 'Project Manager', color: '#2563EB' },
  { label: 'Developer', email: 'david.k@jira.internal', role: 'Developer', color: '#059669' },
  { label: 'Tester', email: 'elena.b@jira.internal', role: 'Tester', color: '#DC2626' }
];

const SOCIAL_PROVIDERS = [
  {
    id: 'google',
    label: 'Google',
    title: 'Continue with Google',
    emailPlaceholder: 'Enter your Google email'
  },
  {
    id: 'microsoft',
    label: 'Microsoft',
    title: 'Continue with Microsoft',
    emailPlaceholder: 'Enter your Microsoft email'
  },
  {
    id: 'apple',
    label: 'Apple',
    title: 'Continue with Apple',
    emailPlaceholder: 'Enter your Apple ID email'
  },
  {
    id: 'slack',
    label: 'Slack',
    title: 'Continue with Slack',
    emailPlaceholder: 'Enter your Slack email'
  }
];

const ProviderIcon = ({ id, size = 18 }) => {
  if (id === 'passkey') {
    return <KeyRound size={size} strokeWidth={2} />;
  }
  if (id === 'google') {
    return (
      <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true">
        <path fill="#4285F4" d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17z" />
        <path fill="#34A853" d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24z" />
        <path fill="#FBBC05" d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14z" />
        <path fill="#EA4335" d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96z" />
      </svg>
    );
  }
  if (id === 'microsoft') {
    return (
      <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true">
        <rect x="2" y="2" width="9.5" height="9.5" fill="#F25022" />
        <rect x="12.5" y="2" width="9.5" height="9.5" fill="#7FBA00" />
        <rect x="2" y="12.5" width="9.5" height="9.5" fill="#00A4EF" />
        <rect x="12.5" y="12.5" width="9.5" height="9.5" fill="#FFB900" />
      </svg>
    );
  }
  if (id === 'apple') {
    return (
      <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
        <path d="M16.365 1.43c0 1.14-.493 2.27-1.177 3.08-.744.9-1.99 1.57-2.987 1.57-.12 0-.23-.02-.3-.03-.01-.06-.04-.22-.04-.39 0-1.15.572-2.27 1.206-2.98.804-.94 2.142-1.64 3.248-1.68.03.13.05.28.05.43zm4.565 15.71c-.03.07-.463 1.58-1.518 3.12-.945 1.34-1.94 2.71-3.43 2.71-1.517 0-1.9-.88-3.63-.88-1.698 0-2.302.91-3.67.91-1.377 0-2.332-1.26-3.428-2.8-1.287-1.82-2.323-4.63-2.323-7.28 0-4.28 2.797-6.55 5.552-6.55 1.448 0 2.675.95 3.6.95.865 0 2.222-1.01 3.902-1.01.613 0 2.886.06 4.374 2.19-.13.09-2.383 1.37-2.383 4.19 0 3.26 2.854 4.42 2.955 4.45z" />
      </svg>
    );
  }
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true">
      <path fill="#E01E5A" d="M5.042 15.165a2.528 2.528 0 0 1-2.52 2.523A2.528 2.528 0 0 1 0 15.165a2.527 2.527 0 0 1 2.522-2.52h2.52v2.52zm1.271 0a2.527 2.527 0 0 1 2.521-2.52 2.527 2.527 0 0 1 2.521 2.52v6.313A2.528 2.528 0 0 1 8.834 24a2.528 2.528 0 0 1-2.521-2.522v-6.313z" />
      <path fill="#36C5F0" d="M8.834 5.042a2.528 2.528 0 0 1-2.521-2.52A2.528 2.528 0 0 1 8.834 0a2.528 2.528 0 0 1 2.521 2.522v2.52H8.834zm0 1.271a2.528 2.528 0 0 1 2.521 2.521 2.528 2.528 0 0 1-2.521 2.521H2.522A2.528 2.528 0 0 1 0 8.834a2.528 2.528 0 0 1 2.522-2.521h6.312z" />
      <path fill="#2EB67D" d="M18.956 8.834a2.528 2.528 0 0 1 2.522-2.521A2.528 2.528 0 0 1 24 8.834a2.528 2.528 0 0 1-2.522 2.521h-2.522V8.834zm-1.27 0a2.528 2.528 0 0 1-2.522 2.521 2.527 2.527 0 0 1-2.521-2.521V2.522A2.527 2.527 0 0 1 15.164 0a2.528 2.528 0 0 1 2.522 2.522v6.312z" />
      <path fill="#ECB22E" d="M15.164 18.956a2.528 2.528 0 0 1 2.522 2.522A2.528 2.528 0 0 1 15.164 24a2.527 2.527 0 0 1-2.521-2.522v-2.522h2.521zm0-1.27a2.527 2.527 0 0 1-2.521-2.522 2.527 2.527 0 0 1 2.521-2.521h6.314A2.528 2.528 0 0 1 24 15.164a2.528 2.528 0 0 1-2.522 2.522h-6.314z" />
    </svg>
  );
};

export const AuthPage = () => {
  const { login, register, socialLogin, forgotPassword, resetPassword } = useAuth();

  const [mode, setMode] = useState('login'); // 'login' | 'register' | 'forgot' | 'reset'
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState('Developer');
  const [resetToken, setResetToken] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [activeProvider, setActiveProvider] = useState(null);
  const [providerEmail, setProviderEmail] = useState('');
  const [providerName, setProviderName] = useState('');
  const [providerError, setProviderError] = useState('');
  const [error, setError] = useState('');
  const [infoMessage, setInfoMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const loginPasswordRef = useRef(null);

  const switchMode = (nextMode) => {
    setMode(nextMode);
    setShowPassword(false);
    setError('');
    setInfoMessage('');
  };

  const handleLoginSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (!email.trim() || !password.trim()) {
      setError('Please enter your email and password.');
      return;
    }
    if (!isValidPasswordFormat(password)) {
      setError(PASSWORD_RULE_MESSAGE);
      return;
    }

    setSubmitting(true);
    try {
      await login(email.trim(), password);
    } catch (err) {
      setError(err.message || 'Invalid credentials');
    } finally {
      setSubmitting(false);
    }
  };

  const handleRegisterSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (!name.trim() || !email.trim() || !password) {
      setError('Name, email, and password are required.');
      return;
    }
    if (!isValidPasswordFormat(password)) {
      setError(PASSWORD_RULE_MESSAGE);
      return;
    }

    setSubmitting(true);
    try {
      await register({
        name: name.trim(),
        email: email.trim(),
        password,
        role
      });
    } catch (err) {
      setError(err.message || 'Registration failed');
    } finally {
      setSubmitting(false);
    }
  };

  const handleForgotSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setInfoMessage('');
    if (!email.trim()) {
      setError('Please enter your registered email address.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await forgotPassword(email.trim());
      if (res.resetToken) {
        setResetToken(res.resetToken);
      }
      setInfoMessage(res.message || 'Reset token generated. Enter your new password below.');
      setMode('reset');
    } catch (err) {
      setError(err.message || 'Could not generate password reset token');
    } finally {
      setSubmitting(false);
    }
  };

  const handleResetSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (!resetToken.trim() || !newPassword) {
      setError('Reset token and new password are required.');
      return;
    }
    if (!isValidPasswordFormat(newPassword)) {
      setError(PASSWORD_RULE_MESSAGE);
      return;
    }

    setSubmitting(true);
    try {
      await resetPassword(resetToken.trim(), newPassword);
    } catch (err) {
      setError(err.message || 'Password reset failed');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDemoFill = (demoEmail) => {
    setError('');
    setEmail(demoEmail);
    setPassword('');
    setTimeout(() => {
      loginPasswordRef.current?.focus();
    }, 0);
  };

  const handleProviderButtonClick = async (provider) => {
    setError('');
    setProviderError('');
    if (provider.id === 'google') {
      try {
        const cfg = await authApi.getGoogleConfig();
        if (cfg?.oauthEnabled) {
          const apiBase = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';
          window.location.href = `${apiBase}/auth/google`;
          return;
        }
      } catch {
        // Fallback to local Google Connect modal
      }
    }

    setProviderEmail(email.trim() || '');
    setProviderName('');
    setActiveProvider(provider);
  };

  const handleProviderConnectSubmit = async (e) => {
    e.preventDefault();
    if (!activeProvider) return;
    setProviderError('');
    const targetEmail = providerEmail.trim();
    if (!targetEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(targetEmail)) {
      setProviderError('Please enter a valid email address.');
      return;
    }

    setSubmitting(true);
    try {
      await socialLogin({
        provider: activeProvider.id,
        email: targetEmail,
        name: providerName.trim() || undefined
      });
      setActiveProvider(null);
    } catch (err) {
      setProviderError(err.message || `Could not connect ${activeProvider.label} account.`);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      style={{
        minHeight: '100vh',
        backgroundColor: 'var(--bg-app)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '24px'
      }}
    >
      <div
        style={{
          width: '100%',
          maxWidth: '440px',
          backgroundColor: 'var(--bg-surface)',
          borderRadius: 'var(--radius-lg)',
          border: '1px solid var(--border-subtle)',
          boxShadow: 'var(--shadow-lg)',
          padding: '28px',
          display: 'flex',
          flexDirection: 'column',
          gap: '18px'
        }}
      >
        {/* Brand Header */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div className="jira-brand" style={{ cursor: 'default' }}>
            <div className="jira-logo-icon">
              <svg viewBox="0 0 24 24" fill="currentColor" width="24" height="24">
                <path d="M11.53 2c0 2.4 1.97 4.35 4.4 4.35h1.78v1.74c0 2.4 1.97 4.35 4.4 4.35V2h-10.58zm-5.76 5.8c0 2.4 1.97 4.35 4.4 4.35h1.78v1.74c0 2.4 1.97 4.35 4.4 4.35V7.8H5.77zm-5.77 5.8c0 2.4 1.97 4.35 4.4 4.35h1.78v1.74c0 2.4 1.97 4.35 4.4 4.35v-10.44H0z"/>
              </svg>
            </div>
            <div className="brand-text-container">
              <span className="brand-name">Jira Agile</span>
              <span className="brand-badge">Software</span>
            </div>
          </div>

          <span style={{ fontSize: '11px', color: 'var(--text-tertiary)', fontWeight: 600 }}>
            HttpOnly JWT Auth
          </span>
        </div>

        {/* Mode Tabs for Login / Register */}
        {(mode === 'login' || mode === 'register') && (
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: '1fr 1fr',
              gap: '6px',
              padding: '4px',
              backgroundColor: 'var(--bg-surface-secondary)',
              borderRadius: 'var(--radius-md)',
              border: '1px solid var(--border-subtle)'
            }}
          >
            <button
              type="button"
              onClick={() => switchMode('login')}
              style={{
                padding: '7px 12px',
                borderRadius: '5px',
                fontSize: '13px',
                fontWeight: 600,
                backgroundColor: mode === 'login' ? 'var(--bg-surface)' : 'transparent',
                color: mode === 'login' ? 'var(--jira-blue)' : 'var(--text-secondary)',
                boxShadow: mode === 'login' ? 'var(--shadow-xs)' : 'none'
              }}
            >
              Sign In
            </button>
            <button
              type="button"
              onClick={() => switchMode('register')}
              style={{
                padding: '7px 12px',
                borderRadius: '5px',
                fontSize: '13px',
                fontWeight: 600,
                backgroundColor: mode === 'register' ? 'var(--bg-surface)' : 'transparent',
                color: mode === 'register' ? 'var(--jira-blue)' : 'var(--text-secondary)',
                boxShadow: mode === 'register' ? 'var(--shadow-xs)' : 'none'
              }}
            >
              Create Account
            </button>
          </div>
        )}

        {/* Error / Success Messages */}
        {error && (
          <div
            role="alert"
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              padding: '10px 12px',
              borderRadius: '6px',
              backgroundColor: 'rgba(220, 38, 38, 0.1)',
              border: '1px solid rgba(220, 38, 38, 0.3)',
              color: 'var(--color-urgent)',
              fontSize: '12px',
              fontWeight: 500
            }}
          >
            <AlertCircle size={15} style={{ flexShrink: 0 }} />
            <span>{error}</span>
          </div>
        )}

        {infoMessage && (
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              padding: '10px 12px',
              borderRadius: '6px',
              backgroundColor: 'rgba(16, 185, 129, 0.1)',
              border: '1px solid rgba(16, 185, 129, 0.3)',
              color: 'var(--color-story)',
              fontSize: '12px',
              fontWeight: 500
            }}
          >
            <CheckCircle2 size={15} style={{ flexShrink: 0 }} />
            <span>{infoMessage}</span>
          </div>
        )}

        {/* LOGIN FORM */}
        {mode === 'login' && (
          <form onSubmit={handleLoginSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
            <div className="form-group">
              <label className="form-label" htmlFor="login-email">Email Address</label>
              <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
                <Mail size={14} style={{ position: 'absolute', left: '10px', color: 'var(--text-tertiary)' }} />
                <input
                  id="login-email"
                  type="email"
                  className="form-input"
                  style={{ paddingLeft: '32px' }}
                  placeholder="Enter your email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  autoFocus
                />
              </div>
            </div>

            <div className="form-group">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <label className="form-label" htmlFor="login-password">Password</label>
                <button
                  type="button"
                  onClick={() => switchMode('forgot')}
                  style={{ fontSize: '11px', color: 'var(--jira-blue)', fontWeight: 600 }}
                >
                  Forgot password?
                </button>
              </div>
              <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
                <Lock size={14} style={{ position: 'absolute', left: '10px', color: 'var(--text-tertiary)' }} />
                <input
                  ref={loginPasswordRef}
                  id="login-password"
                  type={showPassword ? 'text' : 'password'}
                  className="form-input"
                  style={{ paddingLeft: '32px', paddingRight: '36px' }}
                  placeholder=""
                  maxLength={8}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  title={showPassword ? 'Hide password' : 'Show password'}
                  style={{
                    position: 'absolute',
                    right: '8px',
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    padding: '4px',
                    color: 'var(--text-tertiary)',
                    cursor: 'pointer'
                  }}
                >
                  {showPassword ? <EyeOff size={15} /> : <Eye size={15} />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              className="btn-primary"
              disabled={submitting || !email.trim() || !password.trim()}
              style={{
                width: '100%',
                padding: '9px 14px',
                fontWeight: 600,
                opacity: submitting || !email.trim() || !password.trim() ? 0.6 : 1,
                cursor: submitting || !email.trim() || !password.trim() ? 'not-allowed' : 'pointer'
              }}
            >
              {submitting ? 'Signing in...' : 'Sign In to Workspace'}
            </button>

            {/* Quick Demo Role Switcher */}
            <div
              style={{
                marginTop: '6px',
                paddingTop: '14px',
                borderTop: '1px solid var(--border-subtle)',
                display: 'flex',
                flexDirection: 'column',
                gap: '8px'
              }}
            >
              <span style={{ fontSize: '11px', color: 'var(--text-secondary)', fontWeight: 600 }}>
                Demo Accounts (select role, then enter password: <code>pass1234</code>)
              </span>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '6px' }}>
                {DEMO_ACCOUNTS.map((acc) => (
                  <button
                    key={acc.email}
                    type="button"
                    disabled={submitting}
                    onClick={() => handleDemoFill(acc.email)}
                    className="btn-secondary"
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: '6px',
                      fontSize: '11px',
                      padding: '6px 8px'
                    }}
                  >
                    <span
                      style={{
                        width: '8px',
                        height: '8px',
                        borderRadius: '50%',
                        backgroundColor: acc.color
                      }}
                    />
                    <span>{acc.role}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Or login with Passkey */}
            <div
              style={{
                marginTop: '4px',
                paddingTop: '14px',
                borderTop: '1px solid var(--border-subtle)',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                gap: '10px'
              }}
            >
              <span style={{ fontSize: '12px', color: 'var(--text-secondary)', fontWeight: 500 }}>
                Or login with:
              </span>
              <button
                type="button"
                disabled={submitting}
                onClick={() =>
                  handleProviderButtonClick({
                    id: 'passkey',
                    label: 'Passkey',
                    title: 'Sign in with Passkey',
                    emailPlaceholder: 'Enter your email'
                  })
                }
                className="btn-secondary"
                style={{
                  width: '100%',
                  padding: '9px 14px',
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '10px',
                  fontSize: '13px',
                  fontWeight: 600,
                  backgroundColor: 'var(--bg-surface)',
                  border: '1px solid var(--border-medium)'
                }}
              >
                <ProviderIcon id="passkey" size={18} />
                <span>Passkey</span>
              </button>
            </div>

            {/* Or continue with: Google, Microsoft, Apple, Slack */}
            <div
              style={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                gap: '8px'
              }}
            >
              <span style={{ fontSize: '12px', color: 'var(--text-secondary)', fontWeight: 500 }}>
                Or continue with:
              </span>
              {SOCIAL_PROVIDERS.map((provider) => (
                <button
                  key={provider.id}
                  type="button"
                  disabled={submitting}
                  onClick={() => handleProviderButtonClick(provider)}
                  className="btn-secondary"
                  style={{
                    width: '100%',
                    padding: '9px 14px',
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '10px',
                    fontSize: '13px',
                    fontWeight: 600,
                    backgroundColor: 'var(--bg-surface)',
                    border: '1px solid var(--border-medium)'
                  }}
                >
                  <ProviderIcon id={provider.id} size={18} />
                  <span>{provider.label}</span>
                </button>
              ))}
            </div>
          </form>
        )}

        {/* REGISTER FORM */}
        {mode === 'register' && (
          <form onSubmit={handleRegisterSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            <div className="form-group">
              <label className="form-label" htmlFor="reg-name">Full Name</label>
              <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
                <User size={14} style={{ position: 'absolute', left: '10px', color: 'var(--text-tertiary)' }} />
                <input
                  id="reg-name"
                  type="text"
                  className="form-input"
                  style={{ paddingLeft: '32px' }}
                  placeholder="e.g. Jordan Lee"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  autoFocus
                />
              </div>
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="reg-email">Email Address</label>
              <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
                <Mail size={14} style={{ position: 'absolute', left: '10px', color: 'var(--text-tertiary)' }} />
                <input
                  id="reg-email"
                  type="email"
                  className="form-input"
                  style={{ paddingLeft: '32px' }}
                  placeholder="jordan@company.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </div>
            </div>

            <div className="form-grid-2">
              <div className="form-group">
                <label className="form-label" htmlFor="reg-password">Password</label>
                <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
                  <input
                    id="reg-password"
                    type={showPassword ? 'text' : 'password'}
                    className="form-input"
                    style={{ paddingRight: '34px' }}
                    placeholder=""
                    maxLength={8}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    title={showPassword ? 'Hide password' : 'Show password'}
                    style={{
                      position: 'absolute',
                      right: '8px',
                      display: 'inline-flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      padding: '4px',
                      color: 'var(--text-tertiary)',
                      cursor: 'pointer'
                    }}
                  >
                    {showPassword ? <EyeOff size={14} /> : <Eye size={14} />}
                  </button>
                </div>
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="reg-role">Role</label>
                <select
                  id="reg-role"
                  className="form-select"
                  value={role}
                  onChange={(e) => setRole(e.target.value)}
                >
                  {ROLES.map((r) => (
                    <option key={r} value={r}>
                      {r}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <button
              type="submit"
              className="btn-primary"
              disabled={submitting}
              style={{ width: '100%', padding: '9px 14px', fontWeight: 600, marginTop: '4px' }}
            >
              {submitting ? 'Creating Account...' : 'Register & Sign In'}
            </button>
          </form>
        )}

        {/* FORGOT PASSWORD FORM */}
        {mode === 'forgot' && (
          <form onSubmit={handleForgotSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <button
                type="button"
                onClick={() => switchMode('login')}
                className="btn-secondary"
                style={{ padding: '4px 8px', fontSize: '12px', display: 'inline-flex', alignItems: 'center', gap: '4px' }}
              >
                <ArrowLeft size={13} /> Back
              </button>
              <h2 style={{ margin: 0, fontSize: '15px', fontWeight: 700 }}>Forgot Password</h2>
            </div>

            <p style={{ margin: 0, fontSize: '12px', color: 'var(--text-secondary)' }}>
              Enter your registered email address to generate a secure password reset token.
            </p>

            <div className="form-group">
              <label className="form-label" htmlFor="forgot-email">Registered Email</label>
              <input
                id="forgot-email"
                type="email"
                className="form-input"
                placeholder="name@company.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                autoFocus
              />
            </div>

            <button type="submit" className="btn-primary" disabled={submitting}>
              {submitting ? 'Generating Token...' : 'Request Reset Token'}
            </button>
          </form>
        )}

        {/* RESET PASSWORD FORM */}
        {mode === 'reset' && (
          <form onSubmit={handleResetSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <button
                type="button"
                onClick={() => switchMode('login')}
                className="btn-secondary"
                style={{ padding: '4px 8px', fontSize: '12px', display: 'inline-flex', alignItems: 'center', gap: '4px' }}
              >
                <ArrowLeft size={13} /> Back
              </button>
              <h2 style={{ margin: 0, fontSize: '15px', fontWeight: 700 }}>Reset Password</h2>
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="reset-token-input">Reset Token</label>
              <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
                <KeyRound size={14} style={{ position: 'absolute', left: '10px', color: 'var(--text-tertiary)' }} />
                <input
                  id="reset-token-input"
                  type="text"
                  className="form-input"
                  style={{ paddingLeft: '32px', fontFamily: 'var(--font-mono)', fontSize: '12px' }}
                  placeholder="Paste reset token"
                  value={resetToken}
                  onChange={(e) => setResetToken(e.target.value)}
                />
              </div>
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="reset-new-password">New Password</label>
              <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
                <input
                  id="reset-new-password"
                  type={showPassword ? 'text' : 'password'}
                  className="form-input"
                  style={{ paddingRight: '36px' }}
                  placeholder=""
                  maxLength={8}
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  required
                  autoFocus
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  title={showPassword ? 'Hide password' : 'Show password'}
                  style={{
                    position: 'absolute',
                    right: '8px',
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    padding: '4px',
                    color: 'var(--text-tertiary)',
                    cursor: 'pointer'
                  }}
                >
                  {showPassword ? <EyeOff size={15} /> : <Eye size={15} />}
                </button>
              </div>
            </div>

            <button type="submit" className="btn-primary" disabled={submitting}>
              {submitting ? 'Resetting Password...' : 'Reset Password & Sign In'}
            </button>
          </form>
        )}
      </div>

      {/* Provider Account Connect Modal (Passkey / Google / Microsoft / Apple / Slack) */}
      {activeProvider && (
        <div
          className="modal-backdrop"
          onClick={() => setActiveProvider(null)}
          role="presentation"
          style={{ zIndex: 1100 }}
        >
          <div
            className="modal-dialog"
            onClick={(e) => e.stopPropagation()}
            role="dialog"
            aria-modal="true"
            aria-labelledby="provider-connect-title"
            style={{ maxWidth: '400px' }}
          >
            <div className="modal-header">
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <ProviderIcon id={activeProvider.id} size={18} />
                <h3 id="provider-connect-title" className="modal-title" style={{ fontSize: '15px' }}>
                  {activeProvider.title}
                </h3>
              </div>
              <button
                type="button"
                className="modal-close-btn"
                onClick={() => setActiveProvider(null)}
                title="Close"
              >
                <X size={16} />
              </button>
            </div>

            <form onSubmit={handleProviderConnectSubmit}>
              <div className="modal-body" style={{ gap: '12px' }}>
                <p style={{ margin: 0, fontSize: '12px', color: 'var(--text-secondary)' }}>
                  Enter your {activeProvider.label} account email to connect and sign into the Jira Agile workspace.
                </p>

                {providerError && (
                  <div
                    role="alert"
                    style={{
                      padding: '8px 10px',
                      borderRadius: '6px',
                      backgroundColor: 'rgba(220, 38, 38, 0.1)',
                      color: 'var(--color-urgent)',
                      fontSize: '12px'
                    }}
                  >
                    {providerError}
                  </div>
                )}

                <div className="form-group">
                  <label className="form-label" htmlFor="provider-email-input">
                    Email <span className="required-star">*</span>
                  </label>
                  <input
                    id="provider-email-input"
                    type="email"
                    className="form-input"
                    placeholder={activeProvider.emailPlaceholder || 'Enter your email'}
                    value={providerEmail}
                    onChange={(e) => setProviderEmail(e.target.value)}
                    required
                    autoFocus
                  />
                </div>

                <div className="form-group">
                  <label className="form-label" htmlFor="provider-name-input">
                    Display Name (optional)
                  </label>
                  <input
                    id="provider-name-input"
                    type="text"
                    className="form-input"
                    placeholder="e.g. Sayali Chavan"
                    value={providerName}
                    onChange={(e) => setProviderName(e.target.value)}
                  />
                </div>
              </div>

              <div className="modal-footer">
                <button
                  type="button"
                  className="btn-secondary"
                  onClick={() => setActiveProvider(null)}
                  disabled={submitting}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="btn-primary"
                  disabled={submitting || !providerEmail.trim()}
                >
                  {submitting ? 'Connecting...' : `Continue with ${activeProvider.label}`}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
