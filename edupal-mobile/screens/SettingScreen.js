import React, { useEffect, useState } from 'react';
import { View, Text, Switch, StyleSheet } from 'react-native';
import axios from 'axios';

export default function SettingsScreen() {
  const [eli5Mode, setEli5Mode] = useState(false);

  useEffect(() => {
    axios.get('/api/user/preferences').then(res => {
      setEli5Mode(res.data.eli5_mode);
    });
  }, []);

  const toggleSwitch = async () => {
    const newVal = !eli5Mode;
    setEli5Mode(newVal);
    await axios.post('/api/user/update-mode', { eli5_mode: newVal });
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
