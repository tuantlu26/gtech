import { Test, TestingModule } from '@nestjs/testing';
import { FleetController } from './fleet.controller';
import { FleetService } from './fleet.service';
import { CreateFleetDto } from './dto/create-fleet.dto';
import { UpdateFleetDto } from './dto/update-fleet.dto';
import { FleetQueryDto } from './dto/fleet-query.dto';
import { ReorderImagesDto } from '../bus/dto/reorder-images.dto';
import { Fleet } from './entities/fleet.entity';
import { UploadedImage } from '../shared/services/file.service';

describe('FleetController', () => {
  let controller: FleetController;
  let mockFleetService: jest.Mocked<FleetService>;

  const mockFleet: Fleet = {
    id: '123e4567-e89b-12d3-a456-426614174000',
    name: 'Express Fleet',
    description: 'A fleet of express buses',
    phone_number: '+84901234567',
    policy: '# Fleet Policy\n\n## Rules\n- No smoking',
    images: null,
    is_active: true,
    created_at: new Date('2024-03-20T10:00:00Z'),
    updated_at: new Date('2024-03-20T10:00:00Z'),
    buses: [],
    employee_assignments: [],
  };

  const mockUploadedImage: UploadedImage = {
    id: 'image-123',
    originalName: 'fleet-image.jpg',
    sizes: {
      thumbnail: '/uploads/fleet-image-thumbnail.jpg',
      small: '/uploads/fleet-image-small.jpg',
      medium: '/uploads/fleet-image-medium.jpg',
      large: '/uploads/fleet-image-large.jpg',
      original: '/uploads/fleet-image.jpg',
    },
    uploadedAt: new Date('2024-03-20T10:00:00Z'),
  };

  const mockFile: Express.Multer.File = {
    fieldname: 'file',
    originalname: 'fleet-image.jpg',
    encoding: '7bit',
    mimetype: 'image/jpeg',
    size: 1024000,
    buffer: Buffer.from('mock-image-data'),
    destination: '',
    filename: '',
    path: '',
    stream: null,
  };

  beforeEach(async () => {
    const mockService = {
      create: jest.fn(),
      findAll: jest.fn(),
      findAllWithFilters: jest.fn(),
      findOne: jest.fn(),
      update: jest.fn(),
      remove: jest.fn(),
      uploadFleetImage: jest.fn(),
      getFleetImages: jest.fn(),
      deleteFleetImage: jest.fn(),
      deleteAllFleetImages: jest.fn(),
      reorderFleetImages: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      controllers: [FleetController],
      providers: [
        {
          provide: FleetService,
          useValue: mockService,
        },
      ],
    }).compile();

    controller = module.get<FleetController>(FleetController);
    mockFleetService = module.get(FleetService);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  describe('create', () => {
    it('should create a new fleet', async () => {
      // Arrange
      const inputCreateFleetDto: CreateFleetDto = {
        name: 'Express Fleet',
        description: 'A fleet of express buses',
        phone_number: '+84901234567',
        policy: '# Fleet Policy\n\n## Rules\n- No smoking',
      };
      mockFleetService.create.mockResolvedValue(mockFleet);

      // Act
      const actualResult = await controller.create(inputCreateFleetDto);

      // Assert
      expect(actualResult).toEqual(mockFleet);
      expect(mockFleetService.create).toHaveBeenCalledWith(inputCreateFleetDto);
    });

    it('should create a fleet with minimal data', async () => {
      // Arrange
      const inputCreateFleetDto: CreateFleetDto = {
        name: 'Express Fleet',
      };
      const expectedFleet: Fleet = {
        ...mockFleet,
        description: null,
        phone_number: null,
        policy: null,
      };
      mockFleetService.create.mockResolvedValue(expectedFleet);

      // Act
      const actualResult = await controller.create(inputCreateFleetDto);

      // Assert
      expect(actualResult).toEqual(expectedFleet);
      expect(mockFleetService.create).toHaveBeenCalledWith(inputCreateFleetDto);
    });
  });

  describe('findAll', () => {
    it('should return an array of fleets when no query parameters provided', async () => {
      // Arrange
      const expectedFleets = [mockFleet];
      const inputQueryDto: FleetQueryDto = {};
      mockFleetService.findAll.mockResolvedValue(expectedFleets);

      // Act
      const actualResult = await controller.findAll(inputQueryDto);

      // Assert
      expect(actualResult).toEqual(expectedFleets);
      expect(mockFleetService.findAll).toHaveBeenCalled();
      expect(mockFleetService.findAllWithFilters).not.toHaveBeenCalled();
    });

    it('should return filtered fleets when query parameters provided', async () => {
      // Arrange
      const inputQueryDto: FleetQueryDto = {
        search: 'Express',
        page: 1,
        limit: 10,
      };
      const expectedResult = {
        fleets: [mockFleet],
        total: 1,
        page: 1,
        limit: 10,
        totalPages: 1,
      };
      mockFleetService.findAllWithFilters.mockResolvedValue(expectedResult);

      // Act
      const actualResult = await controller.findAll(inputQueryDto);

      // Assert
      expect(actualResult).toEqual(expectedResult);
      expect(mockFleetService.findAllWithFilters).toHaveBeenCalledWith(
        inputQueryDto,
      );
      expect(mockFleetService.findAll).not.toHaveBeenCalled();
    });

    it('should return an empty array when no fleets exist', async () => {
      // Arrange
      const expectedFleets: Fleet[] = [];
      const inputQueryDto: FleetQueryDto = {};
      mockFleetService.findAll.mockResolvedValue(expectedFleets);

      // Act
      const actualResult = await controller.findAll(inputQueryDto);

      // Assert
      expect(actualResult).toEqual(expectedFleets);
      expect(mockFleetService.findAll).toHaveBeenCalled();
    });

    it('should filter by is_active status', async () => {
      // Arrange
      const inputQueryDto: FleetQueryDto = {
        is_active: true,
      };
      const expectedResult = {
        fleets: [mockFleet],
        total: 1,
        page: 1,
        limit: 20,
        totalPages: 1,
      };
      mockFleetService.findAllWithFilters.mockResolvedValue(expectedResult);

      // Act
      const actualResult = await controller.findAll(inputQueryDto);

      // Assert
      expect(actualResult).toEqual(expectedResult);
      expect(mockFleetService.findAllWithFilters).toHaveBeenCalledWith(
        inputQueryDto,
      );
    });

    it('should filter by inactive status', async () => {
      // Arrange
      const inactiveFleet = { ...mockFleet, is_active: false };
      const inputQueryDto: FleetQueryDto = {
        is_active: false,
      };
      const expectedResult = {
        fleets: [inactiveFleet],
        total: 1,
        page: 1,
        limit: 20,
        totalPages: 1,
      };
      mockFleetService.findAllWithFilters.mockResolvedValue(expectedResult);

      // Act
      const actualResult = await controller.findAll(inputQueryDto);

      // Assert
      expect(actualResult).toEqual(expectedResult);
      expect(mockFleetService.findAllWithFilters).toHaveBeenCalledWith(
        inputQueryDto,
      );
    });

    it('should handle complex filtering parameters', async () => {
      // Arrange
      const inputQueryDto: FleetQueryDto = {
        search: 'Express',
        hasImages: true,
        hasPolicy: false,
        is_active: true,
        createdAfter: '2024-01-01',
        minBusCount: 5,
        maxBusCount: 50,
        includeBusCount: true,
        page: 2,
        limit: 5,
        sortBy: 'name' as any,
        sortOrder: 'ASC' as any,
      };
      const expectedResult = {
        fleets: [mockFleet],
        total: 25,
        page: 2,
        limit: 5,
        totalPages: 5,
      };
      mockFleetService.findAllWithFilters.mockResolvedValue(expectedResult);

      // Act
      const actualResult = await controller.findAll(inputQueryDto);

      // Assert
      expect(actualResult).toEqual(expectedResult);
      expect(mockFleetService.findAllWithFilters).toHaveBeenCalledWith(
        inputQueryDto,
      );
    });

    it('should filter fleets by phone number', async () => {
      const mockFleets = [mockFleet];
      const mockResult = {
        fleets: mockFleets,
        total: 1,
        page: 1,
        limit: 20,
        totalPages: 1,
      };

      jest
        .spyOn(mockFleetService, 'findAllWithFilters')
        .mockResolvedValue(mockResult);

      // Note: In actual usage, the transformation happens during DTO validation
      // but in unit tests, we test the controller directly without the transformation pipeline
      const queryDto = { phoneNumber: '+84901234567' }; // Using normalized format for test
      const result = await controller.findAll(queryDto);

      expect(mockFleetService.findAllWithFilters).toHaveBeenCalledWith({
        phoneNumber: '+84901234567',
      });
      expect(result).toEqual(mockResult);
    });

    it('should handle phone number filter with already E.164 format', async () => {
      const mockFleets = [mockFleet];
      const mockResult = {
        fleets: mockFleets,
        total: 1,
        page: 1,
        limit: 20,
        totalPages: 1,
      };

      jest
        .spyOn(mockFleetService, 'findAllWithFilters')
        .mockResolvedValue(mockResult);

      const queryDto = { phoneNumber: '+84901234567' }; // Already in E.164
      const result = await controller.findAll(queryDto);

      expect(mockFleetService.findAllWithFilters).toHaveBeenCalledWith({
        phoneNumber: '+84901234567', // Should remain as E.164
      });
      expect(result).toEqual(mockResult);
    });
  });

  describe('findOne', () => {
    it('should return a fleet by id', async () => {
      // Arrange
      const inputFleetId = '123e4567-e89b-12d3-a456-426614174000';
      mockFleetService.findOne.mockResolvedValue(mockFleet);

      // Act
      const actualResult = await controller.findOne(inputFleetId);

      // Assert
      expect(actualResult).toEqual(mockFleet);
      expect(mockFleetService.findOne).toHaveBeenCalledWith(inputFleetId);
    });
  });

  describe('update', () => {
    it('should update a fleet', async () => {
      // Arrange
      const inputFleetId = '123e4567-e89b-12d3-a456-426614174000';
      const inputUpdateFleetDto: UpdateFleetDto = {
        name: 'Updated Express Fleet',
        description: 'Updated description',
      };
      const expectedUpdatedFleet = { ...mockFleet, ...inputUpdateFleetDto };
      mockFleetService.update.mockResolvedValue(expectedUpdatedFleet);

      // Act
      const actualResult = await controller.update(
        inputFleetId,
        inputUpdateFleetDto,
      );

      // Assert
      expect(actualResult).toEqual(expectedUpdatedFleet);
      expect(mockFleetService.update).toHaveBeenCalledWith(
        inputFleetId,
        inputUpdateFleetDto,
      );
    });

    it('should update a fleet with partial data', async () => {
      // Arrange
      const inputFleetId = '123e4567-e89b-12d3-a456-426614174000';
      const inputUpdateFleetDto: UpdateFleetDto = {
        name: 'Updated Express Fleet',
      };
      const expectedUpdatedFleet: Fleet = {
        ...mockFleet,
        name: 'Updated Express Fleet',
        updated_at: new Date('2024-03-21T10:00:00Z'),
      };
      mockFleetService.update.mockResolvedValue(expectedUpdatedFleet);

      // Act
      const actualResult = await controller.update(
        inputFleetId,
        inputUpdateFleetDto,
      );

      // Assert
      expect(actualResult).toEqual(expectedUpdatedFleet);
      expect(mockFleetService.update).toHaveBeenCalledWith(
        inputFleetId,
        inputUpdateFleetDto,
      );
    });

    it('should update fleet policy', async () => {
      // Arrange
      const inputFleetId = '123e4567-e89b-12d3-a456-426614174000';
      const inputUpdateFleetDto: UpdateFleetDto = {
        policy:
          '# Updated Fleet Policy\n\n## New Rules\n- Mask required\n- No food allowed',
      };
      const expectedUpdatedFleet: Fleet = {
        ...mockFleet,
        policy:
          '# Updated Fleet Policy\n\n## New Rules\n- Mask required\n- No food allowed',
        updated_at: new Date('2024-03-21T10:00:00Z'),
      };
      mockFleetService.update.mockResolvedValue(expectedUpdatedFleet);

      // Act
      const actualResult = await controller.update(
        inputFleetId,
        inputUpdateFleetDto,
      );

      // Assert
      expect(actualResult).toEqual(expectedUpdatedFleet);
      expect(mockFleetService.update).toHaveBeenCalledWith(
        inputFleetId,
        inputUpdateFleetDto,
      );
    });
  });

  describe('remove', () => {
    it('should delete a fleet', async () => {
      // Arrange
      const inputFleetId = '123e4567-e89b-12d3-a456-426614174000';
      mockFleetService.remove.mockResolvedValue(undefined);

      // Act
      const actualResult = await controller.remove(inputFleetId);

      // Assert
      expect(actualResult).toBeUndefined();
      expect(mockFleetService.remove).toHaveBeenCalledWith(inputFleetId);
    });
  });

  describe('uploadImage', () => {
    it('should upload an image for a fleet', async () => {
      // Arrange
      const inputFleetId = '123e4567-e89b-12d3-a456-426614174000';
      const inputGenerateWebP = true;
      mockFleetService.uploadFleetImage.mockResolvedValue(mockUploadedImage);

      // Act
      const actualResult = await controller.uploadImage(
        inputFleetId,
        mockFile,
        inputGenerateWebP,
      );

      // Assert
      expect(actualResult).toEqual(mockUploadedImage);
      expect(mockFleetService.uploadFleetImage).toHaveBeenCalledWith(
        inputFleetId,
        mockFile,
        { generateWebP: inputGenerateWebP },
      );
    });

    it('should upload an image without WebP generation', async () => {
      // Arrange
      const inputFleetId = '123e4567-e89b-12d3-a456-426614174000';
      const inputGenerateWebP = false;
      mockFleetService.uploadFleetImage.mockResolvedValue(mockUploadedImage);

      // Act
      const actualResult = await controller.uploadImage(
        inputFleetId,
        mockFile,
        inputGenerateWebP,
      );

      // Assert
      expect(actualResult).toEqual(mockUploadedImage);
      expect(mockFleetService.uploadFleetImage).toHaveBeenCalledWith(
        inputFleetId,
        mockFile,
        { generateWebP: inputGenerateWebP },
      );
    });
  });

  describe('getFleetImages', () => {
    it('should return all images for a fleet', async () => {
      // Arrange
      const inputFleetId = '123e4567-e89b-12d3-a456-426614174000';
      const expectedImages = [mockUploadedImage];
      mockFleetService.getFleetImages.mockResolvedValue(expectedImages);

      // Act
      const actualResult = await controller.getFleetImages(inputFleetId);

      // Assert
      expect(actualResult).toEqual(expectedImages);
      expect(mockFleetService.getFleetImages).toHaveBeenCalledWith(
        inputFleetId,
      );
    });

    it('should return empty array when no images exist', async () => {
      // Arrange
      const inputFleetId = '123e4567-e89b-12d3-a456-426614174000';
      const expectedImages: UploadedImage[] = [];
      mockFleetService.getFleetImages.mockResolvedValue(expectedImages);

      // Act
      const actualResult = await controller.getFleetImages(inputFleetId);

      // Assert
      expect(actualResult).toEqual(expectedImages);
      expect(mockFleetService.getFleetImages).toHaveBeenCalledWith(
        inputFleetId,
      );
    });
  });

  describe('deleteImage', () => {
    it('should delete a specific image from a fleet', async () => {
      // Arrange
      const inputFleetId = '123e4567-e89b-12d3-a456-426614174000';
      const inputImageId = 'image-123';
      mockFleetService.deleteFleetImage.mockResolvedValue(undefined);

      // Act
      const actualResult = await controller.deleteImage(
        inputFleetId,
        inputImageId,
      );

      // Assert
      expect(actualResult).toBeUndefined();
      expect(mockFleetService.deleteFleetImage).toHaveBeenCalledWith(
        inputFleetId,
        inputImageId,
      );
    });
  });

  describe('deleteAllImages', () => {
    it('should delete all images from a fleet', async () => {
      // Arrange
      const inputFleetId = '123e4567-e89b-12d3-a456-426614174000';
      mockFleetService.deleteAllFleetImages.mockResolvedValue(undefined);

      // Act
      const actualResult = await controller.deleteAllImages(inputFleetId);

      // Assert
      expect(actualResult).toBeUndefined();
      expect(mockFleetService.deleteAllFleetImages).toHaveBeenCalledWith(
        inputFleetId,
      );
    });
  });

  describe('reorderImages', () => {
    it('should reorder images for a fleet', async () => {
      // Arrange
      const inputFleetId = '123e4567-e89b-12d3-a456-426614174000';
      const inputReorderDto: ReorderImagesDto = {
        imageIds: ['image-1', 'image-2', 'image-3'],
      };
      const expectedReorderedImages = [mockUploadedImage];
      mockFleetService.reorderFleetImages.mockResolvedValue(
        expectedReorderedImages,
      );

      // Act
      const actualResult = await controller.reorderImages(
        inputFleetId,
        inputReorderDto,
      );

      // Assert
      expect(actualResult).toEqual(expectedReorderedImages);
      expect(mockFleetService.reorderFleetImages).toHaveBeenCalledWith(
        inputFleetId,
        inputReorderDto.imageIds,
      );
    });
  });

  describe('test', () => {
    it('should return test information with filtering capabilities', () => {
      // Act
      const actualResult = controller.test();

      // Assert
      expect(actualResult).toEqual({
        message: 'Fleet filtering system is operational',
        version: '1.0.0',
        filteringCapabilities: {
          searchFilters: ['search by name', 'search by description'],
          dateFilters: [
            'createdAfter',
            'createdBefore',
            'updatedAfter',
            'updatedBefore',
          ],
          busCountFilters: ['minBusCount', 'maxBusCount', 'includeBusCount'],
          contentFilters: ['hasImages', 'hasPolicy'],
          sortingOptions: ['name', 'created_at', 'updated_at', 'bus_count'],
          paginationSupport: true,
        },
        exampleUsage: {
          basicSearch: 'GET /v1/fleets?search=Express&page=1&limit=10',
          advancedFiltering:
            'GET /v1/fleets?hasImages=true&minBusCount=5&sortBy=name&sortOrder=ASC',
          operationTool:
            'GET /v1/fleets?createdAfter=2024-01-01&includeBusCount=true&includeBuses=false',
        },
      });
    });
  });
});
