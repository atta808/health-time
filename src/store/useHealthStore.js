import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';

const useHealthStore = create(
  persist(
    (set) => ({
      // --- 1. State Variables ---
      currentWeight: 60, // Starting weight
      targetWeight: 75,  // Goal weight
      
      completedMeals: {}, // Tracks meals eaten today { '1': true, '2': false }
      
      smokeCount: 0,
      teaCount: 0,
      lastSmokeTime: null, // Critical for the cooldown timer
      lastTeaTime: null,

      // --- 2. Actions ---
      setWeight: (weight) => set({ currentWeight: weight }),

      toggleMeal: (id) => set((state) => ({
        completedMeals: {
          ...state.completedMeals,
          [id]: !state.completedMeals[id]
        }
      })),

      logSmoke: () => set((state) => ({
        smokeCount: state.smokeCount + 1,
        lastSmokeTime: Date.now(),
      })),

      logTea: () => set((state) => ({
        teaCount: state.teaCount + 1,
        lastTeaTime: Date.now(),
      })),

      // Call this exactly at midnight to clear the daily slate
      resetDailyHabits: () => set({
        completedMeals: {},
        smokeCount: 0,
        teaCount: 0,
      }),
    }),
    {
      name: 'health-time-storage', // The key used in AsyncStorage
      storage: createJSONStorage(() => AsyncStorage), 
    }
  )
);

export default useHealthStore;