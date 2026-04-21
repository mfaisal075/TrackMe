import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Feather from 'react-native-vector-icons/Feather';
import ProgressRing from './ProgressRing';
import ProgressBar from './ProgressBar';
import { useThemeColors } from '../hooks/useThemeColors';
import { useTheme } from '../context/ThemeContext';
import { Spacing, Radius } from '../styles/globalStyles';

const GoalCard = ({ goal, onPress, variant = 'dashboard' }) => {
  const Colors = useThemeColors();
  const { isDark } = useTheme();
  const styles = makeStyles(Colors, isDark);

  const progress = Math.max(0, Math.min(1, goal.completedDays / goal.totalDays));
  const percent = Math.round(progress * 100);
  const isCompleted = goal.completedDays >= goal.totalDays;

  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const endDate = new Date(goal.endDate);
  const isPassed = endDate < today;

  if (variant === 'list') {
    return (
      <Pressable 
        onPress={() => onPress?.(goal)}
        style={({ pressed }) => [styles.card, pressed && styles.cardPressed]}
      >
        <View style={styles.listHeaderRow}>
          <Text style={styles.goalTitle} numberOfLines={1}>{goal.title}</Text>
          <View style={styles.typeBadge}>
            <Text style={styles.typeBadgeText}>{goal.goalType || 'Daily Habit'}</Text>
          </View>
        </View>

        <Text style={styles.progressTextList}>
          {goal.completedDays}/{goal.totalDays} days
        </Text>

        <View style={styles.progressBarWrapper}>
          <ProgressBar progress={percent} />
        </View>

        <View style={styles.listFooterRow}>
          {isCompleted ? (
            <View style={styles.completedBadgeWrap}>
              <Feather name="check-circle" size={14} color="#10B981" />
              <Text style={styles.completedBadgeText}>Completed</Text>
            </View>
          ) : isPassed ? (
            <View style={styles.missedBadgeWrap}>
              <Feather name="x-circle" size={14} color="#EF4444" />
              <Text style={styles.missedBadgeText}>Not Completed</Text>
            </View>
          ) : (
            <View style={[styles.daysBadge, goal.daysRemaining <= 5 && styles.daysBadgeUrgent]}>
              <Text style={[styles.daysRemaining, goal.daysRemaining <= 5 && styles.daysRemainingUrgent]}>
                {goal.daysRemaining} days left
              </Text>
            </View>
          )}
        </View>
      </Pressable>
    );
  }

  // default to dashboard styling
  return (
    <Pressable 
      onPress={() => onPress?.(goal)}
      style={({ pressed }) => [styles.card, pressed && styles.cardPressed]}
    >
      <View style={styles.contentRow}>
        <View style={styles.iconContainer}>
          <Feather name="target" size={24} color={Colors.primary} />
        </View>
        <View style={styles.textContainer}>
          <Text style={styles.goalTitle} numberOfLines={1}>{goal.title}</Text>
          <Text style={styles.progressText}>
            {goal.completedDays} of {goal.totalDays} days
          </Text>
        </View>
        <View style={styles.ringContainer}>
          <ProgressRing progress={percent} size={54} strokeWidth={5} showLabel={false} />
        </View>
      </View>

      <View style={styles.footerRow}>
        {isCompleted ? (
          <View style={styles.completedBadgeWrap}>
            <Feather name="check-circle" size={14} color="#10B981" />
            <Text style={styles.completedBadgeText}>Completed</Text>
          </View>
        ) : isPassed ? (
          <View style={styles.missedBadgeWrap}>
            <Feather name="x-circle" size={14} color="#EF4444" />
            <Text style={styles.missedBadgeText}>Not Completed</Text>
          </View>
        ) : (
          <View style={[styles.daysBadge, goal.daysRemaining <= 5 && styles.daysBadgeUrgent]}>
            <Text style={[styles.daysRemaining, goal.daysRemaining <= 5 && styles.daysRemainingUrgent]}>
              {goal.daysRemaining} days left
            </Text>
          </View>
        )}
      </View>
    </Pressable>
  );
};

const makeStyles = (Colors, isDark) => StyleSheet.create({
  card: {
    backgroundColor: Colors.card,
    borderRadius: Radius.lg,
    padding: Spacing.md,
    marginHorizontal: 2, // Slight margin to completely prevent clipping
    marginBottom: Spacing.md,
    shadowColor: Colors.shadow,
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: isDark ? 0.3 : 0.07,
    shadowRadius: 14,
    elevation: 4,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  cardPressed: {
    opacity: 0.9,
    transform: [{ scale: 0.98 }],
  },
  contentRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  listHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 4,
  },
  iconContainer: {
    width: 48,
    height: 48,
    borderRadius: Radius.md,
    backgroundColor: Colors.iconBox,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: Spacing.md,
  },
  textContainer: {
    flex: 1,
    marginRight: Spacing.md,
  },
  goalTitle: {
    fontSize: 17,
    fontWeight: '700',
    color: Colors.textPrimary,
    letterSpacing: -0.3,
    marginBottom: 4,
    flex: 1,
    marginRight: 8,
  },
  typeBadge: {
    backgroundColor: Colors.iconBox,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: Radius.sm,
  },
  typeBadgeText: {
    fontSize: 10,
    fontWeight: '700',
    color: Colors.textSecondary,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  progressText: {
    fontSize: 13,
    fontWeight: '500',
    color: Colors.textSecondary,
  },
  progressTextList: {
    fontSize: 14,
    fontWeight: '600',
    color: Colors.textPrimary,
    marginBottom: Spacing.sm,
  },
  progressBarWrapper: {
    marginBottom: Spacing.sm,
  },
  ringContainer: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  footerRow: {
    marginTop: Spacing.md,
    flexDirection: 'row',
  },
  listFooterRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-start',
  },
  daysBadge: {
    backgroundColor: Colors.iconBox,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    alignSelf: 'flex-start',
  },
  daysRemaining: {
    fontSize: 12,
    fontWeight: '700',
    color: Colors.textSecondary, 
  },
  daysBadgeUrgent: {
    backgroundColor: isDark ? 'rgba(239, 68, 68, 0.1)' : '#FEF2F2',
  },
  daysRemainingUrgent: {
    color: '#EF4444',
  },
  completedBadgeWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: isDark ? 'rgba(16, 185, 129, 0.1)' : '#ECFDF5', // Soft green
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 20,
    alignSelf: 'flex-start',
    gap: 4,
  },
  completedBadgeText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#10B981',
  },
  missedBadgeWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: isDark ? 'rgba(239, 68, 68, 0.1)' : '#FEF2F2', // Soft red
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 20,
    alignSelf: 'flex-start',
    gap: 4,
  },
  missedBadgeText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#EF4444',
  },
});

export default GoalCard;
