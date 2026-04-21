import React from 'react';
import { View, Text, StyleSheet, ScrollView, SafeAreaView, StatusBar } from 'react-native';
import MainHeader from '../components/MainHeader';
import GuideSection from '../components/GuideSection';
import { useThemeColors } from '../hooks/useThemeColors';
import { useTheme } from '../context/ThemeContext';
import { Spacing, Radius } from '../styles/globalStyles';

const HowToUseScreen = ({ navigation }) => {
  const Colors = useThemeColors();
  const { isDark } = useTheme();
  const styles = makeStyles(Colors, isDark);

  return (
    <SafeAreaView style={styles.safe}>
      <StatusBar
        translucent={false}
        backgroundColor={Colors.background}
        barStyle={isDark ? 'light-content' : 'dark-content'}
      />
      <MainHeader navigation={navigation} showBack={true} hideUser={true} />
      
      <View style={styles.headerTitleContainer}>
        <Text style={styles.headerTitle}>How to Use TrackMe</Text>
        <Text style={styles.headerSubtitle}>Follow this simple guide to master your goals.</Text>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        <GuideSection 
          step="1"
          title="The Dashboard"
          description="Your central hub for tracking progress. Here you can see a summary of your active goals and their overall completion status at a glance."
          imageSource={require('../assets/guide/step1_dashboard.jpg')}
        />

        <GuideSection 
          step="2"
          title="Create New Goals"
          description="Set your vision! Choose from various categories, set target dates, and even use our AI smart generator to build a perfect prep plan for your specific goals."
          imageSource={require('../assets/guide/step2_add_goal.jpg')}
        />

        <GuideSection 
          step="3"
          title="Track Daily Progress"
          description="Consistency is key. Log your daily achievements, maintain streaks, and view your progress calendar to stay motivated every single day."
          imageSource={require('../assets/guide/step3_progress.jpg')}
        />

        <GuideSection 
          step="4"
          title="Analyze Performance"
          description="Use the Reports section to dive deep into your statistics. View beautiful charts of your growth, export PDF reports, and celebrate your wins."
          imageSource={require('../assets/guide/step4_analytics.jpg')}
          isLast={true}
        />

        <View style={styles.footer}>
          <Text style={styles.footerTitle}>Ready to start?</Text>
          <Text style={styles.footerText}>Go to your Dashboard now and take the first step towards your new habit!</Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

const makeStyles = (Colors, isDark) => StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  headerTitleContainer: {
    paddingHorizontal: Spacing.md,
    paddingBottom: Spacing.md,
  },
  headerTitle: {
    fontSize: 26,
    fontWeight: '800',
    color: Colors.textPrimary,
    letterSpacing: -0.5,
  },
  headerSubtitle: {
    fontSize: 14,
    color: Colors.textSecondary,
    marginTop: 4,
    fontWeight: '500',
  },
  scrollContent: {
    paddingHorizontal: Spacing.md,
    paddingBottom: Spacing.xxl,
  },
  footer: {
    marginTop: Spacing.lg,
    padding: Spacing.xl,
    backgroundColor: isDark ? Colors.inputBackground : '#EEF2FF',
    borderRadius: Radius.xl,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: isDark ? Colors.border : '#E0E7FF',
  },
  footerTitle: {
    fontSize: 20,
    fontWeight: '800',
    color: Colors.primary,
    marginBottom: 8,
  },
  footerText: {
    fontSize: 14,
    color: Colors.textSecondary,
    textAlign: 'center',
    lineHeight: 20,
    fontWeight: '600',
  },
});

export default HowToUseScreen;
