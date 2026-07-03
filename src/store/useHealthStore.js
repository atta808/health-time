import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import AsyncStorage from "@react-native-async-storage/async-storage";

const initialDailyTimetable = [
  {
    "id": "1783037827223_1",
    "meal": "Meal 1 (Breakfast)",
    "items": "4 Eggs, 2 slices toast, Peanut Butter",
    "calories": 750,
    "type": "meal",
    "completed": false
  },
  {
    "id": "1783037827223_2",
    "meal": "Meal 2 (Mid-Day)",
    "items": "Mass Gainer Smoothie (Oats, Milk, Banana)",
    "calories": 500,
    "type": "meal",
    "completed": false
  },
  {
    "id": "1783037827223_3",
    "meal": "Meal 3 (Lunch)",
    "items": "Chicken Breast, Rice, Olive Oil",
    "calories": 750,
    "type": "meal",
    "completed": false
  },
  {
    "id": "1783037827223_4",
    "meal": "Meal 4 (Pre-Workout)",
    "items": "Greek Yogurt, Almonds",
    "calories": 400,
    "type": "meal",
    "completed": false
  },
  {
    "id": "1783037827223_5",
    "meal": "Meal 5 (Dinner)",
    "items": "Beef Mince, Pasta, Vegetables",
    "calories": 600,
    "type": "meal",
    "completed": false
  }
];

const useHealthStore = create(
  persist(
    (set, get) => ({
      // --- 1. Core State Variables ---
      currentWeight: 60,
      targetWeight: 75,

      dailyTimetable: initialDailyTimetable,

      smokeCount: 0,
      teaCount: 0,
      lastSmokeTime: null,
      lastTeaTime: null,

      smokeHabitHistory: [],
      dailyPerformanceHistory: [],

      // --- 2. Algorithmic Tapering Variables ---
      programStartDate: Date.now(), // Anchors day zero of the algorithm
      baseSmokeCooldown: 7200000, // Base 2 hours (in ms)
      dailyIncrement: 300000, // 5 minutes added per day (in ms)
      baseTeaCooldown: 3600000, // Static 1 hour for tea (in ms)

      // --- 3. Dynamic Calculation Engine ---
      getCurrentSmokeCooldown: () => {
        const state = get();
        if (!state.programStartDate) return state.baseSmokeCooldown;

        const msPassed = Date.now() - state.programStartDate;
        const daysPassed = Math.floor(msPassed / (1000 * 60 * 60 * 24));

        // Prevents negative calculation anomalies
        const validDays = Math.max(0, daysPassed);

        return state.baseSmokeCooldown + validDays * state.dailyIncrement;
      },

      calculateDailyHealthScore: () => {
        const state = get();
        const meals = state.dailyTimetable.filter(item => item.type === 'meal');
        const completedMealsCount = meals.filter(item => item.completed).length;
        const totalScheduledMeals = meals.length;

        let mealScore = 0;
        if (totalScheduledMeals > 0) {
          mealScore = (completedMealsCount / totalScheduledMeals) * 50;
        } else {
          mealScore = 50; // default to 50 if no meals scheduled
        }

        const now = Date.now();
        const oneDayMs = 24 * 60 * 60 * 1000;

        // Count cigarettes logged in the last 24 hours
        const cigarettesInLast24h = state.smokeHabitHistory.filter(
          log => log.type === 'cigarette' && (now - log.timestamp) <= oneDayMs
        ).length;

        // Penalty: deduct 5 points for every 2 cigarettes
        const penaltyMultiplier = Math.floor(cigarettesInLast24h / 2);
        const cigaretteScore = Math.max(0, 50 - (penaltyMultiplier * 5));

        return mealScore + cigaretteScore;
      },

      // --- 4. Actions ---
      setWeight: (weight) => set({ currentWeight: weight }),

      // CRUD for Timetable
      addTimetableItem: (newItem) =>
        set((state) => ({
          dailyTimetable: [
            ...state.dailyTimetable,
            { ...newItem, id: Date.now().toString() + "_" + Math.random().toString(36).substr(2, 9) }
          ],
        })),

      editTimetableItem: (id, updatedItem) =>
        set((state) => ({
          dailyTimetable: state.dailyTimetable.map(item =>
            item.id === id ? { ...item, ...updatedItem } : item
          ),
        })),

      deleteTimetableItem: (id) =>
        set((state) => ({
          dailyTimetable: state.dailyTimetable.filter(item => item.id !== id),
        })),

      toggleTimetableItem: (id) =>
        set((state) => ({
          dailyTimetable: state.dailyTimetable.map(item =>
            item.id === id ? { ...item, completed: !item.completed } : item
          ),
        })),

      logSmoke: () =>
        set((state) => {
          const now = Date.now();
          const sevenDaysMs = 7 * 24 * 60 * 60 * 1000;

          const newLog = { timestamp: now, type: 'cigarette' };

          // Add new log and filter out logs older than 7 days
          const updatedHistory = [...state.smokeHabitHistory, newLog].filter(
            log => (now - log.timestamp) <= sevenDaysMs
          );

          return {
            smokeCount: state.smokeCount + 1,
            lastSmokeTime: now,
            smokeHabitHistory: updatedHistory,
          };
        }),

      logTea: () =>
        set((state) => ({
          teaCount: state.teaCount + 1,
          lastTeaTime: Date.now(),
        })),

      resetDailyHabits: () =>
        set((state) => {
          const now = Date.now();
          const healthScore = state.calculateDailyHealthScore();

          const dailyStats = {
            timestamp: now,
            totalSmoke: state.smokeCount,
            totalTea: state.teaCount,
            healthScore: healthScore
          };

          // Append to history and strictly truncate to last 30 days (entries)
          let updatedPerformanceHistory = [...state.dailyPerformanceHistory, dailyStats];
          if (updatedPerformanceHistory.length > 30) {
            updatedPerformanceHistory = updatedPerformanceHistory.slice(updatedPerformanceHistory.length - 30);
          }

          // Reset completion status for all timetable items
          const resetTimetable = state.dailyTimetable.map(item => ({
            ...item,
            completed: false
          }));

          return {
            dailyTimetable: resetTimetable,
            smokeCount: 0,
            teaCount: 0,
            dailyPerformanceHistory: updatedPerformanceHistory
          };
        }),
    }),
    {
      name: "health-time-storage",
      storage: createJSONStorage(() => AsyncStorage),
    },
  ),
);

export default useHealthStore;
