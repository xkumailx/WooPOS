import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';

interface AdminCredentials {
  username: string;
  password: string;
}

interface AuthContextType {
  isAuthenticated: boolean;
  adminCredentials: AdminCredentials;
  login: (username: string, password: string) => boolean;
  logout: () => void;
  updateAdminCredentials: (credentials: AdminCredentials) => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const defaultCredentials: AdminCredentials = {
  username: 'admin',
  password: 'admin',
};

export const AuthProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [adminCredentials, setAdminCredentials] = useState<AdminCredentials>(defaultCredentials);

  useEffect(() => {
    const session = localStorage.getItem('pos_session');
    const savedCredentials = localStorage.getItem('pos_admin_credentials');
    
    if (session === 'authenticated') {
      setIsAuthenticated(true);
    }
    if (savedCredentials) {
      setAdminCredentials(JSON.parse(savedCredentials));
    }
  }, []);

  const login = (username: string, password: string): boolean => {
    if (username === adminCredentials.username && password === adminCredentials.password) {
      localStorage.setItem('pos_session', 'authenticated');
      setIsAuthenticated(true);
      return true;
    }
    return false;
  };

  const logout = () => {
    localStorage.removeItem('pos_session');
    setIsAuthenticated(false);
  };

  const updateAdminCredentials = (credentials: AdminCredentials) => {
    setAdminCredentials(credentials);
    localStorage.setItem('pos_admin_credentials', JSON.stringify(credentials));
  };

  return (
    <AuthContext.Provider value={{ isAuthenticated, adminCredentials, login, logout, updateAdminCredentials }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
