import React, { useState } from 'react';
import { View, Text, ScrollView, Pressable, StyleSheet } from 'react-native';
import DropDownPicker from 'react-native-dropdown-picker';
import Feather from 'react-native-vector-icons/Feather';
import DatePicker from 'react-native-date-picker';
import { useThemeColors } from '../../hooks/useThemeColors';
import { useTheme } from '../../context/ThemeContext';
import { Radius, Spacing } from '../../styles/globalStyles';

const FilterBar = ({
  selectedRange,
  onRangeChange,
  selectedGoalType,
  onGoalTypeChange,
  items, // Dynamic categories
  startDate,
  endDate,
  onDateChange,
}) => {
  const Colors = useThemeColors();
  const { isDark } = useTheme();
  const styles = makeStyles(Colors, isDark);

  const ranges = [
    { label: 'Last 7 Days', icon: 'calendar' },
    { label: 'Last 30 Days', icon: 'calendar' },
    { label: 'Custom', icon: 'sliders' },
  ];

  const [open, setOpen] = useState(false);
  const [showStartPicker, setShowStartPicker] = useState(false);
  const [showEndPicker, setShowEndPicker] = useState(false);

  return (
    <View style={styles.container}>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.pillsContainer}
      >
        {ranges.map(range => {
          const isActive = selectedRange === range.label;
          return (
            <Pressable
              key={range.label}
              style={[styles.pill, isActive && styles.activePill]}
              onPress={() => onRangeChange(range.label)}
            >
              <Feather
                name={range.icon}
                size={14}
                color={isActive ? Colors.white : Colors.textSecondary}
                style={styles.pillIcon}
              />
              <Text
                style={[styles.pillText, isActive && styles.activePillText]}
              >
                {range.label}
              </Text>
            </Pressable>
          );
        })}
      </ScrollView>

      {/* Custom Date Selection Row */}
      {selectedRange === 'Custom' && (
        <View style={styles.customDateContainer}>
          <Pressable 
            style={styles.dateChip} 
            onPress={() => setShowStartPicker(true)}
          >
            <Text style={styles.dateChipLabel}>From:</Text>
            <Text style={styles.dateChipValue}>{startDate.toLocaleDateString()}</Text>
          </Pressable>
          
          <Feather name="arrow-right" size={14} color={Colors.textSecondary} />
          
          <Pressable 
            style={styles.dateChip} 
            onPress={() => setShowEndPicker(true)}
          >
            <Text style={styles.dateChipLabel}>To:</Text>
            <Text style={styles.dateChipValue}>{endDate.toLocaleDateString()}</Text>
          </Pressable>

          <DatePicker
            modal
            mode="date"
            theme={isDark ? 'dark' : 'light'}
            open={showStartPicker}
            date={startDate}
            onConfirm={(date) => {
              setShowStartPicker(false);
              onDateChange('start', date);
            }}
            onCancel={() => setShowStartPicker(false)}
          />
          <DatePicker
            modal
            mode="date"
            theme={isDark ? 'dark' : 'light'}
            open={showEndPicker}
            date={endDate}
            onConfirm={(date) => {
              setShowEndPicker(false);
              onDateChange('end', date);
            }}
            onCancel={() => setShowEndPicker(false)}
          />
        </View>
      )}

      <View style={styles.dropdownWrap}>
        <DropDownPicker
          open={open}
          value={selectedGoalType}
          items={items || []}
          setOpen={setOpen}
          setValue={onGoalTypeChange}
          placeholder="Filter by Goal Type"
          style={styles.dropdown}
          textStyle={styles.dropdownText}
          dropDownContainerStyle={styles.dropdownList}
          listMode="SCROLLVIEW"
          theme={isDark ? 'DARK' : 'LIGHT'}
          ArrowDownIconComponent={() => (
            <Feather
              name="chevron-down"
              size={18}
              color={Colors.textSecondary}
            />
          )}
          ArrowUpIconComponent={() => (
            <Feather name="chevron-up" size={18} color={Colors.textSecondary} />
          )}
          TickIconComponent={() => (
            <Feather name="check" size={18} color={Colors.primary} />
          )}
        />
      </View>
    </View>
  );
};

const makeStyles = (Colors, isDark) => StyleSheet.create({
  container: {
    marginBottom: 16,
  },
  pillsContainer: {
    paddingHorizontal: 16,
    paddingBottom: 12,
    gap: 10,
  },
  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: isDark ? Colors.inputBackground : '#F1F5F9',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: isDark ? Colors.border : '#E2E8F0',
  },
  activePill: {
    backgroundColor: Colors.primary,
    borderColor: Colors.primary,
    shadowColor: Colors.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25,
    shadowRadius: 8,
    elevation: 4,
  },
  pillIcon: {
    marginRight: 6,
  },
  pillText: {
    fontSize: 13,
    fontWeight: '600',
    color: Colors.textSecondary,
  },
  activePillText: {
    color: Colors.white,
  },
  customDateContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingBottom: 12,
    gap: 10,
  },
  dateChip: {
    flex: 1,
    flexDirection: 'row',
    backgroundColor: Colors.card,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: Colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dateChipLabel: {
    fontSize: 11,
    fontWeight: '700',
    color: Colors.textSecondary,
    marginRight: 4,
  },
  dateChipValue: {
    fontSize: 12,
    fontWeight: '800',
    color: Colors.primary,
  },
  dropdownWrap: {
    paddingHorizontal: 16,
    zIndex: 1000,
  },
  dropdown: {
    backgroundColor: Colors.card,
    borderColor: Colors.border,
    minHeight: 48,
    borderRadius: 12,
    paddingHorizontal: 12,
  },
  dropdownText: {
    fontSize: 14,
    fontWeight: '600',
    color: Colors.textPrimary,
  },
  dropdownList: {
    borderColor: Colors.border,
    backgroundColor: Colors.card,
    borderRadius: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 10,
    elevation: 5,
  },
});

export default FilterBar;
