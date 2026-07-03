import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
  ScrollView
} from "react-native";
import useHealthStore from "../store/useHealthStore";
import HabitScreenCharts from "../components/HabitScreenCharts";

const formatTime = (ms) => {
  if (ms <= 0) return null;
  const totalSeconds = Math.floor(ms / 1000);
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;

  if (hours > 0) {
    return `${hours.toString().padStart(2, "0")}:${minutes.toString().padStart(2, "0")}:${seconds.toString().padStart(2, "0")}`;
  }
  return `${minutes.toString().padStart(2, "0")}:${seconds.toString().padStart(2, "0")}`;
};

const HabitScreen = () => {
  const {
    smokeCount,
    teaCount,
    lastSmokeTime,
    lastTeaTime,
    logSmoke,
    logTea,
    getCurrentSmokeCooldown,
    baseTeaCooldown,
  } = useHealthStore();

  const [smokeRemaining, setSmokeRemaining] = useState(0);
  const [teaRemaining, setTeaRemaining] = useState(0);

  useEffect(() => {
    const calculateRemaining = () => {
      const now = Date.now();

      if (lastSmokeTime) {
        const smokeCooldownDuration = getCurrentSmokeCooldown();
        const elapsedSmoke = now - lastSmokeTime;
        const remainingSmoke = smokeCooldownDuration - elapsedSmoke;
        setSmokeRemaining(remainingSmoke > 0 ? remainingSmoke : 0);
      } else {
        setSmokeRemaining(0);
      }

      if (lastTeaTime) {
        const teaCooldownDuration = baseTeaCooldown;
        const elapsedTea = now - lastTeaTime;
        const remainingTea = teaCooldownDuration - elapsedTea;
        setTeaRemaining(remainingTea > 0 ? remainingTea : 0);
      } else {
        setTeaRemaining(0);
      }
    };

    // Calculate immediately on mount/dependency change
    calculateRemaining();

    const interval = setInterval(calculateRemaining, 1000);

    return () => clearInterval(interval);
  }, [lastSmokeTime, lastTeaTime, getCurrentSmokeCooldown, baseTeaCooldown]);

  const isSmokeDisabled = smokeRemaining > 0;
  const isTeaDisabled = teaRemaining > 0;

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView contentContainerStyle={styles.container}>
        <Text style={styles.headerTitle}>Habit Controller</Text>

        <View style={styles.card}>
          <Text style={styles.cardTitle}>Tea</Text>
          <Text style={styles.countText}>{teaCount}</Text>
          <TouchableOpacity
            style={[
              styles.button,
              isTeaDisabled ? styles.buttonDisabled : styles.buttonTea,
            ]}
            disabled={isTeaDisabled}
            onPress={logTea}
          >
            <Text
              style={[
                styles.buttonText,
                isTeaDisabled && styles.buttonTextDisabled,
              ]}
            >
              {isTeaDisabled
                ? `Available in ${formatTime(teaRemaining)}`
                : "Log Tea"}
            </Text>
          </TouchableOpacity>
        </View>

        <View style={styles.card}>
          <Text style={styles.cardTitle}>Smoking</Text>
          <Text style={styles.countText}>{smokeCount}</Text>
          <TouchableOpacity
            style={[
              styles.button,
              isSmokeDisabled ? styles.buttonDisabled : styles.buttonSmoke,
            ]}
            disabled={isSmokeDisabled}
            onPress={logSmoke}
          >
            <Text
              style={[
                styles.buttonText,
                isSmokeDisabled && styles.buttonTextDisabled,
              ]}
            >
              {isSmokeDisabled
                ? `Available in ${formatTime(smokeRemaining)}`
                : "Log Smoke"}
            </Text>
          </TouchableOpacity>
          {isSmokeDisabled && (
            <Text style={styles.lockedText}>
              System Locked. Consume 150 Calories.
            </Text>
          )}
        </View>

        <HabitScreenCharts />

      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: "#F8F9FA",
  },
  container: {
    paddingHorizontal: 20,
    paddingTop: 20, // UI fix: nested padding
    paddingBottom: 40,
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: "bold",
    color: "#4A4A4A",
    textAlign: "center",
    marginBottom: 40,
  },
  card: {
    backgroundColor: "#FFFFFF",
    borderRadius: 16,
    padding: 24,
    marginBottom: 24,
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 3,
  },
  cardTitle: {
    fontSize: 18,
    color: "#4A4A4A",
    fontWeight: "600",
    marginBottom: 8,
  },
  countText: {
    fontSize: 40,
    fontWeight: "bold",
    color: "#4A4A4A",
    marginBottom: 24,
  },
  button: {
    width: "100%",
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
  },
  buttonTea: {
    backgroundColor: "#1A73E8", // Primary Action Blue
  },
  buttonSmoke: {
    backgroundColor: "#D32F2F", // Danger/Warning Muted Red
  },
  buttonDisabled: {
    backgroundColor: "#E0E0E0", // Disabled/Cooldown Grey
  },
  buttonText: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "600",
  },
  buttonTextDisabled: {
    color: "#757575", // Slightly darker text for disabled state for readability
  },
  lockedText: {
    fontSize: 14,
    fontWeight: "700",
    marginTop: 12,
    textAlign: "center",
    color: "#1A73E8", // Primary Blue
  },
});

export default HabitScreen;
