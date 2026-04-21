import React, { useState, useMemo, useEffect, useCallback, useContext } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
  StatusBar,
  Alert,
  Animated,
  ActivityIndicator,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import Feather from 'react-native-vector-icons/Feather';
import { generatePDF } from 'react-native-html-to-pdf';
import Share from 'react-native-share';
import Card from '../components/Card';
import ProgressBar from '../components/ProgressBar';
import PrimaryButton from '../components/PrimaryButton';
import SecondaryButton from '../components/SecondaryButton';
import ProgressRing from '../components/ProgressRing';
import LineChart from '../components/LineChart';
import MainHeader from '../components/MainHeader';
import { useThemeColors } from '../hooks/useThemeColors';
import { useTheme } from '../context/ThemeContext';
import { Radius, Spacing } from '../styles/globalStyles';
import axios from 'axios';
import BASE_URL from '../components/BASE_URL';
import notificationService from '../services/notificationService';
import aiService from '../services/aiService';
import { UserContext } from '../context/UserContext';

// Helper component for each day in history
const DayCell = ({ date, status, isToday, dayNum, styles }) => {
  const Colors = useThemeColors();
  const getColors = () => {
    switch (status) {
      case 'done':
      case 'Completed':
        return { bg: Colors.primary, icon: 'check', color: Colors.white };
      case 'missed':
        return { bg: '#FEE2E2', icon: 'x', color: '#EF4444' };
      case 'future':
        return { bg: Colors.background, icon: null, color: Colors.textSecondary };
      default:
        return { bg: Colors.iconBox, icon: null, color: Colors.textSecondary };
    }
  };

  const { bg, icon, color } = getColors();

  return (
    <View style={styles.dayCellWrapper}>
      <Pressable
        onPress={() => {
          const statusText =
            status === 'done'
              ? 'Completed'
              : status === 'missed'
              ? 'Missed'
              : 'Planned';
          Alert.alert(
            'Activity',
            `${statusText} on ${dayNum} ${new Date().toLocaleString('default', {
              month: 'short',
            })}`,
          );
        }}
        style={[
          styles.dayCell,
          { backgroundColor: bg },
          isToday && styles.todayHighlight,
        ]}
      >
        {icon ? (
          <Feather name={icon} size={12} color={color} />
        ) : (
          <Text style={[styles.dayNum, { color }]}>{dayNum}</Text>
        )}
      </Pressable>
    </View>
  );
};

const HistoryGrid = ({ history, styles }) => {
  const days = ['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su'];

  return (
    <View style={styles.gridContainer}>
      <View style={styles.daysHeader}>
        {days.map(d => (
          <Text key={d} style={styles.dayHeaderLabel}>
            {d}
          </Text>
        ))}
      </View>
      <View style={styles.cellsGrid}>
        {history.map((item, idx) => (
          <DayCell
            key={idx}
            date={item.date}
            status={item.status}
            isToday={item.isToday}
            dayNum={item.date.getDate()}
            styles={styles}
          />
        ))}
      </View>
    </View>
  );
};

