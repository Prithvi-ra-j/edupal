// services/api.js
const BASE_URL = 'http://192.168.0.129:8000/api'; // Use your actual IP and port

import AsyncStorage from '@react-native-async-storage/async-storage';
export const registerUser = async (userData) => {
  try {
    const response = await fetch(`${BASE_URL}/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(userData)
    });
    return await response.json();
  } catch (err) {
    console.error('Register error:', err);
    throw err;
  }
};


export const saveToken = async (token) => {
  await AsyncStorage.setItem('token', token);
};

export const getToken = async () => {
  return await AsyncStorage.getItem('token');
};

export const removeToken = async () => {
  await AsyncStorage.removeItem('token');
};

export const loginUser = async ({ email, password }) => {
  const formBody = `username=${encodeURIComponent(email)}&password=${encodeURIComponent(password)}`;
  const response = await fetch(`${BASE_URL}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: formBody,
  });

  const data = await response.json();
  console.log('Login API raw response:', data);

  if (response.ok && data.access_token) {
    await AsyncStorage.setItem('token', data.access_token);
    return data;
  } else {
    const message =
      data.detail && Array.isArray(data.detail)
        ? data.detail.map((e) => e.msg).join(', ')
        : data.detail || 'Login failed';

    throw new Error(message);
  }
};

export const getMemory = async () => {
  // Fetch user's memory from backend
};

export const addMemory = async (qa) => {
  // POST new Q&A to backend
};

export const getQuizzes = async () => {
  // Fetch quizzes from backend
};

export const getUserProfile = async () => {
  const token = await AsyncStorage.getItem('token');
  console.log('Token for profile:', token);
  const response = await fetch(`${BASE_URL}/auth/profile`, {
    method: 'GET',
    headers: {
      'Authorization': `Bearer ${token}`,
    },
  });
  console.log('Profile API status:', response.status);
  const data = await response.json();
  console.log('Profile API response:', data);
  if (!response.ok) {
    throw new Error(data.detail || 'Failed to fetch user profile');
  }
  return data;
};

export const generateQuiz = async (topic, user_id) => {
  const token = await AsyncStorage.getItem('token');
  const response = await fetch(`${BASE_URL}/generate_quiz`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`,
    },
    body: JSON.stringify({ topic, user_id }),
  });

  const data = await response.json();
  return data.quiz; // or just return data if your backend returns more
};

export const setEli5Mode = async (user_id, enabled) => {
  const token = await AsyncStorage.getItem('token');
  const response = await fetch(`${BASE_URL}/auth/eli5_mode`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`,
    },
    body: JSON.stringify({ user_id, enabled }),
  });
  if (!response.ok) throw new Error('Failed to update eli5_mode');
  return await response.json();
};

export { BASE_URL };
