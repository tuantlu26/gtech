import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/**
 * Calculate trip duration between departure and arrival times
 * @param departureTime Time in HH:mm:ss format
 * @param arrivalTime Time in HH:mm:ss format
 * @returns Object with formatted duration and whether it crosses to next day
 */
export function calculateTripDuration(
  departureTime: string,
  arrivalTime: string
): { duration: string; isNextDay: boolean } {
  // Parse time strings to get hours and minutes
  const parseTime = (timeStr: string) => {
    const [hours, minutes] = timeStr.split(":").map(Number);
    return { hours, minutes };
  };

  const departure = parseTime(departureTime);
  const arrival = parseTime(arrivalTime);

  // Calculate total minutes from start of day
  const departureMinutes = departure.hours * 60 + departure.minutes;
  let arrivalMinutes = arrival.hours * 60 + arrival.minutes;

  // If arrival time is earlier than departure time, it means next day
  let isNextDay = false;
  if (arrivalMinutes <= departureMinutes) {
    arrivalMinutes += 24 * 60; // Add 24 hours worth of minutes
    isNextDay = true;
  }

  // Calculate duration in minutes
  const durationMinutes = arrivalMinutes - departureMinutes;

  // Convert to hours and minutes
  const hours = Math.floor(durationMinutes / 60);
  const minutes = durationMinutes % 60;

  // Format duration string
  let duration = "";
  if (hours > 0) {
    duration += `${hours}h`;
  }
  if (minutes > 0) {
    if (hours > 0) duration += " ";
    duration += `${minutes}m`;
  }

  return { duration, isNextDay };
}

/**
 * Calculate the actual arrival date when trip crosses to next day
 * @param departureDate Date in YYYY-MM-DD format
 * @param departureTime Time in HH:mm:ss format
 * @param arrivalTime Time in HH:mm:ss format
 * @returns Formatted arrival date string
 */
export function calculateArrivalDate(
  departureDate: string,
  departureTime: string,
  arrivalTime: string
): string {
  const { isNextDay } = calculateTripDuration(departureTime, arrivalTime);

  if (!isNextDay) {
    return departureDate;
  }

  // Parse departure date and add one day
  const date = new Date(departureDate + "T00:00:00");
  date.setDate(date.getDate() + 1);

  // Format as YYYY-MM-DD
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

/**
 * Format date from YYYY-MM-DD to DD/MM/YYYY
 * @param dateStr Date string in YYYY-MM-DD format
 * @returns Formatted date string in DD/MM/YYYY format
 */
export function formatDisplayDate(dateStr: string): string {
  const [year, month, day] = dateStr.split("-");
  return `${day}/${month}/${year}`;
}

export const convertTimeToDisplay = (time: string) => {
  const [hours, minutes] = time.split(":").map(Number);
  return `${String(hours).padStart(2, "0")}:${String(minutes).padStart(2, "0")}`;
};

// Re-export utility functions
export * from "./phoneUtils";
export * from "./qrUtils";
