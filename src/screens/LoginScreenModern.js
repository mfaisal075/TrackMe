import React, { useState, useContext } from 'react';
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
import FontAwesome5 from 'react-native-vector-icons/FontAwesome5';
import Card from '../components/Card';
import InputField from '../components/InputField';
import PrimaryButton from '../components/PrimaryButton';
import SecondaryButton from '../components/SecondaryButton';
import { CustomModal } from '../components';
import { useThemeColors } from '../hooks/useThemeColors';
import { useTheme } from '../context/ThemeContext';
import Logo from '../assets/logo.png';
import axios from 'axios';
import BASE_URL from '../components/BASE_URL';
import { UserContext } from '../context/UserContext';

const LoginScreenModern = ({ navigation }) => {
  const Colors = useThemeColors();
  const { isDark } = useTheme();
  const styles = makeStyles(Colors, isDark);
  const { setUserId } = useContext(UserContext);

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [modalVisible, setModalVisible] = useState(false);
  const [modalMessage, setModalMessage] = useState('');

  const handleLogin = async () => {
    setError('');

    if (!email.trim() || !password.trim()) {
      setError('Please enter both email and password');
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
        email: email.trim(),
        password: password,
      };
      const res = await axios.post(`${BASE_URL}/userlogin`, payload);
      // Success: both status codes are 200
      if (res.status === 200 && res.data.status === 200) {
        if (res.data.user && res.data.user.id) {
          setUserId(res.data.user.id);
        }
        navigation.replace('MainTabs');
      } else {
        if (res.data.message && res.data.message.toLowerCase().includes('success')) {
          if (res.data.user && res.data.user.id) {
            setUserId(res.data.user.id);
          }
          navigation.replace('MainTabs');
        } else {
          setModalMessage(res.data.message || 'Login failed');
          setModalVisible(true);
        }
      }
    } catch (error) {
      let msg = 'An error occurred. Please try again.';
      if (error.response && error.response.data && error.response.data.message) {
        msg = error.response.data.message;
      }
      setModalMessage(msg);
      setModalVisible(true);
      console.log(error);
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
            <Text style={styles.welcomeText}>Welcome back</Text>
            <Text style={styles.instructionText}>
              Sign in to manage your goals and track progress.
            </Text>
          </View>

          {/* Login Form Card */}
          <Card style={styles.formCard}>
            <InputField
              label="Email Address"
              placeholder="name@example.com"
              value={email}
              onChangeText={setEmail}
              keyboardType="email-address"
              textContentType="emailAddress"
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
              textContentType="password"
              leftIcon={
                <Feather name="lock" size={18} color={Colors.textSecondary} />
              }
            />

            <TouchableOpacity style={styles.forgotPassword}>
              <Text style={styles.forgotText}>Forgot Password?</Text>
            </TouchableOpacity>

            {error ? <Text style={styles.errorText}>{error}</Text> : null}
            <CustomModal
              visible={modalVisible}
              message={modalMessage}
              onClose={() => setModalVisible(false)}
            />

            <PrimaryButton
              title="Sign In"
              onPress={handleLogin}
              loading={isLoading}
              style={styles.signInButton}
            />

            <View style={styles.signupContainer}>
              <Text style={styles.noAccountText}>Don't have an account? </Text>
              <TouchableOpacity onPress={() => navigation.navigate('CreateUser')}>
                <Text style={styles.signupText}>Create Account</Text>
              </TouchableOpacity>
            </View>
          </Card>

          {/* Social Login Area */}
          <View style={styles.socialSection}>
            <View style={styles.dividerRow}>
              <View style={styles.line} />
              <Text style={styles.orText}>OR CONTINUE WITH</Text>
              <View style={styles.line} />
            </View>

            <View style={styles.socialRow}>
              <SecondaryButton
                title="Google"
                onPress={() => {}}
                style={styles.socialBtn}
                icon={
                  <Image
                    source={{
                      uri: 'https://www.gstatic.com/images/branding/product/2x/googleg_48dp.png',
                    }}
                    style={styles.googleIcon}
                  />
                }
              />
              <SecondaryButton
                title="Apple"
                onPress={() => {}}
                style={styles.socialBtn}
                icon={
                  <FontAwesome5
                    name="apple"
                    size={18}
                    color={Colors.textPrimary}
                  />
                }
              />
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

const makeStyles = (Colors, isDark) => StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: isDark ? Colors.background : Colors.background,
  },
  flex: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: 24,
    paddingTop: 80,
    paddingBottom: 40,
  },
  header: {
    alignItems: 'center',
    marginBottom: 32,
  },
  logo: {
    width: 280,
    height: 100,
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
    shadowColor: Colors.shadow,
    shadowOffset: { width: 0, height: 20 },
    shadowOpacity: 0.1,
    shadowRadius: 30,
    elevation: 12,
    marginBottom: 32,
  },
  forgotPassword: {
    alignSelf: 'flex-end',
    marginBottom: 24,
    marginTop: -8,
  },
  forgotText: {
    color: Colors.primary,
    fontSize: 13,
    fontWeight: '700',
  },
  signInButton: {
    marginBottom: 20,
  },
  signupContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
  },
  noAccountText: {
    color: Colors.textSecondary,
    fontSize: 14,
    fontWeight: '600',
  },
  signupText: {
    color: Colors.primary,
    fontSize: 14,
    fontWeight: '800',
  },
  socialSection: {
    marginTop: 'auto',
  },
  dividerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 20,
  },
  line: {
    flex: 1,
    height: 1,
    backgroundColor: Colors.border,
  },
  orText: {
    paddingHorizontal: 16,
    fontSize: 11,
    fontWeight: '800',
    color: Colors.textSecondary,
    letterSpacing: 1,
    textTransform: 'uppercase',
  },
  socialRow: {
    flexDirection: 'row',
    gap: 12,
  },
  socialBtn: {
    flex: 1,
    height: 54,
    backgroundColor: Colors.card,
    borderColor: Colors.border,
  },
  googleIcon: {
    width: 20,
    height: 20,
  },
  errorText: {
    color: Colors.error,
    fontSize: 13,
    fontWeight: '600',
    textAlign: 'center',
    marginBottom: 16,
  },
});

export default LoginScreenModern;
