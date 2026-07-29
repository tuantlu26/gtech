import { validate } from 'class-validator';
import { plainToClass } from 'class-transformer';
import { BusOrderFiltersDto } from './bus-order-filters.dto';
import { BusOrderStatus } from '../entities/bus-order.entity';

describe('BusOrderFiltersDto', () => {
  describe('Validation', () => {
    it('should pass validation with valid data', async () => {
      const validData = {
        page: 1,
        limit: 20,
        ticket_number: 'TKT-20241230-0001',
        departure_date: '2024-12-30',
        status: BusOrderStatus.CONFIRMED,
        order_number: 'BO202412300001',
        customer_name: 'John Doe',
        customer_phone: '+84901234567',
      };

      const dto = plainToClass(BusOrderFiltersDto, validData);
      const errors = await validate(dto);

      expect(errors).toHaveLength(0);
    });

    it('should pass validation with empty/undefined values (all optional)', async () => {
      const dto = plainToClass(BusOrderFiltersDto, {});
      const errors = await validate(dto);

      expect(errors).toHaveLength(0);
    });

    it('should set default values for page and limit', () => {
      const dto = plainToClass(BusOrderFiltersDto, {});

      expect(dto.page).toBe(1);
      expect(dto.limit).toBe(20);
    });

    it('should transform string page to number', () => {
      const dto = plainToClass(BusOrderFiltersDto, { page: '5' });

      expect(dto.page).toBe(5);
      expect(typeof dto.page).toBe('number');
    });

    it('should transform string limit to number', () => {
      const dto = plainToClass(BusOrderFiltersDto, { limit: '50' });

      expect(dto.limit).toBe(50);
      expect(typeof dto.limit).toBe('number');
    });

    it('should fail validation with invalid page number', async () => {
      const dto = plainToClass(BusOrderFiltersDto, { page: 0 });
      const errors = await validate(dto);

      expect(errors).toHaveLength(1);
      expect(errors[0].property).toBe('page');
      expect(errors[0].constraints).toHaveProperty('min');
    });

    it('should fail validation with invalid limit number', async () => {
      const dto = plainToClass(BusOrderFiltersDto, { limit: 0 });
      const errors = await validate(dto);

      expect(errors).toHaveLength(1);
      expect(errors[0].property).toBe('limit');
      expect(errors[0].constraints).toHaveProperty('min');
    });

    it('should fail validation with invalid date format', async () => {
      const dto = plainToClass(BusOrderFiltersDto, {
        departure_date: 'invalid-date',
      });
      const errors = await validate(dto);

      expect(errors).toHaveLength(1);
      expect(errors[0].property).toBe('departure_date');
      expect(errors[0].constraints).toHaveProperty('isDateString');
    });

    it('should fail validation with invalid status enum', async () => {
      const dto = plainToClass(BusOrderFiltersDto, {
        status: 'invalid_status',
      });
      const errors = await validate(dto);

      expect(errors).toHaveLength(1);
      expect(errors[0].property).toBe('status');
      expect(errors[0].constraints).toHaveProperty('isEnum');
    });

    it('should pass validation with valid date string', async () => {
      const dto = plainToClass(BusOrderFiltersDto, {
        departure_date: '2024-12-30',
      });
      const errors = await validate(dto);

      expect(errors).toHaveLength(0);
    });

    it('should pass validation with valid status enum', async () => {
      const dto = plainToClass(BusOrderFiltersDto, {
        status: BusOrderStatus.PENDING,
      });
      const errors = await validate(dto);

      expect(errors).toHaveLength(0);
    });
  });

  describe('Optional fields', () => {
    it('should accept ticket_number as string', () => {
      const dto = plainToClass(BusOrderFiltersDto, {
        ticket_number: 'TKT-20241230-0001',
      });

      expect(dto.ticket_number).toBe('TKT-20241230-0001');
    });

    it('should accept order_number as string', () => {
      const dto = plainToClass(BusOrderFiltersDto, {
        order_number: 'BO202412300001',
      });

      expect(dto.order_number).toBe('BO202412300001');
    });

    it('should accept customer_name as string', () => {
      const dto = plainToClass(BusOrderFiltersDto, {
        customer_name: 'John Doe',
      });

      expect(dto.customer_name).toBe('John Doe');
    });

    it('should accept customer_phone as string', () => {
      const dto = plainToClass(BusOrderFiltersDto, {
        customer_phone: '+84901234567',
      });

      expect(dto.customer_phone).toBe('+84901234567');
    });
  });

  describe('Edge cases', () => {
    it('should handle very large page numbers', async () => {
      const dto = plainToClass(BusOrderFiltersDto, { page: 999999 });
      const errors = await validate(dto);

      expect(errors).toHaveLength(0);
      expect(dto.page).toBe(999999);
    });

    it('should handle large limit numbers', async () => {
      const dto = plainToClass(BusOrderFiltersDto, { limit: 100 });
      const errors = await validate(dto);

      expect(errors).toHaveLength(0);
      expect(dto.limit).toBe(100);
    });

    it('should handle empty strings for optional fields', async () => {
      const dto = plainToClass(BusOrderFiltersDto, {
        ticket_number: '',
        order_number: '',
        customer_name: '',
        customer_phone: '',
      });
      const errors = await validate(dto);

      expect(errors).toHaveLength(0);
    });
  });
});
