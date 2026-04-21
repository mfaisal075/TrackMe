import React from 'react';
import { View, Text, StyleSheet, Image } from 'react-native';
import { Spacing, Radius } from '../styles/globalStyles';
import { useThemeColors } from '../hooks/useThemeColors';
import { useTheme } from '../context/ThemeContext';
import Card from './Card';

const GuideSection = ({ step, title, description, imageSource, isLast = false }) => {
  const Colors = useThemeColors();
  const { isDark } = useTheme();
  const styles = makeStyles(Colors, isDark);

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <View style={styles.stepBadge}>
          <Text style={styles.stepText}>{step}</Text>
        </View>
        <Text style={styles.title}>{title}</Text>
      </View>
      <Text style={styles.description}>{description}</Text>
      <Card style={styles.imageCard}>
        <Image 
          source={imageSource} 
          style={styles.image} 
          resizeMode="cover" 
        />
      </Card>
      {!isLast && <View style={styles.divider} />}
    </View>
  );
};

const makeStyles = (Colors, isDark) => StyleSheet.create({
  container: {
    marginBottom: Spacing.xl,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: Spacing.sm,
  },
  stepBadge: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: Colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 10,
  },
  stepText: {
    color: Colors.white,
    fontSize: 14,
    fontWeight: '800',
  },
  title: {
    fontSize: 18,
    fontWeight: '800',
    color: Colors.textPrimary,
  },
  description: {
    fontSize: 14,
    color: Colors.textSecondary,
    lineHeight: 22,
    marginBottom: Spacing.md,
    paddingLeft: 2,
    fontWeight: '500',
  },
  imageCard: {
    padding: 0,
    borderRadius: Radius.lg,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: Colors.border,
    backgroundColor: Colors.card,
  },
  image: {
    width: '100%',
    height: 240,
  },
  divider: {
    height: 1,
    backgroundColor: Colors.border,
    marginTop: Spacing.xl,
  },
});

export default GuideSection;
