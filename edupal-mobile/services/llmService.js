import * as FileSystem from 'expo-file-system';
import * as SQLite from 'expo-sqlite';
import mlcLLMService from './mlcLLMService';

// Local database for storing conversations and memory
const db = SQLite.openDatabase('edupal.db');

class LocalLLMService {
  constructor() {
    this.model = null;
    this.isModelLoaded = false;
    this.modelPath = null;
    this.useMLC = true; // Use MLC LLM by default
  }

  // Initialize the local database
  async initDatabase() {
    return new Promise((resolve, reject) => {
      db.transaction(tx => {
        // Create users table
        tx.executeSql(
          `CREATE TABLE IF NOT EXISTS users (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            username TEXT UNIQUE,
            email TEXT UNIQUE,
            password TEXT,
            eli5_mode BOOLEAN DEFAULT 0
          )`
        );

        // Create conversation history table
        tx.executeSql(
          `CREATE TABLE IF NOT EXISTS conversations (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            user_id INTEGER,
            message TEXT,
            response TEXT,
            timestamp DATETIME DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY (user_id) REFERENCES users (id)
          )`
        );

        // Create memory/notes table
        tx.executeSql(
          `CREATE TABLE IF NOT EXISTS memory (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            user_id INTEGER,
            question TEXT,
            answer TEXT,
            timestamp DATETIME DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY (user_id) REFERENCES users (id)
          )`
        );

        // Create quiz history table
        tx.executeSql(
          `CREATE TABLE IF NOT EXISTS quiz_history (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            user_id INTEGER,
            topic TEXT,
            quiz_json TEXT,
            timestamp DATETIME DEFAULT CURRENT_TIMESTAMP,
            eli5_mode BOOLEAN DEFAULT 0,
            FOREIGN KEY (user_id) REFERENCES users (id)
          )`
        );
      }, reject, resolve);
    });
  }

  // Check if model file exists and setup paths
  async setupModel() {
    try {
      const modelFileName = 'gemma-3n-E4B-it-Q4_K_M.gguf';
      const appDir = FileSystem.documentDirectory;
      this.modelPath = `${appDir}${modelFileName}`;

      // Check if model already exists in app directory
      const modelExists = await FileSystem.getInfoAsync(this.modelPath);
      
      if (!modelExists.exists) {
        console.log('Model not found, you need to download it');
        return false;
      }

      return true;
    } catch (error) {
      console.error('Error setting up model:', error);
      return false;
    }
  }

  // Load the model (MLC LLM or fallback)
  async loadModel() {
    try {
      if (!this.modelPath) {
        const modelExists = await this.setupModel();
        if (!modelExists) {
          throw new Error('Model file not found');
        }
      }

      if (this.useMLC) {
        // Initialize MLC LLM service
        const mlcInitialized = await mlcLLMService.initialize();
        if (!mlcInitialized) {
          console.warn('MLC LLM initialization failed, falling back to mock mode');
          this.useMLC = false;
        } else {
          // Load model using MLC LLM
          const success = await mlcLLMService.loadModel();
          if (success) {
            this.isModelLoaded = true;
            console.log('MLC LLM model loaded successfully');
            return true;
          } else {
            console.warn('MLC LLM model loading failed, falling back to mock mode');
            this.useMLC = false;
          }
        }
      }

      // Fallback to mock mode
      this.isModelLoaded = true;
      console.log('Using mock mode (no real LLM)');
      return true;
    } catch (error) {
      console.error('Error loading model:', error);
      this.isModelLoaded = true; // Allow mock mode
      this.useMLC = false;
      return true;
    }
  }

  // Generate response using local LLM
  async generateResponse(prompt, options = {}) {
    if (!this.isModelLoaded) {
      throw new Error('Model not loaded');
    }

    try {
      if (this.useMLC && mlcLLMService.isReady()) {
        console.log('Using MLC LLM for inference');
        return await mlcLLMService.generateResponse(prompt, options);
      } else {
        console.log('Using fallback response (MLC LLM not ready)');
        return this.getMockResponse(prompt, options.eli5Mode);
      }
    } catch (error) {
      console.error('Error generating response:', error);
      // Return fallback response
      return this.getMockResponse(prompt, options.eli5Mode);
    }
  }

  // Format prompt based on mode (ELI5 or normal)
  formatPrompt(prompt, eli5Mode = false) {
    if (eli5Mode) {
      return `<bos><start_of_turn>user\nExplain this in simple terms that a 5-year-old could understand: ${prompt}<end_of_turn>\n<start_of_turn>model\n`;
    }
    return `<bos><start_of_turn>user\n${prompt}<end_of_turn>\n<start_of_turn>model\n`;
  }

