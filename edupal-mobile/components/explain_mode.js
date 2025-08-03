import React, { useEffect, useState } from 'react';
import { View, Text, Switch, StyleSheet, Alert } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

const BASE_URL = 'http://192.168.0.129:8000/api'; // Or import from your api.js

export default function SettingsScreen() {
  const [eli5Mode, setEli5Mode] = useState(false);

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const token = await AsyncStorage.getItem('token');
        const response = await fetch(`${BASE_URL}/auth/profile`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        const data = await response.json();
        setEli5Mode(data.eli5_mode);
      } catch (err) {
        Alert.alert('Error', 'Could not fetch profile');
      }
    };
    fetchProfile();
  }, []);

  const toggleSwitch = async () => {
    try {
      const token = await AsyncStorage.getItem('token');
      const newVal = !eli5Mode;
      setEli5Mode(newVal);
      await fetch(`${BASE_URL}/auth/eli5_mode`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify({ user_id: userId, enabled: newVal }),
      });
    } catch (err) {
      Alert.alert('Error', 'Could not update ELI5 mode');
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.label}>Explain Like I'm 5 Mode</Text>
      <Switch value={eli5Mode} onValueChange={toggleSwitch} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { padding: 20 },
  label: { fontSize: 18, marginBottom: 10 }
});
