import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  ScrollView,
  SafeAreaView,
  Alert,
  ActivityIndicator,
  Image,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import FontAwesome from '@expo/vector-icons/FontAwesome';
import * as ImagePicker from 'expo-image-picker';
import * as ImageManipulator from 'expo-image-manipulator';
import { useStore } from '@/stores/useStore';
import { searchFood } from '@/services/fooddb';
import { analyzeFoodPhoto } from '@/services/claude';
import { FoodItem, MealEntry } from '@/types';
import { BP } from '@/constants/Colors';

type MealType = 'breakfast' | 'lunch' | 'dinner' | 'snack';

export default function AddFoodScreen() {
  const { addEntry } = useStore();

  // Tab state
  const [activeTab, setActiveTab] = useState<'manual' | 'search' | 'photo'>('search');

  // Search state
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<FoodItem[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [selectedFood, setSelectedFood] = useState<FoodItem | null>(null);
  const [selectedGrams, setSelectedGrams] = useState('100');

  // Manual entry state
  const [manualName, setManualName] = useState('');
  const [manualServing, setManualServing] = useState('');
  const [manualCalories, setManualCalories] = useState('');
  const [manualProtein, setManualProtein] = useState('');
  const [manualCarbs, setManualCarbs] = useState('');
  const [manualFat, setManualFat] = useState('');

  // Photo state
  const [photoUri, setPhotoUri] = useState<string | null>(null);
  const [aiResult, setAiResult] = useState<FoodItem | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);

  // Shared
  const [selectedMeal, setSelectedMeal] = useState<MealType>('lunch');
  const [servings, setServings] = useState('1');

  const handleSearch = async () => {
    if (!searchQuery.trim()) return;
    setIsSearching(true);
    try {
      const results = await searchFood(searchQuery);
      setSearchResults(results);
    } catch (err) {
      Alert.alert('Error', 'Failed to search food database');
    } finally {
      setIsSearching(false);
    }
  };

  const addFoodEntry = (food: FoodItem) => {
    const entry: MealEntry = {
      id: Date.now().toString(),
      foodItem: food,
      servings: parseFloat(servings) || 1,
      mealType: selectedMeal,
      timestamp: Date.now(),
    };
    addEntry(entry);
    Alert.alert('Added!', `${food.name} added to ${selectedMeal}`);
    // Reset
    setSearchQuery('');
    setSearchResults([]);
    setManualName('');
    setManualServing('');
    setManualCalories('');
    setManualProtein('');
    setManualCarbs('');
    setManualFat('');
    setPhotoUri(null);
    setAiResult(null);
    setServings('1');
  };

  const handleManualAdd = () => {
    if (!manualName.trim()) {
      Alert.alert('Error', 'Please enter a food name');
      return;
    }
    const food: FoodItem = {
      id: `manual_${Date.now()}`,
      name: manualName,
      servingSize: manualServing || '1 serving',
      nutrition: {
        calories: parseFloat(manualCalories) || 0,
        protein: parseFloat(manualProtein) || 0,
        carbs: parseFloat(manualCarbs) || 0,
        fat: parseFloat(manualFat) || 0,
      },
      source: 'manual',
    };
    addFoodEntry(food);
  };

  const resizeAndGetBase64 = async (uri: string): Promise<string> => {
    const manipulated = await ImageManipulator.manipulateAsync(
      uri,
      [{ resize: { width: 800 } }],
      { compress: 0.5, format: ImageManipulator.SaveFormat.JPEG, base64: true }
    );
    return manipulated.base64!;
  };

  const handlePickPhoto = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('Permission needed', 'Please allow photo access to use this feature');
      return;
    }
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      quality: 0.7,
    });
    if (!result.canceled && result.assets[0]) {
      setPhotoUri(result.assets[0].uri);
      const base64 = await resizeAndGetBase64(result.assets[0].uri);
      analyzePhoto(base64);
    }
  };

  const handleTakePhoto = async () => {
    const { status } = await ImagePicker.requestCameraPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('Permission needed', 'Please allow camera access to use this feature');
      return;
    }
    const result = await ImagePicker.launchCameraAsync({
      quality: 0.7,
    });
    if (!result.canceled && result.assets[0]) {
      setPhotoUri(result.assets[0].uri);
      const base64 = await resizeAndGetBase64(result.assets[0].uri);
      analyzePhoto(base64);
    }
  };

  const analyzePhoto = async (base64: string) => {
    setIsAnalyzing(true);
    setAiResult(null);
    try {
      const result = await analyzeFoodPhoto(base64);
      if (result) {
        const food: FoodItem = {
          id: `ai_${Date.now()}`,
          name: result.name,
          servingSize: result.servingSize,
          nutrition: result.nutrition,
          source: 'ai',
          items: result.items,
        };
        setAiResult(food);
      }
    } catch (err: any) {
      Alert.alert('AI Error', err.message || 'Failed to analyze photo');
    } finally {
      setIsAnalyzing(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={{ flex: 1 }}
      >
        <ScrollView showsVerticalScrollIndicator={false}>
          {/* Meal Type Selector */}
          <View style={styles.mealSelector}>
            {(['breakfast', 'lunch', 'dinner', 'snack'] as MealType[]).map((type) => (
              <TouchableOpacity
                key={type}
                style={[styles.mealChip, selectedMeal === type && styles.mealChipActive]}
                onPress={() => setSelectedMeal(type)}
              >
                <Text
                  style={[
                    styles.mealChipText,
                    selectedMeal === type && styles.mealChipTextActive,
                  ]}
                >
                  {type.charAt(0).toUpperCase() + type.slice(1)}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          {/* Tab Switcher */}
          <View style={styles.tabBar}>
            {[
              { key: 'search', icon: 'search', label: 'Search' },
              { key: 'manual', icon: 'pencil', label: 'Manual' },
              { key: 'photo', icon: 'camera', label: 'AI Photo' },
            ].map((tab) => (
              <TouchableOpacity
                key={tab.key}
                style={[styles.tab, activeTab === tab.key && styles.tabActive]}
                onPress={() => setActiveTab(tab.key as any)}
              >
                <FontAwesome
                  name={tab.icon as any}
                  size={16}
                  color={activeTab === tab.key ? BP.pink : BP.textMuted}
                />
                <Text style={[styles.tabText, activeTab === tab.key && styles.tabTextActive]}>
                  {tab.label}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          {/* Search Tab */}
          {activeTab === 'search' && (
            <View style={styles.section}>
              <View style={styles.searchRow}>
                <TextInput
                  style={styles.searchInput}
                  placeholder="Search food (e.g. chicken breast, rice)"
                  placeholderTextColor={BP.textMuted}
                  value={searchQuery}
                  onChangeText={setSearchQuery}
                  onSubmitEditing={handleSearch}
                  returnKeyType="search"
                />
                <TouchableOpacity style={styles.searchBtn} onPress={handleSearch}>
                  <FontAwesome name="search" size={18} color="#fff" />
                </TouchableOpacity>
              </View>

              {isSearching && <ActivityIndicator style={{ marginTop: 20 }} color={BP.pink} />}

              {/* Selected food detail with grams input */}
              {selectedFood && (() => {
                const baseGrams = parseFloat(selectedFood.servingSize) || 100;
                const enteredGrams = parseFloat(selectedGrams) || 0;
                const multiplier = enteredGrams / baseGrams;

                return (
                  <View style={styles.selectedCard}>
                    <View style={styles.selectedHeader}>
                      <Text style={styles.selectedName}>{selectedFood.name}</Text>
                      <TouchableOpacity onPress={() => { setSelectedFood(null); setSelectedGrams('100'); }}>
                        <FontAwesome name="times" size={18} color="#999" />
                      </TouchableOpacity>
                    </View>
                    <Text style={styles.selectedServing}>
                      Nutrition data per {selectedFood.servingSize}
                    </Text>

                    <View style={styles.gramsRow}>
                      <Text style={styles.gramsLabel}>How much did you eat?</Text>
                      <View style={styles.gramsInputRow}>
                        <TextInput
                          style={styles.gramsInput}
                          value={selectedGrams}
                          onChangeText={setSelectedGrams}
                          keyboardType="numeric"
                          selectTextOnFocus
                        />
                        <Text style={styles.gramsUnit}>g</Text>
                      </View>
                    </View>

                    <View style={styles.quickGrams}>
                      {[50, 100, 150, 200, 250].map((g) => (
                        <TouchableOpacity
                          key={g}
                          style={[
                            styles.quickGramBtn,
                            selectedGrams === g.toString() && styles.quickGramBtnActive,
                          ]}
                          onPress={() => setSelectedGrams(g.toString())}
                        >
                          <Text
                            style={[
                              styles.quickGramText,
                              selectedGrams === g.toString() && styles.quickGramTextActive,
                            ]}
                          >
                            {g}g
                          </Text>
                        </TouchableOpacity>
                      ))}
                    </View>

                    <View style={styles.selectedMacros}>
                      <View style={styles.selectedMacro}>
                        <Text style={[styles.selectedMacroVal, { color: BP.calories }]}>
                          {Math.round(selectedFood.nutrition.calories * multiplier)}
                        </Text>
                        <Text style={styles.selectedMacroLabel}>cal</Text>
                      </View>
                      <View style={styles.selectedMacro}>
                        <Text style={[styles.selectedMacroVal, { color: BP.protein }]}>
                          {Math.round(selectedFood.nutrition.protein * multiplier)}g
                        </Text>
                        <Text style={styles.selectedMacroLabel}>protein</Text>
                      </View>
                      <View style={styles.selectedMacro}>
                        <Text style={[styles.selectedMacroVal, { color: BP.carbs }]}>
                          {Math.round(selectedFood.nutrition.carbs * multiplier)}g
                        </Text>
                        <Text style={styles.selectedMacroLabel}>carbs</Text>
                      </View>
                      <View style={styles.selectedMacro}>
                        <Text style={[styles.selectedMacroVal, { color: BP.fat }]}>
                          {Math.round(selectedFood.nutrition.fat * multiplier)}g
                        </Text>
                        <Text style={styles.selectedMacroLabel}>fat</Text>
                      </View>
                    </View>

                    <TouchableOpacity
                      style={styles.addButton}
                      onPress={() => {
                        const entry: MealEntry = {
                          id: Date.now().toString(),
                          foodItem: selectedFood,
                          servings: multiplier,
                          mealType: selectedMeal,
                          timestamp: Date.now(),
                        };
                        addEntry(entry);
                        Alert.alert('Added!', `${enteredGrams}g of ${selectedFood.name} added to ${selectedMeal}`);
                        setSelectedFood(null);
                        setSelectedGrams('100');
                        setSearchQuery('');
                        setSearchResults([]);
                      }}
                    >
                      <FontAwesome name="plus" size={16} color="#fff" />
                      <Text style={styles.addButtonText}>Add {enteredGrams}g to Log</Text>
                    </TouchableOpacity>
                  </View>
                );
              })()}

              {/* Search results list */}
              {!selectedFood && searchResults.map((food) => (
                <TouchableOpacity
                  key={food.id}
                  style={styles.resultCard}
                  onPress={() => {
                    setSelectedFood(food);
                    const baseG = parseFloat(food.servingSize) || 100;
                    setSelectedGrams(baseG.toString());
                  }}
                >
                  <View style={styles.resultInfo}>
                    <Text style={styles.resultName} numberOfLines={2}>
                      {food.name}
                    </Text>
                    <Text style={styles.resultServing}>{food.servingSize}</Text>
                  </View>
                  <View style={styles.resultNutrition}>
                    <Text style={styles.resultCal}>{food.nutrition.calories} cal</Text>
                    <Text style={styles.resultMacros}>
                      P:{food.nutrition.protein}g C:{food.nutrition.carbs}g F:{food.nutrition.fat}g
                    </Text>
                  </View>
                  <FontAwesome name="chevron-right" size={16} color="#ccc" />
                </TouchableOpacity>
              ))}
            </View>
          )}

          {/* Manual Entry Tab */}
          {activeTab === 'manual' && (
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Add Food Manually</Text>
              <TextInput
                style={styles.input}
                placeholder="Food name *"
                placeholderTextColor={BP.textMuted}
                value={manualName}
                onChangeText={setManualName}
              />
              <TextInput
                style={styles.input}
                placeholder="Serving size (e.g. 1 cup)"
                placeholderTextColor={BP.textMuted}
                value={manualServing}
                onChangeText={setManualServing}
              />
              <View style={styles.row}>
                <TextInput
                  style={[styles.input, styles.halfInput]}
                  placeholder="Calories"
                  placeholderTextColor={BP.textMuted}
                  value={manualCalories}
                  onChangeText={setManualCalories}
                  keyboardType="numeric"
                />
                <TextInput
                  style={[styles.input, styles.halfInput]}
                  placeholder="Protein (g)"
                  placeholderTextColor={BP.textMuted}
                  value={manualProtein}
                  onChangeText={setManualProtein}
                  keyboardType="numeric"
                />
              </View>
              <View style={styles.row}>
                <TextInput
                  style={[styles.input, styles.halfInput]}
                  placeholder="Carbs (g)"
                  placeholderTextColor={BP.textMuted}
                  value={manualCarbs}
                  onChangeText={setManualCarbs}
                  keyboardType="numeric"
                />
                <TextInput
                  style={[styles.input, styles.halfInput]}
                  placeholder="Fat (g)"
                  placeholderTextColor={BP.textMuted}
                  value={manualFat}
                  onChangeText={setManualFat}
                  keyboardType="numeric"
                />
              </View>
              <TouchableOpacity style={styles.addButton} onPress={handleManualAdd}>
                <FontAwesome name="plus" size={16} color="#fff" />
                <Text style={styles.addButtonText}>Add Food</Text>
              </TouchableOpacity>
            </View>
          )}

          {/* Photo Tab */}
          {activeTab === 'photo' && (
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>AI Food Analysis</Text>
              <Text style={styles.photoHint}>
                Take a photo or pick from gallery — AI will estimate the nutrition
              </Text>

              <View style={styles.photoButtons}>
                <TouchableOpacity style={styles.photoBtn} onPress={handleTakePhoto}>
                  <FontAwesome name="camera" size={24} color={BP.pink} />
                  <Text style={styles.photoBtnText}>Camera</Text>
                </TouchableOpacity>
                <TouchableOpacity style={styles.photoBtn} onPress={handlePickPhoto}>
                  <FontAwesome name="image" size={24} color={BP.pink} />
                  <Text style={styles.photoBtnText}>Gallery</Text>
                </TouchableOpacity>
              </View>

              {photoUri && (
                <Image source={{ uri: photoUri }} style={styles.photoPreview} />
              )}

              {isAnalyzing && (
                <View style={styles.analyzingBox}>
                  <ActivityIndicator color={BP.pink} />
                  <Text style={styles.analyzingText}>AI is analyzing your food...</Text>
                </View>
              )}

              {aiResult && (
                <View style={styles.aiResultCard}>
                  <Text style={styles.aiResultTitle}>AI Result</Text>
                  <Text style={styles.aiResultName}>{aiResult.name}</Text>

                  {/* Itemized breakdown */}
                  {aiResult.items && aiResult.items.length > 0 && (
                    <View style={styles.aiItemsList}>
                      {aiResult.items.map((item, idx) => (
                        <View key={idx} style={styles.aiItem}>
                          <View style={styles.aiItemLeft}>
                            <Text style={styles.aiItemName}>{item.name}</Text>
                            <Text style={styles.aiItemGrams}>{item.grams}g</Text>
                          </View>
                          <View style={styles.aiItemRight}>
                            <Text style={styles.aiItemCal}>{item.nutrition.calories} cal</Text>
                            <Text style={styles.aiItemMacros}>
                              P:{item.nutrition.protein}g  C:{item.nutrition.carbs}g  F:{item.nutrition.fat}g
                            </Text>
                          </View>
                        </View>
                      ))}
                    </View>
                  )}

                  {/* Total */}
                  <View style={styles.aiTotalRow}>
                    <Text style={styles.aiTotalLabel}>Total</Text>
                  </View>
                  <View style={styles.aiMacros}>
                    <View style={styles.aiMacro}>
                      <Text style={[styles.aiMacroValue, { color: BP.calories }]}>
                        {aiResult.nutrition.calories}
                      </Text>
                      <Text style={styles.aiMacroLabel}>cal</Text>
                    </View>
                    <View style={styles.aiMacro}>
                      <Text style={[styles.aiMacroValue, { color: BP.protein }]}>
                        {aiResult.nutrition.protein}g
                      </Text>
                      <Text style={styles.aiMacroLabel}>protein</Text>
                    </View>
                    <View style={styles.aiMacro}>
                      <Text style={[styles.aiMacroValue, { color: BP.carbs }]}>
                        {aiResult.nutrition.carbs}g
                      </Text>
                      <Text style={styles.aiMacroLabel}>carbs</Text>
                    </View>
                    <View style={styles.aiMacro}>
                      <Text style={[styles.aiMacroValue, { color: BP.fat }]}>
                        {aiResult.nutrition.fat}g
                      </Text>
                      <Text style={styles.aiMacroLabel}>fat</Text>
                    </View>
                  </View>
                  <TouchableOpacity
                    style={styles.addButton}
                    onPress={() => addFoodEntry(aiResult)}
                  >
                    <FontAwesome name="plus" size={16} color="#fff" />
                    <Text style={styles.addButtonText}>Add to Log</Text>
                  </TouchableOpacity>
                </View>
              )}
            </View>
          )}

          <View style={{ height: 40 }} />
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: BP.black },
  mealSelector: { flexDirection: 'row', padding: 16, paddingTop: 8, gap: 8 },
  mealChip: {
    flex: 1, paddingVertical: 8, borderRadius: 20,
    backgroundColor: BP.darkCard, alignItems: 'center',
    borderWidth: 1, borderColor: BP.border,
  },
  mealChipActive: { backgroundColor: BP.pink, borderColor: BP.pink },
  mealChipText: { fontSize: 12, fontWeight: '600', color: BP.textMuted },
  mealChipTextActive: { color: '#fff' },
  tabBar: {
    flexDirection: 'row', marginHorizontal: 16,
    backgroundColor: BP.darkCard, borderRadius: 12, padding: 4,
    borderWidth: 1, borderColor: BP.border,
  },
  tab: {
    flex: 1, flexDirection: 'row', alignItems: 'center',
    justifyContent: 'center', paddingVertical: 10, borderRadius: 10, gap: 6,
  },
  tabActive: { backgroundColor: BP.pinkSoft },
  tabText: { fontSize: 13, fontWeight: '600', color: BP.textMuted },
  tabTextActive: { color: BP.pink },
  section: { padding: 16 },
  sectionTitle: { fontSize: 18, fontWeight: '700', color: BP.textPrimary, marginBottom: 12 },
  searchRow: { flexDirection: 'row', gap: 8 },
  searchInput: {
    flex: 1, backgroundColor: BP.darkCard, borderRadius: 12,
    padding: 14, fontSize: 15, color: BP.textPrimary,
    borderWidth: 1, borderColor: BP.border,
  },
  searchBtn: {
    backgroundColor: BP.pink, borderRadius: 12,
    width: 48, justifyContent: 'center', alignItems: 'center',
  },
  resultCard: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: BP.darkCard, padding: 12,
    marginTop: 8, borderRadius: 12, gap: 10,
    borderWidth: 1, borderColor: BP.border,
  },
  resultInfo: { flex: 1 },
  resultName: { fontSize: 14, fontWeight: '600', color: BP.textPrimary },
  resultServing: { fontSize: 12, color: BP.textMuted, marginTop: 2 },
  resultNutrition: { alignItems: 'flex-end', marginRight: 8 },
  resultCal: { fontSize: 14, fontWeight: '700', color: BP.pink },
  resultMacros: { fontSize: 10, color: BP.textMuted, marginTop: 2 },
  input: {
    backgroundColor: BP.darkCard, borderRadius: 12,
    padding: 14, fontSize: 15, color: BP.textPrimary,
    borderWidth: 1, borderColor: BP.border, marginBottom: 10,
  },
  row: { flexDirection: 'row', gap: 10 },
  halfInput: { flex: 1 },
  addButton: {
    backgroundColor: BP.pink, flexDirection: 'row',
    alignItems: 'center', justifyContent: 'center',
    padding: 14, borderRadius: 12, gap: 8, marginTop: 8,
  },
  addButtonText: { color: '#fff', fontSize: 16, fontWeight: '700' },
  photoHint: { color: BP.textMuted, fontSize: 14, marginBottom: 16 },
  photoButtons: { flexDirection: 'row', gap: 12 },
  photoBtn: {
    flex: 1, backgroundColor: BP.darkCard, borderRadius: 12,
    padding: 20, alignItems: 'center', gap: 8,
    borderWidth: 1, borderColor: BP.pinkGlow, borderStyle: 'dashed',
  },
  photoBtnText: { fontSize: 14, fontWeight: '600', color: BP.pink },
  photoPreview: { width: '100%', height: 200, borderRadius: 12, marginTop: 16 },
  analyzingBox: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    gap: 10, marginTop: 16, padding: 16,
    backgroundColor: BP.darkCard, borderRadius: 12,
  },
  analyzingText: { color: BP.textSecondary, fontSize: 14 },
  aiResultCard: {
    backgroundColor: BP.darkCard, borderRadius: 12,
    padding: 16, marginTop: 16, borderWidth: 1, borderColor: BP.border,
  },
  aiResultTitle: {
    fontSize: 12, fontWeight: '600', color: BP.pink,
    textTransform: 'uppercase', letterSpacing: 1, marginBottom: 8,
  },
  aiResultName: { fontSize: 20, fontWeight: '700', color: BP.textPrimary },
  aiResultServing: { fontSize: 14, color: BP.textMuted, marginBottom: 12 },
  aiMacros: { flexDirection: 'row', justifyContent: 'space-around', marginBottom: 12 },
  aiMacro: { alignItems: 'center' },
  aiMacroValue: { fontSize: 18, fontWeight: '700' },
  aiMacroLabel: { fontSize: 11, color: BP.textMuted },
  aiItemsList: { marginTop: 12, gap: 2 },
  aiItem: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingVertical: 10, paddingHorizontal: 4,
    borderBottomWidth: 1, borderBottomColor: BP.border,
  },
  aiItemLeft: { flex: 1 },
  aiItemName: { fontSize: 14, fontWeight: '600', color: BP.textPrimary },
  aiItemGrams: { fontSize: 12, color: BP.pink, fontWeight: '600', marginTop: 2 },
  aiItemRight: { alignItems: 'flex-end' },
  aiItemCal: { fontSize: 14, fontWeight: '700', color: BP.pink },
  aiItemMacros: { fontSize: 10, color: BP.textMuted, marginTop: 2 },
  aiTotalRow: {
    marginTop: 12, marginBottom: 4,
    borderTopWidth: 2, borderTopColor: BP.border, paddingTop: 10,
  },
  aiTotalLabel: {
    fontSize: 14, fontWeight: '700', color: BP.textPrimary,
    textTransform: 'uppercase', letterSpacing: 0.5,
  },
  selectedCard: {
    backgroundColor: BP.darkCard, borderRadius: 12,
    padding: 16, marginTop: 12,
    borderWidth: 1, borderColor: BP.pink,
  },
  selectedHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  selectedName: { fontSize: 17, fontWeight: '700', color: BP.textPrimary, flex: 1, marginRight: 8 },
  selectedServing: { fontSize: 13, color: BP.textMuted, marginTop: 4, marginBottom: 12 },
  gramsRow: { marginBottom: 8 },
  gramsLabel: { fontSize: 14, fontWeight: '600', color: BP.textSecondary, marginBottom: 8 },
  gramsInputRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  gramsInput: {
    fontSize: 28, fontWeight: '800', color: BP.pink,
    borderBottomWidth: 2, borderBottomColor: BP.pink,
    paddingVertical: 4, width: 100, textAlign: 'center',
  },
  gramsUnit: { fontSize: 18, fontWeight: '600', color: BP.textMuted },
  quickGrams: { flexDirection: 'row', gap: 6, marginBottom: 14 },
  quickGramBtn: {
    paddingHorizontal: 12, paddingVertical: 6,
    borderRadius: 16, backgroundColor: BP.darkCardAlt,
  },
  quickGramBtnActive: { backgroundColor: BP.pink },
  quickGramText: { fontSize: 13, fontWeight: '600', color: BP.textMuted },
  quickGramTextActive: { color: '#fff' },
  selectedMacros: { flexDirection: 'row', justifyContent: 'space-around', marginBottom: 12 },
  selectedMacro: { alignItems: 'center' },
  selectedMacroVal: { fontSize: 16, fontWeight: '700' },
  selectedMacroLabel: { fontSize: 11, color: BP.textMuted },
});
