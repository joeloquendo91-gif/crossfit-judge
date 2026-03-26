import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Movement } from '../types';

type Props = {
  value: Movement;
  onChange: (m: Movement) => void;
};

const MOVEMENTS: { id: Movement; label: string; description: string }[] = [
  { id: 'squat', label: 'Squat / Wall Ball', description: 'Hip crease below knee, full lockout' },
  { id: 'pullup', label: 'Pull-up', description: 'Dead hang to chin over bar' },
];

export default function MovementSelector({ value, onChange }: Props) {
  return (
    <View style={styles.container}>
      {MOVEMENTS.map(m => (
        <TouchableOpacity
          key={m.id}
          style={[styles.option, value === m.id && styles.optionActive]}
          onPress={() => onChange(m.id)}
        >
          <Text style={[styles.label, value === m.id && styles.labelActive]}>{m.label}</Text>
          <Text style={styles.description}>{m.description}</Text>
        </TouchableOpacity>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: 10,
  },
  option: {
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#333',
    backgroundColor: '#1a1a1a',
  },
  optionActive: {
    borderColor: '#E8FF00',
    backgroundColor: '#E8FF0011',
  },
  label: {
    color: '#aaa',
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 2,
  },
  labelActive: {
    color: '#E8FF00',
  },
  description: {
    color: '#555',
    fontSize: 13,
  },
});
