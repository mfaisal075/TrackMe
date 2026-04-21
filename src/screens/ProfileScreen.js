import React, { useContext, useEffect, useState } from 'react';
import {
  View,
  StyleSheet,
  ScrollView,
  Text,
  Alert,
  Switch,
} from 'react-native';
import MainHeader from '../components/MainHeader';
import ProfileHeader from '../components/profile/ProfileHeader';
import MenuItem from '../components/profile/MenuItem';
import LogoutButton from '../components/profile/LogoutButton';
import ThemeModal from '../components/profile/ThemeModal';
import { UserContext } from '../context/UserContext';
import { useTheme } from '../context/ThemeContext';
import { useThemeColors } from '../hooks/useThemeColors';
import notificationService from '../services/notificationService';
import Feather from 'react-native-vector-icons/Feather';

const ProfileScreen = ({ navigation }) => {
  const {
    userId,
    userData,
    fetchProfile,
    logout: contextLogout,
    isNotificationsEnabled,
    setIsNotificationsEnabled,
  } = useContext(UserContext);

  const { theme } = useTheme();
  const Colors = useThemeColors();
  const [themeModalVisible, setThemeModalVisible] = useState(false);

  useEffect(() => {
    if (userId && !userData) {
      fetchProfile(userId);
    }
  }, [userId, userData, fetchProfile]);

  const handleToggleNotifications = async value => {
    if (value) {
      const granted = await notificationService.requestPermission();
      if (granted) {
        await notificationService.checkAndRequestAlarmPermission();
        setIsNotificationsEnabled(true);
        Alert.alert('Enabled', 'Goal reminders have been enabled! 🔔');
      } else {
        Alert.alert(
          'Permission Denied',
          'Please enable notifications in your device settings.',
        );
      }
    } else {
      Alert.alert(
        'Disable Reminders',
        'This will cancel all currently scheduled goal reminders. Are you sure?',
        [
          { text: 'Cancel', style: 'cancel' },
          {
            text: 'Disable',
            style: 'destructive',
            onPress: async () => {
              await notificationService.cancelAllNotifications();
              setIsNotificationsEnabled(false);
            },
          },
        ],
      );
    }
  };

  const handleLogout = () => {
    Alert.alert('Logout', 'Are you sure you want to logout?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Logout',
        style: 'destructive',
        onPress: () => {
          contextLogout();
          navigation.reset({
            index: 0,
            routes: [{ name: 'Login' }],
          });
        },
      },
    ]);
  };

  const styles = makeStyles(Colors);

  return (
    <View style={styles.safe}>
      <MainHeader navigation={navigation} />
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {/* Header Section */}
        <ProfileHeader
          name={userData?.name || 'Loading...'}
          email={userData?.email || ''}
          profilePic={userData?.profile_pic}
          memberSince={userData?.created_at}
          onEdit={() => navigation.navigate('EditProfile')}
        />

        {/* Account Section */}
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Account</Text>
        </View>
        <View style={styles.menuCard}>
          <MenuItem
            icon="user"
            label="Edit Profile"
            onPress={() => navigation.navigate('EditProfile')}
          />
          <MenuItem
            icon="lock"
            label="Security & Privacy"
            onPress={() => navigation.navigate('Security')}
            isLast={true}
          />
        </View>

        {/* Preferences Section */}
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Preferences</Text>
        </View>
        <View style={styles.menuCard}>
          {/* Notifications Toggle */}
          <View style={styles.toggleItem}>
            <View style={styles.toggleLabelRow}>
              <View style={styles.iconBox}>
                <Feather name="bell" size={18} color={Colors.primary} />
              </View>
              <Text style={styles.label}>Goal Reminders</Text>
            </View>
            <Switch
              value={isNotificationsEnabled}
              onValueChange={handleToggleNotifications}
              trackColor={{
                false: Colors.switchTrackOff,
                true: Colors.primary + '80',
              }}
              thumbColor={
                isNotificationsEnabled ? Colors.primary : Colors.thumbOff
              }
              ios_backgroundColor={Colors.switchTrackOff}
            />
          </View>

          {/* Theme Row */}
          <MenuItem
            icon="moon"
            label="App Theme"
            rightText={theme === 'dark' ? 'Dark' : 'Light'}
            onPress={() => setThemeModalVisible(true)}
            isLast={true}
          />
        </View>

        {/* Support Section */}
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Support</Text>
        </View>
        <View style={styles.menuCard}>
          <MenuItem
            icon="book-open"
            label="How to Use"
            onPress={() => navigation.navigate('HowToUse')}
          />
          <MenuItem
            icon="help-circle"
            label="Help & Support"
            onPress={() => navigation.navigate('Support')}
          />
          <MenuItem
            icon="info"
            label="About TrackMe"
            onPress={() => navigation.navigate('About')}
            isLast={true}
          />
        </View>

        {/* Logout */}
        <View style={styles.footer}>
          <LogoutButton onPress={handleLogout} />
          <Text style={styles.versionText}>Version 1.0.4 (2024)</Text>
        </View>
      </ScrollView>

      {/* Theme Selection Modal */}
      <ThemeModal
        visible={themeModalVisible}
        onClose={() => setThemeModalVisible(false)}
      />
    </View>
  );
};

const makeStyles = Colors =>
  StyleSheet.create({
    safe: {
      flex: 1,
      backgroundColor: Colors.background,
    },
    scrollContent: {
      paddingHorizontal: 20,
      paddingBottom: 100,
    },
    sectionHeader: {
      marginBottom: 6,
      marginTop: 4,
    },
    sectionTitle: {
      fontSize: 14,
      fontWeight: '800',
      color: Colors.sectionTitle,
      marginLeft: 4,
      textTransform: 'uppercase',
      letterSpacing: 1,
    },
    menuCard: {
      backgroundColor: Colors.card,
      borderRadius: 20,
      paddingHorizontal: 16,
      marginBottom: 8,
      shadowColor: Colors.shadow,
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.1,
      shadowRadius: 15,
      elevation: 3,
      borderWidth: 1,
      borderColor: Colors.border,
    },
    footer: {
      marginTop: 8,
      alignItems: 'center',
    },
    versionText: {
      fontSize: 12,
      color: Colors.muted,
      marginTop: 8,
      fontWeight: '500',
    },
    toggleItem: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      paddingVertical: 12,
      borderBottomWidth: 1,
      borderBottomColor: Colors.rowSeparator,
    },
    toggleLabelRow: {
      flexDirection: 'row',
      alignItems: 'center',
    },
    iconBox: {
      width: 36,
      height: 36,
      borderRadius: 10,
      backgroundColor: Colors.iconBox,
      alignItems: 'center',
      justifyContent: 'center',
      marginRight: 14,
    },
    label: {
      fontSize: 15,
      fontWeight: '600',
      color: Colors.textPrimary,
    },
  });

export default ProfileScreen;
