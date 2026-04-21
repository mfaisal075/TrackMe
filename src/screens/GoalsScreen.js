import React, { useState, useMemo, useCallback, useContext } from 'react';
import { FlatList, Pressable, StyleSheet, Text, View, ActivityIndicator, RefreshControl } from 'react-native';
import Feather from 'react-native-vector-icons/Feather';
import axios from 'axios';
import { useFocusEffect } from '@react-navigation/native';
import TabSelector from '../components/TabSelector';
import GoalCard from '../components/GoalCard';
import MainHeader from '../components/MainHeader';
import BASE_URL from '../components/BASE_URL';
import { useThemeColors } from '../hooks/useThemeColors';
import { useTheme } from '../context/ThemeContext';
import { UserContext } from '../context/UserContext';
import { Radius, Spacing } from '../styles/globalStyles';

const GoalsScreen = ({ navigation }) => {
  const [goals, setGoals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [activeTab, setActiveTab] = useState('All');
  const tabs = ['All', 'Completed', 'Not Completed'];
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
            startDate: item.start_date,
            endDate: item.end_date,
            frequency: item.frequency || 'Every day',
            note: item.note,
          };
        });
        setGoals(mappedGoals);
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
  const filteredGoals = useMemo(() => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    return goals.filter(goal => {
      if (activeTab === 'All') return true;

      const endDate = new Date(goal.endDate);
      const isPassed = endDate < today;
      const isFullProgress = goal.completedDays >= goal.totalDays;

      if (activeTab === 'Completed') {
        return isPassed && isFullProgress;
      }
      if (activeTab === 'Not Completed') {
        return isPassed && !isFullProgress;
      }
      return false;
    });
  }, [goals, activeTab]);

  const renderEmptyState = () => {
    let icon = 'target';
    let title = 'No goals yet';
    let subtitle = "You don't have any goals right now. Let's create one!";

    if (activeTab === 'Completed') {
      icon = 'award';
      subtitle = "You haven't completed any goals yet. Keep going!";
    } else if (activeTab === 'Not Completed') {
      icon = 'check-circle';
      title = 'All caught up!';
      subtitle = "You don't have any incomplete or missed goals. Great job!";
    }

    return (
      <View style={styles.emptyContainer}>
        <View style={styles.emptyIconWrap}>
          <Feather
            name={icon}
            size={48}
            color={Colors.muted}
          />
        </View>
        <Text style={styles.emptyTitle}>{title}</Text>
        <Text style={styles.emptySubtitle}>{subtitle}</Text>
        {activeTab === 'All' && (
          <Pressable
            style={styles.emptyButton}
            onPress={() => navigation.navigate('AddGoal')}
          >
            <Text style={styles.emptyButtonText}>Create Goal</Text>
          </Pressable>
        )}
      </View>
    );
  };

  return (
    <View style={styles.safe}>
      {/* Top Header */}
      <MainHeader navigation={navigation} />
      <View style={styles.container}>
        <View
          style={{
            paddingHorizontal: 10,
            paddingVertical: 10,
            flexDirection: 'row',
            justifyContent: 'space-between',
            alignItems: 'center',
          }}
        >
          <Text style={styles.title}>My Goals</Text>
        </View>

        {/* Tab Selector */}
        <TabSelector
          tabs={tabs}
          activeTab={activeTab}
          onTabChange={setActiveTab}
        />

        {/* List Content */}
        {loading ? (
          <View style={styles.loaderContainer}>
            <ActivityIndicator size="large" color={Colors.primary} />
            <Text style={styles.loadingText}>Fetching goals...</Text>
          </View>
        ) : (
          <FlatList
            data={filteredGoals}
            keyExtractor={item => item.id}
            renderItem={({ item }) => (
              <GoalCard
                goal={item}
                onPress={goal => navigation.navigate('GoalDetails', { goal })}
              />
            )}
            contentContainerStyle={[
              styles.listContent,
              filteredGoals.length === 0 && styles.listContentEmpty,
            ]}
            showsVerticalScrollIndicator={false}
            refreshControl={
              <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={Colors.primary} />
            }
            ListEmptyComponent={renderEmptyState}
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
    paddingHorizontal: Spacing.md,
  },
  title: {
    fontSize: 24,
    fontWeight: '800',
    color: Colors.textPrimary,
    letterSpacing: -0.5,
  },
  subtitle: {
    fontSize: 14,
    color: Colors.textSecondary,
    fontWeight: '500',
    marginTop: 2,
  },
  listContent: {
    paddingBottom: 120, // Clear space for the bottom nav bar
  },
  listContentEmpty: {
    flexGrow: 1,
    justifyContent: 'center',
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
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: Spacing.xl,
    marginTop: -40,
  },
  emptyIconWrap: {
    width: 100,
    height: 100,
    borderRadius: Radius.circle || 50,
    backgroundColor: Colors.iconBox,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.md,
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: Colors.textPrimary,
    marginBottom: 8,
  },
  emptySubtitle: {
    fontSize: 14,
    fontWeight: '500',
    color: Colors.textSecondary,
    textAlign: 'center',
    lineHeight: 20,
    marginBottom: Spacing.lg,
  },
  emptyButton: {
    backgroundColor: Colors.primary,
    paddingHorizontal: Spacing.lg,
    paddingVertical: 12,
    borderRadius: Radius.lg,
    shadowColor: Colors.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 4,
  },
  emptyButtonText: {
    color: Colors.white,
    fontSize: 15,
    fontWeight: '600',
  },
});

export default GoalsScreen;
