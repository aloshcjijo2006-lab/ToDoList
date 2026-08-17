import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { authAPI, getToken, setToken } from '../services/api';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [authError, setAuthError] = useState(null);

  // Restore session if token exists
  useEffect(() => {
    const initializeAuth = async () => {
      const token = getToken();
      if (!token) {
        setIsLoading(false);
        return;
      }

      try {
        const userData = await authAPI.getCurrentUser();
        setUser(userData);
      } catch (err) {
        console.warn('Failed to restore session:', err.message);
        setToken(null);
        setUser(null);
      } finally {
        setIsLoading(false);
      }
    };

    initializeAuth();
  }, []);

  const login = async (username, password) => {
    setAuthError(null);
    try {
      const response = await authAPI.login({ username, password });
      setToken(response.token);
      setUser(response.user);
      return response.user;
    } catch (err) {
      setAuthError(err.message);
      throw err;
    }
  };

  const register = async (username, password, password_confirm, email = '') => {
    setAuthError(null);
    try {
      const response = await authAPI.register({
        username,
        password,
        password_confirm,
        email,
      });
      setToken(response.token);
      setUser(response.user);
      return response.user;
    } catch (err) {
      setAuthError(err.message);
      throw err;
    }
  };

  const logout = async () => {
    try {
      await authAPI.logout();
    } catch (err) {
      console.warn('Logout API error:', err.message);
    } finally {
      setToken(null);
      setUser(null);
    }
  };

  const value = {
    user,
    isAuthenticated: !!user,
    isLoading,
    authError,
    setAuthError,
    login,
    register,
    logout,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
