import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';

const initialDailySchedule = [
  {
    id: "1",
    time: "06:00 AM",
    title: "Wake up & Morning Routine",
    type: "recovery",
  },
  {
    id: "2",
    time: "07:00 AM",
    title: "Meal 1 (Breakfast - 750 kcal)",
    type: "recovery",
  },
  {
    id: "3",
    time: "08:00 AM",
    title: "Deep Work: DraftDeskHub Phase 1",
    desc: "Process 125 files. Zero interruptions.",
    type: "focus",
  },
  {
    id: "4",
    time: "10:30 AM",
    title: "Meal 2 (Mass Gainer 500 kcal) & Tea",
    type: "recovery",
  },
  {
    id: "5",
    time: "11:00 AM",
    title: "Deep Work: DraftDeskHub Phase 2",
    desc: "Process 125 files. Complete 5-hour quota.",
    type: "focus",
  },
  {
    id: "6",
    time: "01:30 PM",
    title: "Meal 3 (Lunch - 750 kcal) & Break",
    type: "recovery",
  },
  {
    id: "7",
    time: "02:30 PM",
    title: "EmpireX Ecosystem Admin",
    desc: "LawOrbits, Technaam, & Client WhatsApp API",
    type: "admin",
  },
  {
    id: "8",
    time: "04:30 PM",
    title: "Meal 4 (Pre-Workout - 400 kcal)",
    type: "recovery",
  },
  {
    id: "9",
    time: "05:30 PM",
    title: "Resistance Training",
    desc: "Execute daily AI workout split",
    type: "focus",
  },
  {
    id: "10",
    time: "06:30 PM",
    title: "Family Time",
    desc: "Dedicated time with Muhammad Huzaifa",
    type: "recovery",
  },
  {
    id: "11",
    time: "08:00 PM",
    title: "Meal 5 (Dinner - 600 kcal)",
    type: "recovery",
  },
  {
    id: "12",
    time: "09:00 PM",
    title: "DeepSeek AI Sync & Review",
    desc: "Log daily metrics",
    type: "admin",
  },
];

const useHealthStore = create(
  persist(
    (set, get) => ({
      // --- 1. Core State Variables ---
      currentWeight: 60,
      targetWeight: 75,

      completedMeals: {}, // Tracks daily meal checklist (id: boolean)

      smokeCount: 0,
      teaCount: 0,
      lastSmokeTime: null, // Anchored timestamp (ms)
      lastTeaTime: null,

      smokeHabitHistory: {}, // { 'YYYY-MM-DD': count }
      dailyTimetable: initialDailySchedule,

      // --- 2. Algorithmic Tapering Variables ---
      programStartDate: Date.now(), // Anchors day zero of the algorithm
      baseSmokeCooldown: 7200000,   // Base 2 hours (in ms)
      dailyIncrement: 300000,       // 5 minutes added per day (in ms)
      baseTeaCooldown: 3600000,     // Static 1 hour for tea (in ms)

      // --- 3. Dynamic Calculation Engine ---
      getCurrentSmokeCooldown: () => {
        const state = get();
        if (!state.programStartDate) return state.baseSmokeCooldown;

        const msPassed = Date.now() - state.programStartDate;
        const daysPassed = Math.floor(msPassed / (1000 * 60 * 60 * 24));

        // Prevents negative calculation anomalies
        const validDays = Math.max(0, daysPassed);

        return state.baseSmokeCooldown + (validDays * state.dailyIncrement);
      },

      calculateDailyHealthScore: () => {
        const state = get();

        // Meal Compliance: 50%
        const totalScheduledMeals = 5;
        const mealsEaten = Object.values(state.completedMeals).filter(Boolean).length;
        const mealScore = (mealsEaten / totalScheduledMeals) * 50;

        // Smoke Compliance: 25%
        let smokeScore = 25; // Default to perfect score if no smokes logged yet
        if (state.lastSmokeTime) {
          const msPassed = Date.now() - state.lastSmokeTime;
          const hoursPassed = msPassed / (1000 * 60 * 60);
          smokeScore = Math.min((hoursPassed / 24) * 25, 25);
        }

        // Tea Compliance: 25%
        let teaScore = 25;
        if (state.lastTeaTime) {
          const msPassed = Date.now() - state.lastTeaTime;
          const hoursPassed = msPassed / (1000 * 60 * 60);
          teaScore = Math.min((hoursPassed / 24) * 25, 25);
        }

        const totalScore = mealScore + smokeScore + teaScore;
        return Math.round(totalScore);
      },

      // --- 4. Actions ---
      setWeight: (weight) => set({ currentWeight: weight }),

      toggleMeal: (id) => set((state) => ({
        completedMeals: {
          ...state.completedMeals,
          [id]: !state.completedMeals[id]
        }
      })),

      logSmoke: () => set((state) => {
        const today = new Date().toISOString().split('T')[0];
        const currentCount = state.smokeHabitHistory[today] || 0;

        return {
          smokeCount: state.smokeCount + 1,
          lastSmokeTime: Date.now(),
          smokeHabitHistory: {
            ...state.smokeHabitHistory,
            [today]: currentCount + 1
          }
        };
      }),

      logTea: () => set((state) => ({
        teaCount: state.teaCount + 1,
        lastTeaTime: Date.now(),
      })),

      resetDailyHabits: () => set({
        completedMeals: {},
        smokeCount: 0,
        teaCount: 0,
      }),

      // --- 5. Timetable CRUD ---
      addTimetableItem: (item) => set((state) => ({
        dailyTimetable: [...state.dailyTimetable, item]
      })),

      updateTimetableItem: (updatedItem) => set((state) => ({
        dailyTimetable: state.dailyTimetable.map((item) =>
          item.id === updatedItem.id ? updatedItem : item
        )
      })),

      deleteTimetableItem: (id) => set((state) => ({
        dailyTimetable: state.dailyTimetable.filter((item) => item.id !== id)
      })),
    }),
    {
      name: 'health-time-storage',
      storage: createJSONStorage(() => AsyncStorage), // Vital for persistence on mobile
    }
  )
);

export default useHealthStore;
