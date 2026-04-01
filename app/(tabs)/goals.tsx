import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  SafeAreaView,
  ScrollView,
  Alert,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import FontAwesome from '@expo/vector-icons/FontAwesome';
import { useStore } from '@/stores/useStore';
import { BP } from '@/constants/Colors';
import { getApiKey, setApiKey, clearApiKey } from '@/services/apikey';

export default function GoalsScreen() {
  const { goals, setGoals } = useStore();

  const [calories, setCalories] = useState(goals.calories.toString());
  const [protein, setProtein] = useState(goals.protein.toString());
  const [carbs, setCarbs] = useState(goals.carbs.toString());
  const [fat, setFat] = useState(goals.fat.toString());
  const [apiKeyInput, setApiKeyInput] = useState('');
  const [hasKey, setHasKey] = useState(false);
  const [showKey, setShowKey] = useState(false);

  useEffect(() => {
    setCalories(goals.calories.toString());
    setProtein(goals.protein.toString());
    setCarbs(goals.carbs.toString());
    setFat(goals.fat.toString());
  }, [goals]);

  useEffect(() => {
    getApiKey().then((key) => {
      setHasKey(!!key);
    });
  }, []);

  const handleSaveApiKey = async () => {
    const trimmed = apiKeyInput.trim();
    if (!trimmed) {
      Alert.alert('Error', 'Please enter an API key.');
      return;
    }
    await setApiKey(trimmed);
    setHasKey(true);
    setApiKeyInput('');
    setShowKey(false);
    Alert.alert('Saved!', 'API key stored securely on device.');
  };

  const handleClearApiKey = () => {
    Alert.alert('Remove API Key?', 'The AI photo feature will stop working until you enter a new key.', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Remove',
        style: 'destructive',
        onPress: async () => {
          await clearApiKey();
          setHasKey(false);
          setApiKeyInput('');
        },
      },
    ]);
  };

  const handleSave = () => {
    const newGoals = {
      calories: parseInt(calories) || 2000,
      protein: parseInt(protein) || 150,
      carbs: parseInt(carbs) || 200,
      fat: parseInt(fat) || 65,
    };
    setGoals(newGoals);
    Alert.alert('Saved!', 'Your goals have been updated.');
  };

  const proteinCal = (parseInt(protein) || 0) * 4;
  const carbsCal = (parseInt(carbs) || 0) * 4;
  const fatCal = (parseInt(fat) || 0) * 9;
  const macroCal = proteinCal + carbsCal + fatCal;
  const totalCal = parseInt(calories) || 0;

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={{ flex: 1 }}
      >
        <ScrollView showsVerticalScrollIndicator={false}>
          <View style={styles.header}>
            <Text style={styles.title}>Daily Goals</Text>
            <Text style={styles.subtitle}>Set your daily nutrition targets</Text>
          </View>

          {/* Calories Goal */}
          <View style={styles.card}>
            <View style={styles.cardHeader}>
              <View
                style={[styles.iconCircle, { backgroundColor: BP.calories + '20' }]}
              >
                <FontAwesome name="fire" size={18} color={BP.calories} />
              </View>
              <Text style={styles.cardTitle}>Calorie Target</Text>
            </View>
            <View style={styles.inputRow}>
              <TextInput
                style={styles.goalInput}
                value={calories}
                onChangeText={setCalories}
                keyboardType="numeric"
                placeholder="2000"
                placeholderTextColor={BP.textMuted}
              />
              <Text style={styles.unitText}>kcal / day</Text>
            </View>
          </View>

          {/* Macro Goals */}
          <View style={styles.card}>
            <Text style={styles.cardTitle}>Macro Goals</Text>

            <View style={styles.macroRow}>
              <View
                style={[styles.iconCircle, { backgroundColor: BP.protein + '20' }]}
              >
                <FontAwesome name="bolt" size={16} color={BP.protein} />
              </View>
              <Text style={styles.macroLabel}>Protein</Text>
              <TextInput
                style={styles.macroInput}
                value={protein}
                onChangeText={setProtein}
                keyboardType="numeric"
                placeholderTextColor={BP.textMuted}
              />
              <Text style={styles.macroUnit}>g</Text>
              <Text style={styles.macroCal}>{proteinCal} cal</Text>
            </View>

            <View style={styles.macroRow}>
              <View
                style={[styles.iconCircle, { backgroundColor: BP.carbs + '20' }]}
              >
                <FontAwesome name="leaf" size={16} color={BP.carbs} />
              </View>
              <Text style={styles.macroLabel}>Carbs</Text>
              <TextInput
                style={styles.macroInput}
                value={carbs}
                onChangeText={setCarbs}
                keyboardType="numeric"
                placeholderTextColor={BP.textMuted}
              />
              <Text style={styles.macroUnit}>g</Text>
              <Text style={styles.macroCal}>{carbsCal} cal</Text>
            </View>

            <View style={styles.macroRow}>
              <View
                style={[styles.iconCircle, { backgroundColor: BP.fat + '20' }]}
              >
                <FontAwesome name="tint" size={16} color={BP.fat} />
              </View>
              <Text style={styles.macroLabel}>Fat</Text>
              <TextInput
                style={styles.macroInput}
                value={fat}
                onChangeText={setFat}
                keyboardType="numeric"
                placeholderTextColor={BP.textMuted}
              />
              <Text style={styles.macroUnit}>g</Text>
              <Text style={styles.macroCal}>{fatCal} cal</Text>
            </View>

            {/* Macro Summary */}
            <View style={styles.macroSummary}>
              <Text style={styles.summaryText}>
                Macros total: {macroCal} cal
                {totalCal > 0 && macroCal !== totalCal && (
                  <Text style={{ color: Math.abs(macroCal - totalCal) > 100 ? '#e74c3c' : '#999' }}>
                    {' '}({macroCal > totalCal ? '+' : ''}{macroCal - totalCal} vs target)
                  </Text>
                )}
              </Text>
            </View>
          </View>

          {/* Quick Presets */}
          <View style={styles.card}>
            <Text style={styles.cardTitle}>Quick Presets</Text>
            <View style={styles.presetRow}>
              <TouchableOpacity
                style={styles.presetBtn}
                onPress={() => {
                  setCalories('1500');
                  setProtein('120');
                  setCarbs('150');
                  setFat('50');
                }}
              >
                <Text style={styles.presetTitle}>Cut</Text>
                <Text style={styles.presetDesc}>1500 cal</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.presetBtn}
                onPress={() => {
                  setCalories('2000');
                  setProtein('150');
                  setCarbs('200');
                  setFat('65');
                }}
              >
                <Text style={styles.presetTitle}>Maintain</Text>
                <Text style={styles.presetDesc}>2000 cal</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.presetBtn}
                onPress={() => {
                  setCalories('2500');
                  setProtein('180');
                  setCarbs('280');
                  setFat('80');
                }}
              >
                <Text style={styles.presetTitle}>Bulk</Text>
                <Text style={styles.presetDesc}>2500 cal</Text>
              </TouchableOpacity>
            </View>
          </View>

          <TouchableOpacity style={styles.saveButton} onPress={handleSave}>
            <FontAwesome name="check" size={18} color="#fff" />
            <Text style={styles.saveButtonText}>Save Goals</Text>
          </TouchableOpacity>

          {/* API Key */}
          <View style={[styles.card, { marginTop: 24 }]}>
            <View style={styles.cardHeader}>
              <View style={[styles.iconCircle, { backgroundColor: BP.pink + '20' }]}>
                <FontAwesome name="key" size={16} color={BP.pink} />
              </View>
              <Text style={styles.cardTitle}>Claude API Key</Text>
              {hasKey && (
                <View style={styles.keyBadge}>
                  <Text style={styles.keyBadgeText}>Active</Text>
                </View>
              )}
            </View>
            <Text style={styles.keyHint}>
              Required for AI photo analysis. Stored securely on this device.
            </Text>
            {hasKey && !showKey ? (
              <View style={styles.keyActions}>
                <TouchableOpacity
                  style={styles.keyActionBtn}
                  onPress={() => setShowKey(true)}
                >
                  <FontAwesome name="pencil" size={14} color={BP.pink} />
                  <Text style={styles.keyActionText}>Change</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[styles.keyActionBtn, { borderColor: '#e74c3c' }]}
                  onPress={handleClearApiKey}
                >
                  <FontAwesome name="trash" size={14} color="#e74c3c" />
                  <Text style={[styles.keyActionText, { color: '#e74c3c' }]}>Remove</Text>
                </TouchableOpacity>
              </View>
            ) : (
              <View>
                <TextInput
                  style={styles.keyInput}
                  value={apiKeyInput}
                  onChangeText={setApiKeyInput}
                  placeholder="sk-ant-api03-..."
                  placeholderTextColor={BP.textMuted}
                  autoCapitalize="none"
                  autoCorrect={false}
                  secureTextEntry
                />
                <View style={styles.keyActions}>
                  <TouchableOpacity style={styles.keySaveBtn} onPress={handleSaveApiKey}>
                    <Text style={styles.keySaveBtnText}>Save Key</Text>
                  </TouchableOpacity>
                  {showKey && (
                    <TouchableOpacity
                      style={styles.keyActionBtn}
                      onPress={() => { setShowKey(false); setApiKeyInput(''); }}
                    >
                      <Text style={styles.keyActionText}>Cancel</Text>
                    </TouchableOpacity>
                  )}
                </View>
              </View>
            )}
          </View>

          <View style={{ height: 40 }} />
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: BP.black },
  header: { padding: 20, paddingBottom: 8 },
  title: { fontSize: 28, fontWeight: '900', color: BP.pink, letterSpacing: 1 },
  subtitle: { fontSize: 14, color: BP.textMuted, marginTop: 4 },
  card: {
    backgroundColor: BP.darkCard, marginHorizontal: 16, marginVertical: 8,
    padding: 16, borderRadius: 16, borderWidth: 1, borderColor: BP.border,
  },
  cardHeader: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 12 },
  iconCircle: { width: 32, height: 32, borderRadius: 16, justifyContent: 'center', alignItems: 'center' },
  cardTitle: { fontSize: 17, fontWeight: '700', color: BP.textPrimary, marginBottom: 4 },
  inputRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  goalInput: { fontSize: 32, fontWeight: '800', color: BP.pink, flex: 1 },
  unitText: { fontSize: 14, color: BP.textSecondary },
  macroRow: {
    flexDirection: 'row', alignItems: 'center', gap: 10,
    paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: BP.border,
  },
  macroLabel: { flex: 1, fontSize: 15, fontWeight: '600', color: BP.textPrimary },
  macroInput: { fontSize: 18, fontWeight: '700', color: BP.textPrimary, width: 60, textAlign: 'right' },
  macroUnit: { fontSize: 14, color: BP.textMuted, width: 16 },
  macroCal: { fontSize: 12, color: BP.textSecondary, width: 50, textAlign: 'right' },
  macroSummary: { marginTop: 12, paddingTop: 8 },
  summaryText: { fontSize: 13, color: BP.textSecondary, textAlign: 'center' },
  presetRow: { flexDirection: 'row', gap: 10, marginTop: 8 },
  presetBtn: {
    flex: 1, backgroundColor: BP.darkCardAlt, borderRadius: 12,
    padding: 12, alignItems: 'center', borderWidth: 1, borderColor: BP.border,
  },
  presetTitle: { fontSize: 15, fontWeight: '700', color: BP.pink },
  presetDesc: { fontSize: 12, color: BP.textMuted, marginTop: 2 },
  saveButton: {
    backgroundColor: BP.pink, flexDirection: 'row',
    alignItems: 'center', justifyContent: 'center',
    padding: 16, marginHorizontal: 16, marginTop: 12, borderRadius: 14, gap: 10,
  },
  saveButtonText: { color: '#fff', fontSize: 17, fontWeight: '700' },
  keyHint: { fontSize: 13, color: BP.textMuted, marginBottom: 12 },
  keyBadge: {
    backgroundColor: '#2ecc7120', paddingHorizontal: 8, paddingVertical: 2,
    borderRadius: 8, marginLeft: 'auto',
  },
  keyBadgeText: { fontSize: 12, fontWeight: '600', color: '#2ecc71' },
  keyInput: {
    backgroundColor: BP.darkCardAlt, borderRadius: 10, padding: 12,
    fontSize: 14, color: BP.textPrimary, borderWidth: 1, borderColor: BP.border,
  },
  keyActions: { flexDirection: 'row', gap: 10, marginTop: 12 },
  keyActionBtn: {
    flexDirection: 'row', alignItems: 'center', gap: 6,
    paddingHorizontal: 14, paddingVertical: 8, borderRadius: 10,
    borderWidth: 1, borderColor: BP.border,
  },
  keyActionText: { fontSize: 14, fontWeight: '600', color: BP.pink },
  keySaveBtn: {
    backgroundColor: BP.pink, paddingHorizontal: 20, paddingVertical: 10,
    borderRadius: 10,
  },
  keySaveBtnText: { fontSize: 14, fontWeight: '700', color: '#fff' },
});
