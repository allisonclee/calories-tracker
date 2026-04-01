import { NutritionInfo, FoodSubItem } from '@/types';
import { getApiKey } from './apikey';

export interface AIFoodResult {
  name: string;
  servingSize: string;
  nutrition: NutritionInfo;
  items: FoodSubItem[];
}

export async function analyzeFoodPhoto(base64Image: string): Promise<AIFoodResult | null> {
  const apiKey = await getApiKey();
  if (!apiKey) {
    throw new Error('No API key set. Go to Goals tab to enter your Claude API key.');
  }

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 30000);

  try {
    const response = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': apiKey,
        'anthropic-version': '2023-06-01',
      },
      signal: controller.signal,
      body: JSON.stringify({
        model: 'claude-haiku-4-5-20251001',
        max_tokens: 1024,
        messages: [
          {
            role: 'user',
            content: [
              {
                type: 'image',
                source: {
                  type: 'base64',
                  media_type: 'image/jpeg',
                  data: base64Image,
                },
              },
              {
                type: 'text',
                text: `Analyze this food photo. Identify each individual food item and estimate the weight in grams and nutritional content of each.

Respond ONLY with valid JSON in this exact format (no markdown, no explanation):
{
  "name": "overall meal name (e.g. Chicken Lunch Box, Breakfast Plate)",
  "servingSize": "1 plate",
  "items": [
    {
      "name": "item name (e.g. Grilled Chicken Breast)",
      "grams": 150,
      "nutrition": { "calories": 248, "protein": 46, "carbs": 0, "fat": 5 }
    }
  ],
  "nutrition": {
    "calories": 0,
    "protein": 0,
    "carbs": 0,
    "fat": 0
  }
}

Rules:
- List EVERY visible food item separately in "items"
- Estimate realistic grams for each item
- The top-level "nutrition" must be the SUM of all items
- Protein, carbs, and fat in grams
- If there's only one food item, still put it in the items array`,
              },
            ],
          },
        ],
      }),
    });

    const data = await response.json();

    if (data.error) {
      throw new Error(data.error.message || 'Failed to analyze image');
    }

    const text = data.content?.[0]?.text;
    if (!text) {
      throw new Error('No response from AI');
    }

    let parsed: any;
    try {
      parsed = JSON.parse(text);
    } catch {
      const match = text.match(/\{[\s\S]*\}/);
      if (match) {
        parsed = JSON.parse(match[0]);
      } else {
        throw new Error('Could not parse AI response');
      }
    }

    // Normalize items array
    const items: FoodSubItem[] = Array.isArray(parsed.items)
      ? parsed.items.map((item: any) => ({
          name: item.name || 'Unknown item',
          grams: Number(item.grams) || 0,
          nutrition: {
            calories: Number(item.nutrition?.calories) || 0,
            protein: Number(item.nutrition?.protein) || 0,
            carbs: Number(item.nutrition?.carbs) || 0,
            fat: Number(item.nutrition?.fat) || 0,
          },
        }))
      : [];

    // If no top-level nutrition, sum from items
    const totalNutrition: NutritionInfo =
      parsed.nutrition && parsed.nutrition.calories
        ? {
            calories: Number(parsed.nutrition.calories) || 0,
            protein: Number(parsed.nutrition.protein) || 0,
            carbs: Number(parsed.nutrition.carbs) || 0,
            fat: Number(parsed.nutrition.fat) || 0,
          }
        : items.reduce(
            (acc, item) => ({
              calories: acc.calories + item.nutrition.calories,
              protein: acc.protein + item.nutrition.protein,
              carbs: acc.carbs + item.nutrition.carbs,
              fat: acc.fat + item.nutrition.fat,
            }),
            { calories: 0, protein: 0, carbs: 0, fat: 0 }
          );

    return {
      name: parsed.name || 'Meal',
      servingSize: parsed.servingSize || '1 serving',
      nutrition: totalNutrition,
      items,
    };
  } catch (err: any) {
    if (err.name === 'AbortError') {
      throw new Error('Request timed out. Try a smaller photo or check your connection.');
    }
    throw err;
  } finally {
    clearTimeout(timeout);
  }
}
