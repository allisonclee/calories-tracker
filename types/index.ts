export interface NutritionInfo {
  calories: number;
  protein: number; // grams
  carbs: number; // grams
  fat: number; // grams
}

export interface FoodSubItem {
  name: string;
  grams: number;
  nutrition: NutritionInfo;
}

export interface FoodItem {
  id: string;
  name: string;
  servingSize: string; // e.g. "1 cup", "100g"
  nutrition: NutritionInfo;
  source: 'manual' | 'search' | 'ai';
  items?: FoodSubItem[]; // breakdown for composite meals (AI)
}

export interface MealEntry {
  id: string;
  foodItem: FoodItem;
  servings: number;
  mealType: 'breakfast' | 'lunch' | 'dinner' | 'snack';
  timestamp: number;
}

export interface DailyLog {
  date: string; // YYYY-MM-DD
  entries: MealEntry[];
}

export interface MacroGoals {
  calories: number;
  protein: number; // grams
  carbs: number; // grams
  fat: number; // grams
}

export interface USDAFood {
  fdcId: number;
  description: string;
  foodNutrients: {
    nutrientName: string;
    value: number;
    unitName: string;
  }[];
  servingSize?: number;
  servingSizeUnit?: string;
}