  // Mock response for development (remove in production)
  getMockResponse(prompt, eli5Mode) {
    if (eli5Mode) {
      return `Here's a simple explanation: ${prompt} is like explaining something to a 5-year-old. We use simple words, avoid complex terms, and give examples they can relate to. Think of it as breaking down a big idea into small, easy-to-understand pieces.`;
    }
    return `Here's a detailed explanation about ${prompt}: This topic encompasses various aspects that work together to form a comprehensive understanding. The key elements include fundamental principles, practical applications, and underlying mechanisms that drive the overall concept.`;
  }

  // Save conversation to local database
  async saveConversation(userId, message, response) {
    return new Promise((resolve, reject) => {
      db.transaction(tx => {
        tx.executeSql(
          'INSERT INTO conversations (user_id, message, response) VALUES (?, ?, ?)',
          [userId, message, response],
          (_, result) => resolve(result),
          (_, error) => reject(error)
        );
      });
    });
  }

  // Get conversation history
  async getConversationHistory(userId, limit = 50) {
    return new Promise((resolve, reject) => {
      db.transaction(tx => {
        tx.executeSql(
          'SELECT * FROM conversations WHERE user_id = ? ORDER BY timestamp DESC LIMIT ?',
          [userId, limit],
          (_, { rows }) => resolve(rows._array),
          (_, error) => reject(error)
        );
      });
    });
  }

  // Save memory/notes
  async saveMemory(userId, question, answer) {
    return new Promise((resolve, reject) => {
      db.transaction(tx => {
        tx.executeSql(
          'INSERT INTO memory (user_id, question, answer) VALUES (?, ?, ?)',
          [userId, question, answer],
          (_, result) => resolve(result),
          (_, error) => reject(error)
        );
      });
    });
  }

  // Get memory/notes
  async getMemory(userId) {
    return new Promise((resolve, reject) => {
      db.transaction(tx => {
        tx.executeSql(
          'SELECT * FROM memory WHERE user_id = ? ORDER BY timestamp DESC',
          [userId],
          (_, { rows }) => resolve(rows._array),
          (_, error) => reject(error)
        );
      });
    });
  }

  // Get quiz history
  async getQuizHistory(userId) {
    return new Promise((resolve, reject) => {
      db.transaction(tx => {
        tx.executeSql(
          'SELECT * FROM quiz_history WHERE user_id = ? ORDER BY timestamp DESC',
          [userId],
          (_, { rows }) => {
            // Parse quiz JSON for each quiz
            const quizzes = rows._array.map(quiz => ({
              ...quiz,
              questions: quiz.quiz_json ? JSON.parse(quiz.quiz_json).questions : []
            }));
            resolve(quizzes);
          },
          (_, error) => reject(error)
        );
      });
    });
  }

  // Generate quiz using local LLM
  async generateQuiz(topic, userId, eli5Mode = false) {
    const prompt = `Generate a quiz about ${topic} with 5 multiple choice questions. Format as JSON with questions array containing question, options array, and correct_answer. Example format: {"questions": [{"question": "What is X?", "options": ["A", "B", "C", "D"], "correct_answer": "A"}]}`;
    
    const response = await this.generateResponse(prompt, { eli5Mode });
    
    // Parse the response and save to database
    try {
      const quizData = JSON.parse(response);
      await this.saveQuiz(userId, topic, JSON.stringify(quizData), eli5Mode);
      return {
        topic,
        questions: quizData.questions || [],
        eli5_mode: eli5Mode,
        timestamp: new Date().toISOString()
      };
    } catch (error) {
      console.error('Error parsing quiz response:', error);
      // Return a fallback quiz
      return this.getFallbackQuiz(topic);
    }
  }

  // Save quiz to database
  async saveQuiz(userId, topic, quizJson, eli5Mode) {
    return new Promise((resolve, reject) => {
      db.transaction(tx => {
        tx.executeSql(
          'INSERT INTO quiz_history (user_id, topic, quiz_json, eli5_mode) VALUES (?, ?, ?, ?)',
          [userId, topic, quizJson, eli5Mode ? 1 : 0],
          (_, result) => resolve(result),
          (_, error) => reject(error)
        );
      });
    });
  }

  // Fallback quiz if LLM fails
  getFallbackQuiz(topic) {
    return {
      questions: [
        {
          question: `What is ${topic}?`,
          options: ["A basic concept", "A complex system", "A simple idea", "An advanced theory"],
          correct_answer: "A basic concept"
        },
        {
          question: `Which of the following best describes ${topic}?`,
          options: ["A fundamental principle", "A temporary solution", "A complex algorithm", "A simple tool"],
          correct_answer: "A fundamental principle"
        }
      ]
    };
  }

  // Get model status
  getModelStatus() {
    return {
      isLoaded: this.isModelLoaded,
      useMLC: this.useMLC,
      mlcReady: mlcLLMService.isReady(),
      modelPath: this.modelPath
    };
  }

  // Unload model to free memory
  async unloadModel() {
    if (this.useMLC) {
      await mlcLLMService.unloadModel();
    }
    this.isModelLoaded = false;
  }
}

export default new LocalLLMService(); 