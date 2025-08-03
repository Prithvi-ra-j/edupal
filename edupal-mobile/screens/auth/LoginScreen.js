// screens/auth/LoginScreen.js
import React, { useState } from 'react';
import {
  View,
  TextInput,
  Button,
  StyleSheet,
  Text,
  Alert,
  ActivityIndicator,
} from 'react-native';
import localAuth from '../../services/localAuth';

export default function LoginScreen({ navigation }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleLogin = async () => {
    console.log('Login button pressed');
    console.log('Email:', email);
    console.log('Password:', password);

    if (!email || !password) {
      Alert.alert('Validation Error', 'Email and Password are required');
      return;
    }

    setIsLoading(true);

    try {
      console.log('Calling local login...');
      const data = await localAuth.loginUser({ email, password });
      console.log('Login response:', data);

      if (data.token) {
        console.log('Storing token and fetching user profile...');
        try {
          // Save token
          await localAuth.saveToken(data.token);
          
          // Get user profile
          const user = await localAuth.getUserProfile();
          console.log('User profile:', user);
          
          navigation.reset({
            index: 0,
            routes: [{ name: 'AppTabs', params: { user } }],
          });
        } catch (profileErr) {
          console.error('Profile fetch error:', profileErr);
          Alert.alert('Profile Error', profileErr.message || 'Failed to get user profile');
        }
      } else {
        Alert.alert('Login Failed', 'Invalid credentials');
      }
    } catch (err) {
      console.error('Login error:', err);
      Alert.alert('Login Error', err.message || 'Login failed');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.header}>EduPal Login</Text>
      <Text style={styles.subtitle}>Offline AI Learning Assistant</Text>
      
      <TextInput
        placeholder="Email"
        value={email}
        onChangeText={(text) => setEmail(text)}
        style={styles.input}
        autoCapitalize="none"
        keyboardType="email-address"
        editable={!isLoading}
      />
      <TextInput
        placeholder="Password"
        value={password}
        onChangeText={(text) => setPassword(text)}
        style={styles.input}
        secureTextEntry
        editable={!isLoading}
      />
      
      {isLoading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#007AFF" />
          <Text style={styles.loadingText}>Logging in...</Text>
        </View>
      ) : (
        <Button title="Login" onPress={handleLogin} />
      )}
      
      <View style={styles.registerContainer}>
        <Text style={styles.registerText}>Don't have an account? </Text>
        <Button 
          title="Register" 
          onPress={() => navigation.navigate('Register')}
          type="clear"
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    justifyContent: 'center',
    backgroundColor: '#f5f5f5',
  },
  header: {
    fontSize: 28,
    fontWeight: 'bold',
    marginBottom: 10,
    textAlign: 'center',
    color: '#333',
  },
  subtitle: {
    fontSize: 16,
    marginBottom: 30,
    textAlign: 'center',
    color: '#666',
  },
  input: {
    borderWidth: 1,
    borderColor: '#ddd',
    padding: 15,
    marginBottom: 15,
    borderRadius: 8,
    backgroundColor: '#fff',
    fontSize: 16,
  },
  loadingContainer: {
    alignItems: 'center',
    marginVertical: 20,
  },
  loadingText: {
    marginTop: 10,
    fontSize: 16,
    color: '#666',
  },
  registerContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 20,
  },
  registerText: {
    fontSize: 16,
    color: '#666',
  },
});
