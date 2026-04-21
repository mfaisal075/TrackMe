import React from 'react';
import { View, Text, StyleSheet, Switch } from 'react-native';
import Feather from 'react-native-vector-icons/Feather';
import { useThemeColors } from '../../hooks/useThemeColors';
import { useTheme } from '../../context/ThemeContext';
import { Spacing } from '../../styles/globalStyles';

const ToggleMenuItem = ({
  icon,
  iconColor,
  label,
  description,
  value,
  onValueChange,
  isLast = false,
}) => {
  const Colors = useThemeColors();
  const { isDark } = useTheme();
  const styles = makeStyles(Colors, isDark);

  const activeIconColor = iconColor || Colors.primary;

  return (
    <View style={[styles.container, isLast && styles.lastItem]}>
      <View
        style={[
          styles.iconBox,
          { backgroundColor: isDark ? (iconColor ? iconColor + '20' : Colors.iconBox) : (iconColor || Colors.primary) + '15' },
        ]}
      >
        <Feather name={icon} size={18} color={activeIconColor} />
      </View>

      <View style={styles.content}>
        <Text style={styles.label}>{label}</Text>
        {description && <Text style={styles.description}>{description}</Text>}
      </View>

      <Switch
        value={value}
        onValueChange={onValueChange}
        trackColor={{ false: isDark ? '#334155' : '#CBD5E1', true: activeIconColor + '80' }}
        thumbColor={value ? activeIconColor : (isDark ? '#64748b' : Colors.white)}
        ios_backgroundColor={isDark ? '#334155' : '#CBD5E1'}
      />
    </View>
  );
};

const makeStyles = (Colors, isDark) => StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: Colors.rowSeparator || Colors.border,
  },
  lastItem: {
    borderBottomWidth: 0,
  },
  iconBox: {
    width: 40,
    height: 40,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 14,
  },
  content: {
    flex: 1,
    paddingRight: Spacing.sm,
  },
  label: {
    fontSize: 15,
    fontWeight: '700',
    color: Colors.textPrimary,
  },
  description: {
    fontSize: 12,
    color: Colors.textSecondary,
    marginTop: 2,
    lineHeight: 16,
  },
});

export default ToggleMenuItem;
