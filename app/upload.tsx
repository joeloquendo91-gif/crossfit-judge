import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
  ActivityIndicator,
} from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import * as ImagePicker from 'expo-image-picker';
import { Movement } from '../types';

// Phase 2 feature — placeholder screen
// Full implementation: pick video → extract frames at 10fps → run MoveNet THUNDER on each frame
export default function UploadScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ movement: string }>();
  const movement = (params.movement ?? 'squat') as Movement;
  const [picking, setPicking] = useState(false);

  async function handlePick() {
    setPicking(true);
    try {
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: 'videos',
        quality: 1,
      });
      if (!result.canceled && result.assets?.[0]) {
        // TODO Phase 2: send to video processing screen
        console.log('[upload] picked:', result.assets[0].uri);
      }
    } finally {
      setPicking(false);
    }
  }

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()}>
          <Text style={styles.backText}>‹ Back</Text>
        </TouchableOpacity>
        <Text style={styles.title}>Video Upload</Text>
        <View style={{ width: 60 }} />
      </View>

      <View style={styles.body}>
        <Text style={styles.phaseLabel}>PHASE 2 FEATURE</Text>
        <Text style={styles.headline}>Judge a recorded video</Text>
        <Text style={styles.description}>
          Pick a video from your camera roll. MoveNet THUNDER will analyze every frame and
          produce the same transparent rep-by-rep verdict as live judging.
        </Text>

        <TouchableOpacity style={styles.pickBtn} onPress={handlePick} disabled={picking}>
          {picking ? (
            <ActivityIndicator color="#000" />
          ) : (
            <Text style={styles.pickBtnText}>Choose Video</Text>
          )}
        </TouchableOpacity>

        <Text style={styles.hint}>
          Movement: <Text style={styles.hintBold}>{movement === 'squat' ? 'Squat / Wall Ball' : 'Pull-up'}</Text>
        </Text>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: '#000',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: '#111',
  },
  backText: {
    color: '#E8FF00',
    fontSize: 16,
  },
  title: {
    color: '#fff',
    fontSize: 17,
    fontWeight: '600',
  },
  body: {
    flex: 1,
    padding: 32,
    justifyContent: 'center',
    gap: 16,
  },
  phaseLabel: {
    color: '#E8FF00',
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 2,
  },
  headline: {
    color: '#fff',
    fontSize: 28,
    fontWeight: '700',
    lineHeight: 34,
  },
  description: {
    color: '#666',
    fontSize: 15,
    lineHeight: 22,
  },
  pickBtn: {
    backgroundColor: '#E8FF00',
    borderRadius: 12,
    paddingVertical: 18,
    alignItems: 'center',
    marginTop: 16,
  },
  pickBtnText: {
    color: '#000',
    fontSize: 18,
    fontWeight: '700',
  },
  hint: {
    color: '#444',
    fontSize: 13,
    textAlign: 'center',
  },
  hintBold: {
    color: '#666',
    fontWeight: '600',
  },
});
