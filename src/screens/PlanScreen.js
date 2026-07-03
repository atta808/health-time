import React, { useState } from "react";
import {
  StyleSheet,
  Text,
  View,
  ScrollView,
  TouchableOpacity,
  SafeAreaView,
} from "react-native";
import useHealthStore from "../store/useHealthStore";

// Mock data simulating the DeepSeek JSON response
const aiData = {
  caloricTarget: 3000,
  proteinTargetGrams: 140,
  nutritionChart: [
    {
      id: "1",
      meal: "Meal 1 (Breakfast)",
      items: "4 Eggs, 2 slices toast, Peanut Butter",
      calories: 750,
    },
    {
      id: "2",
      meal: "Meal 2 (Mid-Day)",
      items: "Mass Gainer Smoothie (Oats, Milk, Banana)",
      calories: 500,
    },
    {
      id: "3",
      meal: "Meal 3 (Lunch)",
      items: "Chicken Breast, Rice, Olive Oil",
      calories: 750,
    },
    {
      id: "4",
      meal: "Meal 4 (Pre-Workout)",
      items: "Greek Yogurt, Almonds",
      calories: 400,
    },
    {
      id: "5",
      meal: "Meal 5 (Dinner)",
      items: "Beef Mince, Pasta, Vegetables",
      calories: 600,
    },
  ],
  exerciseChart: [
    {
      id: "1",
      day: "Monday (Push)",
      routine: ["Push-ups: 3 sets x max", "Dips: 3 sets x 8"],
    },
    {
      id: "2",
      day: "Wednesday (Pull)",
      routine: ["Pull-ups: 3 sets x max", "Bodyweight Rows: 3 sets x 10"],
    },
    {
      id: "3",
      day: "Friday (Legs & Core)",
      routine: ["Squats: 4 sets x 15", "Plank: 3 sets x 1 min"],
    },
  ],
};

export default function PlanScreen() {
  const { completedMeals, toggleMeal, calculateDailyHealthScore } = useHealthStore();

  const healthScore = calculateDailyHealthScore();

  // Style decision based on score
  const scoreColor = healthScore >= 75 ? '#1A73E8' : (healthScore <= 40 ? '#D32F2F' : '#4A4A4A');

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView contentContainerStyle={styles.container}>
        <Text style={styles.headerTitle}>Daily Action Plan</Text>

        {/* Daily Health Score Meter */}
        <View style={styles.scoreContainer}>
          <View style={[styles.scoreCircle, { borderColor: scoreColor }]}>
            <Text style={[styles.scoreValue, { color: scoreColor }]}>{healthScore}</Text>
          </View>
          <Text style={styles.scoreTitle}>Daily Health Score</Text>
        </View>

        {/* Target Summary Cards */}
        <View style={styles.summaryContainer}>
          <View style={styles.summaryCard}>
            <Text style={styles.summaryLabel}>Caloric Target</Text>
            <Text style={styles.summaryValue}>{aiData.caloricTarget} kcal</Text>
          </View>
          <View style={styles.summaryCard}>
            <Text style={styles.summaryLabel}>Protein Target</Text>
            <Text style={styles.summaryValue}>
              {aiData.proteinTargetGrams} g
            </Text>
          </View>
        </View>

        {/* Nutrition Checklist */}
        <Text style={styles.sectionTitle}>Nutrition Checklist</Text>
        {aiData.nutritionChart.map((item) => {
          const isChecked = completedMeals[item.id];
          return (
            <TouchableOpacity
              key={item.id}
              style={styles.mealCard}
              onPress={() => toggleMeal(item.id)}
              activeOpacity={0.7}
            >
              <View
                style={[styles.checkbox, isChecked && styles.checkboxActive]}
              >
                {isChecked && <Text style={styles.checkmark}>✓</Text>}
              </View>
              <View style={styles.mealInfo}>
                <Text style={styles.mealTitle}>{item.meal}</Text>
                <Text style={styles.mealItems}>{item.items}</Text>
              </View>
              <Text style={styles.calorieText}>{item.calories} kcal</Text>
            </TouchableOpacity>
          );
        })}

        {/* Exercise Plan */}
        <Text style={[styles.sectionTitle, { marginTop: 24 }]}>
          Weekly Exercise Split
        </Text>
        {aiData.exerciseChart.map((item) => (
          <View key={item.id} style={styles.exerciseCard}>
            <Text style={styles.exerciseDay}>{item.day}</Text>
            {item.routine.map((exercise, index) => (
              <Text key={index} style={styles.exerciseItem}>
                • {exercise}
              </Text>
            ))}
          </View>
        ))}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: "#F8F9FA",
  },
  container: {
    padding: 20, // Clean nested top padding
    paddingBottom: 40,
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: "bold",
    color: "#4A4A4A",
    marginBottom: 24,
    textAlign: "center",
  },
  scoreContainer: {
    alignItems: 'center',
    marginBottom: 30,
  },
  scoreCircle: {
    width: 120,
    height: 120,
    borderRadius: 60,
    borderWidth: 6,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    marginBottom: 12,
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  scoreValue: {
    fontSize: 40,
    fontWeight: 'bold',
  },
  scoreTitle: {
    fontSize: 16,
    color: '#4A4A4A',
    fontWeight: '600',
  },
  summaryContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 30,
  },
  summaryCard: {
    flex: 1,
    backgroundColor: "#1A73E8",
    padding: 16,
    borderRadius: 12,
    marginHorizontal: 5,
    alignItems: "center",
    elevation: 3, // Android shadow
    shadowColor: "#000", // iOS shadow
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  summaryLabel: {
    color: "#FFFFFF",
    fontSize: 14,
    opacity: 0.9,
    marginBottom: 4,
  },
  summaryValue: {
    color: "#FFFFFF",
    fontSize: 22,
    fontWeight: "bold",
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#4A4A4A",
    marginBottom: 16,
  },
  mealCard: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#FFFFFF",
    padding: 16,
    borderRadius: 10,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: "#E0E0E0",
  },
  checkbox: {
    width: 26,
    height: 26,
    borderRadius: 13,
    borderWidth: 2,
    borderColor: "#4A4A4A",
    marginRight: 16,
    justifyContent: "center",
    alignItems: "center",
  },
  checkboxActive: {
    backgroundColor: "#1A73E8",
    borderColor: "#1A73E8",
  },
  checkmark: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "bold",
  },
  mealInfo: {
    flex: 1,
  },
  mealTitle: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#4A4A4A",
  },
  mealItems: {
    fontSize: 14,
    color: "#757575",
    marginTop: 4,
  },
  calorieText: {
    fontSize: 14,
    fontWeight: "bold",
    color: "#1A73E8",
    marginLeft: 10,
  },
  exerciseCard: {
    backgroundColor: "#FFFFFF",
    padding: 16,
    borderRadius: 10,
    marginBottom: 12,
    borderLeftWidth: 4,
    borderLeftColor: "#1A73E8",
    elevation: 2,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
  },
  exerciseDay: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#4A4A4A",
    marginBottom: 8,
  },
  exerciseItem: {
    fontSize: 14,
    color: "#4A4A4A",
    marginBottom: 4,
  },
});
