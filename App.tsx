/**
 * TrackMe — App Entry Point
 * Navigation: Splash → Login
 */

import React from 'react';
import { StatusBar } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import SplashScreen from './src/screens/SplashScreen';
import LoginScreen from './src/screens/LoginScreenModern';
import CreateUserScreen from './src/screens/CreateUserScreen';
import HomeScreen from './src/screens/HomeScreen';
import GoalDetailsScreen from './src/screens/GoalDetailsScreen';
import AddGoalScreen from './src/screens/AddGoalScreen';
import AddProgressScreen from './src/screens/AddProgressScreen';
import GoalsScreen from './src/screens/GoalsScreen';
import ReportsScreen from './src/screens/ReportsScreen';
import ProfileScreen from './src/screens/ProfileScreen';
import UpdateGoalScreen from './src/screens/UpdateGoalScreen';
import EditProfileScreen from './src/screens/EditProfileScreen';
import AboutScreen from './src/screens/AboutScreen';
import SupportScreen from './src/screens/SupportScreen';
import SecurityScreen from './src/screens/SecurityScreen';
import HowToUseScreen from './src/screens/HowToUseScreen';
import BottomNav from './src/components/BottomNav';
import { UserProvider } from './src/context/UserContext';
import notificationService from './src/services/notificationService';
import { useEffect } from 'react';
import { ThemeProvider, useTheme } from './src/context/ThemeContext';

const Stack = createNativeStackNavigator();
const Tab = createBottomTabNavigator();

function MainTabs() {
  return (
    <Tab.Navigator
      tabBar={props => <BottomNav {...props} />}
      screenOptions={{ headerShown: false }}
    >
      <Tab.Screen name="Home" component={HomeScreen} />
      <Tab.Screen name="Goals" component={GoalsScreen} />
      <Tab.Screen name="Reports" component={ReportsScreen} />
      <Tab.Screen name="Profile" component={ProfileScreen} />
    </Tab.Navigator>
  );
}

function AppContent() {
  const { isDark } = useTheme();

  return (
    <UserProvider>
      <StatusBar
        translucent
        backgroundColor="transparent"
        barStyle={isDark ? 'light-content' : 'dark-content'}
      />
      <NavigationContainer>
        <Stack.Navigator
          initialRouteName="Splash"
          screenOptions={{
            headerShown: false,
            animation: 'fade',
          }}
        >
          <Stack.Screen name="Splash" component={SplashScreen} />
          <Stack.Screen
            name="Login"
            component={LoginScreen}
            options={{ animation: 'slide_from_right' }}
          />
          <Stack.Screen
            name="CreateUser"
            component={CreateUserScreen}
            options={{ animation: 'slide_from_right' }}
          />
          <Stack.Screen
            name="MainTabs"
            component={MainTabs}
            options={{ animation: 'fade' }}
          />
          <Stack.Screen
            name="GoalDetails"
            component={GoalDetailsScreen}
            options={{ animation: 'slide_from_right' }}
          />
          <Stack.Screen
            name="AddGoal"
            component={AddGoalScreen}
            options={{ animation: 'slide_from_bottom' }}
          />
          <Stack.Screen
            name="AddProgress"
            component={AddProgressScreen}
            options={{ animation: 'slide_from_bottom' }}
          />
          <Stack.Screen
            name="UpdateGoal"
            component={UpdateGoalScreen}
            options={{ animation: 'slide_from_bottom' }}
          />
          <Stack.Screen
            name="EditProfile"
            component={EditProfileScreen}
            options={{ animation: 'slide_from_right' }}
          />
          <Stack.Screen
            name="About"
            component={AboutScreen}
            options={{ animation: 'slide_from_right' }}
          />
          <Stack.Screen
            name="Support"
            component={SupportScreen}
            options={{ animation: 'slide_from_right' }}
          />
          <Stack.Screen
            name="Security"
            component={SecurityScreen}
            options={{ animation: 'slide_from_right' }}
          />
          <Stack.Screen
            name="HowToUse"
            component={HowToUseScreen}
            options={{ animation: 'slide_from_bottom' }}
          />
        </Stack.Navigator>
      </NavigationContainer>
    </UserProvider>
  );
}

function App(): React.JSX.Element {
  useEffect(() => {
    const initNotifications = async () => {
      await notificationService.requestPermission();
      await notificationService.initializeChannels();
      await notificationService.checkAndRequestAlarmPermission();
    };
    initNotifications();
  }, []);

  return (
    <SafeAreaProvider>
      <ThemeProvider>
        <AppContent />
      </ThemeProvider>
    </SafeAreaProvider>
  );
}

export default App;
