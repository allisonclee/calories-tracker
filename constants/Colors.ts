// BLACKPINK inspired theme
export const BP = {
  // Core
  black: '#0A0A0A',
  darkCard: '#1A1A1E',
  darkCardAlt: '#222228',
  surface: '#111114',

  // Pink spectrum
  pink: '#FF2D78',
  pinkLight: '#FF5A9E',
  pinkSoft: '#FF2D7815',
  pinkGlow: '#FF2D7840',
  hotPink: '#FF006E',
  rose: '#FF85AB',

  // Text
  white: '#FFFFFF',
  textPrimary: '#F5F5F7',
  textSecondary: '#8E8E93',
  textMuted: '#48484A',

  // Macros
  protein: '#00D4AA',
  carbs: '#FFD60A',
  fat: '#FF6AC1',
  calories: '#FF2D78',

  // Utility
  danger: '#FF453A',
  success: '#30D158',
  border: '#2C2C2E',
};

const tintColorLight = BP.pink;
const tintColorDark = BP.pink;

export default {
  light: {
    text: BP.textPrimary,
    secondaryText: BP.textSecondary,
    background: BP.black,
    card: BP.darkCard,
    tint: tintColorLight,
    tabIconDefault: BP.textMuted,
    tabIconSelected: tintColorLight,
    border: BP.border,
    caloriesColor: BP.calories,
    proteinColor: BP.protein,
    carbsColor: BP.carbs,
    fatColor: BP.fat,
    danger: BP.danger,
  },
  dark: {
    text: BP.textPrimary,
    secondaryText: BP.textSecondary,
    background: BP.black,
    card: BP.darkCard,
    tint: tintColorDark,
    tabIconDefault: BP.textMuted,
    tabIconSelected: tintColorDark,
    border: BP.border,
    caloriesColor: BP.calories,
    proteinColor: BP.protein,
    carbsColor: BP.carbs,
    fatColor: BP.fat,
    danger: BP.danger,
  },
};
