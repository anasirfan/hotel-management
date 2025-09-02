'use client';

import { createContext, useContext, useState, useEffect } from 'react';

const AuthContext = createContext();

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Check if user is logged in from localStorage
    const savedUser = localStorage.getItem('hotelStaffUser');
    if (savedUser) {
      setUser(JSON.parse(savedUser));
    }
    setLoading(false);
  }, []);

  const login = async (credentials) => {
    // Simulate API call - replace with actual authentication
    const { username, password, role } = credentials;
    
    // Mock authentication logic
    const validRoles = ['kitchen', 'room-service', 'reception', 'lights', 'admin'];
    if (username && password && validRoles.includes(role)) {
      const userData = {
        id: Date.now(),
        username,
        role,
        loginTime: new Date().toISOString()
      };
      
      setUser(userData);
      localStorage.setItem('hotelStaffUser', JSON.stringify(userData));
      return { success: true };
    }
    
    return { success: false, error: 'Invalid credentials or role' };
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem('hotelStaffUser');
  };

  const value = {
    user,
    login,
    logout,
    loading,
    isAuthenticated: !!user
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};
