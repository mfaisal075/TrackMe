import React from 'react';
import { View, Text, Image, StyleSheet, TouchableOpacity } from 'react-native';
import Feather from 'react-native-vector-icons/Feather';
import { useThemeColors } from '../../hooks/useThemeColors';
import { useTheme } from '../../context/ThemeContext';

const ProfileHeader = ({ name, email, profilePic, memberSince, onEdit }) => {
  const Colors = useThemeColors();
  const { isDark } = useTheme();
  const styles = makeStyles(Colors, isDark);

  const formatDate = (dateString) => {
    if (!dateString) return 'MARCH 2024';
    const date = new Date(dateString);
    const months = [
      'JANUARY', 'FEBRUARY', 'MARCH', 'APRIL', 'MAY', 'JUNE',
      'JULY', 'AUGUST', 'SEPTEMBER', 'OCTOBER', 'NOVEMBER', 'DECEMBER'
    ];
    return `${months[date.getMonth()]} ${date.getFullYear()}`;
  };

  const avatarUri = profilePic || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&q=80&w=220';
  return (
    <View style={styles.container}>
      <View style={styles.imageWrapper}>
        <View style={styles.avatarOutline}>
          <Image
            source={{
              uri: avatarUri,
            }}
            style={styles.profileImage}
          />
        </View>
        <TouchableOpacity
          style={styles.editBadge}
          onPress={onEdit}
          activeOpacity={0.8}
        >
          <Feather name="camera" size={12} color={Colors.white} />
        </TouchableOpacity>
      </View>
      <View style={styles.infoWrapper}>
        <Text style={styles.userName}>{name}</Text>
        <Text style={styles.userEmail}>{email}</Text>

        <View style={styles.membershipBadge}>
          <Feather
            name="shield"
            size={10}
            color={Colors.primary}
            style={styles.badgeIcon}
          />
          <Text style={styles.membershipText}>MEMBER SINCE {formatDate(memberSince)}</Text>
        </View>
      </View>
    </View>
  );
};

const makeStyles = (Colors, isDark) => StyleSheet.create({
  container: {
    alignItems: 'center',
    paddingTop: 16,
    paddingBottom: 8,
  },
  imageWrapper: {
    position: 'relative',
    marginBottom: 6,
  },
  avatarOutline: {
    padding: 4,
    borderRadius: 60,
    borderWidth: 1.5,
    borderColor: isDark ? Colors.border : '#E2E8F0',
    backgroundColor: Colors.card,
  },
  profileImage: {
    width: 100,
    height: 100,
    borderRadius: 50,
  },
  editBadge: {
    position: 'absolute',
    bottom: 2,
    right: 2,
    backgroundColor: Colors.primary,
    width: 26,
    height: 26,
    borderRadius: 13,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: isDark ? Colors.card : Colors.white,
    shadowColor: Colors.primary,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 4,
  },
  infoWrapper: {
    alignItems: 'center',
  },
  userName: {
    fontSize: 22,
    fontWeight: '800',
    color: Colors.textPrimary,
    letterSpacing: -0.5,
  },
  userEmail: {
    fontSize: 13,
    fontWeight: '500',
    color: Colors.textSecondary,
    marginTop: 2,
  },
  membershipBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: isDark ? Colors.inputBackground : '#EFF6FF',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
    marginTop: 8,
  },
  badgeIcon: {
    marginRight: 6,
  },
  membershipText: {
    fontSize: 9,
    fontWeight: '800',
    color: Colors.primary,
    letterSpacing: 0.5,
  },
});

export default ProfileHeader;
