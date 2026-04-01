import { create } from 'zustand';
import { MealEntry, MacroGoals, DailyLog, NutritionInfo } from '@/types';
import { saveGoals, loadGoals, saveDailyLog, loadDailyLog, getTodayKey } from '@/services/storage';

interface AppState {
  // Daily log
  todayLog: DailyLog;
  selectedDate: string;
  isLoading: boolean;

  // Goals
  goals: MacroGoals;

  // Computed
  todayTotals: NutritionInfo;

  // Actions
  loadData: () => Promise<void>;
  setSelectedDate: (date: string) => Promise<void>;
  addEntry: (entry: MealEntry) => Promise<void>;
  removeEntry: (entryId: string) => Promise<void>;
  setGoals: (goals: MacroGoals) => Promise<void>;
}

function computeTotals(entries: MealEntry[]): NutritionInfo {
  return entries.reduce(
    (acc, entry) => ({
      calories: acc.calories + entry.foodItem.nutrition.calories * entry.servings,
      protein: acc.protein + entry.foodItem.nutrition.protein * entry.servings,
      carbs: acc.carbs + entry.foodItem.nutrition.carbs * entry.servings,
      fat: acc.fat + entry.foodItem.nutrition.fat * entry.servings,
    }),
    { calories: 0, protein: 0, carbs: 0, fat: 0 }
  );
}

const DEFAULT_GOALS: MacroGoals = {
  calories: 2000,
  protein: 150,
  carbs: 200,
  fat: 65,
};

export const useStore = create<AppState>((set, get) => ({
  todayLog: { date: getTodayKey(), entries: [] },
  selectedDate: getTodayKey(),
  isLoading: true,
  goals: DEFAULT_GOALS,
  todayTotals: { calories: 0, protein: 0, carbs: 0, fat: 0 },

  loadData: async () => {
    const { selectedDate } = get();
    const [log, goals] = await Promise.all([loadDailyLog(selectedDate), loadGoals()]);

    const todayLog = log || { date: selectedDate, entries: [] };
    set({
      todayLog,
      goals: goals || DEFAULT_GOALS,
      todayTotals: computeTotals(todayLog.entries),
      isLoading: false,
    });
  },

  setSelectedDate: async (date: string) => {
    const log = await loadDailyLog(date);
    const dayLog = log || { date, entries: [] };
    set({
      selectedDate: date,
      todayLog: dayLog,
      todayTotals: computeTotals(dayLog.entries),
    });
  },

  addEntry: async (entry: MealEntry) => {
    const { todayLog } = get();
    const updated = {
      ...todayLog,
      entries: [...todayLog.entries, entry],
    };
    await saveDailyLog(updated);
    set({
      todayLog: updated,
      todayTotals: computeTotals(updated.entries),
    });
  },

  removeEntry: async (entryId: string) => {
    const { todayLog } = get();
    const updated = {
      ...todayLog,
      entries: todayLog.entries.filter((e) => e.id !== entryId),
    };
    await saveDailyLog(updated);
    set({
      todayLog: updated,
      todayTotals: computeTotals(updated.entries),
    });
  },

  setGoals: async (goals: MacroGoals) => {
    await saveGoals(goals);
    set({ goals });
  },
}));
