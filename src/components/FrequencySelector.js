import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import Chip from './Chip';
import { useThemeColors } from '../hooks/useThemeColors';
import { useTheme } from '../context/ThemeContext';
import { Spacing, Typography } from '../styles/globalStyles';

const OPTIONS = ['Daily', 'Weekly', 'Monthly', 'Once'];

const FrequencySelector = ({
  selectedFrequency,
  onSelectFrequency,
  suggestedFrequency,
}) => {
  const Colors = useThemeColors();
  const { isDark } = useTheme();
  const styles = makeStyles(Colors, isDark);

  return (
    <View style={styles.container}>
      <View style={styles.headerRow}>
        <Text style={styles.label}>Tracking Frequency</Text>
        {suggestedFrequency ? (
          <Text style={styles.suggestionText}>
            Suggested: {suggestedFrequency}
          </Text>
        ) : null}
      </View>
      <View style={styles.chipContainer}>
        {OPTIONS.map((option, index) => (
          <Chip
            key={index}
            label={option}
            selected={selectedFrequency === option}
            onPress={() => onSelectFrequency(option)}
          />
        ))}
      </View>
    </View>
  );
};

const makeStyles = (Colors, isDark) => StyleSheet.create({
  container: {
    marginBottom: Spacing.sm,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.xs,
  },
  label: {
    ...Typography.label,
    color: Colors.textSecondary,
    fontWeight: '600',
  },
  suggestionText: {
    fontSize: 12,
    fontWeight: '600',
    color: Colors.primary,
    backgroundColor: isDark ? Colors.iconBox : '#eff6ff',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
    overflow: 'hidden',
  },
  chipContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
});

export default FrequencySelector;
