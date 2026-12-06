import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { authApi } from '../api/taskApi';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [currentUser, setCurrentUser] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);

  const refreshMe = useCallback(async () => {
    try {
      const user = await authApi.getMe();
      setCurrentUser(user);
      return user;
    } catch {
      setCurrentUser(null);
      return null;
    } finally {
      setAuthLoading(false);
    }
  }, []);

  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        const user = await authApi.getMe();
        if (mounted) setCurrentUser(user);
      } catch {
        if (mounted) setCurrentUser(null);
      } finally {
        if (mounted) setAuthLoading(false);
      }
    })();
    return () => {
      mounted = false;
    };
  }, []);

  useEffect(() => {
    const handleUnauthorized = () => {
      setCurrentUser(null);
    };
    window.addEventListener('auth:unauthorized', handleUnauthorized);
    return () => window.removeEventListener('auth:unauthorized', handleUnauthorized);
  }, []);

  const login = useCallback(async (email, password) => {
    const user = await authApi.login({ email, password });
    setCurrentUser(user);
    return user;
  }, []);

  const register = useCallback(async (payload) => {
    const user = await authApi.register(payload);
    setCurrentUser(user);
    return user;
  }, []);

  const googleLogin = useCallback(async (payload) => {
    const user = await authApi.googleLogin(payload);
    setCurrentUser(user);
    return user;
  }, []);

  const socialLogin = useCallback(async (payload) => {
    const user = await authApi.socialLogin(payload);
    setCurrentUser(user);
    return user;
  }, []);

  const logout = useCallback(async () => {
    try {
      await authApi.logout();
    } finally {
      setCurrentUser(null);
    }
  }, []);

  const forgotPassword = useCallback(async (email) => {
    return authApi.forgotPassword(email);
  }, []);

  const resetPassword = useCallback(async (token, password) => {
    const res = await authApi.resetPassword(token, password);
    if (res?.data) {
      setCurrentUser(res.data);
    }
    return res;
  }, []);

  const updatePreferences = useCallback(async (preferences) => {
    const updatedUser = await authApi.updatePreferences(preferences);
    setCurrentUser(updatedUser);
    return updatedUser;
  }, []);

  const hasRole = useCallback(
    (...roles) => {
      if (!currentUser?.role) return false;
      return roles.includes(currentUser.role);
    },
    [currentUser]
  );

  const value = {
    currentUser,
    setCurrentUser,
    isAuthenticated: Boolean(currentUser),
    authLoading,
    login,
    register,
    googleLogin,
    socialLogin,
    logout,
    forgotPassword,
    resetPassword,
    updatePreferences,
    refreshMe,
    hasRole
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return ctx;
};
