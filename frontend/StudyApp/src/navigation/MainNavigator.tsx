import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { MainStackParamList, CourseStackParamList } from '../types';
import { useTheme } from '../hooks/useTheme';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { Platform, StatusBar } from 'react-native';
import HeaderTitle from '../components/HeaderTitle';
import CustomBackButton from '../components/CustomBackButton';
import HeaderRightButton from '../components/HeaderRightButton';

// Import screens
import DashboardScreen from '../screens/DashboardScreen';
import CreateJoinCourseScreen from '../screens/CreateJoinCourseScreen';
import CourseNavigator from './CourseNavigator';
import ProfileScreen from '../screens/ProfileScreen';
import ServerSettingsScreen from '../screens/ServerSettingsScreen';

const Stack = createNativeStackNavigator<MainStackParamList>();
const CourseStack = createNativeStackNavigator<CourseStackParamList>();
const Tab = createBottomTabNavigator<MainStackParamList>();

// Course navigator including the thread screen
const CourseStackNavigator = ({ route }: { route: any }) => {
  const { theme } = useTheme();
  const colors = theme?.colors || { 
    background: '#FFFFFF',
    text: '#000000',
    primary: '#6200EE'
  };
  const { course } = route.params;
  
  return (
    <CourseStack.Navigator
      screenOptions={{
        headerShown: false,
        contentStyle: { backgroundColor: colors.background },
        headerStyle: {
          backgroundColor: colors.background,
        },
        headerShadowVisible: Platform.OS === 'ios',
        headerTitleStyle: {
          color: colors.text,
          fontWeight: '600',
        },
        headerTintColor: colors.primary,
      }}
    >
      <CourseStack.Screen 
        name="CourseMain" 
        component={CourseNavigator}
        initialParams={{ course }}
      />
    </CourseStack.Navigator>
  );
};

const MainTabNavigator = () => {
  const { theme } = useTheme();
  const colors = theme?.colors || { 
    primary: '#6200EE',
    background: '#FFFFFF',
    border: '#E0E0E0',
    disabled: '#BDBDBD',
    placeholder: '#9E9E9E'
  };

  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.disabled || colors.placeholder,
        tabBarStyle: {
          backgroundColor: colors.background,
          borderTopColor: colors.border,
        },
        tabBarIcon: ({ color, size }) => {
          let iconName;

          if (route.name === 'Dashboard') {
            iconName = 'view-dashboard';
          } else if (route.name === 'CreateJoinCourse') {
            iconName = 'plus-circle';
          } else if (route.name === 'Profile') {
            iconName = 'account';
          }

          return <Icon name={iconName || 'help-circle'} size={size} color={color} />;
        },
      })}
    >
      <Tab.Screen
        name="Dashboard"
        component={DashboardScreen}
        options={{ title: 'Dashboard' }}
      />
      <Tab.Screen
        name="CreateJoinCourse"
        component={CreateJoinCourseScreen}
        options={{ title: 'Add Course' }}
      />
      <Tab.Screen
        name="Profile"
        component={ProfileScreen}
        options={{ title: 'Profile' }}
      />
    </Tab.Navigator>
  );
};

const MainNavigator = () => {
  const { theme } = useTheme();
  const colors = theme?.colors || { 
    background: '#FFFFFF',
    text: '#000000',
    primary: '#6200EE'
  };
  
  // Set status bar to match theme
  React.useEffect(() => {
    StatusBar.setBarStyle('dark-content');
    if (Platform.OS === 'android') {
      StatusBar.setBackgroundColor(colors.background);
    }
  }, [colors]);

  return (
    <Stack.Navigator
      screenOptions={{
        headerShown: false,
        contentStyle: { backgroundColor: colors.background },
        headerStyle: {
          backgroundColor: colors.background,
        },
        headerShadowVisible: Platform.OS === 'ios',
        headerTitleStyle: {
          color: colors.text,
          fontWeight: '600',
        },
        headerTintColor: colors.primary,
        animation: Platform.OS === 'ios' ? 'default' : 'fade_from_bottom',
        headerLeft: () => <CustomBackButton />,
      }}
    >
      <Stack.Screen 
        name="MainTabs" 
        component={MainTabNavigator} 
        options={{ headerShown: false }} 
      />
      <Stack.Screen 
        name="CourseHub" 
        component={CourseStackNavigator} 
        options={({ route, navigation }: { route: any, navigation: any }) => ({ 
          headerShown: true,
          headerTitle: () => <HeaderTitle title={route.params?.course?.name || 'Course'} />,
          headerBackTitle: 'Back',
          headerTitleAlign: 'center',
          headerRight: () => (
            <HeaderRightButton 
              iconName="refresh" 
              onPress={() => {
                // Refresh course data
                if (route.params?.course?.id) {
                  // You can implement a refresh action here
                  // For now, we'll just navigate to the same screen to force a refresh
                  const currentCourse = route.params.course;
                  navigation.setParams({ course: { ...currentCourse, _refresh: Date.now() } });
                }
              }} 
            />
          ),
        })}
      />
      <Stack.Screen 
        name="ServerSettings" 
        component={ServerSettingsScreen} 
        options={{ 
          headerShown: true,
          headerTitle: () => <HeaderTitle title="Server Settings" />,
          headerTitleAlign: 'center',
        }} 
      />
    </Stack.Navigator>
  );
};

export default MainNavigator;
