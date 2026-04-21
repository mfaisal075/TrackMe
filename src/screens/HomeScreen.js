import React, { useState, useCallback, useContext } from 'react';
import {
  FlatList,
  Pressable,
  StatusBar,
  StyleSheet,
  Text,
  View,
  ActivityIndicator,
  RefreshControl,
} from 'react-native';
import Feather from 'react-native-vector-icons/Feather';
import LinearGradient from 'react-native-linear-gradient';
import { useFocusEffect } from '@react-navigation/native';
import axios from 'axios';
import GoalCard from '../components/GoalCard';
import MainHeader from '../components/MainHeader';
import BASE_URL from '../components/BASE_URL';
import { useThemeColors } from '../hooks/useThemeColors';
import { useTheme } from '../context/ThemeContext';
import { UserContext } from '../context/UserContext';
import { Radius, Spacing } from '../styles/globalStyles';

const getCategoryIcon = (category) => {
  switch (category) {
    case 'Health & Fitness': return 'activity';
    case 'Learning & Education': return 'book';
    case 'Career & Productivity': return 'briefcase';
    case 'Finance & Savings': return 'dollar-sign';
    case 'Spiritual & Personal Growth': return 'heart';
    case 'Mental Wellness': return 'smile';
    case 'Lifestyle & Habits': return 'hash';
    case 'Social & Relationships': return 'users';
    default: return 'target';
  }
};

