import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  LayoutAnimation,
  Platform,
  UIManager,
  Linking,
} from 'react-native';
import Feather from 'react-native-vector-icons/Feather';
import { useThemeColors } from '../hooks/useThemeColors';
import { useTheme } from '../context/ThemeContext';
import { Radius, Spacing, Typography } from '../styles/globalStyles';
import MainHeader from '../components/MainHeader';
import Card from '../components/Card';

if (Platform.OS === 'android' && UIManager.setLayoutAnimationEnabledExperimental) {
  UIManager.setLayoutAnimationEnabledExperimental(true);
}

const FAQ_DATA = [
  {
    question: "How do I create a new goal?",
    answer: "Tap the '+' (Add) button in the center of the bottom navigation bar from any screen."
  },
  {
    question: "Can I edit my goals later?",
    answer: "Yes! Tap on any goal in your list to see its details, then click the edit icon in the top right corner."
  },
  {
    question: "What are missed days?",
    answer: "Missed days are calculated automatically based on your start date and the progress entries you've made. If you miss a day, your current streak will reset."
  },
  {
    question: "How do I update my profile?",
    answer: "Navigate to the Profile tab and tap 'Edit Profile'. You can change your name, email, and profile picture there."
  }
];

const SupportScreen = ({ navigation }) => {
  const Colors = useThemeColors();
  const { isDark } = useTheme();
  const styles = makeStyles(Colors, isDark);
  const [expandedIndex, setExpandedIndex] = useState(null);

  const toggleExpand = (index) => {
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    setExpandedIndex(expandedIndex === index ? null : index);
  };

  const handleContact = (type) => {
    let url = '';
    if (type === 'email') url = 'mailto:support@technicmentors.com';
    if (type === 'web') url = 'https://technicmentors.com';
    
    Linking.openURL(url).catch((err) => console.error("Error opening URL", err));
  };

  return (
    <View style={styles.safe}>
      <MainHeader navigation={navigation} showBack={true} hideUser={true} />
      
      <View style={styles.headerContainer}>
        <Text style={styles.headerTitle}>Help & Support</Text>
        <Text style={styles.headerSubtitle}>How can we help you today?</Text>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {/* Contact Options */}
        <View style={styles.contactContainer}>
          <TouchableOpacity style={styles.contactCard} onPress={() => handleContact('email')}>
            <View style={[styles.iconCircle, { backgroundColor: isDark ? Colors.iconBox : '#EFF6FF' }]}>
              <Feather name="mail" size={24} color={Colors.primary} />
            </View>
            <Text style={styles.contactLabel}>Email Us</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.contactCard} onPress={() => handleContact('web')}>
            <View style={[styles.iconCircle, { backgroundColor: isDark ? '#064E3B' : '#F0FDF4' }]}>
              <Feather name="globe" size={24} color={isDark ? '#34D399' : '#16A34A'} />
            </View>
            <Text style={styles.contactLabel}>Visit Website</Text>
          </TouchableOpacity>
        </View>

        {/* FAQs */}
        <Text style={styles.sectionTitle}>Frequently Asked Questions</Text>
        {FAQ_DATA.map((item, index) => (
          <TouchableOpacity 
            key={index} 
            style={styles.faqCard} 
            activeOpacity={0.7}
            onPress={() => toggleExpand(index)}
          >
            <View style={styles.faqHeader}>
              <Text style={styles.faqQuestion}>{item.question}</Text>
              <Feather 
                name={expandedIndex === index ? 'chevron-up' : 'chevron-down'} 
                size={18} 
                color={Colors.textSecondary} 
              />
            </View>
            {expandedIndex === index && (
              <Text style={styles.faqAnswer}>{item.answer}</Text>
            )}
          </TouchableOpacity>
        ))}

        <Card style={styles.communityCard}>
          <Feather name="users" size={28} color={Colors.primary} />
          <View style={styles.communityContent}>
            <Text style={styles.communityTitle}>Join our Community</Text>
            <Text style={styles.communityText}>Share your progress and get tips from other trackers.</Text>
          </View>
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
  headerContainer: {
    paddingHorizontal: Spacing.md,
    paddingBottom: Spacing.md,
  },
  headerTitle: {
    fontSize: Typography.h2.fontSize,
    fontWeight: '800',
    color: Colors.textPrimary,
  },
  headerSubtitle: {
    fontSize: 14,
    color: Colors.textSecondary,
    marginTop: 4,
    fontWeight: '500',
  },
  scrollContent: {
    paddingHorizontal: Spacing.md,
    paddingBottom: Spacing.xl,
  },
  contactContainer: {
    flexDirection: 'row',
    gap: Spacing.md,
    marginVertical: Spacing.lg,
  },
  contactCard: {
    flex: 1,
    backgroundColor: Colors.card,
    padding: Spacing.md,
    borderRadius: Radius.lg,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: Colors.border,
    elevation: 2,
    shadowColor: Colors.shadow,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 5,
  },
  iconCircle: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.sm,
  },
  contactLabel: {
    fontSize: 14,
    fontWeight: '700',
    color: Colors.textPrimary,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: Colors.textPrimary,
    marginBottom: Spacing.md,
    marginTop: Spacing.sm,
  },
  faqCard: {
    backgroundColor: Colors.card,
    padding: Spacing.md,
    borderRadius: Radius.md,
    marginBottom: Spacing.sm,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  faqHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  faqQuestion: {
    fontSize: 15,
    fontWeight: '700',
    color: Colors.textPrimary,
    flex: 1,
    marginRight: 10,
  },
  faqAnswer: {
    fontSize: 14,
    color: Colors.textSecondary,
    lineHeight: 20,
    marginTop: Spacing.sm,
    fontWeight: '500',
  },
  communityCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: Spacing.lg,
    marginTop: Spacing.lg,
    gap: Spacing.md,
    backgroundColor: isDark ? Colors.inputBackground : '#F8FAFC',
    borderStyle: 'dashed',
    borderWidth: 1,
    borderColor: Colors.primary,
  },
  communityContent: {
    flex: 1,
  },
  communityTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: Colors.textPrimary,
  },
  communityText: {
    fontSize: 13,
    color: Colors.textSecondary,
    marginTop: 2,
    fontWeight: '500',
  },
});

export default SupportScreen;
