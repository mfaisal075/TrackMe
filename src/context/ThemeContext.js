// context/ThemeContext.js
import React, { createContext, useState, useContext, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useColorScheme } from 'react-native';

const ThemeContext = createContext();

export const themes = {
  light: {
    name: 'light',
    background: '#F8FAFC',
    card: '#FFFFFF',
    textPrimary: '#111827',
    textSecondary: '#4B5563',
    muted: '#9CA3AF',
    primary: '#0EA5A4',
    primaryLight: '#2DD4BF',
    primaryDark: '#0F766E',
    secondary: '#6366F1',
    secondaryLight: '#EEF2FF',
    border: '#E5E7EB',
    sectionTitle: '#6B7280',
    iconBox: '#F0FDFA',
    switchTrackOff: '#D1D5DB',
    thumbOff: '#F9FAFB',
    rowSeparator: '#F1F5F9',
    success: '#10B981',
    warning: '#F59E0B',
    error: '#EF4444',
    shadow: '#000000',
    headerBackground: '#FFFFFF',
    tabBarBackground: '#FFFFFF',
    tabBarInactive: '#9CA3AF',
    inputBackground: '#F9FAFB',
    inputBorder: '#E5E7EB',
    placeholder: '#9CA3AF',
    white: '#FFFFFF',
  },
  dark: {
    name: 'dark',
    background: '#0F172A',
    card: '#1E293B',
    textPrimary: '#F8FAFC',
    textSecondary: '#94A3B8',
    muted: '#64748B',
    primary: '#14B8A6',
    primaryLight: '#5EEAD4',
    primaryDark: '#0D9488',
    secondary: '#A5B4FC',
    secondaryLight: 'rgba(99, 102, 241, 0.15)',
    border: '#334155',
    sectionTitle: '#94A3B8',
    iconBox: '#134E4A',
    switchTrackOff: '#334155',
    thumbOff: '#64748B',
    rowSeparator: '#334155',
    success: '#34D399',
    warning: '#FBBF24',
    error: '#F87171',
    shadow: '#000000',
    headerBackground: '#1E293B',
    tabBarBackground: '#1E293B',
    tabBarInactive: '#64748B',
    inputBackground: '#1E293B',
    inputBorder: '#334155',
    placeholder: '#64748B',
    white: '#FFFFFF',
  },
};

export const ThemeProvider = ({ children }) => {
  const systemColorScheme = useColorScheme();
  const [theme, setTheme] = useState('light');
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadTheme();
  }, []);

  const loadTheme = async () => {
    try {
      const savedTheme = await AsyncStorage.getItem('userTheme');
      if (savedTheme) {
        setTheme(savedTheme);
      } else {
        setTheme(systemColorScheme || 'light');
      }
    } catch (error) {
      console.error('Error loading theme:', error);
      setTheme(systemColorScheme || 'light');
    } finally {
      setIsLoading(false);
    }
  };

  const changeTheme = async newTheme => {
    try {
      setTheme(newTheme);
      await AsyncStorage.setItem('userTheme', newTheme);
    } catch (error) {
      console.error('Error saving theme:', error);
    }
  };

  const currentTheme = themes[theme] || themes.light;

  if (isLoading) {
    return null; // Or a loading screen
  }

  return (
    <ThemeContext.Provider
      value={{
        theme,
        currentTheme,
        changeTheme,
        isDark: theme === 'dark',
      }}
    >
      {children}
    </ThemeContext.Provider>
  );
};

export const useTheme = () => {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
};
