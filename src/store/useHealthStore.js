import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import AsyncStorage from "@react-native-async-storage/async-storage";

const useHealthStore = create(
  persist(
    (set, get) => ({
      // --- 1. Core State Variables ---
      currentWeight: 60,
      targetWeight: 75,

      completedMeals: {},

      smokeCount: 0,
      teaCount: 0,
      lastSmokeTime: null,
      lastTeaTime: null,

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

      // --- 4. Actions ---
      setWeight: (weight) => set({ currentWeight: weight }),

      toggleMeal: (id) =>
        set((state) => ({
          completedMeals: {
            ...state.completedMeals,
            [id]: !state.completedMeals[id],
          },
        })),

      logSmoke: () =>
        set((state) => ({
          smokeCount: state.smokeCount + 1,
          lastSmokeTime: Date.now(),
        })),

      logTea: () =>
        set((state) => ({
          teaCount: state.teaCount + 1,
          lastTeaTime: Date.now(),
        })),

      resetDailyHabits: () =>
        set({
          completedMeals: {},
          smokeCount: 0,
          teaCount: 0,
        }),
    }),
    {
      name: "health-time-storage",
      storage: createJSONStorage(() => AsyncStorage),
    },
  ),
);

export default useHealthStore;
