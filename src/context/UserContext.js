import React, { createContext, useState, useCallback, useEffect } from 'react';
import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';
import BASE_URL from '../components/BASE_URL';

export const UserContext = createContext();

export const UserProvider = ({ children }) => {
  const [userId, setUserId] = useState(null);
  const [userData, setUserData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [isNotificationsEnabled, setIsNotificationsEnabled] = useState(true);

  // Load notification settings on mount
  useEffect(() => {
    const loadSettings = async () => {
      try {
        const savedValue = await AsyncStorage.getItem('isNotificationsEnabled');
        if (savedValue !== null) {
          setIsNotificationsEnabled(JSON.parse(savedValue));
        }
      } catch (error) {
        console.error('Error loading notification settings:', error);
      }
    };
    loadSettings();
  }, []);

  // Wrap setIsNotificationsEnabled to also persist the value
  const toggleNotifications = async (value) => {
    setIsNotificationsEnabled(value);
    try {
      await AsyncStorage.setItem('isNotificationsEnabled', JSON.stringify(value));
    } catch (error) {
      console.error('Error saving notification settings:', error);
    }
  };

  const fetchProfile = useCallback(async (id) => {
    if (!id) return;
    setLoading(true);
    try {
      const response = await axios.get(`${BASE_URL}/fetch_profile/${id}`);
      if (response.data && response.data.Status === 200) {
        setUserData(response.data.data);
      }
    } catch (error) {
      console.error('Error fetching profile:', error);
    } finally {
      setLoading(false);
    }
  }, []);

  const logout = () => {
    setUserId(null);
    setUserData(null);
  };

  return (
    <UserContext.Provider
      value={{
        userId,
        setUserId,
        userData,
        setUserData,
        loading,
        fetchProfile,
        logout,
        isNotificationsEnabled,
        setIsNotificationsEnabled: toggleNotifications,
      }}
    >
      {children}
    </UserContext.Provider>
  );
};
