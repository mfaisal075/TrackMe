import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Image,
  TouchableOpacity,
  Linking,
} from 'react-native';
import Feather from 'react-native-vector-icons/Feather';
import { useThemeColors } from '../hooks/useThemeColors';
import { useTheme } from '../context/ThemeContext';
import { Radius, Spacing, Typography } from '../styles/globalStyles';
import MainHeader from '../components/MainHeader';
import Logo from '../assets/logo.png';
import Card from '../components/Card';

const AboutScreen = ({ navigation }) => {
  const Colors = useThemeColors();
  const { isDark } = useTheme();
  const styles = makeStyles(Colors, isDark);

  const handleLink = (url) => {
    Linking.openURL(url).catch((err) => console.error("Couldn't load page", err));
  };

  return (
    <View style={styles.safe}>
      <MainHeader navigation={navigation} showBack={true} hideUser={true} />
      
      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {/* Brand Section */}
        <View style={styles.brandSection}>
          <Image source={Logo} style={styles.logo} resizeMode="contain" tintColor={Colors.primary} />
          <Text style={styles.version}>Version 1.0.4</Text>
        </View>

        {/* Mission Card */}
        <Card style={styles.missionCard}>
          <Text style={styles.sectionTitle}>Our Mission</Text>
          <Text style={styles.description}>
            TrackMe was built with a single goal in mind: to help you become the best version of yourself. 
            We believe that consistency is the key to success, and by tracking your daily progress, 
            you can turn your long-term dreams into achievable milestones.
          </Text>
        </Card>

        {/* Features list */}
        <Card style={styles.featureCard}>
          <Text style={styles.sectionTitle}>Key Features</Text>
          <View style={styles.featureRow}>
            <Feather name="check-circle" size={18} color={Colors.primary} />
            <Text style={styles.featureText}>Dynamic Goal Tracking</Text>
          </View>
          <View style={styles.featureRow}>
            <Feather name="trending-up" size={18} color={Colors.primary} />
            <Text style={styles.featureText}>Smart Progress Analytics</Text>
          </View>
          <View style={styles.featureRow}>
            <Feather name="zap" size={18} color={Colors.primary} />
            <Text style={styles.featureText}>AI-Powered Recommendations</Text>
          </View>
        </Card>

        {/* Links Section */}
        <View style={styles.linksContainer}>
          <TouchableOpacity style={styles.linkButton} onPress={() => handleLink('https://technicmentors.com')}>
            <Text style={styles.linkText}>Privacy Policy</Text>
            <Feather name="external-link" size={14} color={Colors.primary} />
          </TouchableOpacity>
          <View style={styles.dot} />
          <TouchableOpacity style={styles.linkButton} onPress={() => handleLink('https://technicmentors.com')}>
            <Text style={styles.linkText}>Terms of Service</Text>
            <Feather name="external-link" size={14} color={Colors.primary} />
          </TouchableOpacity>
        </View>

        <Text style={styles.copyright}>© 2024 Technic Mentors. All rights reserved.</Text>
      </ScrollView>
    </View>
  );
};

const makeStyles = (Colors, isDark) => StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  scrollContent: {
    paddingHorizontal: Spacing.md,
    paddingBottom: Spacing.xl,
  },
  brandSection: {
    alignItems: 'center',
    marginVertical: Spacing.xxl,
  },
  logo: {
    width: 220,
    height: 60,
  },
  version: {
    fontSize: 14,
    fontWeight: '600',
    color: Colors.textSecondary,
    marginTop: Spacing.xs,
  },
  missionCard: {
    padding: Spacing.lg,
    marginBottom: Spacing.md,
  },
  featureCard: {
    padding: Spacing.lg,
    marginBottom: Spacing.xl,
  },
  sectionTitle: {
    fontSize: Typography.h3.fontSize,
    fontWeight: Typography.h3.fontWeight,
    color: Colors.primary,
    marginBottom: Spacing.sm,
  },
  description: {
    fontSize: 15,
    lineHeight: 24,
    color: Colors.textSecondary,
    fontWeight: '500',
  },
  featureRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: Spacing.xs,
    gap: 12,
  },
  featureText: {
    fontSize: 15,
    fontWeight: '600',
    color: Colors.textPrimary,
  },
  linksContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
    marginTop: Spacing.md,
  },
  linkButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  linkText: {
    fontSize: 13,
    fontWeight: '700',
    color: Colors.primary,
  },
  dot: {
    width: 4,
    height: 4,
    borderRadius: 2,
    backgroundColor: Colors.border,
  },
  copyright: {
    textAlign: 'center',
    fontSize: 12,
    color: Colors.textSecondary,
    marginTop: Spacing.xxl,
    fontWeight: '500',
  },
});

export default AboutScreen;
