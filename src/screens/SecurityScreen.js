import React, { useState, useContext } from 'react';
import { View, Text, StyleSheet, ScrollView, Alert } from 'react-native';
import axios from 'axios';
import { useThemeColors } from '../hooks/useThemeColors';
import { useTheme } from '../context/ThemeContext';
import { Radius, Spacing, Typography } from '../styles/globalStyles';
import MainHeader from '../components/MainHeader';
import InputField from '../components/InputField';
import PrimaryButton from '../components/PrimaryButton';
import Card from '../components/Card';
import BASE_URL from '../components/BASE_URL';
import { UserContext } from '../context/UserContext';
import ToggleMenuItem from '../components/profile/ToggleMenuItem';
import MenuItem from '../components/profile/MenuItem';

const SecurityScreen = ({ navigation }) => {
  const Colors = useThemeColors();
  const { isDark } = useTheme();
  const styles = makeStyles(Colors, isDark);
  const { userId } = useContext(UserContext);

  // Password State
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  // Security & Privacy State (Local placeholders)
  const [biometricEnabled, setBiometricEnabled] = useState(false);
  const [shareData, setShareData] = useState(true);

  const handleChangePassword = async () => {
    if (!currentPassword || !newPassword || !confirmPassword) {
      Alert.alert('Error', 'Please fill in all password fields.');
      return;
    }

    if (newPassword !== confirmPassword) {
      Alert.alert('Error', 'New passwords do not match.');
      return;
    }

    if (newPassword.length < 6) {
      Alert.alert('Error', 'New password must be at least 6 characters.');
      return;
    }

    setIsLoading(true);
    try {
      const res = await axios.post(`${BASE_URL}/update_password/${userId}`, {
        currentPassword,
        newPassword,
      });

      if (res.status === 200 || res.data.Status === 200) {
        Alert.alert('Success', 'Password changed successfully! 🔐', [
          {
            text: 'OK',
            onPress: () => {
              setCurrentPassword('');
              setNewPassword('');
              setConfirmPassword('');
              navigation.goBack();
            },
          },
        ]);
      } else {
        Alert.alert('Error', res.data.message || 'Failed to change password');
      }
    } catch (error) {
      const errorMsg = error.response?.data?.message || 'Server error';
      Alert.alert('Error', errorMsg);
    } finally {
      setIsLoading(false);
    }
  };

  const handleDeleteAccount = () => {
    Alert.alert(
      'Delete Account',
      'Are you absolutely sure? This action is permanent and will remove all your goal tracking history.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete Permanently',
          style: 'destructive',
          onPress: () =>
            Alert.alert(
              'Request Sent',
              'Your account deletion request has been submitted and will be processed within 24 hours.',
            ),
        },
      ],
    );
  };

  return (
    <View style={styles.safe}>
      <MainHeader navigation={navigation} showBack={true} hideUser={true} />

      <View style={styles.headerTitleContainer}>
        <Text style={styles.headerTitle}>Security & Privacy</Text>
      </View>

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
      >
        {/* Change Password Section */}
        <Text style={styles.sectionLabel}>Password Management</Text>
        <Card style={styles.card}>
          <InputField
            label="Current Password"
            placeholder="••••••••"
            secureTextEntry={true}
            value={currentPassword}
            onChangeText={setCurrentPassword}
          />
          <InputField
            label="New Password"
            placeholder="••••••••"
            secureTextEntry={true}
            value={newPassword}
            onChangeText={setNewPassword}
          />
          <InputField
            label="Confirm New Password"
            placeholder="••••••••"
            secureTextEntry={true}
            value={confirmPassword}
            onChangeText={setConfirmPassword}
          />
          <PrimaryButton
            title="Update Password"
            onPress={handleChangePassword}
            loading={isLoading}
            style={styles.updateBtn}
          />
        </Card>

        {/* Privacy Section */}
        <Text style={styles.sectionLabel}>Privacy Settings</Text>
        <Card style={styles.card}>
          <ToggleMenuItem
            icon="shield"
            label="Biometric Authentication"
            description="Use Face ID or TouchID to secure your goal data."
            value={biometricEnabled}
            onValueChange={setBiometricEnabled}
          />
          <ToggleMenuItem
            icon="bar-chart-2"
            label="Share Progress"
            description="Allow TrackMe to use anonymized data for community stats."
            value={shareData}
            onValueChange={setShareData}
            isLast={true}
          />
        </Card>

        {/* Danger Zone */}
        <Text style={[styles.sectionLabel, { color: Colors.error }]}>
          Danger Zone
        </Text>
        <Card style={[styles.card, styles.dangerCard]}>
          <MenuItem
            icon="trash-2"
            label="Permanently Delete Account"
            onPress={handleDeleteAccount}
            destructive={true}
            isLast={true}
          />
        </Card>

        <Text style={styles.footerNote}>
          Your data is encrypted and secure. We never share your personal
          information with third parties.
        </Text>
      </ScrollView>
    </View>
  );
};

const makeStyles = (Colors, isDark) => StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  headerTitleContainer: {
    paddingHorizontal: Spacing.md,
    paddingBottom: Spacing.xs,
  },
  headerTitle: {
    fontSize: Typography.h2.fontSize,
    fontWeight: Typography.h2.fontWeight,
    color: Colors.textPrimary,
  },
  scrollContent: {
    paddingHorizontal: Spacing.md,
    paddingBottom: Spacing.xl,
  },
  sectionLabel: {
    fontSize: 12,
    fontWeight: '800',
    color: Colors.textSecondary,
    marginTop: Spacing.lg,
    marginBottom: Spacing.sm,
    marginLeft: 2,
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  card: {
    paddingHorizontal: Spacing.sm,
    paddingVertical: 10,
    borderRadius: Radius.lg,
  },
  updateBtn: {
    marginTop: Spacing.sm,
  },
  toggleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 4,
  },
  toggleInfo: {
    flex: 1,
    paddingRight: Spacing.md,
  },
  toggleTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: Colors.textPrimary,
  },
  toggleDesc: {
    fontSize: 12,
    color: Colors.textSecondary,
    marginTop: 2,
    lineHeight: 18,
  },
  divider: {
    height: 1,
    backgroundColor: Colors.border,
    marginVertical: Spacing.md,
  },
  dangerCard: {
    borderColor: isDark ? 'rgba(239, 68, 68, 0.4)' : Colors.error + '20',
    paddingHorizontal: Spacing.sm,
    paddingVertical: 4,
    overflow: 'hidden',
  },
  footerNote: {
    textAlign: 'center',
    fontSize: 12,
    color: Colors.textSecondary,
    marginTop: Spacing.xxl,
    marginHorizontal: Spacing.xl,
    lineHeight: 18,
    fontStyle: 'italic',
  },
});

export default SecurityScreen;
