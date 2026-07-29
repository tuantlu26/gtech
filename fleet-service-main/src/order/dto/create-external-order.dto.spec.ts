import { validate } from 'class-validator';
import { plainToClass } from 'class-transformer';
import { CreateExternalOrderDto } from './create-external-order.dto';
import { PaymentMethod } from '../entities/order.entity';

describe('CreateExternalOrderDto', () => {
  describe('validation', () => {
    it('should validate successfully with all required fields', async () => {
      // Arrange
      const validData = {
        system_id: 'booking-platform',
        system_name: 'Travel Booking Platform',
        customer_name: 'John Doe',
        customer_phone: '+84901234567',
        customer_email: 'john.doe@example.com',
        payment_method: PaymentMethod.CASH,
        tickets: [
          {
            bus_schedule_id: 'c2eebc99-9c0b-4ef8-bb6d-6bb9bd380a33',
            dropoff_id: 'd3eebc99-9c0b-4ef8-bb6d-6bb9bd380a44',
            departure_date: '2024-07-30',
            quantity: 2,
          },
        ],
      };

      // Act
      const dto = plainToClass(CreateExternalOrderDto, validData);
      const errors = await validate(dto);

      // Assert
      expect(errors).toHaveLength(0);
      expect(dto.system_id).toBe('booking-platform');
      expect(dto.system_name).toBe('Travel Booking Platform');
      expect(dto.customer_name).toBe('John Doe');
      expect(dto.payment_method).toBe(PaymentMethod.CASH);
    });

    it('should validate successfully without optional system_name', async () => {
      // Arrange
      const validData = {
        system_id: 'api-client',
        customer_name: 'Jane Smith',
        customer_phone: '+84987654321',
        payment_method: PaymentMethod.QR_CODE,
        tickets: [
          {
            bus_schedule_id: 'c2eebc99-9c0b-4ef8-bb6d-6bb9bd380a33',
            dropoff_id: 'd3eebc99-9c0b-4ef8-bb6d-6bb9bd380a44',
            departure_date: '2024-07-30',
            quantity: 1,
          },
        ],
      };

      // Act
      const dto = plainToClass(CreateExternalOrderDto, validData);
      const errors = await validate(dto);

      // Assert
      expect(errors).toHaveLength(0);
      expect(dto.system_id).toBe('api-client');
      expect(dto.system_name).toBeUndefined();
    });

    it('should fail validation when system_id is missing', async () => {
      // Arrange
      const invalidData = {
        customer_name: 'John Doe',
        payment_method: PaymentMethod.CASH,
        tickets: [],
      };

      // Act
      const dto = plainToClass(CreateExternalOrderDto, invalidData);
      const errors = await validate(dto);

      // Assert
      expect(errors.length).toBeGreaterThan(0);
      const systemIdError = errors.find(
        (error) => error.property === 'system_id',
      );
      expect(systemIdError).toBeDefined();
      expect(systemIdError?.constraints).toHaveProperty('isNotEmpty');
    });

    it('should fail validation when system_id is empty string', async () => {
      // Arrange
      const invalidData = {
        system_id: '',
        customer_name: 'John Doe',
        payment_method: PaymentMethod.CASH,
        tickets: [],
      };

      // Act
      const dto = plainToClass(CreateExternalOrderDto, invalidData);
      const errors = await validate(dto);

      // Assert
      expect(errors.length).toBeGreaterThan(0);
      const systemIdError = errors.find(
        (error) => error.property === 'system_id',
      );
      expect(systemIdError).toBeDefined();
      expect(systemIdError?.constraints).toHaveProperty('isNotEmpty');
    });

    it('should inherit validation from CreateOrderDto', async () => {
      // Arrange
      const invalidData = {
        system_id: 'valid-system',
        // Missing required customer_name and payment_method
        tickets: [],
      };

      // Act
      const dto = plainToClass(CreateExternalOrderDto, invalidData);
      const errors = await validate(dto);

      // Assert
      expect(errors.length).toBeGreaterThan(0);

      const customerNameError = errors.find(
        (error) => error.property === 'customer_name',
      );
      expect(customerNameError).toBeDefined();

      const paymentMethodError = errors.find(
        (error) => error.property === 'payment_method',
      );
      expect(paymentMethodError).toBeDefined();
    });
  });

  describe('integration scenarios', () => {
    it('should handle booking platform data', async () => {
      // Arrange
      const bookingPlatformData = {
        system_id: 'booking-platform-v2',
        system_name: 'Premium Travel Booking',
        customer_name: 'Nguyen Van A',
        customer_phone: '+84912345678',
        customer_email: 'nguyen.van.a@email.com',
        payment_method: PaymentMethod.QR_CODE,
        tickets: [
          {
            bus_schedule_id: 'schedule-456',
            dropoff_id: 'dropoff-789',
            departure_date: '2024-12-25',
            quantity: 3,
          },
        ],
      };

      // Act
      const dto = plainToClass(CreateExternalOrderDto, bookingPlatformData);
      const errors = await validate(dto);

      // Assert
      expect(errors).toHaveLength(0);
      expect(dto.system_id).toBe('booking-platform-v2');
      expect(dto.system_name).toBe('Premium Travel Booking');
      expect(dto.tickets).toHaveLength(1);
      expect(dto.tickets[0].quantity).toBe(3);
    });

    it('should handle mobile app integration data', async () => {
      // Arrange
      const mobileAppData = {
        system_id: 'mobile-app-ios',
        customer_name: 'Tran Thi B',
        customer_phone: '+84987654321',
        payment_method: PaymentMethod.CASH,
        tickets: [
          {
            bus_schedule_id: 'morning-schedule-123',
            dropoff_id: 'central-station-456',
            departure_date: '2024-12-30',
            quantity: 1,
          },
        ],
      };

      // Act
      const dto = plainToClass(CreateExternalOrderDto, mobileAppData);
      const errors = await validate(dto);

      // Assert
      expect(errors).toHaveLength(0);
      expect(dto.system_id).toBe('mobile-app-ios');
      expect(dto.system_name).toBeUndefined();
      expect(dto.tickets).toHaveLength(1);
    });
  });
});
