import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
  ScrollView,
} from 'react-native';
import { useRouter } from 'expo-router';
import MovementSelector from '../../components/MovementSelector';
import { Movement } from '../../types';

export default function HomeScreen() {
  const router = useRouter();
  const [movement, setMovement] = useState<Movement>('squat');

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView contentContainerStyle={styles.container}>
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.logo}>FITTEST</Text>
          <Text style={styles.logoSub}>JUDGE</Text>
          <Text style={styles.tagline}>The only CrossFit judge that shows its work.</Text>
        </View>

        {/* Movement picker */}
        <View style={styles.section}>
          <Text style={styles.sectionLabel}>Movement</Text>
          <MovementSelector value={movement} onChange={setMovement} />
        </View>

        {/* Mode buttons */}
        <View style={styles.section}>
          <Text style={styles.sectionLabel}>Mode</Text>

          <TouchableOpacity
            style={styles.modeCard}
            onPress={() => router.push({ pathname: '/camera', params: { movement } })}
          >
            <View style={styles.modeIcon}>
              <Text style={styles.modeIconText}>📷</Text>
            </View>
            <View style={styles.modeText}>
              <Text style={styles.modeTitle}>Live Camera</Text>
              <Text style={styles.modeDesc}>Real-time rep counting + judging</Text>
            </View>
            <Text style={styles.modeArrow}>›</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.modeCard}
            onPress={() => router.push({ pathname: '/upload', params: { movement } })}
          >
            <View style={styles.modeIcon}>
              <Text style={styles.modeIconText}>🎬</Text>
            </View>
            <View style={styles.modeText}>
              <Text style={styles.modeTitle}>Video Upload</Text>
              <Text style={styles.modeDesc}>Judge a previously recorded clip</Text>
            </View>
            <Text style={styles.modeArrow}>›</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.modeCard, styles.modeCardSecondary]}
            onPress={() => router.push('/timer')}
          >
            <View style={styles.modeIcon}>
              <Text style={styles.modeIconText}>⏱</Text>
            </View>
            <View style={styles.modeText}>
              <Text style={styles.modeTitle}>Standalone Timer</Text>
              <Text style={styles.modeDesc}>AMRAP · For Time · EMOM · Tabata</Text>
            </View>
            <Text style={styles.modeArrow}>›</Text>
          </TouchableOpacity>
        </View>

        {/* Camera setup tip */}
        <View style={styles.tip}>
          <Text style={styles.tipTitle}>Camera Setup</Text>
          <Text style={styles.tipText}>
            {movement === 'squat'
              ? 'Place phone side-on at floor level — full body in frame.'
              : 'Place phone side-on — bar + full body visible.'}
          </Text>
          <Text style={styles.tipHint}>Lean it against a water bottle or shoe on the floor.</Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: '#000',
  },
  container: {
    padding: 24,
    gap: 28,
  },
  header: {
    alignItems: 'center',
    paddingTop: 12,
    gap: 2,
  },
  logo: {
    color: '#E8FF00',
    fontSize: 36,
    fontWeight: '900',
    letterSpacing: 8,
  },
  logoSub: {
    color: '#fff',
    fontSize: 18,
    fontWeight: '300',
    letterSpacing: 12,
    marginTop: -6,
  },
  tagline: {
    color: '#555',
    fontSize: 13,
    marginTop: 10,
    textAlign: 'center',
  },
  section: {
    gap: 12,
  },
  sectionLabel: {
    color: '#888',
    fontSize: 12,
    fontWeight: '600',
    letterSpacing: 2,
    textTransform: 'uppercase',
  },
  modeCard: {
    backgroundColor: '#111',
    borderRadius: 14,
    padding: 16,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    borderWidth: 1,
    borderColor: '#222',
  },
  modeCardSecondary: {
    borderColor: '#1a1a1a',
    opacity: 0.8,
  },
  modeIcon: {
    width: 44,
    height: 44,
    borderRadius: 10,
    backgroundColor: '#1a1a1a',
    alignItems: 'center',
    justifyContent: 'center',
  },
  modeIconText: {
    fontSize: 22,
  },
  modeText: {
    flex: 1,
  },
  modeTitle: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  modeDesc: {
    color: '#666',
    fontSize: 13,
    marginTop: 2,
  },
  modeArrow: {
    color: '#444',
    fontSize: 24,
  },
  tip: {
    backgroundColor: '#0f1a00',
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: '#2a3a00',
    gap: 4,
  },
  tipTitle: {
    color: '#E8FF00',
    fontSize: 12,
    fontWeight: '700',
    letterSpacing: 1,
    textTransform: 'uppercase',
  },
  tipText: {
    color: '#aaa',
    fontSize: 14,
    lineHeight: 20,
    marginTop: 4,
  },
  tipHint: {
    color: '#666',
    fontSize: 12,
    fontStyle: 'italic',
  },
});
