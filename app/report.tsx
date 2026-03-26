import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, SafeAreaView } from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import ScoreReportComponent from '../components/ScoreReport';
import { ScoreReport } from '../types';

export default function ReportScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ report: string }>();

  let report: ScoreReport | null = null;
  try {
    if (params.report) {
      report = JSON.parse(params.report) as ScoreReport;
    }
  } catch {
    console.error('[report] failed to parse report');
  }

  if (!report) {
    return (
      <SafeAreaView style={styles.safe}>
        <View style={styles.empty}>
          <Text style={styles.emptyText}>No report data.</Text>
          <TouchableOpacity onPress={() => router.back()}>
            <Text style={styles.backLink}>Go back</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.push('/')} style={styles.homeBtn}>
          <Text style={styles.homeBtnText}>← Home</Text>
        </TouchableOpacity>
        <Text style={styles.title}>Score Report</Text>
        <View style={{ width: 70 }} />
      </View>

      <ScoreReportComponent report={report} />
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
  homeBtn: {
    width: 70,
  },
  homeBtnText: {
    color: '#E8FF00',
    fontSize: 15,
  },
  title: {
    color: '#fff',
    fontSize: 17,
    fontWeight: '600',
  },
  empty: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 16,
  },
  emptyText: {
    color: '#666',
    fontSize: 16,
  },
  backLink: {
    color: '#E8FF00',
    fontSize: 15,
  },
});
