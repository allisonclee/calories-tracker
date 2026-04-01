import { USDAFood, FoodItem } from '@/types';

const USDA_BASE = 'https://api.nal.usda.gov/fdc/v1';
const API_KEY = 'DEMO_KEY'; // Free USDA API key - works for low volume

export async function searchFood(query: string): Promise<FoodItem[]> {
  const res = await fetch(
    `${USDA_BASE}/foods/search?query=${encodeURIComponent(query)}&pageSize=20&api_key=${API_KEY}`
  );
  const data = await res.json();

  if (!data.foods) return [];

  return data.foods.map((food: USDAFood) => {
    const calories = getNutrient(food, 'Energy') || 0;
    const protein = getNutrient(food, 'Protein') || 0;
    const carbs = getNutrient(food, 'Carbohydrate, by difference') || 0;
    const fat = getNutrient(food, 'Total lipid (fat)') || 0;

    const servingSize = food.servingSize
      ? `${food.servingSize}${food.servingSizeUnit || 'g'}`
      : '100g';

    return {
      id: `usda_${food.fdcId}`,
      name: food.description,
      servingSize,
      nutrition: { calories, protein, carbs, fat },
      source: 'search' as const,
    };
  });
}

function getNutrient(food: USDAFood, name: string): number {
  const nutrient = food.foodNutrients.find((n) =>
    n.nutrientName.toLowerCase().includes(name.toLowerCase())
  );
  return nutrient ? Math.round(nutrient.value) : 0;
}
