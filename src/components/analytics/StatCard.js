import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import Feather from 'react-native-vector-icons/Feather';
import { useThemeColors } from '../../hooks/useThemeColors';
import { useTheme } from '../../context/ThemeContext';
import { Radius, Spacing } from '../../styles/globalStyles';

const StatCard = ({ title, value, subtitle, icon, color }) => {
  const Colors = useThemeColors();
  const { isDark } = useTheme();
  const styles = makeStyles(Colors, isDark);

  const activeColor = color || Colors.primary;

  return (
    <View style={styles.card}>
      <View style={styles.header}>
        <Text style={styles.title}>{title}</Text>
        {icon && (
          <View style={[styles.iconBox, { backgroundColor: isDark ? activeColor + '25' : activeColor + '15' }]}>
            <Feather name={icon} size={16} color={activeColor} />
          </View>
        )}
      </View>
      <View style={styles.content}>
        <Text style={[styles.value, { color: activeColor }]}>{value}</Text>
        {subtitle && <Text style={styles.subtitle}>{subtitle}</Text>}
      </View>
    </View>
  );
};

const makeStyles = (Colors, isDark) => StyleSheet.create({
  card: {
    backgroundColor: Colors.card,
    borderRadius: 20,
    padding: 16,
    flex: 1,
    minWidth: '45%',
    margin: 8,
    shadowColor: Colors.shadow,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.05,
    shadowRadius: 12,
    elevation: 3,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  iconBox: {
    padding: 8,
    borderRadius: 12,
  },
  title: {
    fontSize: 13,
    fontWeight: '600',
    color: Colors.textSecondary,
    maxWidth: '80%',
  },
  content: {
    marginTop: 0,
  },
  value: {
    fontSize: 28,
    fontWeight: '800',
    letterSpacing: -1,
  },
  subtitle: {
    fontSize: 12,
    fontWeight: '600',
    color: Colors.textSecondary,
    marginTop: 2,
  },
});

export default StatCard;
