import React, { useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  SafeAreaView,
  ActivityIndicator,
  TouchableOpacity,
} from 'react-native';
import FontAwesome from '@expo/vector-icons/FontAwesome';
import { LinearGradient } from 'expo-linear-gradient';
import { useFocusEffect } from '@react-navigation/native';
import { useStore } from '@/stores/useStore';
import { getTodayKey } from '@/services/storage';
import { ProgressRing } from '@/components/ProgressRing';
import { MealCard } from '@/components/MealCard';
import { BP } from '@/constants/Colors';
import { MealEntry } from '@/types';

function shiftDate(dateStr: string, days: number): string {
  const d = new Date(dateStr + 'T12:00:00');
  d.setDate(d.getDate() + days);
  return d.toISOString().split('T')[0];
}

function formatDateLabel(dateStr: string): string {
  const today = getTodayKey();
  if (dateStr === today) return 'Today';
  const yesterday = shiftDate(today, -1);
  if (dateStr === yesterday) return 'Yesterday';
  const d = new Date(dateStr + 'T12:00:00');
  return d.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
}

export default function TodayScreen() {
  const { todayLog, todayTotals, goals, isLoading, loadData, removeEntry, selectedDate, setSelectedDate } = useStore();
  const isToday = selectedDate === getTodayKey();

  useFocusEffect(
    useCallback(() => {
      loadData();
    }, [])
  );

  if (isLoading) {
    return (
      <View style={styles.loading}>
        <ActivityIndicator size="large" color={BP.pink} />
      </View>
    );
  }

  const mealTypes = ['breakfast', 'lunch', 'dinner', 'snack'] as const;
  const groupedEntries = mealTypes.reduce(
    (acc, type) => {
      acc[type] = todayLog.entries.filter((e) => e.mealType === type);
      return acc;
    },
    {} as Record<string, MealEntry[]>
  );

  const mealLabels = {
    breakfast: 'Breakfast',
    lunch: 'Lunch',
    dinner: 'Dinner',
    snack: 'Snacks',
  };

  const caloriesEaten = Math.round(todayTotals.calories);
  const caloriesGoal = goals.calories;
  const isOver = caloriesEaten > caloriesGoal;

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.appTitle}>CALO</Text>
        </View>

        {/* Date Navigation */}
        <View style={styles.dateNav}>
          <TouchableOpacity
            style={styles.dateArrow}
            onPress={() => setSelectedDate(shiftDate(selectedDate, -1))}
          >
            <FontAwesome name="chevron-left" size={16} color={BP.pink} />
          </TouchableOpacity>
          <TouchableOpacity onPress={() => !isToday && setSelectedDate(getTodayKey())}>
            <Text style={[styles.dateLabel, !isToday && styles.dateLabelPast]}>
              {formatDateLabel(selectedDate)}
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.dateArrow}
            onPress={() => setSelectedDate(shiftDate(selectedDate, 1))}
            disabled={isToday}
          >
            <FontAwesome name="chevron-right" size={16} color={isToday ? BP.textMuted : BP.pink} />
          </TouchableOpacity>
        </View>

        {/* Hero Card */}
        <LinearGradient
          colors={['#1F1F24', '#18181C', '#141418']}
          style={styles.heroCard}
        >

          {/* Calorie ring centered */}
          <View style={styles.calorieSection}>
            <ProgressRing
              current={caloriesEaten}
              goal={caloriesGoal}
              label=""
              color={BP.pink}
              size={150}
              strokeWidth={12}
              showRemaining
            />
            <View style={styles.calorieInfo}>
              <Text style={styles.eatenText}>
                <Text style={styles.eatenNum}>{caloriesEaten}</Text> eaten
              </Text>
              <Text style={styles.goalDivider}>/</Text>
              <Text style={styles.goalText}>{caloriesGoal} goal</Text>
            </View>
          </View>

          {/* Macro row */}
          <View style={styles.macroRow}>
            {[
              { label: 'Carbs', current: todayTotals.carbs, goal: goals.carbs, color: BP.carbs },
              { label: 'Protein', current: todayTotals.protein, goal: goals.protein, color: BP.protein },
              { label: 'Fat', current: todayTotals.fat, goal: goals.fat, color: BP.fat },
            ].map((macro) => (
              <View key={macro.label} style={styles.macroItem}>
                <ProgressRing
                  current={macro.current}
                  goal={macro.goal}
                  label=""
                  color={macro.color}
                  size={52}
                  strokeWidth={4}
                  unit="g"
                />
                <Text style={[styles.macroLabel, { color: macro.color }]}>{macro.label}</Text>
                <Text style={styles.macroGoalText}>
                  {Math.round(macro.current)}<Text style={styles.macroGoalMuted}>/{macro.goal}g</Text>
                </Text>
              </View>
            ))}
          </View>
        </LinearGradient>

        {/* Stats row */}
        <View style={styles.statsRow}>
          <View style={styles.statCard}>
            <Text style={styles.statNum}>{todayLog.entries.length}</Text>
            <Text style={styles.statLabel}>Items</Text>
          </View>
          <View style={styles.statCard}>
            <Text style={styles.statNum}>
              {mealTypes.filter((t) => groupedEntries[t].length > 0).length}
            </Text>
            <Text style={styles.statLabel}>Meals</Text>
          </View>
          <View style={styles.statCard}>
            <Text style={[styles.statNum, isOver && { color: BP.danger }]}>
              {isOver ? `+${caloriesEaten - caloriesGoal}` : caloriesGoal - caloriesEaten}
            </Text>
            <Text style={styles.statLabel}>{isOver ? 'Over' : 'Left'}</Text>
          </View>
        </View>

        {/* Meal sections */}
        {mealTypes.map((type) => {
          const entries = groupedEntries[type];
          if (entries.length === 0) return null;

          const mealCal = entries.reduce(
            (sum, e) => sum + e.foodItem.nutrition.calories * e.servings,
            0
          );

          return (
            <View key={type} style={styles.mealSection}>
              <View style={styles.mealHeaderRow}>
                <Text style={styles.mealHeader}>{mealLabels[type]}</Text>
                <View style={styles.mealCalPill}>
                  <Text style={styles.mealCalText}>{Math.round(mealCal)}</Text>
                </View>
              </View>
              {entries.map((entry) => (
                <MealCard key={entry.id} entry={entry} onRemove={isToday ? removeEntry : () => {}} />
              ))}
            </View>
          );
        })}

        {todayLog.entries.length === 0 && (
          <View style={styles.emptyState}>

            <Text style={styles.emptyText}>{isToday ? 'No meals yet' : 'No meals logged'}</Text>
            <Text style={styles.emptySubtext}>
              {isToday ? 'Tap Add Food to start tracking' : 'Nothing was tracked on this day'}
            </Text>
          </View>
        )}

        <View style={{ height: 30 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: BP.black,
  },
  loading: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: BP.black,
  },

  // Header
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 8,
    paddingBottom: 4,
  },
  appTitle: {
    fontSize: 24,
    fontWeight: '900',
    color: BP.pink,
    letterSpacing: 4,
  },
  dateNav: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 20,
    paddingBottom: 4,
    gap: 16,
  },
  dateArrow: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: BP.darkCard,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: BP.border,
  },
  dateLabel: {
    fontSize: 16,
    fontWeight: '700',
    color: BP.textPrimary,
  },
  dateLabelPast: {
    color: BP.pink,
  },

  // Hero
  heroCard: {
    marginHorizontal: 16,
    marginTop: 12,
    borderRadius: 24,
    paddingHorizontal: 20,
    paddingTop: 28,
    paddingBottom: 24,
    borderWidth: 1,
    borderColor: BP.border,
    overflow: 'hidden',
  },

  // Calorie section
  calorieSection: {
    alignItems: 'center',
    marginBottom: 24,
  },
  calorieInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 10,
    gap: 6,
  },
  eatenText: {
    fontSize: 13,
    color: BP.textSecondary,
  },
  eatenNum: {
    fontWeight: '700',
    color: BP.textPrimary,
  },
  goalDivider: {
    color: BP.textMuted,
    fontSize: 13,
  },
  goalText: {
    fontSize: 13,
    color: BP.textSecondary,
  },

  // Macros
  macroRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  macroItem: {
    alignItems: 'center',
    flex: 1,
  },
  macroLabel: {
    fontSize: 11,
    fontWeight: '800',
    marginTop: 6,
    letterSpacing: 0.5,
  },
  macroGoalText: {
    fontSize: 12,
    color: BP.textPrimary,
    fontWeight: '600',
    marginTop: 2,
  },
  macroGoalMuted: {
    color: BP.textMuted,
    fontWeight: '400',
    fontSize: 10,
  },

  // Stats
  statsRow: {
    flexDirection: 'row',
    marginHorizontal: 16,
    marginTop: 12,
    gap: 8,
  },
  statCard: {
    flex: 1,
    backgroundColor: BP.darkCard,
    borderRadius: 14,
    paddingVertical: 12,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: BP.border,
  },
  statNum: {
    fontSize: 20,
    fontWeight: '800',
    color: BP.textPrimary,
  },
  statLabel: {
    fontSize: 10,
    color: BP.textMuted,
    fontWeight: '600',
    marginTop: 2,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },

  // Meals
  mealSection: {
    marginTop: 20,
  },
  mealHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: 20,
    marginBottom: 8,
  },
  mealHeader: {
    fontSize: 15,
    fontWeight: '700',
    color: BP.textPrimary,
    flex: 1,
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  mealCalPill: {
    backgroundColor: BP.pinkSoft,
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: 8,
  },
  mealCalText: {
    fontSize: 12,
    fontWeight: '700',
    color: BP.pink,
  },

  // Empty
  emptyState: {
    alignItems: 'center',
    marginTop: 50,
    padding: 20,
  },
  emptyText: {
    fontSize: 18,
    fontWeight: '700',
    color: BP.textSecondary,
  },
  emptySubtext: {
    fontSize: 13,
    color: BP.textMuted,
    marginTop: 4,
  },
});
