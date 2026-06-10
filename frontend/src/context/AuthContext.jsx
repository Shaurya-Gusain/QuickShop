import { createContext, useContext, useState, useEffect } from 'react';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;

const AuthContext = createContext();

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => localStorage.getItem('access_token') || null);
  const [refreshToken, setRefreshToken] = useState(() => localStorage.getItem('refresh_token') || null);
  const [user, setUser] = useState(() => {
    const storedUser = localStorage.getItem('user');
    return storedUser ? JSON.parse(storedUser) : null;
  });
  const [loading, setLoading] = useState(true);

  // Helper to decode basic JWT payload fields without a heavy library
  const decodeToken = (tokenStr) => {
    try {
      const base64Url = tokenStr.split('.')[1];
      const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
      const jsonPayload = decodeURIComponent(
        window
          .atob(base64)
          .split('')
          .map((c) => '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2))
          .join('')
      );
      return JSON.parse(jsonPayload);
    } catch (e) {
      return null;
    }
  };

  // Perform login
  const login = async (username, password) => {
    try {
      const response = await fetch(`${API_BASE_URL}/api/token/`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.detail || 'Invalid username or password.');
      }

      const decoded = decodeToken(data.access);
      const userObj = {
        id: decoded?.user_id || null,
        username: username,
      };

      setToken(data.access);
      setRefreshToken(data.refresh);
      setUser(userObj);

      localStorage.setItem('access_token', data.access);
      localStorage.setItem('refresh_token', data.refresh);
      localStorage.setItem('user', JSON.stringify(userObj));

      return { success: true };
    } catch (err) {
      console.error('Login error:', err);
      return { success: false, error: err.message };
    }
  };

  // Perform register
  const register = async (username, email, password, password2) => {
    try {
      const response = await fetch(`${API_BASE_URL}/api/register/`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, email, password, password2 }),
      });

      const data = await response.json();

      if (!response.ok) {
        // Collect errors from backend validation
        let errorMsg = 'Registration failed.';
        if (data.error) {
          errorMsg = data.error;
        } else if (typeof data === 'object') {
          errorMsg = Object.entries(data)
            .map(([key, val]) => `${key}: ${Array.isArray(val) ? val.join(' ') : val}`)
            .join('\n');
        }
        throw new Error(errorMsg);
      }

      return { success: true };
    } catch (err) {
      console.error('Registration error:', err);
      return { success: false, error: err.message };
    }
  };

  // Perform logout
  const logout = () => {
    setToken(null);
    setRefreshToken(null);
    setUser(null);
    localStorage.removeItem('access_token');
    localStorage.removeItem('refresh_token');
    localStorage.removeItem('user');
  };

  // Automatically refresh access token if it's expired (optional but excellent practice)
  const refreshAccessToken = async () => {
    if (!refreshToken) return null;
    try {
      const response = await fetch(`${API_BASE_URL}/api/token/refresh/`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ refresh: refreshToken }),
      });

      const data = await response.json();
      if (response.ok) {
        setToken(data.access);
        localStorage.setItem('access_token', data.access);
        return data.access;
      } else {
        logout(); // Logout if refresh token is expired/invalid
        return null;
      }
    } catch (e) {
      console.error('Refresh token error:', e);
      return null;
    }
  };

  useEffect(() => {
    // Check token expiration or set loading false
    setLoading(false);
  }, []);

  const authenticatedFetch = async (url, options = {}) => {
    let currentToken = token;
    
    // Check if token needs to be refreshed (simplified: try to decode and check exp)
    if (currentToken) {
      const decoded = decodeToken(currentToken);
      if (decoded && decoded.exp && decoded.exp * 1000 < Date.now()) {
        currentToken = await refreshAccessToken();
      }
    }

    const headers = {
      ...options.headers,
      'Content-Type': 'application/json',
    };

    if (currentToken) {
      headers['Authorization'] = `Bearer ${currentToken}`;
    }

    return fetch(url, {
      ...options,
      headers,
    });
  };

  return (
    <AuthContext.Provider
      value={{
        token,
        user,
        loading,
        login,
        register,
        logout,
        authenticatedFetch,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
