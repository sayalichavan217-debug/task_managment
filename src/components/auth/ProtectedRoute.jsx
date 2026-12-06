import React from 'react';
import { Loader2, ShieldAlert } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { AuthPage } from './AuthPage';

export const ProtectedRoute = ({ children, allowedRoles = null, fallback = null }) => {
  const { isAuthenticated, authLoading, currentUser } = useAuth();

  if (authLoading) {
    return (
      <div
        style={{
          minHeight: '100vh',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          gap: '12px',
          backgroundColor: 'var(--bg-app)',
          color: 'var(--text-primary)'
        }}
      >
        <Loader2 size={30} className="spin-icon" color="var(--jira-blue)" />
        <span style={{ fontSize: '14px', fontWeight: 600 }}>Verifying session...</span>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <AuthPage />;
  }

  if (Array.isArray(allowedRoles) && allowedRoles.length > 0 && !allowedRoles.includes(currentUser?.role)) {
    if (fallback) return fallback;
    return (
      <div
        style={{
          padding: '32px',
          maxWidth: '480px',
          margin: '48px auto',
          backgroundColor: 'var(--bg-surface)',
          borderRadius: 'var(--radius-lg)',
          border: '1px solid var(--border-subtle)',
          textAlign: 'center',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: '10px'
        }}
      >
        <ShieldAlert size={28} color="var(--color-urgent)" />
        <h3 style={{ margin: 0, fontSize: '16px' }}>Access Restricted</h3>
        <p style={{ margin: 0, fontSize: '13px', color: 'var(--text-secondary)' }}>
          Your role ({currentUser?.role}) does not have permission to access this section.
        </p>
      </div>
    );
  }

  return children;
};
