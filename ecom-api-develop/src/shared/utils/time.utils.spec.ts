import { calculateArrivalTime, calculateDurationMinutes } from './time.utils';

describe('Time Utils', () => {
  describe('calculateArrivalTime', () => {
    it('should calculate arrival time correctly for same day', () => {
      const departureTime = '08:00:00';
      const durationMinutes = 90;
      const result = calculateArrivalTime(departureTime, durationMinutes);
      expect(result).toBe('09:30:00');
    });

    it('should calculate arrival time correctly for next day', () => {
      const departureTime = '23:30:00';
      const durationMinutes = 60;
      const result = calculateArrivalTime(departureTime, durationMinutes);
      expect(result).toBe('00:30:00');
    });

    it('should handle zero duration', () => {
      const departureTime = '10:15:30';
      const durationMinutes = 0;
      const result = calculateArrivalTime(departureTime, durationMinutes);
      expect(result).toBe('10:15:30');
    });

    it('should throw error for invalid departure time', () => {
      expect(() => calculateArrivalTime('invalid', 60)).toThrow(
        'Invalid departure time format. Expected HH:mm:ss',
      );
    });

    it('should throw error for negative duration', () => {
      expect(() => calculateArrivalTime('10:00:00', -30)).toThrow(
        'Invalid departure time or duration',
      );
    });
  });

  describe('calculateDurationMinutes', () => {
    it('should calculate duration correctly for same day', () => {
      const departureTime = '08:00:00';
      const arrivalTime = '09:30:00';
      const result = calculateDurationMinutes(departureTime, arrivalTime);
      expect(result).toBe(90);
    });

    it('should calculate duration correctly for next day arrival', () => {
      const departureTime = '23:30:00';
      const arrivalTime = '01:30:00';
      const result = calculateDurationMinutes(departureTime, arrivalTime);
      expect(result).toBe(120);
    });

    it('should handle same time (zero duration)', () => {
      const departureTime = '10:15:30';
      const arrivalTime = '10:15:30';
      const result = calculateDurationMinutes(departureTime, arrivalTime);
      expect(result).toBe(0);
    });

    it('should throw error for invalid departure time', () => {
      expect(() => calculateDurationMinutes('invalid', '10:00:00')).toThrow(
        'Invalid time format. Expected HH:mm:ss',
      );
    });

    it('should throw error for invalid arrival time', () => {
      expect(() => calculateDurationMinutes('10:00:00', 'invalid')).toThrow(
        'Invalid time format. Expected HH:mm:ss',
      );
    });
  });
});
