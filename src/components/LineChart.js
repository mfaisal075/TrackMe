import React from 'react';
import { View, StyleSheet, Text } from 'react-native';
import Svg, { Path, Defs, LinearGradient, Stop, Circle } from 'react-native-svg';
import { useThemeColors } from '../hooks/useThemeColors';
import { useTheme } from '../context/ThemeContext';
import { Radius, Spacing } from '../styles/globalStyles';

const LineChart = ({ width = 300, height = 120, data = [] }) => {
  const Colors = useThemeColors();
  const { isDark } = useTheme();
  const styles = makeStyles(Colors, isDark);

  // Ensure we have at least 7 points for a week view, pad with 0s if needed
  const chartData = data.length >= 7 ? data.slice(-7) : [...Array(7 - data.length).fill(0), ...data];
  
  const maxPoints = chartData.length;
  const paddingX = 10;
  const paddingY = 20;
  const effectiveWidth = width - (paddingX * 2);
  const effectiveHeight = height - (paddingY * 2);
  
  const getX = (index) => paddingX + (index * (effectiveWidth / (maxPoints - 1)));
  // Y: 0 is top, so 1 (Done) should be near paddingY, 0 (Missed) near height - paddingY
  const getY = (value) => height - paddingY - (value * effectiveHeight);

  // Generate path points
  const points = chartData.map((val, idx) => ({ x: getX(idx), y: getY(val) }));
  
  if (points.length < 2) return null;

  // Create SVG path string with curves
  let pathD = `M ${points[0].x} ${points[0].y}`;
  for (let i = 1; i < points.length; i++) {
    const prev = points[i-1];
    const curr = points[i];
    const cx = (prev.x + curr.x) / 2;
    pathD += ` C ${cx} ${prev.y}, ${cx} ${curr.y}, ${curr.x} ${curr.y}`;
  }

  const fillPathD = `${pathD} L ${points[points.length-1].x} ${height} L ${points[0].x} ${height} Z`;

  const lastPoint = points[points.length - 1];
  const lastStatus = data[data.length - 1] === 1 ? 'Done' : 'Pending';

  return (
    <View style={[styles.container, { width }]}>
      <Svg width={width} height={height} viewBox={`0 0 ${width} ${height}`}>
        <Defs>
          {/* Gradient for the line stroke */}
          <LinearGradient id="lineGradient" x1="0%" y1="0%" x2="100%" y2="0%">
            <Stop offset="0%" stopColor={Colors.primary} />
            <Stop offset="100%" stopColor={Colors.secondary} />
          </LinearGradient>
  
          {/* Gradient for the fill under the line */}
          <LinearGradient id="fillGradient" x1="0%" y1="0%" x2="0%" y2="100%">
            <Stop offset="0%" stopColor={Colors.secondary} stopOpacity="0.4" />
            <Stop offset="100%" stopColor={Colors.secondary} stopOpacity="0.0" />
          </LinearGradient>
        </Defs>

        {/* Fill Area */}
        <Path d={fillPathD} fill="url(#fillGradient)" />

        {/* Line Curve */}
        <Path d={pathD} fill="none" stroke="url(#lineGradient)" strokeWidth={3} strokeLinecap="round" strokeLinejoin="round" />

        {/* Active Point Indicator */}
        <Path d={`M ${lastPoint.x} ${lastPoint.y} L ${lastPoint.x} ${height}`} stroke={Colors.border} strokeWidth={1} strokeDasharray="3 3" />
        <Circle cx={lastPoint.x} cy={lastPoint.y} r={5} fill={Colors.card} stroke={Colors.primary} strokeWidth={2} />
      </Svg>

      {/* Tooltip Box showing latest status */}
      <View style={[styles.tooltipBox, { left: Math.min(width - 100, Math.max(0, lastPoint.x - 45)) }]}>
        <Text style={styles.tooltipText}>Latest: {lastStatus}</Text>
      </View>
    </View>
  );
};

const makeStyles = (Colors, isDark) => StyleSheet.create({
  container: {
    marginVertical: Spacing.sm,
    position: 'relative',
  },
  tooltipBox: {
    position: 'absolute',
    top: 35,
    backgroundColor: isDark ? Colors.iconBox : '#4A5568',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: Radius.sm,
    borderWidth: isDark ? 1 : 0,
    borderColor: Colors.border,
  },
  tooltipText: {
    color: Colors.white,
    fontSize: 10,
    fontWeight: '600',
  },
});

export default LineChart;
