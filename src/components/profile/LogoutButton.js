import React from 'react';
import { StyleSheet, Text, TouchableOpacity } from 'react-native';
import Feather from 'react-native-vector-icons/Feather';
import { useThemeColors } from '../../hooks/useThemeColors';
import { useTheme } from '../../context/ThemeContext';

const LogoutButton = ({ onPress }) => {
  const Colors = useThemeColors();
  const { isDark } = useTheme();
  const styles = makeStyles(Colors, isDark);

  return (
    <TouchableOpacity 
      style={styles.button} 
      onPress={onPress}
      activeOpacity={0.6}
    >
      <Feather name="log-out" size={16} color={Colors.error} />
      <Text style={styles.text}>Logout</Text>
    </TouchableOpacity>
  );
};

const makeStyles = (Colors, isDark) => StyleSheet.create({
  button: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    marginTop: 12,
    gap: 8,
  },
  text: {
    color: Colors.error,
    fontSize: 15,
    fontWeight: '600',
  },
});

export default LogoutButton;