const GoalDetailsScreen = ({ route, navigation }) => {
  const { goal } = route.params || {};
  const todayStr = new Date().toISOString().split('T')[0];
  const Colors = useThemeColors();
  const { isDark } = useTheme();
  const { userId } = useContext(UserContext);
  const styles = makeStyles(Colors, isDark);

  // Mock goal data updated with real data if available
  const [goalData, setGoalData] = useState({
    id: goal?.id || '1',
    name: goal?.title || 'Goal Details',
    category: goal?.category || 'General',
    subCategory: goal?.subCategory || '',
    frequency: goal?.frequency || 'Every day',
    startDate: goal?.startDate ? new Date(goal.startDate) : new Date(),
    endDate: goal?.endDate ? new Date(goal.endDate) : new Date(),
    completedDays: goal?.completedDays || 0,
    totalDays: goal?.totalDays || 30,
    missedDays: 0,
    currentStreak: 0,
    note: goal?.note || '',
    status: goal?.status || 'Active',
  });

  const [progressData, setProgressData] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isCompletedToday, setIsCompletedToday] = useState(false);
  const [isGeneratingReport, setIsGeneratingReport] = useState(false);
  const transformAnim = React.useRef(new Animated.Value(1)).current;

  // AI Insights states
  const [aiInsights, setAiInsights] = useState([]);
  const [aiInsightLoading, setAiInsightLoading] = useState(false);
  const [aiInsightError, setAiInsightError] = useState(null);

  // Helper to check completion based on frequency
  const checkIfCompletedInPeriod = (fetchedData, frequency) => {
    const today = new Date();
    const todayStr = today.toISOString().split('T')[0];

    if (frequency === 'Every day') {
      return fetchedData.some(p => {
        const pDate = new Date(p.date).toISOString().split('T')[0];
        return pDate === todayStr && (p.goal_status === 'done' || p.goal_status === 'Completed');
      });
    }

    if (frequency === 'Once a week') {
      const day = today.getDay();
      const diff = today.getDate() - day + (day === 0 ? -6 : 1);
      const startOfWeek = new Date(today);
      startOfWeek.setDate(diff);
      startOfWeek.setHours(0, 0, 0, 0);
      
      const endOfWeek = new Date(startOfWeek);
      endOfWeek.setDate(startOfWeek.getDate() + 6);
      endOfWeek.setHours(23, 59, 59, 999);

      return fetchedData.some(p => {
        const pDate = new Date(p.date);
        return pDate >= startOfWeek && pDate <= endOfWeek && (p.goal_status === 'done' || p.goal_status === 'Completed');
      });
    }

    if (frequency === 'A few times a week') {
      const day = today.getDay();
      const diff = today.getDate() - day + (day === 0 ? -6 : 1);
      const startOfWeek = new Date(today);
      startOfWeek.setDate(diff);
      startOfWeek.setHours(0, 0, 0, 0);
      
      const endOfWeek = new Date(startOfWeek);
      endOfWeek.setDate(startOfWeek.getDate() + 6);
      endOfWeek.setHours(23, 59, 59, 999);

      const countThisWeek = fetchedData.filter(p => {
        const pDate = new Date(p.date);
        return pDate >= startOfWeek && pDate <= endOfWeek && (p.goal_status === 'done' || p.goal_status === 'Completed');
      }).length;

      const doneToday = fetchedData.some(p => {
        const pDate = new Date(p.date).toISOString().split('T')[0];
        return pDate === todayStr && (p.goal_status === 'done' || p.goal_status === 'Completed');
      });

      return countThisWeek >= 3 || doneToday;
    }

    if (frequency === 'Once a month') {
      return fetchedData.some(p => {
        const pDate = new Date(p.date);
        return (
          pDate.getMonth() === today.getMonth() &&
          pDate.getFullYear() === today.getFullYear() &&
          (p.goal_status === 'done' || p.goal_status === 'Completed')
        );
      });
    }

    if (frequency === 'Just once') {
      return fetchedData.some(p => p.goal_status === 'done' || p.goal_status === 'Completed');
    }

    return false;
  };

  // Fetch progress data from API
  const fetchGoalProgress = async () => {
    setIsLoading(true);
    try {
      const response = await axios.get(
        `${BASE_URL}/fetch_progress/${goalData.id}?user_id=${userId}`,
      );
      if (
        response.data &&
        (response.data.status === 200 || response.data.Status === 200)
      ) {
        const fetchedData = response.data.data;
        setProgressData(fetchedData);

        const completedInPeriod = checkIfCompletedInPeriod(fetchedData, goalData.frequency);
        setIsCompletedToday(completedInPeriod);
      }
    } catch (error) {
      console.error('Fetch Progress Error:', error);
    } finally {
      setIsLoading(false);
    }
  };

  // Fetch single goal details from API
  const fetchGoalDetails = async () => {
    try {
      const response = await axios.get(`${BASE_URL}/fetch_goal/${goalData.id}?user_id=${userId}`);
      if (
        response.data &&
        (response.data.status === 200 || response.data.Status === 200)
      ) {
        const fetchedGoal = response.data.data;

        const start = new Date(fetchedGoal.start_date);
        const end = new Date(fetchedGoal.end_date);
        const diffTime = end.getTime() - start.getTime();
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
        const total = diffDays >= 0 ? diffDays : 0;

        setGoalData({
          id: fetchedGoal.id.toString(),
          name: fetchedGoal.title,
          category: fetchedGoal.category,
          subCategory: fetchedGoal.sub_category || '',
          frequency: fetchedGoal.frequency,
          startDate: start,
          endDate: end,
          completedDays: fetchedGoal.completed_days || 0,
          totalDays: total,
          missedDays: 0,
          currentStreak: 0,
          note: fetchedGoal.note || '',
          status: fetchedGoal.status,
        });
      }
    } catch (error) {
      console.error('Fetch Goal Details Error:', error);
    }
  };

  const fetchAIInsights = async () => {
    setAiInsightLoading(true);
    setAiInsightError(null);

    // Skip if no progress data to analyze
    if (!progressData || progressData.length === 0) {
      setAiInsightLoading(false);
      return;
    }

    try {
      const insights = await aiService.getGoalInsights(progressData);
      setAiInsights(insights);
    } catch (err) {
      console.error('Fetch AI Insights Error:', err);
      setAiInsightError('Unable to load insights.');
    } finally {
      setAiInsightLoading(false);
    }
  };

  // Refresh data when screen comes into focus
  useFocusEffect(
    useCallback(() => {
      fetchGoalDetails();
      fetchGoalProgress();
      fetchAIInsights();
    }, [goalData.id, progressData.length]),
  );

  // Generate 28 days of history
  const historyData = useMemo(() => {
    const data = [];
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const progressMap = new Map();
    progressData.forEach(item => {
      const d = new Date(item.date);
      d.setHours(0, 0, 0, 0);
      progressMap.set(d.getTime(), item.goal_status);
    });

    for (let i = 27; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      d.setHours(0, 0, 0, 0);

      const isToday = d.getTime() === today.getTime();
      const statusFromApi = progressMap.get(d.getTime());

      let status = 'pending';

      if (
        statusFromApi === 'done' ||
        statusFromApi === 'Completed' ||
        statusFromApi === goalData.status
      ) {
        status = 'done';
      } else if (d.getTime() < today.getTime()) {
        status = 'missed';
      } else if (isToday) {
        status = isCompletedToday ? 'done' : 'pending';
      } else {
        status = 'future';
      }

      data.push({ date: d, status, isToday });
    }
    return data;
  }, [progressData, isCompletedToday, goalData.status]);

  // Calculate progress stats
  const stats = useMemo(() => {
    const totalDays = goalData.totalDays || 1;
    const completed = progressData.filter(
      p =>
        p.goal_status === 'done' ||
        p.goal_status === 'Completed' ||
        p.goal_status === goalData.status,
    ).length;

    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const startDate = new Date(goalData.startDate);
    startDate.setHours(0, 0, 0, 0);

    const diffTime = today.getTime() - startDate.getTime();
    const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));
    const potentialDays = Math.max(0, diffDays + 1);

    const missed = Math.max(0, potentialDays - completed);
    const progressPercent = Math.round((completed / totalDays) * 100);

    let currentStreak = 0;
    let checkDate = new Date(today);

    const getPeriodKey = (date, freq) => {
      const d = new Date(date);
      if (freq === 'Once a month') return `${d.getFullYear()}-${d.getMonth()}`;
      if (freq === 'Once a week' || freq === 'A few times a week') {
        const day = d.getDay();
        const diff = d.getDate() - day + (day === 0 ? -6 : 1);
        const startOfWeek = new Date(d);
        startOfWeek.setDate(diff);
        startOfWeek.setHours(0,0,0,0);
        return startOfWeek.getTime();
      }
      return d.toISOString().split('T')[0];
    };

    const donePeriods = new Set(
      progressData
        .filter(p => p.goal_status === 'done' || p.goal_status === 'Completed' || p.goal_status === goalData.status)
        .map(p => getPeriodKey(p.date, goalData.frequency))
    );

    let currentPeriodKey = getPeriodKey(today, goalData.frequency);
    
    const getCompletionCountForPeriod = (periodKey, freq) => {
      if (freq !== 'A few times a week') return donePeriods.has(periodKey) ? 1 : 0;
      
      const startOfWeek = new Date(periodKey);
      const endOfWeek = new Date(startOfWeek);
      endOfWeek.setDate(startOfWeek.getDate() + 6);
      endOfWeek.setHours(23, 59, 59, 999);

      return progressData.filter(p => {
        const pDate = new Date(p.date);
        return pDate >= startOfWeek && pDate <= endOfWeek && (p.goal_status === 'done' || p.goal_status === 'Completed');
      }).length;
    };

    const isPeriodComplete = (periodKey, freq) => {
      if (freq === 'A few times a week') return getCompletionCountForPeriod(periodKey, freq) >= 3;
      return donePeriods.has(periodKey);
    };

    if (!isPeriodComplete(currentPeriodKey, goalData.frequency)) {
      if (goalData.frequency === 'Once a month') {
        checkDate.setMonth(checkDate.getMonth() - 1);
      } else if (goalData.frequency === 'Once a week' || goalData.frequency === 'A few times a week') {
        checkDate.setDate(checkDate.getDate() - 7);
      } else {
        checkDate.setDate(checkDate.getDate() - 1);
      }
      currentPeriodKey = getPeriodKey(checkDate, goalData.frequency);
    }

    while (isPeriodComplete(currentPeriodKey, goalData.frequency) && checkDate >= startDate) {
      currentStreak++;
      if (goalData.frequency === 'Once a month') {
        checkDate.setMonth(checkDate.getMonth() - 1);
      } else if (goalData.frequency === 'Once a week' || goalData.frequency === 'A few times a week') {
        checkDate.setDate(checkDate.getDate() - 7);
      } else {
        checkDate.setDate(checkDate.getDate() - 1);
      }
      currentPeriodKey = getPeriodKey(checkDate, goalData.frequency);
    }

    return {
      totalDays,
      completed,
      missed,
      progressPercent,
      streak: currentStreak,
    };
  }, [goalData, progressData, isCompletedToday]);

  const trendData = useMemo(() => {
    return historyData.slice(-7).map(item => (item.status === 'done' ? 1 : 0));
  }, [historyData]);

  const isPastEndDate = useMemo(() => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const endDate = new Date(goalData.endDate);
    endDate.setHours(0, 0, 0, 0);
    return today > endDate;
  }, [goalData.endDate]);

  const getActionButtonLabel = () => {
    if (isCompletedToday) return 'Completed ✅';
    if (isPastEndDate) return 'Goal Period Ended 🏁';

    switch (goalData.frequency) {
      case 'Every day':
        return 'Mark Today as Done';
      case 'A few times a week':
        return 'Mark as Done';
      case 'Once a week':
        return 'Mark This Week as Done';
      case 'Once a month':
        return 'Mark This Month as Done';
      case 'Just once':
        return 'Mark as Completed';
      default:
        return 'Mark as Done';
    }
  };

  const performSaveProgress = async () => {
    try {
      const payload = {
        goal_id: goalData.id,
        date: new Date().toISOString().split('T')[0],
        goal_status: 'done',
        streak: stats.streak,
        user_id: userId,
      };

      const response = await axios.post(`${BASE_URL}/add_progress`, payload);

      if (
        response.data &&
        (response.data.status === 200 || response.data.Status === 200)
      ) {
        Animated.sequence([
          Animated.timing(transformAnim, {
            toValue: 1.05,
            duration: 100,
            useNativeDriver: true,
          }),
          Animated.spring(transformAnim, {
            toValue: 1,
            friction: 3,
            useNativeDriver: true,
          }),
        ]).start();

        setIsCompletedToday(true);
        fetchGoalProgress();

        if (goalData.frequency === 'Just once') {
          try {
            const updateFormData = new FormData();
            updateFormData.append('status', 'Completed');
            updateFormData.append('user_id', userId);
            await axios.post(`${BASE_URL}/update_goal/${goalData.id}`, updateFormData, {
              headers: { 'Content-Type': 'multipart/form-data' }
            });
          } catch (updateError) {
            console.error('Failed to update goal status for Just once:', updateError);
          }
        }

        setTimeout(() => {
          Alert.alert(
            'Success! 🔥',
            goalData.frequency === 'Just once' 
              ? 'Goal fully completed! Great job! 🏆' 
              : 'Progress saved successfully. Keep up the momentum!',
            [{ text: 'Awesome' }],
          );
        }, 400);
      } else {
        throw new Error(response.data.message || 'Failed to save progress');
      }
    } catch (error) {
      console.error('Save Progress Error:', error);
      Alert.alert(
        'Error',
        'Could not save your progress. Please try again later.',
      );
    }
  };

  const handleMarkDone = () => {
    if (isCompletedToday) return;

    let title = 'Confirm Completion';
    let message = 'Are you sure you completed this task?';
    switch (goalData.frequency) {
      case 'Every day':
        message = 'Did you complete this today?';
        break;
      case 'A few times a week':
        message = 'Did you complete another session for this week?';
        break;
      case 'Once a week':
        message = 'Did you complete this goal for this week?';
        break;
      case 'Once a month':
        message = 'Did you complete this goal for this month?';
        break;
      case 'Just once':
        message = 'Fully mark this goal as completed?';
        break;
    }

    Alert.alert('Confirm Completion', message, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Yes, mark as done',
        onPress: performSaveProgress,
        style: 'default',
      },
    ]);
  };

  const handleDeleteGoal = () => {
    Alert.alert(
      'Delete Goal',
      'Are you sure you want to delete this goal? This action cannot be undone.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            try {
              const res = await axios.delete(
                `${BASE_URL}/delete_goal/${goalData.id}?user_id=${userId}`,
              );
              if (res.status === 200) {
                await notificationService.cancelGoalReminder(goalData.id);
                Alert.alert('Deleted', 'Goal deleted successfully.');
                navigation.goBack();
              }
            } catch (error) {
              console.error('Delete Error:', error);
              Alert.alert('Error', 'Failed to delete goal.');
            }
          },
        },
      ],
    );
  };

  const generateGoalReport = async () => {
    if (stats.completed === 0) {
      Alert.alert(
        'No Data',
        'No progress data available yet. Keep tracking to generate a report!',
      );
      return;
    }

    setIsGeneratingReport(true);

    try {
      const historyGridItems = historyData
        .map(day => {
          let bgColor = '#F1F5F9';
          let textColor = '#64748B';
          let icon = '';

          if (day.status === 'done') {
            bgColor = '#14B8A6';
            textColor = '#ffffff';
            icon = '✓';
          } else if (day.status === 'missed') {
            bgColor = '#FEE2E2';
            textColor = '#EF4444';
            icon = '✕';
          }

          return `
          <div class="history-cell" style="background-color: ${bgColor}; color: ${textColor};">
            ${icon || day.date.getDate()}
          </div>
        `;
        })
        .join('');

      const daysOfWeek = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
      const trendItems = historyData
        .slice(-7)
        .map(day => {
          const isDone = day.status === 'done';
          const height = isDone ? '100%' : '15%';
          const barColor = isDone ? '#14B8A6' : '#E2E8F0';
          return `
          <div class="trend-col">
            <div class="trend-bar-wrap">
              <div class="trend-bar" style="height: ${height}; background-color: ${barColor};"></div>
            </div>
            <div class="trend-label">${daysOfWeek[day.date.getDay()]}</div>
          </div>
        `;
        })
        .join('');

      const htmlContent = `
        <html>
          <head>
            <style>
              body { font-family: 'Helvetica', sans-serif; color: #111827; padding: 40px; line-height: 1.5; }
              .header { border-bottom: 2px solid #14B8A6; padding-bottom: 20px; margin-bottom: 30px; display: flex; justify-content: space-between; align-items: center; }
              .title { font-size: 28px; font-weight: 800; color: #14B8A6; margin: 0; }
              .report-type { font-size: 12px; color: #6B7280; text-transform: uppercase; letter-spacing: 2px; font-weight: 700; margin-bottom: 4px; }
              .date { font-size: 14px; color: #6B7280; font-weight: 600; }
              
              .section { margin-bottom: 40px; }
              .section-title { font-size: 16px; font-weight: 800; border-left: 4px solid #14B8A6; padding-left: 12px; margin-bottom: 20px; text-transform: uppercase; letter-spacing: 1px; color: #374151; }
              
              .grid-2 { display: grid; grid-template-columns: 1fr 1fr; gap: 20px; }
              .grid-4 { display: grid; grid-template-columns: repeat(4, 1fr); gap: 15px; }
              
              .card { background: #FFFFFF; border: 1px solid #E5E7EB; padding: 20px; border-radius: 12px; }
              .stat-card { text-align: center; background: #F8FAFC; border: 1px solid #E2E8F0; padding: 15px; border-radius: 12px; }
              .label { font-size: 10px; font-weight: 700; color: #6B7280; margin-bottom: 6px; text-transform: uppercase; }
              .value { font-size: 20px; font-weight: 800; color: #111827; }
              
              .info-row { display: flex; justify-content: space-between; padding: 10px 0; border-bottom: 1px solid #F1F5F9; }
              .info-row:last-child { border-bottom: none; }
              .info-label { font-weight: 700; color: #64748B; font-size: 13px; }
              .info-value { color: #111827; font-weight: 700; font-size: 13px; }
              
              .description-box { background: #F9FAFB; padding: 15px; border-radius: 8px; border-left: 3px solid #D1D5DB; font-style: italic; color: #4B5563; font-size: 14px; margin-top: 10px; }
              
              .history-grid { display: grid; grid-template-columns: repeat(7, 1fr); gap: 8px; }
              .history-cell { aspect-ratio: 1; border-radius: 6px; display: flex; align-items: center; justify-content: center; font-size: 10px; font-weight: 800; min-height: 35px; }
              
              .trend-container { display: flex; justify-content: space-between; height: 80px; align-items: flex-end; padding-top: 20px; }
              .trend-col { flex: 1; display: flex; flex-direction: column; align-items: center; }
              .trend-bar-wrap { width: 30px; height: 60px; background: #F1F5F9; border-radius: 4px; position: relative; margin-bottom: 8px; overflow: hidden; }
              .trend-bar { position: absolute; bottom: 0; left: 0; right: 0; border-radius: 2px; }
              .trend-label { font-size: 9px; font-weight: 700; color: #64748B; text-transform: uppercase; }

              .insight-box { background: #F0FDF4; border: 1px solid #DCFCE7; padding: 20px; border-radius: 12px; }
              .insight-title { color: #166534; font-weight: 800; font-size: 14px; margin-bottom: 8px; display: block; }
              
              .footer { margin-top: 60px; font-size: 10px; color: #9CA3AF; text-align: center; border-top: 1px solid #E5E7EB; padding-top: 20px; }
            </style>
          </head>
          <body>
            <div class="header">
              <div>
                <div class="report-type">Goal Performance Report</div>
                <h1 class="title">TrackMe Analytics</h1>
              </div>
              <span class="date">${new Date().toLocaleDateString('en-US', {
                month: 'long',
                day: 'numeric',
                year: 'numeric',
              })}</span>
            </div>

            <div class="section">
              <div class="section-title">Goal Profile</div>
              <div class="card">
                <div class="info-row">
                  <span class="info-label">Title</span>
                  <span class="info-value">${goalData.name}</span>
                </div>
                <div class="info-row">
                  <span class="info-label">Category</span>
                  <span class="info-value">${goalData.category} ${
        goalData.subCategory ? '• ' + goalData.subCategory : ''
      }</span>
                </div>
                <div class="info-row">
                  <span class="info-label">Frequency</span>
                  <span class="info-value">${goalData.frequency}</span>
                </div>
                <div class="info-row">
                  <span class="info-label">Duration</span>
                  <span class="info-value">${goalData.startDate.toLocaleDateString()} to ${goalData.endDate.toLocaleDateString()}</span>
                </div>
                <div class="info-row">
                  <span class="info-label">Status</span>
                  <span class="info-value" style="color: ${
                    goalData.status === 'Completed' ? '#10B981' : '#14B8A6'
                  }">${goalData.status}</span>
                </div>
                ${
                  goalData.note
                    ? `<div class="description-box">${goalData.note}</div>`
                    : ''
                }
              </div>
            </div>

            <div class="section">
              <div class="section-title">Success Metrics</div>
              <div class="grid-4">
                <div class="stat-card">
                  <div class="label">Completed</div>
                  <div class="value">${stats.completed} Days</div>
                </div>
                <div class="stat-card">
                  <div class="label">Success Rate</div>
                  <div class="value">${stats.progressPercent}%</div>
                </div>
                <div class="stat-card">
                  <div class="label">Best Streak</div>
                  <div class="value">${stats.streak} Days</div>
                </div>
                <div class="stat-card">
                  <div class="label">Missed</div>
                  <div class="value">${stats.missed} Days</div>
                </div>
              </div>
            </div>

            <div class="grid-2 section">
              <div>
                <div class="section-title">28-Day Activity</div>
                <div class="card">
                  <div class="history-grid">
                    ${historyGridItems}
                  </div>
                </div>
              </div>
              <div>
                <div class="section-title">Weekly Trend</div>
                <div class="card">
                  <div class="trend-container">
                    ${trendItems}
                  </div>
                </div>
              </div>
            </div>

            <div class="section">
              <div class="section-title">AI Insights</div>
              <div class="insight-box">
                <span class="insight-title">Consistency Analysis</span>
                ${aiInsights && aiInsights.length > 0 ? aiInsights[0] : 'Keep tracking to see your personal analysis!'}
              </div>
            </div>

            <div class="footer">
              This report provides a summary of goal tracking data generated by TrackMe. 
              <br/>&copy; 2026 TrackMe. All rights reserved.
            </div>
          </body>
        </html>
      `;

      const options = {
        html: htmlContent,
        fileName: `Goal_Report_${goalData.name.replace(/\s+/g, '_')}`,
      };

      const file = await generatePDF(options);

      if (!file || !file.filePath) {
        throw new Error('PDF conversion failed: File path is missing.');
      }

      const shareOptions = {
        title: 'Share Report',
        url: file.filePath.startsWith('file://')
          ? file.filePath
          : `file://${file.filePath}`,
        type: 'application/pdf',
        failOnCancel: false,
      };

      await Share.open(shareOptions);
    } catch (error) {
      console.error('Report Error:', error);
      Alert.alert(
        'Error',
        'Failed to generate or share report.',
      );
    } finally {
      setIsGeneratingReport(false);
    }
  };

  return (
    <View style={styles.safeArea}>
      <StatusBar translucent backgroundColor="transparent" barStyle={isDark ? 'light-content' : 'dark-content'} />

      <MainHeader navigation={navigation} showBack={true} hideUser={true} />

      <View style={styles.screenHeader}>
        <View style={{ flex: 1, marginRight: Spacing.sm }}>
          <Text style={styles.screenSubtitle}>Goal Details</Text>
          <Text style={styles.screenTitle} numberOfLines={2}>
            {goalData.name}
          </Text>
        </View>
        {goalData.status !== 'Completed' && (
          <Pressable
            style={styles.editButton}
            onPress={() => navigation.navigate('UpdateGoal', { goal: goalData })}
          >
            <Feather name="edit-3" size={18} color={Colors.primary} />
          </Pressable>
        )}
        <Pressable
          style={[styles.editButton, { marginLeft: Spacing.sm, borderColor: Colors.error + '40' }]}
          onPress={handleDeleteGoal}
        >
          <Feather name="trash-2" size={18} color={Colors.error} />
        </Pressable>
      </View>

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <Card style={styles.card}>
          <Text style={styles.cardTitle}>About this Goal</Text>

          <View style={styles.infoRow}>
            <View style={styles.infoIconWrap}>
              <Feather name="tag" size={16} color={Colors.primary} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.infoLabel}>Category</Text>
              <Text style={styles.infoValue}>
                {goalData.category}
                {goalData.subCategory ? ` • ${goalData.subCategory}` : ''}
              </Text>
            </View>
          </View>

          <View style={styles.infoRow}>
            <View style={styles.infoIconWrap}>
              <Feather name="repeat" size={16} color={Colors.primary} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.infoLabel}>Frequency</Text>
              <Text style={styles.infoValue}>{goalData.frequency}</Text>
            </View>
          </View>

          {goalData.note ? (
            <View style={styles.noteSection}>
              <Text style={styles.infoLabel}>Description</Text>
              <Text style={styles.noteText}>{goalData.note}</Text>
            </View>
          ) : null}
        </Card>

        <Card
          style={[
            styles.todayCard,
            isCompletedToday && styles.todayCardCompleted,
          ]}
        >
          <View style={styles.rowBetween}>
            <View>
              <Text style={styles.todayLabel}>Today Status</Text>
              <Text
                style={[
                  styles.todayStatusText,
                  { color: isCompletedToday ? Colors.success : Colors.warning },
                ]}
              >
                {isCompletedToday ? 'Completed ✅' : 'Pending ⏳'}
              </Text>
            </View>
            <View
              style={[
                styles.statusIconWrap,
                {
                  backgroundColor: isCompletedToday
                    ? Colors.success + '20'
                    : Colors.warning + '20',
                },
              ]}
            >
              <Feather
                name={isCompletedToday ? 'check-circle' : 'clock'}
                size={24}
                color={isCompletedToday ? Colors.success : Colors.warning}
              />
            </View>
          </View>
          {!isCompletedToday && (
            <Text style={styles.nextDueText}>
              Next check-in: Before Midnight
            </Text>
          )}
        </Card>

        <Card style={styles.card}>
          <Text style={styles.cardTitle}>Overall Progress</Text>
          <View style={styles.ringContainer}>
            <ProgressRing
              progress={stats.progressPercent}
              size={160}
              title=""
            />
          </View>

          <Text style={styles.progressSummary}>
            You've completed{' '}
            <Text style={{ color: Colors.primary }}>{stats.completed}</Text>/
            {stats.totalDays}
            days
          </Text>

          <ProgressBar progress={stats.progressPercent} />

          <View style={styles.dateRow}>
            <Text style={styles.dateText}>
              {goalData.startDate.toLocaleDateString('en-US', {
                month: 'short',
                day: 'numeric',
                year: 'numeric',
              })}
            </Text>
            <Text style={styles.dateText}>
              {goalData.endDate.toLocaleDateString('en-US', {
                month: 'short',
                day: 'numeric',
                year: 'numeric',
              })}
            </Text>
          </View>
        </Card>

        <Card style={styles.card}>
          <Text style={styles.cardTitle}>Statistics</Text>
          <View style={styles.statsGrid}>
            <View style={styles.statCol}>
              <View
                style={[
                  styles.statIconWrap,
                  {
                    borderColor: Colors.success + '20',
                    backgroundColor: Colors.success + '10',
                  },
                ]}
              >
                <Feather name="check" size={16} color={Colors.success} />
              </View>
              <Text
                style={
                  stats.completed > 0 ? styles.statValue : styles.statValueEmpty
                }
              >
                {stats.completed}
              </Text>
              <Text style={styles.statLabel}>Completed</Text>
            </View>

            <View style={[styles.statCol, styles.statBorder]}>
              <View
                style={[
                  styles.statIconWrap,
                  {
                    borderColor: Colors.error + '20',
                    backgroundColor: Colors.error + '10',
                  },
                ]}
              >
                <Feather name="x" size={16} color={Colors.error} />
              </View>
              <Text style={styles.statValue}>{stats.missed}</Text>
              <Text style={styles.statLabel}>Missed</Text>
            </View>

            <View style={styles.statCol}>
              <View
                style={[
                  styles.statIconWrap,
                  {
                    borderColor: Colors.warning + '20',
                    backgroundColor: Colors.warning + '10',
                  },
                ]}
              >
                <Feather name="zap" size={16} color={Colors.warning} />
              </View>
              <Text style={styles.statValue}>{stats.streak}</Text>
              <Text style={styles.statLabel}>Streak</Text>
            </View>
          </View>
          <Text style={styles.lastUpdatedText}>
            Last updated: {isCompletedToday ? 'Just now' : 'Yesterday'}
          </Text>
        </Card>

        <Card style={[styles.card, styles.aiInsightCard]}>
          <View style={styles.rowBetween}>
            <View style={styles.aiTitleRow}>
              <Feather name="sparkles" size={20} color={Colors.primary} />
              <Text style={[styles.cardTitle, { marginBottom: 0, marginLeft: 8 }]}>Smart Insights</Text>
            </View>
            {aiInsightLoading && <ActivityIndicator size="small" color={Colors.primary} />}
          </View>

          {aiInsightError ? (
            <Text style={styles.aiErrorText}>{aiInsightError}</Text>
          ) : aiInsights && aiInsights.length > 0 ? (
            <View style={styles.insightsList}>
              {aiInsights.map((insight, index) => (
                <View key={index} style={styles.insightItem}>
                  <View style={styles.insightIconCircle}>
                    <Feather 
                      name={index % 2 === 0 ? "trending-up" : "lightbulb"} 
                      size={14} 
                      color={Colors.primary} 
                    />
                  </View>
                  <Text style={styles.insightBulletText}>{insight}</Text>
                </View>
              ))}
            </View>
          ) : !aiInsightLoading ? (
            <Text style={styles.aiEmptyText}>No insights available yet. Keep tracking to get smarter feedback!</Text>
          ) : null}
        </Card>

        <Card style={styles.card}>
          <View style={styles.rowBetween}>
            <Text style={styles.cardTitle}>Progress History</Text>
            <Pressable>
              <Text style={styles.viewMoreText}>View calendar</Text>
            </Pressable>
          </View>
          <HistoryGrid history={historyData} styles={styles} />
          <View style={styles.legendRow}>
            <LegendItem color={Colors.primary} label="Done" styles={styles} />
            <LegendItem color={isDark ? 'rgba(239, 68, 68, 0.2)' : '#FEE2E2'} label="Missed" styles={styles} />
            <LegendItem color={Colors.iconBox} label="Planned" styles={styles} />
          </View>
        </Card>

        <Card style={styles.card}>
          <View style={styles.rowBetween}>
            <Text style={styles.cardTitle}>Trend</Text>
            <View style={styles.periodBadge}>
              <Text style={styles.periodText}>Last 30 days</Text>
            </View>
          </View>

          <View style={styles.chartArea}>
            <View style={styles.yAxis}>
              <Text style={styles.axisText}>100%</Text>
              <Text style={styles.axisText}>50%</Text>
              <Text style={styles.axisText}>0</Text>
            </View>

            <View style={{ flex: 1, paddingLeft: Spacing.sm }}>
              <View style={styles.gridLines}>
                <View style={styles.gridLine} />
                <View style={styles.gridLine} />
                <View style={styles.gridLine} />
              </View>
              <LineChart width={260} height={100} data={trendData} />
            </View>
          </View>

          <View style={styles.xAxis}>
            {(() => {
              const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
              const labels = [];
              for (let i = 6; i >= 0; i--) {
                const d = new Date();
                d.setDate(d.getDate() - i);
                labels.push(days[d.getDay()]);
              }
              return labels.map((label, idx) => (
                <Text key={idx} style={styles.axisTextX}>
                  {label}
                </Text>
              ));
            })()}
          </View>
        </Card>

        <View style={styles.insightCard}>
          <View style={styles.rowBetween}>
            <Text style={[styles.cardTitle, { color: Colors.secondary }]}>
              Intelligence
            </Text>
            <Feather name="trending-up" size={16} color={Colors.secondary} />
          </View>
          <View style={styles.insightContent}>
            <View style={styles.insightIconWrap}>
              <Feather name="wind" size={18} color={Colors.secondary} />
            </View>
            <Text style={styles.insightText}>
              You have a{' '}
              <Text style={{ fontWeight: '700' }}>92% success rate</Text> when
              tracking before 10 AM. Early starts work best for you!
            </Text>
          </View>
        </View>
      </ScrollView>

      <View style={styles.bottomBar}>
        <Animated.View style={{ transform: [{ scale: transformAnim }] }}>
          <PrimaryButton
            title={getActionButtonLabel()}
            onPress={handleMarkDone}
            disabled={isCompletedToday || isPastEndDate}
            style={{
              marginBottom: Spacing.sm,
              backgroundColor: isCompletedToday
                ? Colors.success
                : isPastEndDate
                ? Colors.textSecondary
                : Colors.primary,
            }}
          />
        </Animated.View>

        <View style={styles.secondaryButtonRow}>
          <SecondaryButton
            title={isGeneratingReport ? 'Downloading...' : 'Download Report'}
            onPress={generateGoalReport}
            disabled={isGeneratingReport}
            style={{ flex: 1 }}
            icon={
              <Feather
                name="download"
                size={18}
                color={Colors.primary}
                style={{ marginRight: 8 }}
              />
            }
          />
        </View>
      </View>
    </View>
  );
};

