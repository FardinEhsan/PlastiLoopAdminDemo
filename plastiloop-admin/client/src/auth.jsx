import { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { api } from './services';

const AuthContext = createContext(null);
export const useAuth = () => useContext(AuthContext);

// admin === undefined: still checking the session, null: logged out, object: logged in.
export function AuthProvider({ children }) {
  const [admin, setAdmin] = useState(undefined);
  useEffect(() => { api.me().then(setAdmin).catch(() => setAdmin(null)); }, []);

  const login = async (email, password) => setAdmin(await api.login(email, password));
  const logout = async () => { try { await api.logout(); } finally { setAdmin(null); } };
  const expire = useCallback(() => setAdmin(null), []); // called when the server says the session ended

  return <AuthContext.Provider value={{ admin, login, logout, expire }}>{children}</AuthContext.Provider>;
}
