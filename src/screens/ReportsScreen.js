import React, { useState, useMemo, useCallback, useEffect, useContext } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Pressable,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { LineChart, BarChart } from 'react-native-chart-kit';
import Feather from 'react-native-vector-icons/Feather';
import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';
import Share from 'react-native-share';
import ReactNativeBlobUtil from 'react-native-blob-util';
import axios from 'axios';
import { useFocusEffect } from '@react-navigation/native';
import FilterBar from '../components/analytics/FilterBar';
import StatCard from '../components/analytics/StatCard';
import ChartContainer, {
  screenWidth,
} from '../components/analytics/ChartContainer';
import InsightCard from '../components/analytics/InsightCard';
import ProgressBar from '../components/ProgressBar';
import MainHeader from '../components/MainHeader';
import { useThemeColors } from '../hooks/useThemeColors';
import { useTheme } from '../context/ThemeContext';
import { Radius, Spacing } from '../styles/globalStyles';
import BASE_URL from '../components/BASE_URL';
import aiService from '../services/aiService';
import { UserContext } from '../context/UserContext';

const ReportsScreen = ({ navigation }) => {
  const Colors = useThemeColors();
  const { isDark } = useTheme();
  const { userId } = useContext(UserContext);
  const styles = makeStyles(Colors);

  const [selectedRange, setSelectedRange] = useState('Last 7 Days');
  const [selectedGoalType, setSelectedGoalType] = useState('All');
  const [isExporting, setIsExporting] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  const [goals, setGoals] = useState([]);
  const [allProgress, setAllProgress] = useState([]);
  const [customStartDate, setCustomStartDate] = useState(
    new Date(new Date().setDate(new Date().getDate() - 30)),
  );
  const [customEndDate, setCustomEndDate] = useState(new Date());
  const [aiInsights, setAiInsights] = useState([]);
  const [isAiLoading, setIsAiLoading] = useState(false);

  const fetchData = useCallback(async () => {
    setIsLoading(true);
    try {
      const gRes = await axios.get(`${BASE_URL}/fetch_goals?user_id=${userId}`);
      if (gRes.data && gRes.data.data) {
        const fetchedGoals = gRes.data.data;
        setGoals(fetchedGoals);

        // Fetch progress for each goal
        const progressPromises = fetchedGoals.map(g =>
          axios
            .get(`${BASE_URL}/fetch_progress/${g.id}?user_id=${userId}`)
            .catch(() => ({ data: { data: [] } })),
        );
        const pResults = await Promise.all(progressPromises);
        const combinedProgress = pResults.flatMap(r => r.data.data || []);
        setAllProgress(combinedProgress);
      }
    } catch (e) {
      console.error('Analytics Fetch Error:', e);
    } finally {
      setIsLoading(false);
    }
  }, []);

  const fetchAiInsights = useCallback(async (progressData) => {
    setIsAiLoading(true);
    try {
      const insights = await aiService.getGoalInsights(progressData);
      // Format insights to match the existing InsightCard format { text, type }
      const formattedInsights = insights.map(text => ({
        text,
        type: 'info' // Default type
      }));
      setAiInsights(formattedInsights);
    } catch (err) {
      console.error('Reports AI Insights Error:', err);
    } finally {
      setIsAiLoading(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      fetchData();
    }, [fetchData]),
  );

  // Re-fetch AI insights when allProgress changes
  useEffect(() => {
    if (allProgress.length > 0) {
      fetchAiInsights(allProgress);
    }
  }, [allProgress, fetchAiInsights]);

  const goalTypes = useMemo(() => {
    const categories = Array.from(new Set(goals.map(g => g.category)));
    return [
      {
        label: 'All Goals',
        value: 'All',
        icon: () => <Feather name="layers" size={16} color={Colors.primary} />,
      },
      ...categories.map(cat => ({
        label: cat,
        value: cat,
        icon: () => <Feather name="tag" size={16} color={Colors.primary} />,
      })),
    ];
  }, [goals, Colors.primary]);

  const analyticsData = useMemo(() => {
    let filteredGoals = [...goals];
    let filteredProgress = [...allProgress];

    // Map Goal status logic
    // Filter by Range
    const now = new Date();
    now.setHours(0, 0, 0, 0);

    if (selectedRange === 'Last 7 Days') {
      const rangeLimit = new Date();
      rangeLimit.setHours(0, 0, 0, 0);
      rangeLimit.setDate(now.getDate() - 7);
      filteredProgress = filteredProgress.filter(
        p => new Date(p.date) >= rangeLimit,
      );
    } else if (selectedRange === 'Last 30 Days') {
      const rangeLimit = new Date();
      rangeLimit.setHours(0, 0, 0, 0);
      rangeLimit.setDate(now.getDate() - 30);
      filteredProgress = filteredProgress.filter(
        p => new Date(p.date) >= rangeLimit,
      );
    } else if (selectedRange === 'Custom') {
      const start = new Date(customStartDate);
      start.setHours(0, 0, 0, 0);
      const end = new Date(customEndDate);
      end.setHours(23, 59, 59, 999);
      filteredProgress = filteredProgress.filter(p => {
        const d = new Date(p.date);
        return d >= start && d <= end;
      });
    }

    // Filter by Type (simple mapping for categorization)
    if (selectedGoalType !== 'All') {
      filteredGoals = filteredGoals.filter(
        g =>
          g.category === selectedGoalType || g.sub_category === selectedGoalType,
      );
      const activeIds = filteredGoals.map(g => g.id.toString());
      filteredProgress = filteredProgress.filter(p =>
        activeIds.includes(p.goal_id.toString()),
      );
    }

    // Stats Grid
    const totalGoals = filteredGoals.length;
    const completedGoals = filteredGoals.filter(
      g => g.status === 'Completed',
    ).length;
    const totalCompletions = filteredProgress.length;

    // Charts
    // Weekly Consistency (Bar Chart) - Fixed labels Monday to Sunday
    const countsPerDay = [0, 0, 0, 0, 0, 0, 0]; // Sun to Sat
    filteredProgress.forEach(p => {
      const d = new Date(p.date).getDay();
      countsPerDay[d]++;
    });
    const barValues = [...countsPerDay.slice(1), countsPerDay[0]]; // Mon to Sun

    // Progress Over Time (Line Chart)
    const lineBuckets = selectedRange === 'Last 7 Days' ? 7 : 4;
    const lineLabels =
      selectedRange === 'Last 7 Days'
        ? ['D1', 'D2', 'D3', 'D4', 'D5', 'D6', 'D7']
        : ['W1', 'W2', 'W3', 'W4'];

    const lineValues = new Array(lineBuckets).fill(0);
    if (selectedRange === 'Last 7 Days') {
      filteredProgress.forEach(p => {
        const diff = Math.floor((now - new Date(p.date)) / (1000 * 60 * 60 * 24));
        if (diff >= 0 && diff < 7) lineValues[6 - diff]++;
      });
    } else {
      const dayRange =
        selectedRange === 'Custom'
          ? Math.ceil((customEndDate - customStartDate) / (1000 * 60 * 60 * 24))
          : 30;
      const bucketSize = Math.ceil(dayRange / 4);

      filteredProgress.forEach(p => {
        const diff = Math.floor(
          (customEndDate - new Date(p.date)) / (1000 * 60 * 60 * 24),
        );
        const bucket = Math.floor(diff / bucketSize);
        if (bucket >= 0 && bucket < 4) lineValues[3 - bucket]++;
      });
    }

    // Success Rate denominator
    let totalExpectedDaysAcrossGoals = 0;
    const daysInPeriod =
      selectedRange === 'Last 7 Days'
        ? 7
        : selectedRange === 'Last 30 Days'
        ? 30
        : Math.max(
            1,
            Math.ceil((customEndDate - customStartDate) / (1000 * 60 * 60 * 24)),
          );

    totalExpectedDaysAcrossGoals = totalGoals * daysInPeriod;

    // --- Dynamic Insights Generation Engine ---
    const generatedInsights = [];

    // 1. Best Day Analysis
    const maxCompletionsInADay = Math.max(...barValues);
    if (maxCompletionsInADay > 0) {
      const bestDayIdx = barValues.indexOf(maxCompletionsInADay);
      const bestDayName = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'][bestDayIdx];
      generatedInsights.push({
        text: `${bestDayName} is your powerhouse! You've achieved ${maxCompletionsInADay} completions on ${bestDayName}s in this period.`,
        type: 'success',
      });
    }

    // 2. Goal-Specific Performance
    if (totalGoals > 0) {
      const goalPerformance = filteredGoals.map(g => {
        const completions = filteredProgress.filter(
          p => p.goal_id.toString() === g.id.toString(),
        ).length;
        return { name: g.title || g.name, completions, id: g.id };
      });

      // Top Goal
      const topGoal = [...goalPerformance].sort((a, b) => b.completions - a.completions)[0];
      if (topGoal && topGoal.completions > 0) {
        generatedInsights.push({
          text: `Outstanding consistency with '${topGoal.name}'! It's currently your most active goal.`,
          type: 'success',
        });
      }

      // Needs Attention Goal
      const inactiveGoal = [...goalPerformance].sort((a, b) => a.completions - b.completions)[0];
      // If goal has < 25% success rate
      if (inactiveGoal && (inactiveGoal.completions / daysInPeriod) < 0.25) {
        generatedInsights.push({
          text: `'${inactiveGoal.name}' has been quiet lately. Try breaking it into smaller tasks or setting a reminder.`,
          type: 'warning',
        });
      }
    }

    // 3. Engagement Volume
    if (totalCompletions > 0) {
      if (totalCompletions >= (totalGoals * daysInPeriod * 0.7)) {
        generatedInsights.push({
          text: "High productivity alert! You're operating at over 70% efficiency across all selected goals.",
          type: 'info',
        });
      } else if (totalCompletions < 10 && daysInPeriod > 7) {
        generatedInsights.push({
          text: "Momentum is building! Focus on completing 2 small habits today to stay on track.",
          type: 'info',
        });
      }
    }

    // Fallback if empty
    if (generatedInsights.length === 0) {
      generatedInsights.push({
        text: "The journey of a thousand miles begins with a single step. Start tracking to see your insights!",
        type: 'info',
      });
    }

    return {
      stats: {
        total: totalGoals,
        completed: completedGoals,
        completions: totalCompletions,
        rate:
          totalGoals > 0
            ? Math.round((totalCompletions / totalExpectedDaysAcrossGoals) * 100)
            : 0,
        streak:
          totalGoals > 0
            ? Math.max(...filteredGoals.map(g => g.streak || 0), 0)
            : 0,
      },
      charts: {
        bar: {
          labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
          datasets: [{ data: barValues }],
        },
        line: {
          labels: lineLabels,
          datasets: [{ data: lineValues }],
        },
      },
      insights: aiInsights.length > 0 ? aiInsights : generatedInsights, // Use AI insights if available, fallback to local logic
    };
  }, [
    goals,
    allProgress,
    selectedRange,
    selectedGoalType,
    customStartDate,
    customEndDate,
    aiInsights,
  ]);

  const chartConfig = {
    backgroundColor: Colors.card,
    backgroundGradientFrom: Colors.card,
    backgroundGradientTo: Colors.card,
    decimalPlaces: 0,
    color: (opacity = 1) => `rgba(37, 99, 235, ${opacity})`, // Colors.primary (Adjust if needed for theme)
    labelColor: (opacity = 1) => isDark ? `rgba(148, 163, 184, ${opacity})` : `rgba(100, 116, 139, ${opacity})`,
    style: { borderRadius: 16 },
    propsForDots: { r: '4', strokeWidth: '2', stroke: Colors.primary },
  };

  const barChartConfig = {
    ...chartConfig,
    color: (opacity = 1) => `rgba(20, 184, 166, ${opacity})`, // Using brand teal for bar chart
  };

  const handleExport = async () => {
    try {
      if (isExporting) return;
      setIsExporting(true);

      const doc = new jsPDF();
      const pageWidth = doc.internal.pageSize.width;
      const primaryColor = [14, 165, 164]; // #0EA5A4 (Brand Teal)

      // 1. BRANDED HEADER
      doc.setFillColor(...primaryColor);
      doc.rect(0, 0, pageWidth, 40, 'F');

      doc.setTextColor(255, 255, 255);
      doc.setFontSize(24);
      doc.setFont('helvetica', 'bold');
      doc.text('TrackMe', 20, 20);

      doc.setFontSize(10);
      doc.setFont('helvetica', 'normal');
      doc.text('PERFORMANCE ANALYTICS REPORT', 20, 30);

      doc.setFontSize(9);
      doc.text(
        `Generated: ${new Date().toLocaleDateString()}`,
        pageWidth - 60,
        15,
      );
      doc.text(
        `Range: ${
          selectedRange === 'Custom'
            ? `${customStartDate.toLocaleDateString()} - ${customEndDate.toLocaleDateString()}`
            : selectedRange
        }`,
        pageWidth - 60,
        22,
      );
      doc.text(`Type: ${selectedGoalType}`, pageWidth - 60, 29);

      // 2. SUMMARY TILES (Faux Grid)
      doc.setTextColor(30, 41, 59);
      doc.setFontSize(14);
      doc.setFont('helvetica', 'bold');
      doc.text('Report Overview', 20, 55);

      const tileWidth = (pageWidth - 50) / 2;
      const tileHeight = 25;

      const drawTile = (x, y, label, value, color) => {
        doc.setDrawColor(241, 245, 249);
        doc.setFillColor(255, 255, 255);
        doc.roundedRect(x, y, tileWidth, tileHeight, 3, 3, 'FD');
        doc.setFontSize(9);
        doc.setFont('helvetica', 'normal');
        doc.setTextColor(100, 116, 139);
        doc.text(label, x + 5, y + 8);
        doc.setFontSize(14);
        doc.setFont('helvetica', 'bold');
        doc.setTextColor(...(color || [30, 41, 59]));
        doc.text(value.toString(), x + 5, y + 18);
      };

      const { stats } = analyticsData;
      drawTile(20, 60, 'Total Goals', stats.total);
      drawTile(25 + tileWidth, 60, 'Completed Goals', stats.completed, [16, 185, 129]);
      drawTile(20, 60 + tileHeight + 5, 'Success Rate', `${stats.rate}%`, primaryColor);
      drawTile(
        25 + tileWidth,
        60 + tileHeight + 5,
        'Best Streak',
        `${stats.streak} Days`,
        [245, 158, 11],
      );

      // 3. PROFESSIONAL TABLE
      doc.setTextColor(30, 41, 59);
      doc.setFontSize(14);
      doc.setFont('helvetica', 'bold');
      doc.text('Weekly Consistency Breakdown', 20, 130);

      const tableData = analyticsData.charts.bar.labels.map((label, index) => {
        const val = analyticsData.charts.bar.datasets[0].data[index];
        let status = 'Stable';
        if (val > 3) status = 'Excellent';
        else if (val > 1) status = 'Good';
        else if (val === 0) status = 'Inactive';
        return [label, val.toString(), status];
      });

      autoTable(doc, {
        startY: 135,
        margin: { left: 20, right: 20 },
        head: [['Day of Week', 'Completed Goals', 'Status']],
        body: tableData,
        headStyles: {
          fillColor: primaryColor,
          fontSize: 10,
          fontStyle: 'bold',
          halign: 'center',
        },
        bodyStyles: {
          fontSize: 9,
          halign: 'center',
        },
        alternateRowStyles: {
          fillColor: [248, 250, 252],
        },
        columnStyles: {
          0: { halign: 'left' },
        },
      });

      // 4. SMART INSIGHTS
      const currentY = doc.lastAutoTable.finalY + 15;
      doc.setTextColor(30, 41, 59);
      doc.setFontSize(14);
      doc.setFont('helvetica', 'bold');
      doc.text('Smart Insights', 20, currentY);

      const drawInsight = (y, text, color) => {
        doc.setFillColor(...color);
        doc.roundedRect(20, y + 2, pageWidth - 40, 12, 2, 2, 'F');
        doc.setTextColor(30, 41, 59);
        doc.setFontSize(9);
        doc.setFont('helvetica', 'normal');
        doc.text(text, 25, y + 10);
      };

      analyticsData.insights.forEach((insight, idx) => {
        const colorSet = {
          success: [236, 253, 245],
          info: [239, 246, 255],
          warning: [255, 251, 235],
        };
        drawInsight(
          currentY + 5 + idx * 15,
          insight.text,
          colorSet[insight.type] || colorSet.info,
        );
      });

      // 5. FOOTER
      const footerY = 285;
      doc.setDrawColor(226, 232, 240);
      doc.line(20, footerY - 5, pageWidth - 20, footerY - 5);
      doc.setFontSize(8);
      doc.setTextColor(148, 163, 184);
      doc.text(
        'TrackMe Mobile Application - Secure Analytics Engine',
        20,
        footerY,
      );
      doc.text(`Page 1 of 1`, pageWidth - 40, footerY);

      const rawDataUrl = doc.output('datauristring');
      let pdfBase64 = '';
      if (rawDataUrl.includes(',')) {
        pdfBase64 = rawDataUrl.split(',')[1];
      } else {
        pdfBase64 = rawDataUrl;
      }

      const cleanPdfBase64 = pdfBase64.replace(/[^a-zA-Z0-9+/=]/g, '');
      const path = `${ReactNativeBlobUtil.fs.dirs.CacheDir}/TrackMe_Report_${new Date().getTime()}.pdf`;

      await ReactNativeBlobUtil.fs.writeFile(path, cleanPdfBase64, 'base64');
      await Share.open({
        url: `file://${path}`,
        title: 'TrackMe Report',
        type: 'application/pdf',
      });
    } catch (error) {
      console.log('Error generating/sharing PDF:', error);
      if (error?.message?.includes('User did not share')) return;
      Alert.alert('Export Failed', 'Could not generate report. ' + (error.message || 'Unknown'));
    } finally {
      setIsExporting(false);
    }
  };

  if (isLoading) {
    return (
      <View style={[styles.safe, { justifyContent: 'center', alignItems: 'center' }]}>
        <ActivityIndicator size="large" color={Colors.primary} />
        <Text style={{ marginTop: 12, color: Colors.textSecondary, fontWeight: '600' }}>
          Loading your analytics...
        </Text>
      </View>
    );
  }

  return (
    <View style={styles.safe}>
      {/* Header */}
      <MainHeader navigation={navigation} />

      <View style={{ paddingHorizontal: 20, paddingBottom: 10, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
        <Text style={{ fontSize: 24, fontWeight: '800', color: Colors.textPrimary }}>Reports</Text>
        <Pressable onPress={handleExport} style={{ padding: 8 }}>
          <Feather name="share" size={22} color={Colors.primary} />
        </Pressable>
      </View>

      <FilterBar
        selectedRange={selectedRange}
        onRangeChange={setSelectedRange}
        selectedGoalType={selectedGoalType}
        onGoalTypeChange={setSelectedGoalType}
        items={goalTypes}
        startDate={customStartDate}
        endDate={customEndDate}
        onDateChange={(type, date) => {
          if (type === 'start') setCustomStartDate(date);
          else setCustomEndDate(date);
        }}
      />

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Performance Overview</Text>
        </View>

        <View style={styles.statsGrid}>
          <StatCard title="Total Goals" value={analyticsData.stats.total} icon="target" />
          <StatCard title="Completed" value={analyticsData.stats.completed} icon="check-circle" color="#10B981" />
          <StatCard title="Success Rate" value={`${analyticsData.stats.rate}%`} icon="trending-up" color={Colors.primary} />
          <StatCard title="Best Streak" value={analyticsData.stats.streak} subtitle="days" icon="zap" color="#F59E0B" />
        </View>

        <View style={styles.chartSection}>
          <ChartContainer title="Progress Over Time">
            <LineChart
              data={analyticsData.charts.line}
              width={screenWidth - 80}
              height={210}
              chartConfig={chartConfig}
              bezier
              style={styles.chartStyle}
              withInnerLines={false}
              withOuterLines={false}
              transparent
            />
          </ChartContainer>

          <ChartContainer title="Weekly Consistency">
            <BarChart
              data={analyticsData.charts.bar}
              width={screenWidth - 80}
              height={210}
              yAxisLabel=""
              chartConfig={barChartConfig}
              style={styles.chartStyle}
              withInnerLines={false}
              showValuesOnTopOfBars={true}
              transparent
            />
          </ChartContainer>
        </View>

        <View style={styles.insightsSection}>
          <Text style={[styles.sectionTitle, { marginBottom: 8 }]}>Smart Insights</Text>
          {analyticsData.insights.map((insight, index) => (
            <InsightCard key={index} text={insight.text} type={insight.type} />
          ))}
        </View>

        <View style={styles.footer}>
          <Pressable
            style={[styles.exportButton, isExporting && styles.exportButtonDisabled]}
            onPress={handleExport}
            disabled={isExporting}
          >
            <Feather name={isExporting ? 'loader' : 'download-cloud'} size={20} color={Colors.white} />
            <Text style={styles.exportButtonText}>{isExporting ? 'Preparing Report...' : 'Download PDF Report'}</Text>
          </Pressable>
        </View>
      </ScrollView>
    </View>
  );
};

const makeStyles = (Colors) => StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 12,
    backgroundColor: Colors.background,
  },
  headerIcon: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: Colors.textPrimary,
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingBottom: 120,
  },
  sectionHeader: {
    marginBottom: 10,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: Colors.textPrimary,
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginHorizontal: -8,
    marginBottom: 10,
  },
  chartSection: {},
  chartStyle: {
    paddingRight: 20,
    borderRadius: 16,
  },
  insightsSection: {
    marginBottom: 10,
  },
  footer: {
    marginTop: 8,
  },
  exportButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.primary,
    paddingVertical: 18,
    borderRadius: 16,
    gap: 10,
    shadowColor: Colors.primary,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.2,
    shadowRadius: 15,
    elevation: 6,
  },
  exportButtonDisabled: {
    opacity: 0.6,
  },
  exportButtonText: {
    color: Colors.white,
    fontSize: 16,
    fontWeight: '700',
  },
});

export default ReportsScreen;
