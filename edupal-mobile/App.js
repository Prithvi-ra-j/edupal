import React, { useEffect, useState } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { View, Text, ActivityIndicator } from 'react-native';
import Navigation from './navigation/Navigation';
import llmService from './services/llmService';
import AsyncStorage from '@react-native-async-storage/async-storage';

export default function App() {
  const [isLoggedIn, setIsLoggedIn] = useState(null);
  const [isInitialized, setIsInitialized] = useState(false);
  const [initializationError, setInitializationError] = useState(null);

  useEffect(() => {
    const initializeApp = async () => {
      try {
        console.log('Initializing EduPal offline app...');
        
        // Initialize local database
        await llmService.initDatabase();
        console.log('Database initialized');
        
        // Check if model is available (don't load yet to keep app startup fast)
        const modelExists = await llmService.setupModel();
        if (!modelExists) {
          console.warn('Model file not found. Some features may not work.');
        }
        
        // Check if user is logged in
        const token = await AsyncStorage.getItem('token');
        setIsLoggedIn(!!token);
        
        setIsInitialized(true);
        console.log('App initialization complete');
      } catch (error) {
        console.error('Initialization error:', error);
        setInitializationError(error.message);
        setIsInitialized(true);
      }
    };

    initializeApp();
  }, []);

  if (!isInitialized) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
        <ActivityIndicator size="large" color="#007AFF" />
        <Text style={{ marginTop: 10 }}>Initializing EduPal...</Text>
      </View>
    );
  }

  if (initializationError) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', padding: 20 }}>
        <Text style={{ fontSize: 18, textAlign: 'center', marginBottom: 10 }}>
          Initialization Error
        </Text>
        <Text style={{ textAlign: 'center', color: 'red' }}>
          {initializationError}
        </Text>
        <Text style={{ textAlign: 'center', marginTop: 10 }}>
          Please restart the app or check your device storage.
        </Text>
      </View>
    );
  }

  return (
    <NavigationContainer>
      <Navigation isLoggedIn={isLoggedIn} />
    </NavigationContainer>
  );
}