const LegendItem = ({ color, label, styles }) => (
  <View style={styles.legendWrapper}>
    <View style={[styles.legendDot, { backgroundColor: color }]} />
    <Text style={styles.legendLabel}>{label}</Text>
  </View>
);

const makeStyles = (Colors, isDark) => StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  screenHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    marginBottom: Spacing.xs,
  },
  screenTitle: {
    fontSize: 24,
    fontWeight: '800',
    color: Colors.textPrimary,
  },
  screenSubtitle: {
    fontSize: 14,
    color: Colors.textSecondary,
    fontWeight: '500',
    marginTop: -2,
  },
  editButton: {
    width: 40,
    height: 40,
    borderRadius: Radius.lg,
    backgroundColor: Colors.card,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: Colors.border,
  },
  scrollContent: {
    paddingHorizontal: Spacing.md,
    paddingBottom: 220,
  },
  card: {
    padding: Spacing.lg,
    marginBottom: Spacing.md,
    borderRadius: Radius.xl,
    backgroundColor: Colors.card,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  todayCard: {
    padding: Spacing.lg,
    marginBottom: Spacing.md,
    borderRadius: Radius.xl,
    backgroundColor: Colors.card,
    borderWidth: 2,
    borderColor: isDark ? 'rgba(245, 158, 11, 0.2)' : Colors.warning + '30',
  },
  todayCardCompleted: {
    borderColor: isDark ? 'rgba(16, 185, 129, 0.2)' : Colors.success + '30',
  },
  todayLabel: {
    fontSize: 12,
    fontWeight: '700',
    color: Colors.textSecondary,
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  todayStatusText: {
    fontSize: 20,
    fontWeight: '800',
    marginTop: 2,
  },
  statusIconWrap: {
    width: 48,
    height: 48,
    borderRadius: Radius.lg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  nextDueText: {
    fontSize: 12,
    color: Colors.textSecondary,
    marginTop: Spacing.sm,
    fontStyle: 'italic',
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: Colors.textPrimary,
  },
  rowBetween: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: Spacing.md,
    gap: Spacing.sm,
  },
  infoIconWrap: {
    width: 36,
    height: 36,
    borderRadius: Radius.md,
    backgroundColor: Colors.iconBox,
    alignItems: 'center',
    justifyContent: 'center',
  },
  infoLabel: {
    fontSize: 11,
    fontWeight: '700',
    color: Colors.textSecondary,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  infoValue: {
    fontSize: 15,
    fontWeight: '700',
    color: Colors.textPrimary,
    marginTop: 1,
  },
  noteSection: {
    marginTop: Spacing.lg,
    paddingTop: Spacing.md,
    borderTopWidth: 1,
    borderTopColor: Colors.border,
  },
  noteText: {
    fontSize: 14,
    color: Colors.textSecondary,
    lineHeight: 20,
    marginTop: 4,
    fontWeight: '500',
  },
  ringContainer: {
    alignItems: 'center',
    marginVertical: Spacing.md,
  },
  progressSummary: {
    fontSize: 18,
    fontWeight: '700',
    color: Colors.textPrimary,
    textAlign: 'center',
    marginBottom: Spacing.md,
  },
  dateRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: Spacing.xs,
  },
  dateText: {
    fontSize: 11,
    color: Colors.textSecondary,
    fontWeight: '600',
  },
  gridContainer: {
    marginTop: Spacing.lg,
  },
  daysHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: Spacing.sm,
    paddingHorizontal: 4,
  },
  dayHeaderLabel: {
    fontSize: 11,
    fontWeight: '700',
    color: Colors.textSecondary,
    width: 32,
    textAlign: 'center',
  },
  cellsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  dayCellWrapper: {
    width: '14.28%',
    alignItems: 'center',
    marginBottom: 8,
  },
  dayCell: {
    width: 32,
    height: 32,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dayNum: {
    fontSize: 11,
    fontWeight: '700',
  },
  legendRow: {
    flexDirection: 'row',
    marginTop: Spacing.md,
    gap: Spacing.md,
  },
  legendWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  legendDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  legendLabel: {
    fontSize: 11,
    color: Colors.textSecondary,
    fontWeight: '600',
  },
  viewMoreText: {
    fontSize: 12,
    color: Colors.primary,
    fontWeight: '700',
  },
  statsGrid: {
    flexDirection: 'row',
    marginTop: Spacing.md,
    justifyContent: 'space-between',
  },
  statCol: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: Spacing.xs,
  },
  statBorder: {
    borderLeftWidth: 1,
    borderRightWidth: 1,
    borderColor: Colors.border,
  },
  statIconWrap: {
    width: 40,
    height: 40,
    borderRadius: Radius.circle,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.xs,
  },
  statValue: {
    fontSize: 18,
    fontWeight: '700',
    color: Colors.textPrimary,
  },
  statValueEmpty: {
    fontSize: 18,
    fontWeight: '700',
    color: Colors.muted,
  },
  statLabel: {
    fontSize: 11,
    color: Colors.textSecondary,
    fontWeight: '600',
    marginTop: 2,
  },
  lastUpdatedText: {
    fontSize: 10,
    color: Colors.textSecondary,
    textAlign: 'center',
    marginTop: Spacing.md,
    fontStyle: 'italic',
  },
  chartArea: {
    flexDirection: 'row',
    marginTop: Spacing.lg,
    height: 100,
  },
  yAxis: {
    justifyContent: 'space-between',
    alignItems: 'flex-end',
    width: 32,
    paddingBottom: 4,
  },
  axisText: {
    fontSize: 10,
    color: Colors.textSecondary,
    fontWeight: '600',
  },
  gridLines: {
    ...StyleSheet.absoluteFillObject,
    justifyContent: 'space-between',
  },
  gridLine: {
    height: 1,
    backgroundColor: Colors.border,
    opacity: 0.4,
  },
  xAxis: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingLeft: 42,
    marginTop: Spacing.sm,
  },
  axisTextX: {
    fontSize: 10,
    color: Colors.textSecondary,
    fontWeight: '600',
  },
  periodBadge: {
    backgroundColor: Colors.iconBox,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  periodText: {
    fontSize: 10,
    color: Colors.textSecondary,
    fontWeight: '700',
  },
  insightCard: {
    backgroundColor: isDark ? 'rgba(165, 180, 252, 0.08)' : '#F5F3FF',
    borderRadius: Radius.xl,
    padding: Spacing.lg,
    marginBottom: Spacing.lg,
    borderWidth: 1,
    borderColor: isDark ? 'rgba(165, 180, 252, 0.2)' : '#EDE9FE',
  },
  insightContent: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: Spacing.md,
  },
  insightIconWrap: {
    width: 36,
    height: 36,
    borderRadius: Radius.pill,
    backgroundColor: isDark ? 'rgba(165, 180, 252, 0.15)' : '#EDE9FE',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: Spacing.sm,
  },
  insightText: {
    flex: 1,
    fontSize: 13,
    color: Colors.textPrimary,
    fontWeight: '500',
    lineHeight: 18,
  },
  bottomBar: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: isDark ? 'rgba(15, 23, 42, 0.98)' : 'rgba(255,255,255,0.98)',
    paddingHorizontal: Spacing.md,
    paddingTop: Spacing.md,
    paddingBottom: 50,
    borderTopWidth: 1,
    borderColor: Colors.border,
  },
  secondaryButtonRow: {
    flexDirection: 'row',
    gap: Spacing.sm,
  },
  aiInsightCard: {
    borderColor: isDark ? 'rgba(20, 184, 166, 0.3)' : Colors.primary + '20',
  },
  aiTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: Spacing.sm,
  },
  insightsList: {
    marginTop: Spacing.sm,
  },
  insightItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 12,
    gap: 12,
  },
  insightIconCircle: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: Colors.iconBox,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 2,
  },
  insightBulletText: {
    flex: 1,
    fontSize: 14,
    lineHeight: 20,
    color: Colors.textSecondary,
    fontWeight: '500',
  },
  aiEmptyText: {
    fontSize: 14,
    color: Colors.textSecondary,
    fontStyle: 'italic',
    textAlign: 'center',
    marginVertical: Spacing.md,
  },
  aiErrorText: {
    fontSize: 14,
    color: Colors.error,
    textAlign: 'center',
    marginVertical: Spacing.md,
  },
});

export default GoalDetailsScreen;
