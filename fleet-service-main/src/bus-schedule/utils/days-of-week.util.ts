/**
 * Days of week constants and utilities
 */

export enum DayOfWeek {
  SUNDAY = 0,
  MONDAY = 1,
  TUESDAY = 2,
  WEDNESDAY = 3,
  THURSDAY = 4,
  FRIDAY = 5,
  SATURDAY = 6,
}

export const DAY_NAMES = {
  [DayOfWeek.SUNDAY]: 'Sunday',
  [DayOfWeek.MONDAY]: 'Monday',
  [DayOfWeek.TUESDAY]: 'Tuesday',
  [DayOfWeek.WEDNESDAY]: 'Wednesday',
  [DayOfWeek.THURSDAY]: 'Thursday',
  [DayOfWeek.FRIDAY]: 'Friday',
  [DayOfWeek.SATURDAY]: 'Saturday',
} as const;

export const COMMON_DAY_COMBINATIONS = {
  WHOLE_WEEK: [0, 1, 2, 3, 4, 5, 6], // All days
  WEEKDAYS: [1, 2, 3, 4, 5], // Monday to Friday
  WEEKENDS: [0, 6], // Sunday and Saturday
  MONDAY_TO_SATURDAY: [1, 2, 3, 4, 5, 6], // Monday to Saturday
} as const;

/**
 * Validates if all days in the array are valid (0-6)
 */
export function validateDaysOfWeek(days: number[]): boolean {
  return days.every((day) => day >= 0 && day <= 6);
}

/**
 * Removes duplicate days and sorts the array
 */
export function normalizeDaysOfWeek(days: number[]): number[] {
  return [...new Set(days)].sort();
}

/**
 * Converts days array to human-readable string
 */
export function formatDaysOfWeek(days: number[]): string {
  if (days.length === 0) return 'No days selected';
  if (days.length === 7) return 'Every day';

  const normalizedDays = normalizeDaysOfWeek(days);
  return normalizedDays.map((day) => DAY_NAMES[day]).join(', ');
}

/**
 * Checks if a specific day is included in the days array
 */
export function includesDay(days: number[], targetDay: number): boolean {
  return days.includes(targetDay);
}

/**
 * Gets the next occurrence of any of the specified days from a given date
 */
export function getNextOccurrence(
  days: number[],
  fromDate: Date = new Date(),
): Date {
  const normalizedDays = normalizeDaysOfWeek(days);
  const currentDay = fromDate.getDay();

  // Find the next occurrence
  for (let i = 0; i < 7; i++) {
    const checkDay = (currentDay + i) % 7;
    if (normalizedDays.includes(checkDay)) {
      const nextDate = new Date(fromDate);
      nextDate.setDate(fromDate.getDate() + i);
      return nextDate;
    }
  }

  // Fallback (should never reach here if days array is not empty)
  return fromDate;
}
