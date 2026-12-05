import { createContext, useContext, useEffect, useState } from "react";

const AuthContext = createContext(null);

const read = (key, fallback) => {
  try {
    const v = localStorage.getItem(key);
    return v ? JSON.parse(v) : fallback;
  } catch {
    return fallback;
  }
};

const DEMO = {
  name: "Demo User",
  email: "demo@eventpulse.com",
  password: "demo1234",
};

export function AuthProvider({ children }) {
  const [users, setUsers] = useState(() => read("ep_users", [DEMO]));
  const [user, setUser] = useState(() => read("ep_session", null));

  useEffect(() => {
    localStorage.setItem("ep_users", JSON.stringify(users));
  }, [users]);

  useEffect(() => {
    if (user) localStorage.setItem("ep_session", JSON.stringify(user));
    else localStorage.removeItem("ep_session");
  }, [user]);

  const register = ({ name, email, password }) => {
    if (users.some((u) => u.email.toLowerCase() === email.toLowerCase())) {
      return { ok: false, error: "An account with this email already exists" };
    }
    setUsers([...users, { name, email, password }]);
    setUser({ name, email });
    return { ok: true };
  };

  const login = (email, password) => {
    const found = users.find(
      (u) =>
        u.email.toLowerCase() === email.toLowerCase() &&
        u.password === password,
    );
    if (!found) return { ok: false, error: "Wrong email or password" };
    setUser({ name: found.name, email: found.email });
    return { ok: true };
  };

  const logout = () => setUser(null);

  const updateProfile = (changes) => {
    setUsers(
      users.map((u) => (u.email === user.email ? { ...u, ...changes } : u)),
    );
    const { password, ...safe } = changes;
    setUser({ ...user, ...safe });
  };

  return (
    <AuthContext.Provider
      value={{ user, register, login, logout, updateProfile }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
