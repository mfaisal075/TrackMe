import React from 'react';
import { StyleSheet, View } from 'react-native';
import { useThemeColors } from '../hooks/useThemeColors';
import { Radius } from '../styles/globalStyles';

const ProgressBar = ({ progress = 0 }) => {
  const Colors = useThemeColors();
  const styles = makeStyles(Colors);
  const safeProgress = Math.max(0, Math.min(100, progress));

  return (
    <View style={styles.track}>
      <View style={[styles.fill, { width: `${safeProgress}%` }]} />
    </View>
  );
};

const makeStyles = (Colors) => StyleSheet.create({
  track: {
    height: 8,
    borderRadius: Radius.pill,
    backgroundColor: Colors.border,
    overflow: 'hidden',
  },
  fill: {
    height: '100%',
    borderRadius: Radius.pill,
    backgroundColor: Colors.primary,
  },
});

export default ProgressBar;
