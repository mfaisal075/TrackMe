import React from 'react';
import { View, ScrollView, Text, StyleSheet } from 'react-native';
import Chip from './Chip';
import { useThemeColors } from '../hooks/useThemeColors';
import { useTheme } from '../context/ThemeContext';
import { Spacing, Typography } from '../styles/globalStyles';

const CategorySelector = ({ categories, selectedCategory, onSelectCategory }) => {
  const Colors = useThemeColors();
  const { isDark } = useTheme();
  const styles = makeStyles(Colors, isDark);

  return (
    <View style={styles.container}>
      <Text style={styles.label}>Select Category</Text>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {categories.map((item, index) => (
          <Chip
            key={index}
            label={item}
            selected={selectedCategory === item}
            onPress={() => onSelectCategory(item)}
          />
        ))}
      </ScrollView>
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
  scrollContent: {
    paddingRight: Spacing.md,
    alignItems: 'center',
  },
});

export default CategorySelector;
