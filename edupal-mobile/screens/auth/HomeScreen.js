import React, { useState, useEffect } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  TouchableOpacity,
  ActivityIndicator,
  ScrollView 
} from 'react-native';
import localAuth from '../../services/localAuth';
import llmService from '../../services/llmService';

export default function HomeScreen({ navigation }) {
  const [user, setUser] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [modelStatus, setModelStatus] = useState(null);

  useEffect(() => {
    loadUserData();
  }, []);

  const loadUserData = async () => {
    try {
      const userProfile = await localAuth.getUserProfile();
      setUser(userProfile);
      
      // Get model status
      const status = llmService.getModelStatus();
      setModelStatus(status);
    } catch (error) {
      console.error('Error loading user data:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const navigateToTutor = () => {
    navigation.navigate('Tutor');
  };

  const navigateToQuizzes = () => {
    navigation.navigate('Quizzes');
  };

  const navigateToMemory = () => {
    navigation.navigate('Memory');
  };

  if (isLoading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#007AFF" />
        <Text style={styles.loadingText}>Loading...</Text>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.welcomeText}>
          Welcome back, {user?.username || 'User'}! 👋
        </Text>
        <Text style={styles.subtitle}>
          Your offline AI learning assistant is ready
        </Text>
      </View>

      <View style={styles.statusCard}>
        <Text style={styles.statusTitle}>AI Model Status</Text>
        <Text style={styles.statusText}>
          {modelStatus?.useMLC ? 'MLC LLM (Mock Mode)' : 'Mock Mode'}
        </Text>
        <Text style={styles.statusDescription}>
          {modelStatus?.isLoaded ? 'Model loaded and ready' : 'Model not loaded'}
        </Text>
      </View>

      <View style={styles.featuresSection}>
        <Text style={styles.sectionTitle}>Quick Actions</Text>
        
        <TouchableOpacity style={styles.featureCard} onPress={navigateToTutor}>
          <Text style={styles.featureTitle}>🤖 AI Tutor</Text>
          <Text style={styles.featureDescription}>
            Chat with your personal AI tutor for help with any topic
          </Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.featureCard} onPress={navigateToQuizzes}>
          <Text style={styles.featureTitle}>📝 Quizzes</Text>
          <Text style={styles.featureDescription}>
            Generate and take quizzes on any subject
          </Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.featureCard} onPress={navigateToMemory}>
          <Text style={styles.featureTitle}>📚 Notes & Memory</Text>
          <Text style={styles.featureDescription}>
            Save important information and review later
          </Text>
        </TouchableOpacity>
      </View>

      <View style={styles.infoSection}>
        <Text style={styles.infoTitle}>About EduPal</Text>
        <Text style={styles.infoText}>
          EduPal is your offline AI learning companion. All AI processing happens locally on your device, ensuring privacy and working without internet.
        </Text>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    marginTop: 10,
    fontSize: 16,
    color: '#666',
  },
  header: {
    padding: 20,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  welcomeText: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 5,
  },
  subtitle: {
    fontSize: 16,
    color: '#666',
  },
  statusCard: {
    backgroundColor: '#fff',
    margin: 15,
    padding: 20,
    borderRadius: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  statusTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 10,
  },
  statusText: {
    fontSize: 16,
    color: '#007AFF',
    fontWeight: '500',
    marginBottom: 5,
  },
  statusDescription: {
    fontSize: 14,
    color: '#666',
  },
  featuresSection: {
    margin: 15,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 15,
  },
  featureCard: {
    backgroundColor: '#fff',
    padding: 20,
    borderRadius: 10,
    marginBottom: 15,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  featureTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 8,
  },
  featureDescription: {
    fontSize: 14,
    color: '#666',
    lineHeight: 20,
  },
  infoSection: {
    backgroundColor: '#fff',
    margin: 15,
    padding: 20,
    borderRadius: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  infoTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 10,
  },
  infoText: {
    fontSize: 14,
    color: '#666',
    lineHeight: 20,
  },
});
