import { createContext, useContext, useEffect, useState } from 'react';
import { clearSession, getStoredName, getToken } from '../services/api.js';

const AuthContext = createContext(null);

// Read the userId from the JWT payload (no signature verification - just for UI).
function getUserIdFromToken(token) {
  try {
    const payloadPart = token.split('.')[1];
    if (!payloadPart) return null;
    const base64 = payloadPart.replace(/-/g, '+').replace(/_/g, '/');
    const payload = JSON.parse(atob(base64));
    return typeof payload.userId === 'number' ? payload.userId : null;
  } catch {
    return null;
  }
}

function getInitialAuth() {
  const token = getToken();
  const name = getStoredName();

  if (token && name) {
    return {
      isAuthenticated: true,
      userName: name,
      userId: getUserIdFromToken(token),
    };
  }

  // If only one piece exists, clear the inconsistent session.
  if (token || name) {
    clearSession();
  }

  return { isAuthenticated: false, userName: null, userId: null };
}

export function AuthProvider({ children }) {
  // Read localStorage synchronously so protected routes work on first render/refresh.
  const initialAuth = getInitialAuth();
  const [userName, setUserName] = useState(initialAuth.userName);
  const [userId, setUserId] = useState(initialAuth.userId);
  const [isAuthenticated, setIsAuthenticated] = useState(initialAuth.isAuthenticated);

  // Save login info (token + name) after a successful login.
  const login = (token, name) => {
    localStorage.setItem('token', token);
    localStorage.setItem('name', name);
    setUserName(name);
    setUserId(getUserIdFromToken(token));
    setIsAuthenticated(true);
  };

  // Log out on the frontend: clear storage and auth state.
  const logout = () => {
    clearSession();
    setUserName(null);
    setUserId(null);
    setIsAuthenticated(false);
  };

  // Keep React auth state in sync if a 401 response clears the stored session.
  useEffect(() => {
    const handleForcedLogout = () => {
      setUserName(null);
      setUserId(null);
      setIsAuthenticated(false);
    };

    window.addEventListener('auth:logout', handleForcedLogout);
    return () => window.removeEventListener('auth:logout', handleForcedLogout);
  }, []);

  const value = {
    userName,
    userId,
    isAuthenticated,
    login,
    logout,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
