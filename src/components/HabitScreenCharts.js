import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { BarChart } from 'react-native-gifted-charts';
import useHealthStore from '../store/useHealthStore';

export default function HabitScreenCharts() {
  const { smokeHabitHistory } = useHealthStore();

  // Parse the last 5 days
  const chartData = [];
  const today = new Date();

  for (let i = 4; i >= 0; i--) {
    const d = new Date(today);
    d.setDate(today.getDate() - i);
    const dateString = d.toISOString().split('T')[0];

    // Label as MM/DD
    const label = `${d.getMonth() + 1}/${d.getDate()}`;
    const value = smokeHabitHistory[dateString] || 0;

    chartData.push({
      value,
      label,
      frontColor: value > 10 ? '#D32F2F' : '#1A73E8', // Red for risk, Blue for compliance
      topLabelComponent: () => (
        <Text style={styles.barLabel}>{value}</Text>
      ),
    });
  }

  return (
    <View style={styles.container}>
      <Text style={styles.chartTitle}>5-Day Smoke History</Text>
      <View style={styles.chartWrapper}>
        <BarChart
          data={chartData}
          barWidth={35}
          spacing={20}
          roundedTop
          roundedBottom
          hideRules
          xAxisThickness={1}
          yAxisThickness={1}
          yAxisTextStyle={{ color: '#4A4A4A' }}
          xAxisColor="#4A4A4A"
          yAxisColor="#4A4A4A"
          noOfSections={4}
          maxValue={Math.max(15, ...chartData.map(d => d.value)) + 2} // Ensure some headroom
          isAnimated
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 24,
    marginBottom: 24,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 3,
  },
  chartTitle: {
    fontSize: 18,
    color: '#4A4A4A',
    fontWeight: 'bold',
    marginBottom: 20,
    alignSelf: 'flex-start',
  },
  chartWrapper: {
    width: '100%',
    alignItems: 'center',
  },
  barLabel: {
    color: '#4A4A4A',
    fontSize: 12,
    fontWeight: 'bold',
    marginBottom: 4,
  }
});
