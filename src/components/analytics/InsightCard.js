import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import Feather from 'react-native-vector-icons/Feather';
import { useThemeColors } from '../../hooks/useThemeColors';
import { useTheme } from '../../context/ThemeContext';

const InsightCard = ({ text, type = 'info' }) => {
  const Colors = useThemeColors();
  const { isDark } = useTheme();
  const styles = makeStyles(Colors, isDark);

  let iconName = 'info';
  let iconColor = Colors.primary;
  let bgColor = isDark ? Colors.inputBackground : '#EFF6FF';
  let emoji = '💡';

  if (type === 'success') {
    iconName = 'trending-up';
    iconColor = isDark ? '#34D399' : '#10B981';
    bgColor = isDark ? 'rgba(16, 185, 129, 0.1)' : '#ECFDF5';
    emoji = '🔥';
  } else if (type === 'warning') {
    iconName = 'alert-triangle';
    iconColor = isDark ? '#FBBF24' : '#F59E0B';
    bgColor = isDark ? 'rgba(245, 158, 11, 0.1)' : '#FFFBEB';
    emoji = '⚠️';
  }

  return (
    <View style={[styles.card, { backgroundColor: bgColor }]}>
      <View style={styles.iconWrap}>
        <Feather name={iconName} size={20} color={iconColor} />
      </View>
      <View style={styles.content}>
        <Text style={styles.text}>
          <Text style={styles.emoji}>{emoji} </Text>
          {text}
        </Text>
      </View>
    </View>
  );
};

const makeStyles = (Colors, isDark) => StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: isDark ? Colors.border : '#F1F5F9',
  },
  iconWrap: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: isDark ? Colors.iconBox : Colors.white,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 5,
    elevation: 2,
  },
  content: {
    flex: 1,
  },
  emoji: {
    fontSize: 16,
  },
  text: {
    fontSize: 14,
    fontWeight: '600',
    color: Colors.textPrimary,
    lineHeight: 20,
  },
});

export default InsightCard;
