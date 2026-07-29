import {
  generateQrExpirationTime,
  isQrCodeExpired,
  getQrRemainingTime,
} from './qr-expiration.utils';

describe('QR Expiration Utils', () => {
  describe('generateQrExpirationTime', () => {
    it('should generate expiration time 2 minutes (120 seconds) from now', () => {
      const before = new Date();
      const expirationTime = generateQrExpirationTime();
      const after = new Date();

      const expectedMinTime = new Date(before.getTime() + 120 * 1000);
      const expectedMaxTime = new Date(after.getTime() + 120 * 1000);

      expect(expirationTime.getTime()).toBeGreaterThanOrEqual(
        expectedMinTime.getTime(),
      );
      expect(expirationTime.getTime()).toBeLessThanOrEqual(
        expectedMaxTime.getTime(),
      );
    });

    it('should generate different times for consecutive calls', async () => {
      const first = generateQrExpirationTime();
      // Small delay to ensure different timestamps
      await new Promise((resolve) => setTimeout(resolve, 1));
      const second = generateQrExpirationTime();

      expect(first.getTime()).not.toBe(second.getTime());
    });

    it('should generate time approximately 120 seconds from now', () => {
      const now = new Date();
      const expirationTime = generateQrExpirationTime();
      const diffMs = expirationTime.getTime() - now.getTime();
      const diffSeconds = diffMs / 1000;

      // Should be very close to 120 seconds (within 1 second tolerance)
      expect(diffSeconds).toBeGreaterThan(119);
      expect(diffSeconds).toBeLessThan(121);
    });
  });

  describe('isQrCodeExpired', () => {
    it('should return false for future expiration time', () => {
      const futureTime = new Date(Date.now() + 30 * 1000); // 30 seconds in future
      expect(isQrCodeExpired(futureTime)).toBe(false);
    });

    it('should return true for past expiration time', () => {
      const pastTime = new Date(Date.now() - 30 * 1000); // 30 seconds ago
      expect(isQrCodeExpired(pastTime)).toBe(true);
    });

    it('should return true for exact current time', () => {
      const currentTime = new Date();
      // Add small delay to ensure we're past the time
      setTimeout(() => {
        expect(isQrCodeExpired(currentTime)).toBe(true);
      }, 10);
    });

    it('should return false for undefined expiration time (backwards compatibility)', () => {
      expect(isQrCodeExpired(undefined)).toBe(false);
    });

    it('should return false for null expiration time', () => {
      expect(isQrCodeExpired(null as any)).toBe(false);
    });

    it('should handle edge case - time very close to expiration', () => {
      const almostExpired = new Date(Date.now() + 100); // 100ms in future
      expect(isQrCodeExpired(almostExpired)).toBe(false);

      // Wait for it to expire
      setTimeout(() => {
        expect(isQrCodeExpired(almostExpired)).toBe(true);
      }, 200);
    });
  });

  describe('getQrRemainingTime', () => {
    it('should return correct remaining time in seconds', () => {
      const futureTime = new Date(Date.now() + 45 * 1000); // 45 seconds in future
      const remainingTime = getQrRemainingTime(futureTime);

      // Should be around 45 seconds (within 1 second tolerance)
      expect(remainingTime).toBeGreaterThan(44);
      expect(remainingTime).toBeLessThan(46);
    });

    it('should return 0 for past expiration time', () => {
      const pastTime = new Date(Date.now() - 30 * 1000); // 30 seconds ago
      expect(getQrRemainingTime(pastTime)).toBe(0);
    });

    it('should return 0 for undefined expiration time', () => {
      expect(getQrRemainingTime(undefined)).toBe(0);
    });

    it('should return 0 for null expiration time', () => {
      expect(getQrRemainingTime(null as any)).toBe(0);
    });

    it('should return 0 for current time', () => {
      const currentTime = new Date();
      // Small delay to ensure we're past the time
      setTimeout(() => {
        expect(getQrRemainingTime(currentTime)).toBe(0);
      }, 10);
    });

    it('should handle fractional seconds correctly', () => {
      const futureTime = new Date(Date.now() + 30.7 * 1000); // 30.7 seconds
      const remainingTime = getQrRemainingTime(futureTime);

      // Should floor to 30 seconds
      expect(remainingTime).toBe(30);
    });

    it('should return integer values only', () => {
      const futureTime = new Date(Date.now() + 25.9 * 1000); // 25.9 seconds
      const remainingTime = getQrRemainingTime(futureTime);

      expect(Number.isInteger(remainingTime)).toBe(true);
      expect(remainingTime).toBe(25);
    });

    it('should handle very small remaining time', () => {
      const futureTime = new Date(Date.now() + 0.9 * 1000); // 0.9 seconds
      const remainingTime = getQrRemainingTime(futureTime);

      expect(remainingTime).toBe(0);
    });
  });

  describe('Integration scenarios', () => {
    it('should work correctly with generated expiration time', () => {
      const expirationTime = generateQrExpirationTime();

      // Should not be expired immediately
      expect(isQrCodeExpired(expirationTime)).toBe(false);

      // Should have approximately 60 seconds remaining
      const remainingTime = getQrRemainingTime(expirationTime);
      expect(remainingTime).toBeGreaterThan(59);
      expect(remainingTime).toBeLessThanOrEqual(60);
    });

    it('should demonstrate typical QR code lifecycle', () => {
      // Generate QR code
      const expirationTime = generateQrExpirationTime();

      // Immediately after generation
      expect(isQrCodeExpired(expirationTime)).toBe(false);
      expect(getQrRemainingTime(expirationTime)).toBeGreaterThan(119);

      // Simulate time passing - create expired time
      const expiredTime = new Date(Date.now() - 10 * 1000); // 10 seconds ago
      expect(isQrCodeExpired(expiredTime)).toBe(true);
      expect(getQrRemainingTime(expiredTime)).toBe(0);
    });

    it('should handle multiple QR codes with different expiration times', () => {
      const qr1Expiration = new Date(Date.now() + 30 * 1000);
      const qr2Expiration = new Date(Date.now() + 45 * 1000);
      const qr3Expiration = new Date(Date.now() - 10 * 1000); // Expired

      expect(isQrCodeExpired(qr1Expiration)).toBe(false);
      expect(isQrCodeExpired(qr2Expiration)).toBe(false);
      expect(isQrCodeExpired(qr3Expiration)).toBe(true);

      expect(getQrRemainingTime(qr1Expiration)).toBeGreaterThan(29);
      expect(getQrRemainingTime(qr2Expiration)).toBeGreaterThan(44);
      expect(getQrRemainingTime(qr3Expiration)).toBe(0);
    });
  });
});
