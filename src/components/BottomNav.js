import React from 'react';
import { View, Text, Pressable, StyleSheet } from 'react-native';
import Feather from 'react-native-vector-icons/Feather';
import { useThemeColors } from '../hooks/useThemeColors';
import { Radius, Spacing } from '../styles/globalStyles';

const TabItem = ({ icon, label, active, onPress, Colors }) => (
  <Pressable style={styles.tabItem} onPress={onPress}>
    {icon === 'plus' ? (
      <View style={[styles.addIconWrap, { borderColor: Colors.textPrimary }]}>
        <Feather name={icon} size={20} color={Colors.textPrimary} />
      </View>
    ) : (
      <Feather
        name={icon}
        size={22}
        color={active ? Colors.primary : Colors.muted}
      />
    )}
    <Text
      style={[
        styles.tabText,
        active ? { color: Colors.primary } : { color: Colors.muted },
      ]}
    >
      {label}
    </Text>
  </Pressable>
);

const BottomNav = ({ state, navigation, currentRoute = undefined }) => {
  const activeRouteName = state
    ? state.routes[state.index].name
    : currentRoute || 'Home';
  const Colors = useThemeColors();
  const styles = makeStyles(Colors);

  return (
    <View style={styles.tabBar}>
      <TabItem
        icon="home"
        label="Home"
        active={activeRouteName === 'Home'}
        onPress={() => navigation.navigate('Home')}
        Colors={Colors}
      />
      <TabItem
        icon="target"
        label="Goals"
        active={activeRouteName === 'Goals'}
        onPress={() => navigation.navigate('Goals')}
        Colors={Colors}
      />
      <TabItem
        icon="plus"
        label="Add"
        onPress={() => navigation.navigate('AddGoal')}
        Colors={Colors}
      />
      <TabItem
        icon="bar-chart-2"
        label="Reports"
        active={activeRouteName === 'Reports'}
        onPress={() => navigation.navigate('Reports')}
        Colors={Colors}
      />
      <TabItem
        icon="user"
        label="Profile"
        active={activeRouteName === 'Profile'}
        onPress={() => navigation.navigate('Profile')}
        Colors={Colors}
      />
    </View>
  );
};

const makeStyles = Colors =>
  StyleSheet.create({
    tabBar: {
      position: 'absolute',
      left: 0,
      right: 0,
      bottom: 0,
      height: 85,
      backgroundColor: Colors.card,
      borderTopWidth: 1,
      borderColor: Colors.border,
      flexDirection: 'row',
      alignItems: 'flex-start',
      justifyContent: 'space-between',
      paddingHorizontal: Spacing.md,
      paddingTop: 12,
    },
    tabItem: {
      alignItems: 'center',
      justifyContent: 'center',
      width: 60,
    },
    tabText: {
      marginTop: 4,
      fontSize: 11,
      fontWeight: '600',
    },
    addIconWrap: {
      width: 32,
      height: 32,
      borderRadius: Radius.circle || 16,
      borderWidth: 1.5,
      alignItems: 'center',
      justifyContent: 'center',
      marginBottom: 2,
    },
  });

const styles = StyleSheet.create({
  tabItem: {
    alignItems: 'center',
    justifyContent: 'center',
    width: 60,
  },
  tabText: {
    marginTop: 4,
    fontSize: 11,
    fontWeight: '600',
  },
});

export default BottomNav;
