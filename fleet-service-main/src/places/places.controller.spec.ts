import { Test, TestingModule } from '@nestjs/testing';
import { PlacesController } from './places.controller';
import { PlacesService } from './places.service';
import { PlaceDto } from './dto/place.dto';
import { PlaceWithSchedulesDto } from './dto/place-with-schedules.dto';

describe('PlacesController', () => {
  let controller: PlacesController;
  let mockPlacesService: jest.Mocked<PlacesService>;

  const mockPlace: PlaceDto = {
    id: 1,
    parentId: null,
    type: '1',
    name: 'An Giang',
    tags: 'An Giang',
    level: 2,
    code: 'ANGIANG',
  };

  const mockPlaces: PlaceDto[] = [
    mockPlace,
    {
      id: 2,
      parentId: 1,
      type: '2',
      name: 'Chau Doc',
      tags: 'Chau Doc',
      level: 3,
      code: 'CHAUDOC',
    },
  ];

  beforeEach(async () => {
    const mockService = {
      findAll: jest.fn(),
      search: jest.fn(),
      seedData: jest.fn(),
      findAllWithSchedules: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      controllers: [PlacesController],
      providers: [
        {
          provide: PlacesService,
          useValue: mockService,
        },
      ],
    }).compile();

    controller = module.get<PlacesController>(PlacesController);
    mockPlacesService = module.get(PlacesService);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  describe('findAll', () => {
    it('should return an array of places', async () => {
      // Arrange
      mockPlacesService.findAll.mockResolvedValue(mockPlaces);

      // Act
      const actualResult = await controller.findAll();

      // Assert
      expect(actualResult).toEqual(mockPlaces);
      expect(mockPlacesService.findAll).toHaveBeenCalled();
    });

    it('should return an empty array when no places exist', async () => {
      // Arrange
      const expectedPlaces: PlaceDto[] = [];
      mockPlacesService.findAll.mockResolvedValue(expectedPlaces);

      // Act
      const actualResult = await controller.findAll();

      // Assert
      expect(actualResult).toEqual(expectedPlaces);
      expect(mockPlacesService.findAll).toHaveBeenCalled();
    });
  });

  describe('search', () => {
    it('should return places matching the search term', async () => {
      // Arrange
      const inputTerm = 'An Giang';
      const expectedPlaces = [mockPlace];
      mockPlacesService.search.mockResolvedValue(expectedPlaces);

      // Act
      const actualResult = await controller.search(inputTerm);

      // Assert
      expect(actualResult).toEqual(expectedPlaces);
      expect(mockPlacesService.search).toHaveBeenCalledWith(inputTerm);
    });

    it('should return all places when search term is missing', async () => {
      // Arrange
      const inputTerm = '';
      mockPlacesService.findAll.mockResolvedValue(mockPlaces);

      // Act
      const actualResult = await controller.search(inputTerm);

      // Assert
      expect(actualResult).toEqual(mockPlaces);
      expect(mockPlacesService.findAll).toHaveBeenCalled();
      expect(mockPlacesService.search).not.toHaveBeenCalled();
    });

    it('should return all places when search term is undefined', async () => {
      // Arrange
      const inputTerm = undefined;
      mockPlacesService.findAll.mockResolvedValue(mockPlaces);

      // Act
      const actualResult = await controller.search(inputTerm);

      // Assert
      expect(actualResult).toEqual(mockPlaces);
      expect(mockPlacesService.findAll).toHaveBeenCalled();
      expect(mockPlacesService.search).not.toHaveBeenCalled();
    });

    it('should return empty array when no places match search term', async () => {
      // Arrange
      const inputTerm = 'nonexistent';
      const expectedPlaces: PlaceDto[] = [];
      mockPlacesService.search.mockResolvedValue(expectedPlaces);

      // Act
      const actualResult = await controller.search(inputTerm);

      // Assert
      expect(actualResult).toEqual(expectedPlaces);
      expect(mockPlacesService.search).toHaveBeenCalledWith(inputTerm);
    });
  });

  describe('seedData', () => {
    it('should seed places data and return success message', async () => {
      // Arrange
      const expectedSeedResult = {
        message: 'Places data reloaded successfully.',
        count: 100,
      };
      mockPlacesService.seedData.mockResolvedValue(expectedSeedResult);

      // Act
      const actualResult = await controller.seedData();

      // Assert
      expect(actualResult).toEqual(expectedSeedResult);
      expect(mockPlacesService.seedData).toHaveBeenCalled();
    });

    it('should seed places data with zero count', async () => {
      // Arrange
      const expectedSeedResult = {
        message: 'Places data reloaded successfully.',
        count: 0,
      };
      mockPlacesService.seedData.mockResolvedValue(expectedSeedResult);

      // Act
      const actualResult = await controller.seedData();

      // Assert
      expect(actualResult).toEqual(expectedSeedResult);
      expect(mockPlacesService.seedData).toHaveBeenCalled();
    });
  });

  describe('findAllWithSchedules', () => {
    it('should return places with their bus schedules grouped by dropoffs', async () => {
      // Arrange
      const expectedPlacesWithSchedules: PlaceWithSchedulesDto[] = [
        {
          ...mockPlace,
          total_vehicles: 2,
          earliest_departure: '08:00:00',
          starting_price: 150000,
          arrival_place_groups: [
            {
              arrival_place_id: 2,
              arrival_place: {
                id: 2,
                name: 'Ho Chi Minh City',
                code: 'HCMC',
              } as any,
              dropoff_locations: [
                {
                  calculateArrivalTime: jest.fn(),
                  schedule: {} as any,
                } as any,
              ],
              schedules: [
                {
                  id: 'schedule-1',
                  bus_id: 'bus-1',
                  departure_place_id: 1,
                  departure_time: '08:00:00',
                  arrival_time: '12:00:00',
                  days_of_week: [1, 2, 3, 4, 5],
                  price: 150000,
                  available_seats: 45,
                  status: 'active' as any,
                  notes: 'Express service',
                  is_active: true,
                  created_at: new Date(),
                  updated_at: new Date(),
                  bus: {} as any,
                  departure_place: {} as any,
                  dropoffs: [],
                  remaining_tickets: 42,
                },
              ],
            },
          ],
        },
      ];
      mockPlacesService.findAllWithSchedules.mockResolvedValue(
        expectedPlacesWithSchedules,
      );

      // Act
      const actualResult = await controller.findAllWithSchedules('2024-12-26');

      // Assert
      expect(actualResult).toEqual(expectedPlacesWithSchedules);
      expect(mockPlacesService.findAllWithSchedules).toHaveBeenCalledWith(
        '2024-12-26',
      );
    });

    it('should return empty array when no places have schedules', async () => {
      // Arrange
      const expectedPlaces: PlaceWithSchedulesDto[] = [];
      mockPlacesService.findAllWithSchedules.mockResolvedValue(expectedPlaces);

      // Act
      const actualResult = await controller.findAllWithSchedules(undefined);

      // Assert
      expect(actualResult).toEqual(expectedPlaces);
      expect(mockPlacesService.findAllWithSchedules).toHaveBeenCalledWith(
        undefined,
      );
    });
  });

  describe('adminTest', () => {
    it('should return test message', () => {
      // Act
      const actualResult = controller.adminTest();

      // Assert
      expect(actualResult).toEqual({ message: 'Places module is working' });
    });
  });
});
