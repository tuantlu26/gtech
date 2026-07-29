import { validate } from 'class-validator';
import { plainToClass } from 'class-transformer';
import { SearchBusScheduleDto } from './search-bus-schedule.dto';
import { BusType } from '../../bus/entities/bus.entity';

describe('SearchBusScheduleDto', () => {
  describe('busTypes validation', () => {
    it('should accept valid single bus type', async () => {
      const dto = plainToClass(SearchBusScheduleDto, {
        fromPlaceId: 1,
        toPlaceId: 2,
        departureDate: '2024-12-25',
        numTickets: 1,
        busTypes: [BusType.CHAIR],
      });

      const errors = await validate(dto);
      expect(errors).toHaveLength(0);
      expect(dto.busTypes).toEqual([BusType.CHAIR]);
    });

    it('should accept valid multiple bus types', async () => {
      const dto = plainToClass(SearchBusScheduleDto, {
        fromPlaceId: 1,
        toPlaceId: 2,
        departureDate: '2024-12-25',
        numTickets: 1,
        busTypes: [BusType.CHAIR, BusType.LIMOUSINE, BusType.BED],
      });

      const errors = await validate(dto);
      expect(errors).toHaveLength(0);
      expect(dto.busTypes).toEqual([
        BusType.CHAIR,
        BusType.LIMOUSINE,
        BusType.BED,
      ]);
    });

    it('should reject invalid bus type', async () => {
      const dto = plainToClass(SearchBusScheduleDto, {
        fromPlaceId: 1,
        toPlaceId: 2,
        departureDate: '2024-12-25',
        numTickets: 1,
        busTypes: ['invalid-type'],
      });

      const errors = await validate(dto);
      expect(errors.length).toBeGreaterThan(0);
      expect(errors[0].constraints).toHaveProperty('isEnum');
    });

    it('should reject mixed valid and invalid bus types', async () => {
      const dto = plainToClass(SearchBusScheduleDto, {
        fromPlaceId: 1,
        toPlaceId: 2,
        departureDate: '2024-12-25',
        numTickets: 1,
        busTypes: [BusType.CHAIR, 'invalid-type'],
      });

      const errors = await validate(dto);
      expect(errors.length).toBeGreaterThan(0);
      expect(errors[0].constraints).toHaveProperty('isEnum');
    });

    it('should accept undefined bus types', async () => {
      const dto = plainToClass(SearchBusScheduleDto, {
        fromPlaceId: 1,
        toPlaceId: 2,
        departureDate: '2024-12-25',
        numTickets: 1,
        busTypes: undefined,
      });

      const errors = await validate(dto);
      expect(errors).toHaveLength(0);
      expect(dto.busTypes).toBeUndefined();
    });

    it('should accept empty array of bus types', async () => {
      const dto = plainToClass(SearchBusScheduleDto, {
        fromPlaceId: 1,
        toPlaceId: 2,
        departureDate: '2024-12-25',
        numTickets: 1,
        busTypes: [],
      });

      const errors = await validate(dto);
      expect(errors).toHaveLength(0);
      expect(dto.busTypes).toEqual([]);
    });

    it('should transform string to array', async () => {
      const dto = plainToClass(SearchBusScheduleDto, {
        fromPlaceId: 1,
        toPlaceId: 2,
        departureDate: '2024-12-25',
        numTickets: 1,
        busTypes: BusType.CHAIR,
      });

      const errors = await validate(dto);
      expect(errors).toHaveLength(0);
      expect(dto.busTypes).toEqual([BusType.CHAIR]);
    });

    it('should transform comma-separated string to array', async () => {
      const dto = plainToClass(SearchBusScheduleDto, {
        fromPlaceId: 1,
        toPlaceId: 2,
        departureDate: '2024-12-25',
        numTickets: 1,
        busTypes: 'chair,limousine',
      });

      const errors = await validate(dto);
      expect(errors).toHaveLength(0);
      expect(dto.busTypes).toEqual([BusType.CHAIR, BusType.LIMOUSINE]);
    });

    it('should handle comma-separated string with spaces', async () => {
      const dto = plainToClass(SearchBusScheduleDto, {
        fromPlaceId: 1,
        toPlaceId: 2,
        departureDate: '2024-12-25',
        numTickets: 1,
        busTypes: 'chair, limousine, bed',
      });

      const errors = await validate(dto);
      expect(errors).toHaveLength(0);
      expect(dto.busTypes).toEqual([
        BusType.CHAIR,
        BusType.LIMOUSINE,
        BusType.BED,
      ]);
    });

    it('should filter out empty strings from comma-separated values', async () => {
      const dto = plainToClass(SearchBusScheduleDto, {
        fromPlaceId: 1,
        toPlaceId: 2,
        departureDate: '2024-12-25',
        numTickets: 1,
        busTypes: 'chair,,limousine,',
      });

      const errors = await validate(dto);
      expect(errors).toHaveLength(0);
      expect(dto.busTypes).toEqual([BusType.CHAIR, BusType.LIMOUSINE]);
    });
  });

  describe('required field validation', () => {
    it('should require fromPlaceId', async () => {
      const dto = plainToClass(SearchBusScheduleDto, {
        toPlaceId: 2,
        departureDate: '2024-12-25',
        numTickets: 1,
      });

      const errors = await validate(dto);
      expect(errors.length).toBeGreaterThan(0);
      expect(errors.some((error) => error.property === 'fromPlaceId')).toBe(
        true,
      );
    });

    it('should require toPlaceId', async () => {
      const dto = plainToClass(SearchBusScheduleDto, {
        fromPlaceId: 1,
        departureDate: '2024-12-25',
        numTickets: 1,
      });

      const errors = await validate(dto);
      expect(errors.length).toBeGreaterThan(0);
      expect(errors.some((error) => error.property === 'toPlaceId')).toBe(true);
    });

    it('should require departureDate', async () => {
      const dto = plainToClass(SearchBusScheduleDto, {
        fromPlaceId: 1,
        toPlaceId: 2,
        numTickets: 1,
      });

      const errors = await validate(dto);
      expect(errors.length).toBeGreaterThan(0);
      expect(errors.some((error) => error.property === 'departureDate')).toBe(
        true,
      );
    });

    it('should require numTickets', async () => {
      const dto = plainToClass(SearchBusScheduleDto, {
        fromPlaceId: 1,
        toPlaceId: 2,
        departureDate: '2024-12-25',
      });

      const errors = await validate(dto);
      expect(errors.length).toBeGreaterThan(0);
      expect(errors.some((error) => error.property === 'numTickets')).toBe(
        true,
      );
    });

    it('should require numTickets to be at least 1', async () => {
      const dto = plainToClass(SearchBusScheduleDto, {
        fromPlaceId: 1,
        toPlaceId: 2,
        departureDate: '2024-12-25',
        numTickets: 0,
      });

      const errors = await validate(dto);
      expect(errors.length).toBeGreaterThan(0);
      expect(errors.some((error) => error.property === 'numTickets')).toBe(
        true,
      );
    });
  });

  describe('optional field validation', () => {
    it('should accept valid departureTimeFrom', async () => {
      const dto = plainToClass(SearchBusScheduleDto, {
        fromPlaceId: 1,
        toPlaceId: 2,
        departureDate: '2024-12-25',
        numTickets: 1,
        departureTimeFrom: '08:00',
      });

      const errors = await validate(dto);
      expect(errors).toHaveLength(0);
      expect(dto.departureTimeFrom).toBe('08:00');
    });

    it('should reject invalid departureTimeFrom format', async () => {
      const dto = plainToClass(SearchBusScheduleDto, {
        fromPlaceId: 1,
        toPlaceId: 2,
        departureDate: '2024-12-25',
        numTickets: 1,
        departureTimeFrom: '25:00',
      });

      const errors = await validate(dto);
      expect(errors.length).toBeGreaterThan(0);
      expect(
        errors.some((error) => error.property === 'departureTimeFrom'),
      ).toBe(true);
    });
  });
});
