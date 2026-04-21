import React, { useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  SafeAreaView,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  Image,
} from 'react-native';
import Feather from 'react-native-vector-icons/Feather';
import Card from '../components/Card';
import InputField from '../components/InputField';
import PrimaryButton from '../components/PrimaryButton';
import { CustomModal } from '../components';
import { useThemeColors } from '../hooks/useThemeColors';
import { useTheme } from '../context/ThemeContext';
import Logo from '../assets/logo.png';
import axios from 'axios';
import BASE_URL from '../components/BASE_URL';

const CreateUserScreen = ({ navigation }) => {
  const Colors = useThemeColors();
  const { isDark } = useTheme();
  const styles = makeStyles(Colors, isDark);

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [modalVisible, setModalVisible] = useState(false);
  const [modalMessage, setModalMessage] = useState('');

  const handleSignUp = async () => {
    setError('');

    if (!name.trim() || !email.trim() || !password.trim()) {
      setError('Please fill in all fields');
      return;
    }

    if (password !== confirmPassword) {
      setError('Passwords do not match');
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      setError('Please enter a valid email address');
      return;
    }

    setIsLoading(true);
    try {
      const payload = {
        name: name.trim(),
        email: email.trim().toLowerCase(),
        password: password,
      };

      const response = await axios.post(`${BASE_URL}/signup`, payload);

      if (response.status === 201 || response.data.Status === 201) {
        setModalMessage('Account created successfully! You can now sign in.');
        setModalVisible(true);
      } else {
        setError(response.data.message || 'Registration failed');
      }
    } catch (err) {
      console.error('Signup error:', err);
      let errorMessage = 'An error occurred during registration';
      if (err.response && err.response.data && err.response.data.message) {
        errorMessage = err.response.data.message;
      }
      setError(errorMessage);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.safe}>
      <StatusBar
        translucent
        backgroundColor="transparent"
        barStyle={isDark ? 'light-content' : 'dark-content'}
      />
      <View style={styles.backButtonWrapper}>
        <TouchableOpacity 
          style={styles.backButton} 
          onPress={() => navigation.goBack()}
        >
          <Feather name="arrow-left" size={24} color={Colors.textPrimary} />
        </TouchableOpacity>
      </View>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={styles.flex}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {/* Brand Header */}
          <View style={styles.header}>
            <Image
              source={Logo}
              style={styles.logo}
              resizeMode="contain"
              tintColor={isDark ? Colors.primary : Colors.primary}
            />
            <Text style={styles.welcomeText}>Create Account</Text>
            <Text style={styles.instructionText}>
              Start tracking your goals and progress today.
            </Text>
          </View>

          {/* Registration Form Card */}
          <Card style={styles.formCard}>
            <InputField
              label="Full Name"
              placeholder="John Doe"
              value={name}
              onChangeText={setName}
              leftIcon={
                <Feather name="user" size={18} color={Colors.textSecondary} />
              }
            />

            <InputField
              label="Email Address"
              placeholder="name@example.com"
              value={email}
              onChangeText={setEmail}
              keyboardType="email-address"
              autoCapitalize="none"
              leftIcon={
                <Feather name="mail" size={18} color={Colors.textSecondary} />
              }
            />

            <InputField
              label="Password"
              placeholder="••••••••"
              value={password}
              onChangeText={setPassword}
              secureTextEntry={true}
              leftIcon={
                <Feather name="lock" size={18} color={Colors.textSecondary} />
              }
            />

            <InputField
              label="Confirm Password"
              placeholder="••••••••"
              value={confirmPassword}
              onChangeText={setConfirmPassword}
              secureTextEntry={true}
              leftIcon={
                <Feather name="shield" size={18} color={Colors.textSecondary} />
              }
            />

            {error ? <Text style={styles.errorText}>{error}</Text> : null}
            <CustomModal
              visible={modalVisible}
              message={modalMessage}
              onClose={() => {
                setModalVisible(false);
                if (modalMessage.includes('success')) {
                  navigation.navigate('Login');
                }
              }}
            />

            <PrimaryButton
              title="Sign Up"
              onPress={handleSignUp}
              loading={isLoading}
              style={styles.signUpButton}
            />

            <View style={styles.loginContainer}>
              <Text style={styles.hasAccountText}>Already have an account? </Text>
              <TouchableOpacity onPress={() => navigation.navigate('Login')}>
                <Text style={styles.loginText}>Sign In</Text>
              </TouchableOpacity>
            </View>
          </Card>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

const makeStyles = (Colors, isDark) => StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  flex: {
    flex: 1,
  },
  backButtonWrapper: {
    paddingHorizontal: 16,
    paddingTop: 50,
  },
  backButton: {
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
  },
  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: 24,
    paddingTop: 20,
    paddingBottom: 40,
  },
  header: {
    alignItems: 'center',
    marginBottom: 32,
  },
  logo: {
    width: 200,
    height: 80,
  },
  welcomeText: {
    fontSize: 22,
    fontWeight: '800',
    color: Colors.textPrimary,
    marginTop: 8,
  },
  instructionText: {
    fontSize: 14,
    color: Colors.textSecondary,
    textAlign: 'center',
    marginTop: 4,
    fontWeight: '500',
    paddingHorizontal: 10,
  },
  formCard: {
    padding: 24,
    borderRadius: 24,
    backgroundColor: Colors.card,
    elevation: 8,
    marginBottom: 32,
  },
  signUpButton: {
    marginBottom: 20,
  },
  loginContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
  },
  hasAccountText: {
    color: Colors.textSecondary,
    fontSize: 14,
    fontWeight: '600',
  },
  loginText: {
    color: Colors.primary,
    fontSize: 14,
    fontWeight: '800',
  },
  errorText: {
    color: Colors.error,
    fontSize: 13,
    fontWeight: '600',
    textAlign: 'center',
    marginBottom: 16,
  },
});

export default CreateUserScreen;
