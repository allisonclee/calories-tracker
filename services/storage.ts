import AsyncStorage from '@react-native-async-storage/async-storage';
import { DailyLog, MacroGoals } from '@/types';

const GOALS_KEY = 'macro_goals';
const LOG_PREFIX = 'daily_log_';

export function getTodayKey(): string {
  return new Date().toISOString().split('T')[0];
}

export async function saveGoals(goals: MacroGoals): Promise<void> {
  await AsyncStorage.setItem(GOALS_KEY, JSON.stringify(goals));
}

export async function loadGoals(): Promise<MacroGoals | null> {
  const data = await AsyncStorage.getItem(GOALS_KEY);
  return data ? JSON.parse(data) : null;
}

export async function saveDailyLog(log: DailyLog): Promise<void> {
  await AsyncStorage.setItem(LOG_PREFIX + log.date, JSON.stringify(log));
}

export async function loadDailyLog(date: string): Promise<DailyLog | null> {
  const data = await AsyncStorage.getItem(LOG_PREFIX + date);
  return data ? JSON.parse(data) : null;
}
