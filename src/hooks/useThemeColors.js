// hooks/useThemeColors.js
import { useTheme } from '../context/ThemeContext';

export const useThemeColors = () => {
  const { currentTheme } = useTheme();
  return currentTheme;
};
