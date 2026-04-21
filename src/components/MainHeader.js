import React, { useState, useContext, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Image,
  Pressable,
  Modal,
  TouchableOpacity,
  StatusBar,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Feather from 'react-native-vector-icons/Feather';
import { useThemeColors } from '../hooks/useThemeColors';
import { useTheme } from '../context/ThemeContext';
import { Spacing, Radius } from '../styles/globalStyles';
import Logo from '../assets/logo.png';
import { UserContext } from '../context/UserContext';

const MainHeader = ({ navigation, showBack = false, hideUser = false }) => {
  const [menuVisible, setMenuVisible] = useState(false);
  const insets = useSafeAreaInsets();
  const { userId, userData, fetchProfile, logout: contextLogout } = useContext(UserContext);
  const Colors = useThemeColors();
  const { isDark } = useTheme();

  const styles = makeStyles(Colors);

  useEffect(() => {
    if (userId && !userData) {
      fetchProfile(userId);
    }
  }, [userId, userData, fetchProfile]);

  const handleLogout = () => {
    setMenuVisible(false);
    contextLogout();
    if (navigation) {
      navigation.reset({
        index: 0,
        routes: [{ name: 'Login' }],
      });
    }
  };

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <StatusBar
        translucent
        backgroundColor="transparent"
        barStyle={isDark ? 'light-content' : 'dark-content'}
      />
      <View style={styles.headerContent}>
        <View style={styles.leftSection}>
          {showBack && (
            <TouchableOpacity 
              onPress={() => navigation && navigation.goBack()} 
              style={styles.backButton}
              activeOpacity={0.7}
            >
              <Feather name="arrow-left" size={24} color={Colors.textPrimary} />
            </TouchableOpacity>
          )}
          <Image
            source={Logo}
            style={styles.logo}
            resizeMode="contain"
            tintColor={Colors.primary}
          />
        </View>

        {!hideUser && (
          <TouchableOpacity
            onPress={() => setMenuVisible(true)}
            style={styles.userButton}
            activeOpacity={0.7}
          >
            <Feather name="user" size={20} color={Colors.white} />
          </TouchableOpacity>
        )}
      </View>

      <Modal
        visible={menuVisible}
        transparent={true}
        animationType="fade"
        onRequestClose={() => setMenuVisible(false)}
      >
        <Pressable
          style={styles.modalOverlay}
          onPress={() => setMenuVisible(false)}
        >
          <View style={styles.menuCard}>
            <View style={styles.userInfo}>
              <Text style={styles.userName}>{userData?.name || 'Loading...'}</Text>
              <Text style={styles.userEmail}>{userData?.email || ''}</Text>
            </View>
            <View style={styles.divider} />
            <TouchableOpacity
              style={styles.logoutButton}
              onPress={handleLogout}
            >
              <Feather name="log-out" size={18} color={Colors.error} />
              <Text style={styles.logoutText}>Logout</Text>
            </TouchableOpacity>
          </View>
        </Pressable>
      </Modal>
    </View>
  );
};

const makeStyles = (Colors) => StyleSheet.create({
  container: {
    backgroundColor: Colors.background,
  },
  headerContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: Spacing.md,
    paddingBottom: Spacing.sm,
    height: 50, // Added fixed height for consistency
  },
  leftSection: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  backButton: {
    marginRight: Spacing.sm,
    padding: 4,
    marginLeft: -4,
  },
  logo: {
    width: 130, // Keep original size
    height: 38,
  },
  userButton: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: Colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: Colors.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 4,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.15)',
    justifyContent: 'flex-start',
    alignItems: 'flex-end',
    paddingTop: 60,
    paddingRight: Spacing.md,
  },
  menuCard: {
    width: 220,
    backgroundColor: Colors.card,
    borderRadius: Radius.lg,
    padding: Spacing.md,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.1,
    shadowRadius: 20,
    elevation: 8,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  userInfo: {
    marginBottom: Spacing.sm,
  },
  userName: {
    fontSize: 16,
    fontWeight: '700',
    color: Colors.textPrimary,
  },
  userEmail: {
    fontSize: 13,
    color: Colors.textSecondary,
    marginTop: 2,
  },
  divider: {
    height: 1,
    backgroundColor: Colors.border,
    marginVertical: Spacing.sm,
  },
  logoutButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
  },
  logoutText: {
    fontSize: 15,
    fontWeight: '600',
    color: Colors.error,
    marginLeft: 10,
  },
});

export default MainHeader;