const HomeScreen = ({ navigation }) => {
  const [goals, setGoals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const Colors = useThemeColors();
  const { isDark } = useTheme();
  const { userId } = useContext(UserContext);

  const styles = makeStyles(Colors);

  const fetchGoals = useCallback(async (isRefreshing = false) => {
    if (!isRefreshing) setLoading(true);
    try {
      const response = await axios.get(`${BASE_URL}/fetch_goals?user_id=${userId}`);
      if (response.data && response.data.data) {
        const mappedGoals = response.data.data.map(item => {
          const start = new Date(item.start_date);
          const end = new Date(item.end_date);
          const today = new Date();
          today.setHours(0, 0, 0, 0);

          const totalDays = Math.max(1, Math.ceil((end - start) / (1000 * 60 * 60 * 24)));
          const daysRemaining = Math.max(0, Math.ceil((end - today) / (1000 * 60 * 60 * 24)));

          return {
            id: item.id.toString(),
            title: item.title,
            category: item.category,
            subCategory: item.sub_category,
            goalType: `${item.category} • ${item.sub_category}`,
            totalDays,
            daysRemaining,
            completedDays: item.completed_days || 0,
            status: item.status,
            icon: getCategoryIcon(item.category),
            startDate: item.start_date,
            endDate: item.end_date,
            frequency: item.frequency || 'Every day',
            note: item.note,
          };
        });
        const filteredGoals = mappedGoals.filter(goal => {
          const goalEndDate = new Date(goal.endDate);
          goalEndDate.setHours(0, 0, 0, 0);
          const today = new Date();
          today.setHours(0, 0, 0, 0);

          const isActiveStatus = goal.status === 'Pending' || goal.status === 'In Progress';
          const isNotExpired = goalEndDate >= today;

          return isActiveStatus && isNotExpired;
        });
        setGoals(filteredGoals);
      }
    } catch (error) {
      console.error('Failed to fetch goals:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      fetchGoals();
    }, [fetchGoals])
  );

  const onRefresh = () => {
    setRefreshing(true);
    fetchGoals(true);
  };
  return (
    <View style={styles.safe}>
      {/* Header Region */}
      <MainHeader navigation={navigation} />
      <View style={styles.container}>

        {/* Hero Banner Grid/Gradient */}
        <LinearGradient
          colors={['#0EA5A4', '#0F766E']}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.heroCard}
        >
          <View style={styles.heroContent}>
            <Text style={styles.heroTitle}>{goals.length} Active Goals</Text>
            <Text style={styles.heroSubtitle}>
              {goals.length > 0 
                ? 'Keep up the great momentum toward your targets!' 
                : 'Start your journey by adding your first goal!'}
            </Text>
          </View>
          <View style={styles.heroDecal}>
            <Feather name="zap" size={64} color="rgba(255,255,255,0.15)" />
          </View>
        </LinearGradient>

        {/* List Header */}
        <View style={styles.listHeader}>
          <Text style={styles.sectionTitle}>Your Goals</Text>
          <Pressable onPress={() => navigation.navigate('Goals')}>
            <Text style={styles.seeAll}>See All</Text>
          </Pressable>
        </View>

        {loading ? (
          <View style={styles.loaderContainer}>
            <ActivityIndicator size="large" color={Colors.primary} />
            <Text style={styles.loadingText}>Fetching goals...</Text>
          </View>
        ) : (
          <FlatList
            data={goals}
            keyExtractor={item => item.id}
            renderItem={({ item }) => (
              <GoalCard
                goal={item}
                onPress={goal => navigation.navigate('GoalDetails', { goal })}
              />
            )}
            contentContainerStyle={styles.listContent}
            showsVerticalScrollIndicator={false}
            refreshControl={
              <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={Colors.primary} />
            }
            ListEmptyComponent={
              <View style={styles.emptyContainer}>
                <Feather name="target" size={48} color={Colors.border} />
                <Text style={styles.emptyText}>No goals found. Create one to get started!</Text>
                <Pressable 
                  style={styles.addGoalBtn} 
                  onPress={() => navigation.navigate('AddGoal')}
                >
                  <Text style={styles.addGoalBtnText}>Add Goal</Text>
                </Pressable>
              </View>
            }
          />
        )}
      </View>
    </View>
  );
};

const makeStyles = (Colors) => StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  container: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: Spacing.md,
    paddingTop: Spacing.md,
    marginBottom: Spacing.md,
  },
  greeting: {
    fontSize: 26,
    fontWeight: '800',
    color: Colors.textPrimary,
    letterSpacing: -0.5,
  },
  subtitle: {
    marginTop: 4,
    fontSize: 14,
    color: Colors.textSecondary,
    fontWeight: '500',
  },
  avatarWrap: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: Colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: Colors.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 4,
  },
  heroCard: {
    borderRadius: Radius.xl,
    padding: Spacing.lg,
    marginHorizontal: Spacing.md,
    marginBottom: Spacing.lg,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    overflow: 'hidden',
    shadowColor: Colors.primary,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.25,
    shadowRadius: 15,
    elevation: 8,
  },
  heroContent: {
    flex: 1,
    zIndex: 2,
  },
  heroTitle: {
    color: '#FFFFFF', // Maintain white for hero
    fontSize: 22,
    fontWeight: '800',
    marginBottom: 6,
    letterSpacing: -0.3,
  },
  heroSubtitle: {
    color: 'rgba(255,255,255,0.85)',
    fontSize: 14,
    lineHeight: 20,
    fontWeight: '500',
  },
  heroDecal: {
    position: 'absolute',
    right: -10,
    bottom: -20,
    zIndex: 1,
    transform: [{ rotate: '-15deg' }],
  },
  listHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.md,
    marginBottom: Spacing.md,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: Colors.textPrimary,
  },
  seeAll: {
    fontSize: 14,
    fontWeight: '600',
    color: Colors.primary,
  },
  listContent: {
    paddingHorizontal: Spacing.md,
    paddingBottom: 120,
    flexGrow: 1,
  },
  loaderContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingBottom: 100,
  },
  loadingText: {
    marginTop: 12,
    fontSize: 14,
    color: Colors.textSecondary,
    fontWeight: '500',
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 60,
  },
  emptyText: {
    marginTop: 16,
    fontSize: 16,
    color: Colors.textSecondary,
    textAlign: 'center',
    fontWeight: '500',
  },
  addGoalBtn: {
    marginTop: 20,
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: Radius.full,
    backgroundColor: Colors.primary,
  },
  addGoalBtnText: {
    color: '#FFFFFF',
    fontWeight: '700',
    fontSize: 14,
  },
});

export default HomeScreen;
