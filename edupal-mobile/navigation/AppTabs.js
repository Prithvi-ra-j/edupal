import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons';
import HomeScreen from '../screens/auth/HomeScreen';
import QuizzesScreen from '../screens/QuizzesScreen';
import TutorChatScreen from '../screens/TutorChatScreen';
import MemoryScreen from '../screens/MemoryScreen';
import ProfileScreen from '../screens/ProfileScreen';

const Tab = createBottomTabNavigator();

export default function AppTabs({ route }) {
  const user = route?.params?.user;
  
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        tabBarIcon: ({ focused, color, size }) => {
          let iconName;

          if (route.name === 'Home') {
            iconName = focused ? 'home' : 'home-outline';
          } else if (route.name === 'Tutor') {
            iconName = focused ? 'chatbubbles' : 'chatbubbles-outline';
          } else if (route.name === 'Quizzes') {
            iconName = focused ? 'help-circle' : 'help-circle-outline';
          } else if (route.name === 'Memory') {
            iconName = focused ? 'book' : 'book-outline';
          } else if (route.name === 'Profile') {
            iconName = focused ? 'person' : 'person-outline';
          }

          return <Ionicons name={iconName} size={size} color={color} />;
        },
        tabBarActiveTintColor: '#007AFF',
        tabBarInactiveTintColor: 'gray',
        headerShown: false,
      })}
    >
      <Tab.Screen 
        name="Home" 
        options={{ title: 'Home' }}
      >
        {(props) => <HomeScreen {...props} />}
      </Tab.Screen>
      
      <Tab.Screen 
        name="Tutor" 
        component={TutorChatScreen}
        options={{ title: 'AI Tutor' }}
      />
      
      <Tab.Screen 
        name="Quizzes" 
        component={QuizzesScreen}
        options={{ title: 'Quizzes' }}
      />
      
      <Tab.Screen 
        name="Memory" 
        component={MemoryScreen}
        options={{ title: 'Notes' }}
      />
      
      <Tab.Screen 
        name="Profile" 
        options={{ title: 'Profile' }}
      >
        {(props) => <ProfileScreen {...props} />}
      </Tab.Screen>
    </Tab.Navigator>
  );
}