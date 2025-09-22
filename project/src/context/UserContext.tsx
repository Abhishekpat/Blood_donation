import React, { createContext, useContext, useState, useEffect } from 'react';
import { User, Hospital, UserContextType } from '../types';
import { apiClient } from '../lib/api';

const UserContext = createContext<UserContextType | undefined>(undefined);

export const useUser = () => {
  const context = useContext(UserContext);
  if (context === undefined) {
    throw new Error('useUser must be used within a UserProvider');
  }
  return context;
};

export const UserProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | Hospital | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Check for existing token and get current user
    const token = localStorage.getItem('token');
    if (token) {
      apiClient.setToken(token);
      getCurrentUser();
    } else {
      setIsLoading(false);
    }
  }, []);

  const getCurrentUser = async () => {
    try {
      const response = await apiClient.getCurrentUser();
      setUser(response.user);
    } catch (error) {
      console.error('Get current user error:', error);
      // Clear invalid token
      apiClient.setToken(null);
      localStorage.removeItem('token');
    } finally {
      setIsLoading(false);
    }
  };

  const login = async (email: string, password: string, userType: string): Promise<boolean> => {
    setIsLoading(true);
    try {
      const response = await apiClient.login(email, password, userType);
      setUser(response.user);
      // Ensure token is stored in localStorage
      if (response.token) {
        localStorage.setItem('token', response.token);
        apiClient.setToken(response.token);
      }
      return true;
    } catch (error) {
      console.error('Login error:', error);
      return false;
    } finally {
      setIsLoading(false);
    }
  };

  const logout = () => {
    setUser(null);
    apiClient.setToken(null);
    localStorage.removeItem('token');
  };

  const register = async (userData: Partial<User | Hospital>): Promise<boolean> => {
    setIsLoading(true);
    try {
      const userType = userData.userType === 'hospital' ? 'hospital' : 'donor';
      const response = await apiClient.register(userData, userType);
      setUser(response.user);
      // Ensure token is stored in localStorage
      if (response.token) {
        localStorage.setItem('token', response.token);
        apiClient.setToken(response.token);
      }
      return true;
    } catch (error) {
      console.error('Registration error:', error);
      return false;
    } finally {
      setIsLoading(false);
    }
  };

  const updateProfile = async (updates: Partial<User | Hospital>): Promise<boolean> => {
    if (!user) return false;
    
    setIsLoading(true);
    try {
      let response;
      if (user.userType === 'hospital') {
        response = await apiClient.updateHospitalProfile(updates);
        setUser(response.hospital);
      } else {
        response = await apiClient.updateDonorProfile(updates);
        setUser(response.donor);
      }
      return true;
    } catch (error) {
      console.error('Profile update error:', error);
      return false;
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <UserContext.Provider value={{
      user,
      login,
      logout,
      register,
      updateProfile,
      isLoading
    }}>
      {children}
    </UserContext.Provider>
  );
};