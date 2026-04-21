import React, { useMemo, useState } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
  Alert,
} from 'react-native';
import Card from '../components/Card';
import PrimaryButton from '../components/PrimaryButton';
import ProgressRing from '../components/ProgressRing';
import MainHeader from '../components/MainHeader';
import { useThemeColors } from '../hooks/useThemeColors';
import { useTheme } from '../context/ThemeContext';
import { Radius, Spacing } from '../styles/globalStyles';

const AddProgressScreen = ({ navigation }) => {
  const Colors = useThemeColors();
  const { isDark } = useTheme();
  const styles = makeStyles(Colors, isDark);

  const [goalTitle] = useState('Lose 10kg in 2 months');
  const [targetText] = useState('0.16 kg');
  const [progress] = useState(40);
  const [mode, setMode] = useState('numeric');
  const [value, setValue] = useState('');
  const [done, setDone] = useState(true);

  const canSave = useMemo(() => (mode === 'numeric' ? value.trim().length > 0 : true), [mode, value]);

  const handleSave = () => {
    Alert.alert('Progress Saved!', 'Your daily effort counts. Keep it up! 🔥', [
      {
        text: 'OK',
        onPress: () => navigation && navigation.goBack(),
      },
    ]);
  };

  const ModeChip = ({ label, active, onPress }) => (
    <Pressable style={[styles.modeChip, active && styles.modeChipActive]} onPress={onPress}>
      <Text style={[styles.modeChipText, active && styles.modeChipTextActive]}>{label}</Text>
    </Pressable>
  );

  const ToggleButton = ({ label, active, onPress }) => (
    <Pressable style={[styles.toggleBtn, active && styles.toggleBtnActive]} onPress={onPress}>
      <Text style={[styles.toggleBtnText, active && styles.toggleBtnTextActive]}>{label}</Text>
    </Pressable>
  );

  return (
    <View style={styles.safe}>
      <MainHeader navigation={navigation} showBack={true} hideUser={true} />
      <View style={styles.container}>

        <ScrollView style={styles.scroll} contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
          <Text style={styles.title}>{goalTitle}</Text>
          <Text style={styles.subtitle}>Today's Focus</Text>

          <View style={styles.hero}>
            <ProgressRing progress={progress} />
            <View style={styles.targetChip}>
              <Text style={styles.targetLabel}>Today's target</Text>
              <Text style={styles.targetValue}>{targetText}</Text>
            </View>
          </View>

          <Card style={styles.blockCard}>
            <Text style={styles.blockTitle}>Progress Input</Text>
            <View style={styles.modeRow}>
              <ModeChip label="Numeric" active={mode === 'numeric'} onPress={() => setMode('numeric')} />
              <ModeChip label="Done/Not Done" active={mode === 'toggle'} onPress={() => setMode('toggle')} />
            </View>

            {mode === 'numeric' ? (
              <TextInput
                value={value}
                onChangeText={setValue}
                placeholder="e.g. 0.12 kg"
                placeholderTextColor={Colors.textSecondary}
                keyboardType="numeric"
                style={styles.input}
              />
            ) : (
              <View style={styles.toggleRow}>
                <ToggleButton label="Done" active={done} onPress={() => setDone(true)} />
                <ToggleButton label="Not Done" active={!done} onPress={() => setDone(false)} />
              </View>
            )}
          </Card>

          <Card>
            <Text style={styles.streakTitle}>🔥 5 Day Streak</Text>
            <Text style={styles.streakBody}>
              You are building momentum. Keep showing up and trust the process.
            </Text>
          </Card>
        </ScrollView>

        <PrimaryButton title="Save Progress" onPress={handleSave} disabled={!canSave} />
      </View>
    </View>
  );
};

const makeStyles = (Colors, isDark) => StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.background },
  container: {
    flex: 1,
    paddingHorizontal: Spacing.md,
    paddingTop: Spacing.md,
    paddingBottom: Spacing.md,
  },
  scroll: { flex: 1 },
  scrollContent: { paddingBottom: 140 },
  title: {
    fontSize: 28,
    fontWeight: '800',
    color: Colors.textPrimary,
  },
  subtitle: {
    marginTop: 4,
    color: Colors.textSecondary,
    fontSize: 15,
    marginBottom: Spacing.md,
  },
  hero: {
    alignItems: 'center',
    marginBottom: Spacing.md,
  },
  targetChip: {
    marginTop: Spacing.md,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.xs,
    borderRadius: Radius.pill,
    borderWidth: 1,
    borderColor: Colors.border,
    backgroundColor: Colors.card,
    alignItems: 'center',
  },
  targetLabel: {
    fontSize: 11,
    fontWeight: '600',
    color: Colors.textSecondary,
  },
  targetValue: {
    marginTop: 2,
    fontSize: 18,
    fontWeight: '700',
    color: Colors.primary,
  },
  blockCard: { marginBottom: Spacing.md },
  blockTitle: {
    fontSize: 17,
    color: Colors.textPrimary,
    fontWeight: '700',
    marginBottom: Spacing.sm,
  },
  modeRow: {
    flexDirection: 'row',
    gap: Spacing.sm,
    marginBottom: Spacing.md,
  },
  modeChip: {
    borderRadius: Radius.pill,
    borderWidth: 1,
    borderColor: Colors.border,
    backgroundColor: Colors.inputBackground,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.xs,
  },
  modeChipActive: {
    borderColor: Colors.primary,
    backgroundColor: isDark ? Colors.iconBox : '#DBEAFE',
  },
  modeChipText: {
    fontSize: 13,
    fontWeight: '600',
    color: Colors.textSecondary,
  },
  modeChipTextActive: {
    color: Colors.primary,
  },
  input: {
    height: 52,
    borderRadius: Radius.md,
    borderWidth: 1,
    borderColor: Colors.border,
    backgroundColor: Colors.card,
    fontSize: 16,
    color: Colors.textPrimary,
    fontWeight: '600',
    paddingHorizontal: Spacing.md,
  },
  toggleRow: {
    flexDirection: 'row',
    gap: Spacing.sm,
  },
  toggleBtn: {
    flex: 1,
    height: 48,
    borderRadius: Radius.md,
    borderWidth: 1,
    borderColor: Colors.border,
    backgroundColor: Colors.inputBackground,
    alignItems: 'center',
    justifyContent: 'center',
  },
  toggleBtnActive: {
    borderColor: Colors.primary,
    backgroundColor: isDark ? Colors.iconBox : '#DBEAFE',
  },
  toggleBtnText: {
    color: Colors.textSecondary,
    fontSize: 14,
    fontWeight: '700',
  },
  toggleBtnTextActive: {
    color: Colors.primary,
  },
  streakTitle: {
    color: Colors.textPrimary,
    fontSize: 19,
    fontWeight: '800',
    marginBottom: Spacing.xs,
  },
  streakBody: {
    color: Colors.textSecondary,
    fontSize: 14,
    lineHeight: 20,
  },
});

export default AddProgressScreen;
