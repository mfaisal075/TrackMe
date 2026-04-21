import React from 'react';
import { View, Text, Pressable, StyleSheet } from 'react-native';
import { useThemeColors } from '../hooks/useThemeColors';
import { Radius, Spacing } from '../styles/globalStyles';

const TabSelector = ({ tabs, activeTab, onTabChange }) => {
  const Colors = useThemeColors();
  const styles = makeStyles(Colors);

  return (
    <View style={styles.container}>
      {tabs.map(tab => {
        const isActive = activeTab === tab;
        return (
          <Pressable
            key={tab}
            style={[styles.tab, isActive && styles.activeTab]}
            onPress={() => onTabChange(tab)}
          >
            <Text style={[styles.tabText, isActive && styles.activeTabText]}>
              {tab}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
};

const makeStyles = (Colors) => StyleSheet.create({
  container: {
    flexDirection: 'row',
    backgroundColor: Colors.rowSeparator,
    borderRadius: Radius.sm,
    padding: 4,
    marginBottom: Spacing.md,
  },
  tab: {
    flex: 1,
    paddingVertical: 10,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: Radius.md,
  },
  activeTab: {
    backgroundColor: Colors.primary,
    shadowColor: Colors.shadow,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  tabText: {
    fontSize: 14,
    fontWeight: '600',
    color: Colors.textSecondary,
  },
  activeTabText: {
    color: Colors.white,
  },
});

export default TabSelector;
