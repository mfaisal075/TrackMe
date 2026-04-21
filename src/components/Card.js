import React from 'react';
import { StyleSheet, View } from 'react-native';
import { useThemeColors } from '../hooks/useThemeColors';
import { Radius, Shadows, Spacing } from '../styles/globalStyles';

const Card = ({ children, style }) => {
  const Colors = useThemeColors();
  const styles = makeStyles(Colors);
  return <View style={[styles.card, style]}>{children}</View>;
};

const makeStyles = (Colors) => StyleSheet.create({
  card: {
    backgroundColor: Colors.card,
    borderRadius: Radius.lg,
    padding: Spacing.md,
    borderWidth: 1,
    borderColor: Colors.border,
    ...Shadows.soft,
    shadowColor: Colors.shadow,
  },
});

export default Card;
