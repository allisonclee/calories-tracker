import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Alert, LayoutAnimation, Platform, UIManager } from 'react-native';
import FontAwesome from '@expo/vector-icons/FontAwesome';
import { MealEntry } from '@/types';
import { BP } from '@/constants/Colors';

if (Platform.OS === 'android' && UIManager.setLayoutAnimationEnabledExperimental) {
  UIManager.setLayoutAnimationEnabledExperimental(true);
}

interface MealCardProps {
  entry: MealEntry;
  onRemove: (id: string) => void;
}

export function MealCard({ entry, onRemove }: MealCardProps) {
  const [expanded, setExpanded] = useState(false);
  const cal = Math.round(entry.foodItem.nutrition.calories * entry.servings);
  const hasItems = entry.foodItem.items && entry.foodItem.items.length > 0;

  const handleRemove = () => {
    Alert.alert('Remove Entry', `Remove ${entry.foodItem.name}?`, [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Remove', style: 'destructive', onPress: () => onRemove(entry.id) },
    ]);
  };

  const handleToggle = () => {
    if (hasItems) {
      LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
      setExpanded(!expanded);
    }
  };

  return (
    <View style={styles.cardWrapper}>
      <TouchableOpacity
        style={[styles.card, expanded && hasItems && styles.cardExpanded]}
        onPress={handleToggle}
        onLongPress={handleRemove}
        activeOpacity={hasItems ? 0.7 : 0.9}
      >
        <View style={styles.topRow}>
          <View style={styles.nameRow}>
            <Text style={styles.name} numberOfLines={1}>
              {entry.foodItem.name}
            </Text>
            {entry.foodItem.source === 'ai' && (
              <View style={styles.aiBadge}>
                <Text style={styles.aiBadgeText}>AI</Text>
              </View>
            )}
          </View>
          <Text style={styles.calText}>
            {cal} <Text style={styles.calUnit}>cal</Text>
          </Text>
        </View>

        <View style={styles.bottomRow}>
          <View style={styles.macroChips}>
            <Text style={[styles.macroChip, { color: BP.protein }]}>
              P {Math.round(entry.foodItem.nutrition.protein * entry.servings)}g
            </Text>
            <Text style={styles.macroDot}>{'\u00B7'}</Text>
            <Text style={[styles.macroChip, { color: BP.carbs }]}>
              C {Math.round(entry.foodItem.nutrition.carbs * entry.servings)}g
            </Text>
            <Text style={styles.macroDot}>{'\u00B7'}</Text>
            <Text style={[styles.macroChip, { color: BP.fat }]}>
              F {Math.round(entry.foodItem.nutrition.fat * entry.servings)}g
            </Text>
          </View>
          {hasItems && (
            <View style={styles.expandHint}>
              <Text style={styles.expandText}>{entry.foodItem.items!.length} items</Text>
              <FontAwesome
                name={expanded ? 'angle-up' : 'angle-down'}
                size={14}
                color={BP.pink}
              />
            </View>
          )}
        </View>
      </TouchableOpacity>

      {expanded && hasItems && (
        <View style={styles.subItems}>
          {entry.foodItem.items!.map((item, idx) => (
            <View
              key={idx}
              style={[
                styles.subItem,
                idx === entry.foodItem.items!.length - 1 && { borderBottomWidth: 0 },
              ]}
            >
              <View style={styles.subDot} />
              <View style={styles.subInfo}>
                <Text style={styles.subName}>{item.name}</Text>
                <Text style={styles.subGrams}>{item.grams}g</Text>
              </View>
              <View style={styles.subRight}>
                <Text style={styles.subCal}>{item.nutrition.calories} cal</Text>
                <Text style={styles.subMacros}>
                  P:{item.nutrition.protein}g  C:{item.nutrition.carbs}g  F:{item.nutrition.fat}g
                </Text>
              </View>
            </View>
          ))}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  cardWrapper: {
    marginHorizontal: 16,
    marginVertical: 3,
  },
  card: {
    backgroundColor: BP.darkCard,
    padding: 14,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: BP.border,
  },
  cardExpanded: {
    borderBottomLeftRadius: 0,
    borderBottomRightRadius: 0,
    borderBottomWidth: 0,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 6,
  },
  nameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    marginRight: 8,
    gap: 6,
  },
  name: {
    fontSize: 15,
    fontWeight: '600',
    color: BP.textPrimary,
    flexShrink: 1,
  },
  aiBadge: {
    backgroundColor: '#7C4DFF20',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  aiBadgeText: {
    fontSize: 9,
    fontWeight: '800',
    color: '#B388FF',
    letterSpacing: 0.5,
  },
  calText: {
    fontSize: 16,
    fontWeight: '800',
    color: BP.pink,
  },
  calUnit: {
    fontSize: 11,
    fontWeight: '500',
    color: BP.textMuted,
  },
  bottomRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  macroChips: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  macroChip: {
    fontSize: 11,
    fontWeight: '700',
  },
  macroDot: {
    color: BP.textMuted,
    fontSize: 14,
  },
  expandHint: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  expandText: {
    fontSize: 11,
    color: BP.textMuted,
    fontWeight: '500',
  },

  // Sub-items
  subItems: {
    backgroundColor: BP.darkCardAlt,
    borderBottomLeftRadius: 14,
    borderBottomRightRadius: 14,
    paddingHorizontal: 14,
    paddingTop: 4,
    paddingBottom: 6,
    borderWidth: 1,
    borderTopWidth: 0,
    borderColor: BP.border,
  },
  subItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 9,
    borderBottomWidth: 1,
    borderBottomColor: BP.border,
  },
  subDot: {
    width: 5,
    height: 5,
    borderRadius: 3,
    backgroundColor: BP.pink,
    marginRight: 10,
  },
  subInfo: {
    flex: 1,
  },
  subName: {
    fontSize: 13,
    fontWeight: '500',
    color: BP.textPrimary,
  },
  subGrams: {
    fontSize: 11,
    color: BP.pink,
    fontWeight: '600',
  },
  subRight: {
    alignItems: 'flex-end',
  },
  subCal: {
    fontSize: 12,
    fontWeight: '600',
    color: BP.rose,
  },
  subMacros: {
    fontSize: 9,
    color: BP.textMuted,
    marginTop: 1,
  },
});
