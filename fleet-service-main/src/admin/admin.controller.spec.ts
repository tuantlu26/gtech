import { Test, TestingModule } from '@nestjs/testing';
import { AdminController } from './admin.controller';
import { DatabaseSeederService } from '../database/database-seeder.service';

describe('AdminController', () => {
  let controller: AdminController;
  let mockDatabaseSeederService: jest.Mocked<DatabaseSeederService>;

  beforeEach(async () => {
    mockDatabaseSeederService = {
      seedDatabase: jest.fn(),
    } as any;

    const module: TestingModule = await Test.createTestingModule({
      controllers: [AdminController],
      providers: [
        {
          provide: DatabaseSeederService,
          useValue: mockDatabaseSeederService,
        },
      ],
    }).compile();

    controller = module.get<AdminController>(AdminController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  describe('seedDatabase', () => {
    it('should seed database successfully', async () => {
      // Arrange
      mockDatabaseSeederService.seedDatabase.mockResolvedValue(undefined);

      // Act
      const result = await controller.seedDatabase();

      // Assert
      expect(result).toEqual({
        message: 'Database seeded successfully',
        timestamp: expect.any(String),
        status: 'success',
      });
      expect(mockDatabaseSeederService.seedDatabase).toHaveBeenCalled();
    });

    it('should handle seeding errors', async () => {
      // Arrange
      const error = new Error('Seeding failed');
      mockDatabaseSeederService.seedDatabase.mockRejectedValue(error);

      // Act & Assert
      await expect(controller.seedDatabase()).rejects.toThrow('Seeding failed');
      expect(mockDatabaseSeederService.seedDatabase).toHaveBeenCalled();
    });
  });

  describe('adminTest', () => {
    it('should return test information', () => {
      // Act
      const result = controller.adminTest();

      // Assert
      expect(result).toEqual({
        message: 'Admin module is working correctly',
        timestamp: expect.any(String),
        availableEndpoints: ['POST /v1/admin/seed', 'GET /v1/admin/test'],
      });
    });
  });
});
