import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { auth } from '../api';

const AuthContext = createContext(null);

const tokenKey = 'task_portal_token';
const userKey = 'task_portal_user';

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    const stored = localStorage.getItem(userKey);
    return stored ? JSON.parse(stored) : null;
  });
  const [token, setToken] = useState(() => localStorage.getItem(tokenKey) || null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (token && !user) {
      auth.profile(token)
        .then((profile) => {
          setUser(profile);
          localStorage.setItem(userKey, JSON.stringify(profile));
        })
        .catch(() => {
          localStorage.removeItem(tokenKey);
          localStorage.removeItem(userKey);
          setToken(null);
          setUser(null);
        });
    }
  }, [token, user]);

  const value = useMemo(
    () => ({
      user,
      token,
      loading,
      login: async (payload) => {
        setLoading(true);
        const response = await auth.login(payload);
        localStorage.setItem(tokenKey, response.token);
        localStorage.setItem(userKey, JSON.stringify(response.user));
        setToken(response.token);
        setUser(response.user);
        setLoading(false);
      },
      register: async (payload) => {
        setLoading(true);
        try {
          const response = await auth.register(payload);
          return response;
        } finally {
          setLoading(false);
        }
      },
      logout: () => {
        localStorage.removeItem(tokenKey);
        localStorage.removeItem(userKey);
        setToken(null);
        setUser(null);
      },
    }),
    [token, user, loading]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  return useContext(AuthContext);
}
