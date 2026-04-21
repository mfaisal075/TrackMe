import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useThemeColors } from '../hooks/useThemeColors';
import { Radius, Spacing } from '../styles/globalStyles';

const SecondaryButton = ({ title, onPress, style, icon }) => {
  const Colors = useThemeColors();
  const styles = makeStyles(Colors);

  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.button,
        pressed && styles.buttonPressed,
        style,
      ]}
    >
      <View style={styles.content}>
        {icon && <View style={styles.icon}>{icon}</View>}
        <Text style={styles.titleText}>{title}</Text>
      </View>
    </Pressable>
  );
};

const makeStyles = (Colors) => StyleSheet.create({
  button: {
    height: 48,
    borderRadius: Radius.md,
    borderWidth: 1.5,
    borderColor: Colors.border,
    backgroundColor: Colors.card,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: Spacing.md,
  },
  content: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  icon: {
    marginRight: 10,
  },
  buttonPressed: {
    opacity: 0.8,
    backgroundColor: Colors.iconBox,
  },
  titleText: {
    color: Colors.textPrimary,
    fontSize: 14,
    fontWeight: '700',
  },
});

export default SecondaryButton;
