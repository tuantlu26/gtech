/**
 * Utility functions for time calculations
 */

/**
 * Calculate arrival time from departure time and duration in minutes
 * @param departureTime - Departure time in HH:mm:ss format
 * @param durationMinutes - Duration in minutes
 * @returns Arrival time in HH:mm:ss format
 */
export function calculateArrivalTime(
  departureTime: string,
  durationMinutes: number,
): string {
  if (!departureTime || durationMinutes < 0) {
    throw new Error('Invalid departure time or duration');
  }

  // Parse departure time
  const [hours, minutes, seconds] = departureTime.split(':').map(Number);

  if (isNaN(hours) || isNaN(minutes) || isNaN(seconds)) {
    throw new Error('Invalid departure time format. Expected HH:mm:ss');
  }

  // Create a date object for calculation (using today's date as base)
  const departureDate = new Date();
  departureDate.setHours(hours, minutes, seconds, 0);

  // Add duration in minutes
  const arrivalDate = new Date(
    departureDate.getTime() + durationMinutes * 60000,
  );

  // Format back to HH:mm:ss
  const arrivalHours = arrivalDate.getHours().toString().padStart(2, '0');
  const arrivalMinutes = arrivalDate.getMinutes().toString().padStart(2, '0');
  const arrivalSeconds = arrivalDate.getSeconds().toString().padStart(2, '0');

  return `${arrivalHours}:${arrivalMinutes}:${arrivalSeconds}`;
}

/**
 * Calculate duration in minutes between two times
 * @param departureTime - Departure time in HH:mm:ss format
 * @param arrivalTime - Arrival time in HH:mm:ss format
 * @returns Duration in minutes
 */
export function calculateDurationMinutes(
  departureTime: string,
  arrivalTime: string,
): number {
  if (!departureTime || !arrivalTime) {
    throw new Error('Invalid departure time or arrival time');
  }

  // Parse times
  const [depHours, depMinutes, depSeconds] = departureTime
    .split(':')
    .map(Number);
  const [arrHours, arrMinutes, arrSeconds] = arrivalTime.split(':').map(Number);

  if (
    isNaN(depHours) ||
    isNaN(depMinutes) ||
    isNaN(depSeconds) ||
    isNaN(arrHours) ||
    isNaN(arrMinutes) ||
    isNaN(arrSeconds)
  ) {
    throw new Error('Invalid time format. Expected HH:mm:ss');
  }

  // Create date objects for calculation
  const departureDate = new Date();
  departureDate.setHours(depHours, depMinutes, depSeconds, 0);

  const arrivalDate = new Date();
  arrivalDate.setHours(arrHours, arrMinutes, arrSeconds, 0);

  // Handle next day arrival
  if (arrivalDate < departureDate) {
    arrivalDate.setDate(arrivalDate.getDate() + 1);
  }

  // Calculate difference in minutes
  const diffMs = arrivalDate.getTime() - departureDate.getTime();
  return Math.round(diffMs / 60000);
}
