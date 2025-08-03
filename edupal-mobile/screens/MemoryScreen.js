import React, { useEffect, useState } from 'react';
import { View, Text, FlatList, Button, TextInput, StyleSheet } from 'react-native';
import { getMemory, addMemory } from '../services/api';

export default function MemoryScreen() {
  const [memory, setMemory] = useState([]);
  const [question, setQuestion] = useState('');
  const [answer, setAnswer] = useState('');

  useEffect(() => {
    fetchMemory();
  }, []);

  const fetchMemory = async () => {
    const data = await getMemory();
    setMemory(data);
  };

  const handleAdd = async () => {
    await addMemory({ question, answer });
    setQuestion('');
    setAnswer('');
    fetchMemory();
  };

  return (
    <View style={styles.container}>
      <Text style={styles.header}>Your Q&A Memory</Text>
      <FlatList
        data={memory}
        keyExtractor={item => item.id.toString()}
        renderItem={({ item }) => (
          <View style={styles.item}>
            <Text>Q: {item.question}</Text>
            <Text>A: {item.answer}</Text>
          </View>
        )}
      />
      <TextInput placeholder="Question" value={question} onChangeText={setQuestion} style={styles.input} />
      <TextInput placeholder="Answer" value={answer} onChangeText={setAnswer} style={styles.input} />
      <Button title="Add Q&A" onPress={handleAdd} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20 },
  header: { fontSize: 20, marginBottom: 10 },
  item: { marginBottom: 10, backgroundColor: '#eee', padding: 10, borderRadius: 5 },
  input: { borderWidth: 1, borderColor: '#ccc', padding: 10, marginBottom: 10, borderRadius: 5 }
});