import React from 'react';
import { View, ScrollView, Text, StyleSheet } from 'react-native';
import Chip from './Chip';
import { useThemeColors } from '../hooks/useThemeColors';
import { useTheme } from '../context/ThemeContext';
import { Spacing, Typography } from '../styles/globalStyles';

const SubCategorySelector = ({ subCategories, selectedSubCategory, onSelectSubCategory }) => {
  const Colors = useThemeColors();
  const { isDark } = useTheme();
  const styles = makeStyles(Colors, isDark);

  if (!subCategories || subCategories.length === 0) return null;

  return (
    <View style={styles.container}>
      <Text style={styles.label}>Select Sub-category</Text>
      <View style={styles.chipContainer}>
        {subCategories.map((item, index) => (
          <Chip
            key={index}
            label={item}
            selected={selectedSubCategory === item}
            onPress={() => onSelectSubCategory(item)}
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
  label: {
    ...Typography.label,
    color: Colors.textSecondary,
    fontWeight: '600',
    marginBottom: Spacing.xs,
  },
  chipContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
});

export default SubCategorySelector;
