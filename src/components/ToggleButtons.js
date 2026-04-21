import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { useThemeColors } from '../hooks/useThemeColors';
import { useTheme } from '../context/ThemeContext';
import { Radius, Spacing } from '../styles/globalStyles';

const ToggleButtons = ({ options, selectedOption, onSelect }) => {
  const Colors = useThemeColors();
  const { isDark } = useTheme();
  const styles = makeStyles(Colors, isDark);

  return (
    <View style={styles.container}>
      {options.map((option, index) => (
        <TouchableOpacity
          key={index}
          style={[
            styles.button,
            selectedOption === option.value && styles.activeButton,
          ]}
          onPress={() => onSelect(option.value)}
          activeOpacity={0.7}
        >
          <Text
            style={[
              styles.text,
              selectedOption === option.value && styles.activeText,
            ]}
          >
            {option.label}
          </Text>
        </TouchableOpacity>
      ))}
    </View>
  );
};

const makeStyles = (Colors, isDark) => StyleSheet.create({
  container: {
    flexDirection: 'row',
    width: '100%',
    height: 56,
    backgroundColor: isDark ? Colors.inputBackground : '#F1F5F9',
    borderRadius: Radius.md,
    padding: 4,
  },
  button: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: Radius.sm,
  },
  activeButton: {
    backgroundColor: isDark ? Colors.card : Colors.white,
    shadowColor: Colors.primary,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
    borderWidth: isDark ? 1 : 0,
    borderColor: isDark ? Colors.border : 'transparent',
  },
  text: {
    fontSize: 16,
    fontWeight: '600',
    color: Colors.textSecondary,
  },
  activeText: {
    color: Colors.primary,
  },
});

export default ToggleButtons;
