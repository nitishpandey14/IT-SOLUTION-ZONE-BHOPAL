import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import apiClient, { TOKEN_STORAGE_KEY, setUnauthorizedHandler } from '../utils/api';

const AuthContext = createContext(null);

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}

export function AuthProvider({ children }) {
  const [admin, setAdmin] = useState(null);
  const [loading, setLoading] = useState(true);
  const [setupStatus, setSetupStatus] = useState({
    checked: false,
    exists: true,
    requiresSetupToken: false,
  });

  const clearSession = useCallback(() => {
    localStorage.removeItem(TOKEN_STORAGE_KEY);
    localStorage.removeItem('adminToken');
    setAdmin(null);
  }, []);

  useEffect(() => {
    setUnauthorizedHandler(() => {
      clearSession();
    });
  }, [clearSession]);

  const checkSetupStatus = useCallback(async () => {
    try {
      const res = await apiClient.get('/admin/exists');
      setSetupStatus({
        checked: true,
        exists: Boolean(res.data?.exists),
        requiresSetupToken: Boolean(res.data?.requiresSetupToken),
      });
      return res.data;
    } catch (err) {
      setSetupStatus((prev) => ({ ...prev, checked: true }));
      return null;
    }
  }, []);

  const refreshProfile = useCallback(async () => {
    const res = await apiClient.get('/admin/me');
    const adminData = res.data?.admin || null;
    setAdmin(adminData);
    return adminData;
  }, []);

  useEffect(() => {
    const initializeAuth = async () => {
      // Migrate legacy token key if present
      const legacyToken = localStorage.getItem('adminToken');
      if (legacyToken && !localStorage.getItem(TOKEN_STORAGE_KEY)) {
        localStorage.setItem(TOKEN_STORAGE_KEY, legacyToken);
        localStorage.removeItem('adminToken');
      }

      const token = localStorage.getItem(TOKEN_STORAGE_KEY);
      if (token) {
        try {
          await refreshProfile();
        } catch (err) {
          clearSession();
        }
      }

      await checkSetupStatus();
      setLoading(false);
    };

    initializeAuth();
  }, [checkSetupStatus, clearSession, refreshProfile]);

  const login = async (email, password) => {
    const res = await apiClient.post('/admin/login', { email, password });
    const { token, admin: adminData } = res.data;
    if (!token || !adminData) {
      throw new Error('Invalid authentication response from server.');
    }
    localStorage.setItem(TOKEN_STORAGE_KEY, token);
    setAdmin(adminData);
    return adminData;
  };

  const setupInitialAdmin = async (payload) => {
    const res = await apiClient.post('/admin/signup', payload);
    const { token, admin: adminData } = res.data;
    if (token && adminData) {
      localStorage.setItem(TOKEN_STORAGE_KEY, token);
      setAdmin(adminData);
    }
    setSetupStatus((prev) => ({ ...prev, checked: true, exists: true }));
    return res.data;
  };

  const logout = async () => {
    try {
      await apiClient.post('/admin/logout');
    } catch (err) {
      // Proceed with client token removal even if network fails
    } finally {
      clearSession();
    }
  };

  const updateProfile = async (payload) => {
    const res = await apiClient.patch('/admin/profile', payload);
    if (res.data?.admin) {
      setAdmin(res.data.admin);
    }
    return res.data?.admin;
  };

  const changePassword = async (payload) => {
    const res = await apiClient.put('/admin/update-password', payload);
    if (res.data?.token) {
      localStorage.setItem(TOKEN_STORAGE_KEY, res.data.token);
    }
    return res.data;
  };

  return (
    <AuthContext.Provider
      value={{
        admin,
        isAuthenticated: Boolean(admin),
        loading,
        setupStatus,
        checkSetupStatus,
        login,
        setupInitialAdmin,
        logout,
        refreshProfile,
        updateProfile,
        changePassword,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}
