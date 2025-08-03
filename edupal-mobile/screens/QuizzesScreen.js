import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  Button,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  TextInput,
  Alert,
  ActivityIndicator,
  Modal,
} from 'react-native';
import llmService from '../services/llmService';
import localAuth from '../services/localAuth';

export default function QuizzesScreen({ navigation }) {
  const [quizzes, setQuizzes] = useState([]);
  const [loading, setLoading] = useState(false);
  const [generating, setGenerating] = useState(false);
  const [topic, setTopic] = useState('');
  const [eli5Mode, setEli5Mode] = useState(false);
  const [showGenerateModal, setShowGenerateModal] = useState(false);
  const [userId, setUserId] = useState(null);

  useEffect(() => {
    initializeScreen();
  }, []);

  const initializeScreen = async () => {
    try {
      // Get current user
      const token = await localAuth.getToken();
      if (token) {
        const user = await localAuth.getUserProfile();
        setUserId(user.id);
        setEli5Mode(user.eli5_mode === 1);
        
        // Load existing quizzes
        await fetchQuizzes();
      }
    } catch (error) {
      console.error('Error initializing screen:', error);
    }
  };

  const fetchQuizzes = async () => {
    setLoading(true);
    try {
      // Get quiz history from local database
      const quizHistory = await llmService.getQuizHistory(userId);
      setQuizzes(quizHistory);
    } catch (error) {
      console.error('Error fetching quizzes:', error);
      Alert.alert('Error', 'Failed to load quizzes');
    } finally {
      setLoading(false);
    }
  };

  const handleGenerateQuiz = async () => {
    if (!topic.trim()) {
      Alert.alert('Error', 'Please enter a topic');
      return;
    }

    setGenerating(true);
    try {
      const quiz = await llmService.generateQuiz(topic, userId, eli5Mode);
      console.log('Generated Quiz:', quiz);
      
      // Add to quizzes list
      setQuizzes(prev => [quiz, ...prev]);
      setShowGenerateModal(false);
      setTopic('');
      
      Alert.alert('Success', 'Quiz generated successfully!');
    } catch (error) {
      console.error('Error generating quiz:', error);
      Alert.alert('Error', 'Failed to generate quiz. Please try again.');
    } finally {
      setGenerating(false);
    }
  };

  const startQuiz = (quiz) => {
    navigation.navigate('QuizTaking', { quiz });
  };

  const renderQuizItem = ({ item }) => (
    <TouchableOpacity 
      style={styles.quizItem}
      onPress={() => startQuiz(item)}
    >
      <View style={styles.quizHeader}>
        <Text style={styles.quizTitle}>{item.topic}</Text>
        <Text style={styles.quizDate}>
          {new Date(item.timestamp).toLocaleDateString()}
        </Text>
      </View>
      <Text style={styles.quizInfo}>
        {item.questions?.length || 0} questions
        {item.eli5_mode ? ' • ELI5 Mode' : ''}
      </Text>
    </TouchableOpacity>
  );

  const renderGenerateModal = () => (
    <Modal
      visible={showGenerateModal}
      animationType="slide"
      transparent={true}
      onRequestClose={() => setShowGenerateModal(false)}
    >
      <View style={styles.modalOverlay}>
        <View style={styles.modalContent}>
          <Text style={styles.modalTitle}>Generate New Quiz</Text>
          
          <TextInput
            style={styles.topicInput}
            placeholder="Enter topic (e.g., Math, Science, History)"
            value={topic}
            onChangeText={setTopic}
            autoFocus
          />
          
          <TouchableOpacity
            style={[styles.eli5Toggle, eli5Mode && styles.eli5ToggleActive]}
            onPress={() => setEli5Mode(!eli5Mode)}
          >
            <Text style={[styles.eli5ToggleText, eli5Mode && styles.eli5ToggleTextActive]}>
              ELI5 Mode {eli5Mode ? '✓' : ''}
            </Text>
          </TouchableOpacity>
          
          <View style={styles.modalButtons}>
            <TouchableOpacity
              style={styles.cancelButton}
              onPress={() => {
                setShowGenerateModal(false);
                setTopic('');
              }}
            >
              <Text style={styles.cancelButtonText}>Cancel</Text>
            </TouchableOpacity>
            
            <TouchableOpacity
              style={[styles.generateButton, generating && styles.generateButtonDisabled]}
              onPress={handleGenerateQuiz}
              disabled={generating}
            >
              {generating ? (
                <ActivityIndicator size="small" color="#fff" />
              ) : (
                <Text style={styles.generateButtonText}>Generate</Text>
              )}
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Quizzes</Text>
        <TouchableOpacity
          style={styles.generateButton}
          onPress={() => setShowGenerateModal(true)}
        >
          <Text style={styles.generateButtonText}>+ New Quiz</Text>
        </TouchableOpacity>
      </View>

      {loading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#007AFF" />
          <Text style={styles.loadingText}>Loading quizzes...</Text>
        </View>
      ) : quizzes.length === 0 ? (
        <View style={styles.emptyContainer}>
          <Text style={styles.emptyText}>No quizzes yet</Text>
          <Text style={styles.emptySubtext}>Generate your first quiz to get started!</Text>
        </View>
      ) : (
        <FlatList
          data={quizzes}
          keyExtractor={(item, index) => index.toString()}
          renderItem={renderQuizItem}
          contentContainerStyle={styles.quizList}
        />
      )}

      {renderGenerateModal()}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 15,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
  },
  generateButton: {
    backgroundColor: '#007AFF',
    paddingHorizontal: 15,
    paddingVertical: 8,
    borderRadius: 20,
  },
  generateButtonText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '500',
  },
  generateButtonDisabled: {
    backgroundColor: '#ccc',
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
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  emptyText: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#666',
    marginBottom: 10,
  },
  emptySubtext: {
    fontSize: 16,
    color: '#999',
    textAlign: 'center',
  },
  quizList: {
    padding: 15,
  },
  quizItem: {
    backgroundColor: '#fff',
    padding: 15,
    marginBottom: 10,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#e0e0e0',
  },
  quizHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 5,
  },
  quizTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
  },
  quizDate: {
    fontSize: 12,
    color: '#999',
  },
  quizInfo: {
    fontSize: 14,
    color: '#666',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContent: {
    backgroundColor: '#fff',
    borderRadius: 15,
    padding: 20,
    width: '90%',
    maxWidth: 400,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 20,
    color: '#333',
  },
  topicInput: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    marginBottom: 15,
  },
  eli5Toggle: {
    paddingVertical: 10,
    paddingHorizontal: 15,
    borderRadius: 8,
    backgroundColor: '#f0f0f0',
    marginBottom: 20,
  },
  eli5ToggleActive: {
    backgroundColor: '#007AFF',
  },
  eli5ToggleText: {
    textAlign: 'center',
    fontSize: 16,
    color: '#666',
  },
  eli5ToggleTextActive: {
    color: '#fff',
    fontWeight: '500',
  },
  modalButtons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  cancelButton: {
    flex: 1,
    paddingVertical: 12,
    marginRight: 10,
    borderRadius: 8,
    backgroundColor: '#f0f0f0',
  },
  cancelButtonText: {
    textAlign: 'center',
    fontSize: 16,
    color: '#666',
  },
});