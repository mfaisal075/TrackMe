import React from 'react';
import { View, Text, StyleSheet, Pressable } from 'react-native';
import Feather from 'react-native-vector-icons/Feather';
import { useThemeColors } from '../../hooks/useThemeColors';
import { useTheme } from '../../context/ThemeContext';

const MenuItem = ({ icon, label, rightText, onPress, isLast = false, destructive = false }) => {
  const Colors = useThemeColors();
  const { isDark } = useTheme();
  const styles = makeStyles(Colors, isDark);

  return (
    <Pressable 
      style={({ pressed }) => [
        styles.container,
        pressed && styles.pressed,
        isLast && styles.lastItem
      ]} 
      onPress={onPress}
    >
      <View style={[styles.iconBox, destructive && styles.destructiveIconBox]}>
        <Feather name={icon} size={18} color={destructive ? Colors.error : Colors.primary} />
      </View>
      <Text style={[styles.label, destructive && styles.destructiveLabel]}>{label}</Text>
      
      <View style={styles.rightContent}>
        {rightText && <Text style={styles.rightText}>{rightText}</Text>}
        <Feather name="chevron-right" size={18} color={Colors.muted} />
      </View>
    </Pressable>
  );
};

const makeStyles = (Colors, isDark) => StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: Colors.rowSeparator,
  },
  lastItem: {
    borderBottomWidth: 0,
  },
  pressed: {
    backgroundColor: isDark ? 'rgba(255, 255, 255, 0.05)' : '#F1F5F9',
  },
  iconBox: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: Colors.iconBox,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 14,
  },
  destructiveIconBox: {
    backgroundColor: isDark ? 'rgba(239, 68, 68, 0.1)' : '#FEF2F2',
  },
  label: {
    flex: 1,
    fontSize: 15,
    fontWeight: '600',
    color: Colors.textPrimary,
  },
  destructiveLabel: {
    color: Colors.error,
  },
  rightContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  rightText: {
    fontSize: 14,
    color: Colors.textSecondary,
    marginRight: 8,
    fontWeight: '500',
  },
});

export default MenuItem;
