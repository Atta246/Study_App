import React from 'react';
import { createMaterialTopTabNavigator } from '@react-navigation/material-top-tabs';
import { CourseTabParamList, Course } from '../types';
import { useTheme } from '../hooks/useTheme';
import { View } from 'react-native';
import HeaderDivider from '../components/HeaderDivider';
import FocusAwareStatusBar from '../components/FocusAwareStatusBar';

// Import screens
import CourseOverviewScreen from '../screens/CourseOverviewScreen';
import CourseDeadlinesScreen from '../screens/CourseDeadlinesScreen';
import CourseNotesScreen from '../screens/CourseNotesScreen';

const Tab = createMaterialTopTabNavigator<CourseTabParamList>();

interface CourseNavigatorProps {
  route: {
    params: {
      course: Course;
    };
  };
}

const CourseNavigator: React.FC<CourseNavigatorProps> = ({ route }) => {
  const { course } = route.params;
  const { theme } = useTheme();
  const colors = theme?.colors || {
    primary: '#6200EE',
    card: '#FFFFFF',
    border: '#E0E0E0',
    disabled: '#BDBDBD',
  };

  return (
    <>
      <FocusAwareStatusBar />
      <HeaderDivider />
      <Tab.Navigator
        screenOptions={{
          tabBarActiveTintColor: colors.primary,
          tabBarInactiveTintColor: colors.disabled,
          tabBarStyle: {
            backgroundColor: colors.card,
            elevation: 0,
            shadowOpacity: 0,
            borderBottomWidth: 1,
            borderBottomColor: colors.border,
          },
          tabBarIndicatorStyle: {
            backgroundColor: colors.primary,
            height: 3,
          },
          tabBarLabelStyle: {
            fontWeight: '500',
            textTransform: 'none',
          },
        }}
      >
        <Tab.Screen 
          name="Overview" 
          component={CourseOverviewScreen} 
          initialParams={{ course }}
        />
        <Tab.Screen 
          name="Deadlines" 
          component={CourseDeadlinesScreen} 
          initialParams={{ course }}
        />
        <Tab.Screen 
          name="Notes" 
          component={CourseNotesScreen} 
          initialParams={{ course }}
        />
      </Tab.Navigator>
    </>
  );
};

export default CourseNavigator;
