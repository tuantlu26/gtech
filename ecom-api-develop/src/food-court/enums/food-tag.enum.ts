export enum FoodTag {
  DRINK = 'drink',
  FOOD = 'food',
  TOPPINGS = 'toppings',
}

export const FOOD_TAG_LABELS = {
  [FoodTag.DRINK]: 'Drinks & Beverages',
  [FoodTag.FOOD]: 'Food & Meals',
  [FoodTag.TOPPINGS]: 'Toppings & Extras',
} as const;

export const FOOD_TAG_COLORS = {
  [FoodTag.DRINK]: '#2196F3',
  [FoodTag.FOOD]: '#FF5722',
  [FoodTag.TOPPINGS]: '#4CAF50',
} as const;

export const FOOD_TAG_ICONS = {
  [FoodTag.DRINK]: '🥤',
  [FoodTag.FOOD]: '🍽️',
  [FoodTag.TOPPINGS]: '🧂',
} as const;
