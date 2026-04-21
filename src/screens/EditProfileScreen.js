import React, { useState, useContext, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Alert,
  Platform,
  TouchableOpacity,
  Image,
  ActivityIndicator,
} from 'react-native';
import Feather from 'react-native-vector-icons/Feather';
import axios from 'axios';
import { pick, types, isCancel } from '@react-native-documents/picker';
import { useThemeColors } from '../hooks/useThemeColors';
import { useTheme } from '../context/ThemeContext';
import { Radius, Spacing, Typography } from '../styles/globalStyles';
import MainHeader from '../components/MainHeader';
import InputField from '../components/InputField';
import PrimaryButton from '../components/PrimaryButton';
import Card from '../components/Card';
import BASE_URL from '../components/BASE_URL';
import { UserContext } from '../context/UserContext';

const EditProfileScreen = ({ navigation }) => {
  const Colors = useThemeColors();
  const { isDark } = useTheme();
  const styles = makeStyles(Colors, isDark);
  const { userId, userData, setUserData, fetchProfile } = useContext(UserContext);
  
  const [name, setName] = useState(userData?.name || '');
  const [email, setEmail] = useState(userData?.email || '');
  const [selectedFile, setSelectedFile] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isPicking, setIsPicking] = useState(false);

  const handleFilePicker = async () => {
    try {
      setIsPicking(true);
      const [res] = await pick({
        type: [types.images],
      });
      setSelectedFile(res);
    } catch (err) {
      if (!isCancel(err)) {
        console.error('Picker Error: ', err);
        Alert.alert('Error', 'Failed to pick image');
      }
    } finally {
      setIsPicking(false);
    }
  };

  const handleUpdate = async () => {
    if (!name.trim() || !email.trim()) {
      Alert.alert('Error', 'Name and Email are required');
      return;
    }

    setIsLoading(true);
    try {
      const formData = new FormData();
      formData.append('name', name.trim());
      formData.append('email', email.trim());

      if (selectedFile) {
        formData.append('profile_pic', {
          uri: Platform.OS === 'ios' ? selectedFile.uri.replace('file://', '') : selectedFile.uri,
          type: selectedFile.type || 'image/jpeg',
          name: selectedFile.name || 'profile.jpg',
        });
      }

      const res = await axios.post(`${BASE_URL}/update_profile/${userId}`, formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });

      if (res.status === 200 || res.data.Status === 200) {
        Alert.alert('Success', 'Profile updated successfully!', [
          {
            text: 'OK',
            onPress: () => {
              fetchProfile(userId); // Refresh data
              navigation.goBack();
            },
          },
        ]);
      } else {
        Alert.alert('Error', res.data.message || 'Update failed');
      }
    } catch (error) {
      console.error('Update Profile Error:', error);
      Alert.alert('Error', 'An error occurred while updating profile.');
    } finally {
      setIsLoading(false);
    }
  };

  const currentAvatar = selectedFile?.uri || userData?.profile_pic || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&q=80&w=220';

  return (
    <View style={styles.safe}>
      <MainHeader navigation={navigation} showBack={true} hideUser={true} />
      
      <View style={styles.headerTitleContainer}>
        <Text style={styles.headerTitle}>Edit Profile</Text>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent} keyboardShouldPersistTaps="handled">
        {/* Avatar Section */}
        <View style={styles.avatarSection}>
          <TouchableOpacity 
            style={styles.avatarWrapper} 
            onPress={handleFilePicker}
            activeOpacity={0.8}
            disabled={isPicking}
          >
            <Image source={{ uri: currentAvatar }} style={styles.avatar} />
            <View style={styles.cameraBadge}>
              <Feather name="camera" size={14} color={Colors.white} />
            </View>
            {isPicking && (
              <View style={styles.pickingOverlay}>
                <ActivityIndicator color={Colors.white} />
              </View>
            )}
          </TouchableOpacity>
          <Text style={styles.changeText}>Change Profile Picture</Text>
        </View>

        <Card style={styles.formCard}>
          <InputField
            label="Full Name"
            placeholder="E.g. John Doe"
            value={name}
            onChangeText={setName}
            leftIcon={<Feather name="user" size={18} color={Colors.textSecondary} />}
          />

          <InputField
            label="Email Address"
            placeholder="name@example.com"
            value={email}
            onChangeText={setEmail}
            keyboardType="email-address"
            autoCapitalize="none"
            editable={false}
            leftIcon={<Feather name="mail" size={18} color={Colors.textSecondary} />}
          />

          <View style={styles.spacer} />
          
          <PrimaryButton
            title="Save Changes"
            onPress={handleUpdate}
            loading={isLoading}
          />
        </Card>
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
  avatarSection: {
    alignItems: 'center',
    marginVertical: Spacing.xl,
  },
  avatarWrapper: {
    position: 'relative',
    width: 120,
    height: 120,
    borderRadius: 60,
    borderWidth: 4,
    borderColor: Colors.card,
    shadowColor: Colors.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 10,
    elevation: 5,
  },
  avatar: {
    width: '112%',
    height: '112%',
    borderRadius: 60,
    marginLeft: '-6%',
    marginTop: '-6%',
  },
  cameraBadge: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    backgroundColor: Colors.primary,
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 3,
    borderColor: Colors.card,
  },
  pickingOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.3)',
    borderRadius: 60,
    alignItems: 'center',
    justifyContent: 'center',
  },
  changeText: {
    marginTop: Spacing.sm,
    fontSize: 14,
    fontWeight: '600',
    color: Colors.primary,
  },
  formCard: {
    padding: Spacing.lg,
    borderRadius: Radius.xl,
  },
  spacer: {
    height: Spacing.md,
  },
});

export default EditProfileScreen;
