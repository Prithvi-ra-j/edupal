import * as SQLite from 'expo-sqlite';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Crypto from 'expo-crypto';

const db = SQLite.openDatabase('edupal.db');

class LocalAuthService {
  // Register a new user
  async registerUser(userData) {
    const { username, email, password } = userData;
    
    try {
      // Hash the password using Expo Crypto
      const hashedPassword = await Crypto.digestStringAsync(
        Crypto.CryptoDigestAlgorithm.SHA256,
        password + 'salt', // Add salt for security
        { encoding: Crypto.CryptoEncoding.HEX }
      );
      
      return new Promise((resolve, reject) => {
        db.transaction(tx => {
          tx.executeSql(
            'INSERT INTO users (username, email, password) VALUES (?, ?, ?)',
            [username, email, hashedPassword],
            (_, result) => {
              // Generate a simple token (in production, use proper JWT)
              const token = this.generateSimpleToken(result.insertId);
              resolve({ 
                user: { id: result.insertId, username, email },
                token 
              });
            },
            (_, error) => reject(error)
          );
        });
      });
    } catch (error) {
      throw new Error('Registration failed: ' + error.message);
    }
  }

  // Login user
  async loginUser(credentials) {
    const { email, password } = credentials;
    
    try {
      return new Promise((resolve, reject) => {
        db.transaction(tx => {
          tx.executeSql(
            'SELECT * FROM users WHERE email = ?',
            [email],
            async (_, { rows }) => {
              if (rows.length === 0) {
                reject(new Error('User not found'));
                return;
              }
              
              const user = rows._array[0];
              
              // Verify password
              const hashedInput = await Crypto.digestStringAsync(
                Crypto.CryptoDigestAlgorithm.SHA256,
                password + 'salt',
                { encoding: Crypto.CryptoEncoding.HEX }
              );
              
              if (hashedInput !== user.password) {
                reject(new Error('Invalid password'));
                return;
              }
              
              // Generate token
              const token = this.generateSimpleToken(user.id);
              resolve({ 
                user: { id: user.id, username: user.username, email: user.email },
                token 
              });
            },
            (_, error) => reject(error)
          );
        });
      });
    } catch (error) {
      throw new Error('Login failed: ' + error.message);
    }
  }

  // Get current user profile
  async getUserProfile() {
    try {
      const token = await AsyncStorage.getItem('token');
      if (!token) {
        throw new Error('No token found');
      }
      
      const userId = this.getUserIdFromToken(token);
      
      return new Promise((resolve, reject) => {
        db.transaction(tx => {
          tx.executeSql(
            'SELECT id, username, email, eli5_mode FROM users WHERE id = ?',
            [userId],
            (_, { rows }) => {
              if (rows.length === 0) {
                reject(new Error('User not found'));
                return;
              }
              resolve(rows._array[0]);
            },
            (_, error) => reject(error)
          );
        });
      });
    } catch (error) {
      throw new Error('Failed to get user profile: ' + error.message);
    }
  }

  // Update user profile
  async updateUserProfile(updates) {
    try {
      const token = await AsyncStorage.getItem('token');
      if (!token) {
        throw new Error('No token found');
      }
      
      const userId = this.getUserIdFromToken(token);
      
      return new Promise((resolve, reject) => {
        db.transaction(tx => {
          const updateFields = [];
          const updateValues = [];
          
          if (updates.username) {
            updateFields.push('username = ?');
            updateValues.push(updates.username);
          }
          if (updates.email) {
            updateFields.push('email = ?');
            updateValues.push(updates.email);
          }
          if (updates.eli5_mode !== undefined) {
            updateFields.push('eli5_mode = ?');
            updateValues.push(updates.eli5_mode ? 1 : 0);
          }
          
          if (updateFields.length === 0) {
            resolve({ message: 'No updates provided' });
            return;
          }
          
          updateValues.push(userId);
          
          tx.executeSql(
            `UPDATE users SET ${updateFields.join(', ')} WHERE id = ?`,
            updateValues,
            (_, result) => resolve({ message: 'Profile updated successfully' }),
            (_, error) => reject(error)
          );
        });
      });
    } catch (error) {
      throw new Error('Failed to update profile: ' + error.message);
    }
  }

  // Logout user
  async logout() {
    await AsyncStorage.removeItem('token');
  }

  // Check if user is authenticated
  async isAuthenticated() {
    const token = await AsyncStorage.getItem('token');
    return !!token;
  }

  // Generate a simple token (for development - use proper JWT in production)
  generateSimpleToken(userId) {
    const timestamp = Date.now();
    const token = `${userId}.${timestamp}.${Math.random().toString(36).substr(2, 9)}`;
    return token;
  }

  // Get user ID from token
  getUserIdFromToken(token) {
    const parts = token.split('.');
    return parseInt(parts[0]);
  }

  // Save token to storage
  async saveToken(token) {
    await AsyncStorage.setItem('token', token);
  }

  // Get token from storage
  async getToken() {
    return await AsyncStorage.getItem('token');
  }
}

export default new LocalAuthService(); 