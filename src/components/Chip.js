import React from 'react';
import { Pressable, Text, StyleSheet } from 'react-native';
import { useThemeColors } from '../hooks/useThemeColors';
import { Radius, Spacing } from '../styles/globalStyles';

const Chip = ({ label, selected, onPress, style }) => {
  const Colors = useThemeColors();
  const styles = makeStyles(Colors);

  return (
    <Pressable
      style={[
        styles.chip,
        selected ? styles.selectedChip : styles.unselectedChip,
        style,
      ]}
      onPress={onPress}
    >
      <Text
        style={[
          styles.text,
          selected ? styles.selectedText : styles.unselectedText,
        ]}
      >
        {label === 'Custom' ? 'Custom' : label}
      </Text>
    </Pressable>
  );
};

const makeStyles = (Colors) => StyleSheet.create({
  chip: {
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    borderRadius: Radius.pill,
    marginRight: Spacing.sm,
    marginBottom: Spacing.sm,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'transparent',
  },
  selectedChip: {
    backgroundColor: Colors.primary,
  },
  unselectedChip: {
    backgroundColor: Colors.iconBox,
  },
  text: {
    fontSize: 14,
    fontWeight: '600',
  },
  selectedText: {
    color: Colors.white,
  },
  unselectedText: {
    color: Colors.textSecondary,
  },
});

export default Chip;
