import React, { createContext, useContext, useState, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

export const lightTheme = {
  colors: {
    background: '#FFFFFF',
    text: '#000000',
    textSecondary: '#666666',
    arrowPrimary: '#000000', // Black arrows on white bg
    arrowHighlight: '#0084FF',
    gridDots: '#E0E0E0',
    danger: '#FF3B30',
    badgeBackground: '#F0F3F8',
    fabBackground: '#FFFFFF',
    fabShadow: '#000000',
  }
};

export const darkTheme = {
  colors: {
    background: '#000000',
    text: '#FFFFFF',
    textSecondary: '#A0A0A0',
    arrowPrimary: '#FFFFFF', // White arrows on black bg
    arrowHighlight: '#0084FF',
    gridDots: '#333333',
    danger: '#FF3B30',
    badgeBackground: '#1A1A1A',
    fabBackground: '#111111',
    fabShadow: '#FFFFFF',
  }
};

const ThemeContext = createContext({
  isDarkMode: false,
  toggleDarkMode: () => {},
  theme: lightTheme,
});

export const ThemeProvider = ({ children }: any) => {
  const [isDarkMode, setIsDarkMode] = useState(false);

  useEffect(() => {
    AsyncStorage.getItem('@ArrowEscape:DarkMode').then(val => {
      if (val === 'true') setIsDarkMode(true);
    });
  }, []);

  const toggleDarkMode = () => {
    setIsDarkMode(prev => {
      const next = !prev;
      AsyncStorage.setItem('@ArrowEscape:DarkMode', String(next));
      return next;
    });
  };

  const currentTheme = isDarkMode ? darkTheme : lightTheme;

  return (
    <ThemeContext.Provider value={{ isDarkMode, toggleDarkMode, theme: currentTheme }}>
      {children}
    </ThemeContext.Provider>
  );
};

export const useTheme = () => useContext(ThemeContext);
