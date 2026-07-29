import { Test, TestingModule } from '@nestjs/testing';
import { BusController } from './bus.controller';
import { BusService } from './bus.service';
import { BusImageSeederService } from './bus-image-seeder.service';
import { CreateBusDto } from './dto/create-bus.dto';
import { UpdateBusDto } from './dto/update-bus.dto';
import { ReorderImagesDto } from './dto/reorder-images.dto';
import {
  SearchBusDto,
  SearchBusResult,
  BusSortBy,
  SortOrder,
} from './dto/search-bus.dto';
import { Bus, BusType } from './entities/bus.entity';
import { UploadedImage } from '../shared/services/file.service';

describe('BusController', () => {
  let controller: BusController;
  let mockBusService: jest.Mocked<BusService>;
  let mockBusImageSeederService: jest.Mocked<BusImageSeederService>;

  const mockBus: Bus = {
    id: '123e4567-e89b-12d3-a456-426614174000',
    license_plate: '51F-123.45',
    brand: 'Hyundai',
    model: 'County',
    bus_type: BusType.CHAIR,
    seats: 45,
    ticket_price: 150000,
    description: 'Air-conditioned bus with WiFi',
    images: null,
    is_active: true,
    fleet_id: '456e7890-e89b-12d3-a456-426614174001',
    fleet: null,
    schedules: [],
    created_at: new Date('2024-03-20T10:00:00Z'),
    updated_at: new Date('2024-03-20T10:00:00Z'),
  };

  const mockSearchResult: SearchBusResult = {
    buses: [mockBus],
    total: 1,
    page: 1,
    limit: 20,
    totalPages: 1,
  };

  const mockUploadedImage: UploadedImage = {
    id: 'image-123',
    originalName: 'bus-image.jpg',
    sizes: {
      thumbnail: '/uploads/bus-image-thumbnail.jpg',
      small: '/uploads/bus-image-small.jpg',
      medium: '/uploads/bus-image-medium.jpg',
      large: '/uploads/bus-image-large.jpg',
      original: '/uploads/bus-image.jpg',
    },
    uploadedAt: new Date('2024-03-20T10:00:00Z'),
  };

  const mockFile: Express.Multer.File = {
    fieldname: 'file',
    originalname: 'bus-image.jpg',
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
      findAllByFleet: jest.fn(),
      findOneInFleet: jest.fn(),
      updateInFleet: jest.fn(),
      removeFromFleet: jest.fn(),
      uploadBusImage: jest.fn(),
      getBusImages: jest.fn(),
      deleteBusImage: jest.fn(),
      deleteAllBusImages: jest.fn(),
      reorderBusImages: jest.fn(),
      searchInFleet: jest.fn(),
    };

    const mockImageSeederService = {
      seedBusImagesFromWeb: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      controllers: [BusController],
      providers: [
        {
          provide: BusService,
          useValue: mockService,
        },
        {
          provide: BusImageSeederService,
          useValue: mockImageSeederService,
        },
      ],
    }).compile();

    controller = module.get<BusController>(BusController);
    mockBusService = module.get(BusService);
    mockBusImageSeederService = module.get(BusImageSeederService);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  describe('create', () => {
    it('should create a new bus in a fleet', async () => {
      // Arrange
      const inputFleetId = '456e7890-e89b-12d3-a456-426614174001';
      const inputCreateBusDto: CreateBusDto = {
        license_plate: '51F-123.45',
        brand: 'Hyundai',
        model: 'County',
        bus_type: BusType.CHAIR,
        seats: 45,
        ticket_price: 150000,
        description: 'Air-conditioned bus with WiFi',
        is_active: true,
      };
      mockBusService.create.mockResolvedValue(mockBus);

      // Act
      const actualResult = await controller.create(
        inputFleetId,
        inputCreateBusDto,
      );

      // Assert
      expect(actualResult).toEqual(mockBus);
      expect(mockBusService.create).toHaveBeenCalledWith(
        inputFleetId,
        inputCreateBusDto,
      );
    });

    it('should create a bus with minimal data', async () => {
      // Arrange
      const inputFleetId = '456e7890-e89b-12d3-a456-426614174001';
      const inputCreateBusDto: CreateBusDto = {
        license_plate: '51F-123.45',
        brand: 'Hyundai',
        model: 'County',
        bus_type: BusType.CHAIR,
        seats: 45,
        ticket_price: 150000,
      };
      const expectedBus: Bus = {
        ...mockBus,
        description: null,
      };
      mockBusService.create.mockResolvedValue(expectedBus);

      // Act
      const actualResult = await controller.create(
        inputFleetId,
        inputCreateBusDto,
      );

      // Assert
      expect(actualResult).toEqual(expectedBus);
      expect(mockBusService.create).toHaveBeenCalledWith(
        inputFleetId,
        inputCreateBusDto,
      );
    });
  });

  describe('findAll', () => {
    it('should return all buses in a fleet', async () => {
      // Arrange
      const inputFleetId = '456e7890-e89b-12d3-a456-426614174001';
      const expectedBuses = [mockBus];
      mockBusService.findAllByFleet.mockResolvedValue(expectedBuses);

      // Act
      const actualResult = await controller.findAll(inputFleetId);

      // Assert
      expect(actualResult).toEqual(expectedBuses);
      expect(mockBusService.findAllByFleet).toHaveBeenCalledWith(inputFleetId);
    });

    it('should return empty array when no buses exist in fleet', async () => {
      // Arrange
      const inputFleetId = '456e7890-e89b-12d3-a456-426614174001';
      const expectedBuses: Bus[] = [];
      mockBusService.findAllByFleet.mockResolvedValue(expectedBuses);

      // Act
      const actualResult = await controller.findAll(inputFleetId);

      // Assert
      expect(actualResult).toEqual(expectedBuses);
      expect(mockBusService.findAllByFleet).toHaveBeenCalledWith(inputFleetId);
    });
  });

  describe('findOne', () => {
    it('should return a bus by id in a fleet', async () => {
      // Arrange
      const inputFleetId = '456e7890-e89b-12d3-a456-426614174001';
      const inputBusId = '123e4567-e89b-12d3-a456-426614174000';
      mockBusService.findOneInFleet.mockResolvedValue(mockBus);

      // Act
      const actualResult = await controller.findOne(inputFleetId, inputBusId);

      // Assert
      expect(actualResult).toEqual(mockBus);
      expect(mockBusService.findOneInFleet).toHaveBeenCalledWith(
        inputFleetId,
        inputBusId,
      );
    });
  });

  describe('update', () => {
    it('should update a bus in a fleet', async () => {
      // Arrange
      const inputFleetId = '456e7890-e89b-12d3-a456-426614174001';
      const inputBusId = '123e4567-e89b-12d3-a456-426614174000';
      const inputUpdateBusDto: UpdateBusDto = {
        license_plate: '51F-456.78',
        description: 'Updated description',
      };
      const expectedUpdatedBus: Bus = {
        ...mockBus,
        license_plate: '51F-456.78',
        description: 'Updated description',
        updated_at: new Date('2024-03-21T10:00:00Z'),
      };
      mockBusService.updateInFleet.mockResolvedValue(expectedUpdatedBus);

      // Act
      const actualResult = await controller.update(
        inputFleetId,
        inputBusId,
        inputUpdateBusDto,
      );

      // Assert
      expect(actualResult).toEqual(expectedUpdatedBus);
      expect(mockBusService.updateInFleet).toHaveBeenCalledWith(
        inputFleetId,
        inputBusId,
        inputUpdateBusDto,
      );
    });

    it('should update bus with partial data', async () => {
      // Arrange
      const inputFleetId = '456e7890-e89b-12d3-a456-426614174001';
      const inputBusId = '123e4567-e89b-12d3-a456-426614174000';
      const inputUpdateBusDto: UpdateBusDto = {
        seats: 50,
      };
      const expectedUpdatedBus: Bus = {
        ...mockBus,
        seats: 50,
        updated_at: new Date('2024-03-21T10:00:00Z'),
      };
      mockBusService.updateInFleet.mockResolvedValue(expectedUpdatedBus);

      // Act
      const actualResult = await controller.update(
        inputFleetId,
        inputBusId,
        inputUpdateBusDto,
      );

      // Assert
      expect(actualResult).toEqual(expectedUpdatedBus);
      expect(mockBusService.updateInFleet).toHaveBeenCalledWith(
        inputFleetId,
        inputBusId,
        inputUpdateBusDto,
      );
    });
  });

  describe('remove', () => {
    it('should delete a bus from a fleet', async () => {
      // Arrange
      const inputFleetId = '456e7890-e89b-12d3-a456-426614174001';
      const inputBusId = '123e4567-e89b-12d3-a456-426614174000';
      mockBusService.removeFromFleet.mockResolvedValue(mockBus);

      // Act
      const actualResult = await controller.remove(inputFleetId, inputBusId);

      // Assert
      expect(actualResult).toEqual(mockBus);
      expect(mockBusService.removeFromFleet).toHaveBeenCalledWith(
        inputFleetId,
        inputBusId,
      );
    });
  });

  describe('uploadImage', () => {
    it('should upload an image for a bus', async () => {
      // Arrange
      const inputFleetId = '456e7890-e89b-12d3-a456-426614174001';
      const inputBusId = '123e4567-e89b-12d3-a456-426614174000';
      const inputGenerateWebP = true;
      mockBusService.uploadBusImage.mockResolvedValue(mockUploadedImage);

      // Act
      const actualResult = await controller.uploadImage(
        inputFleetId,
        inputBusId,
        mockFile,
        inputGenerateWebP,
      );

      // Assert
      expect(actualResult).toEqual(mockUploadedImage);
      expect(mockBusService.uploadBusImage).toHaveBeenCalledWith(
        inputFleetId,
        inputBusId,
        mockFile,
        { generateWebP: inputGenerateWebP },
      );
    });

    it('should upload an image without WebP generation', async () => {
      // Arrange
      const inputFleetId = '456e7890-e89b-12d3-a456-426614174001';
      const inputBusId = '123e4567-e89b-12d3-a456-426614174000';
      const inputGenerateWebP = false;
      mockBusService.uploadBusImage.mockResolvedValue(mockUploadedImage);

      // Act
      const actualResult = await controller.uploadImage(
        inputFleetId,
        inputBusId,
        mockFile,
        inputGenerateWebP,
      );

      // Assert
      expect(actualResult).toEqual(mockUploadedImage);
      expect(mockBusService.uploadBusImage).toHaveBeenCalledWith(
        inputFleetId,
        inputBusId,
        mockFile,
        { generateWebP: inputGenerateWebP },
      );
    });
  });

  describe('getBusImages', () => {
    it('should return all images for a bus', async () => {
      // Arrange
      const inputFleetId = '456e7890-e89b-12d3-a456-426614174001';
      const inputBusId = '123e4567-e89b-12d3-a456-426614174000';
      const expectedImages = [mockUploadedImage];
      mockBusService.getBusImages.mockResolvedValue(expectedImages);

      // Act
      const actualResult = await controller.getBusImages(
        inputFleetId,
        inputBusId,
      );

      // Assert
      expect(actualResult).toEqual(expectedImages);
      expect(mockBusService.getBusImages).toHaveBeenCalledWith(
        inputFleetId,
        inputBusId,
      );
    });

    it('should return empty array when no images exist', async () => {
      // Arrange
      const inputFleetId = '456e7890-e89b-12d3-a456-426614174001';
      const inputBusId = '123e4567-e89b-12d3-a456-426614174000';
      const expectedImages: UploadedImage[] = [];
      mockBusService.getBusImages.mockResolvedValue(expectedImages);

      // Act
      const actualResult = await controller.getBusImages(
        inputFleetId,
        inputBusId,
      );

      // Assert
      expect(actualResult).toEqual(expectedImages);
      expect(mockBusService.getBusImages).toHaveBeenCalledWith(
        inputFleetId,
        inputBusId,
      );
    });
  });

  describe('deleteImage', () => {
    it('should delete a specific image from a bus', async () => {
      // Arrange
      const inputFleetId = '456e7890-e89b-12d3-a456-426614174001';
      const inputBusId = '123e4567-e89b-12d3-a456-426614174000';
      const inputImageId = 'image-123';
      mockBusService.deleteBusImage.mockResolvedValue(undefined);

      // Act
      const actualResult = await controller.deleteImage(
        inputFleetId,
        inputBusId,
        inputImageId,
      );

      // Assert
      expect(actualResult).toBeUndefined();
      expect(mockBusService.deleteBusImage).toHaveBeenCalledWith(
        inputFleetId,
        inputBusId,
        inputImageId,
      );
    });
  });

  describe('deleteAllImages', () => {
    it('should delete all images from a bus', async () => {
      // Arrange
      const inputFleetId = '456e7890-e89b-12d3-a456-426614174001';
      const inputBusId = '123e4567-e89b-12d3-a456-426614174000';
      mockBusService.deleteAllImages.mockResolvedValue(undefined);

      // Act
      const actualResult = await controller.deleteAllImages(
        inputFleetId,
        inputBusId,
      );

      // Assert
      expect(actualResult).toBeUndefined();
      expect(mockBusService.deleteAllImages).toHaveBeenCalledWith(
        inputFleetId,
        inputBusId,
      );
    });
  });

  describe('reorderImages', () => {
    it('should reorder images for a bus', async () => {
      // Arrange
      const inputFleetId = '456e7890-e89b-12d3-a456-426614174001';
      const inputBusId = '123e4567-e89b-12d3-a456-426614174000';
      const inputReorderDto: ReorderImagesDto = {
        imageIds: ['image-123', 'image-456'],
      };
      const expectedReorderedImages = [mockUploadedImage];
      mockBusService.reorderImages.mockResolvedValue(expectedReorderedImages);

      // Act
      const actualResult = await controller.reorderImages(
        inputFleetId,
        inputBusId,
        inputReorderDto,
      );

      // Assert
      expect(actualResult).toEqual(expectedReorderedImages);
      expect(mockBusService.reorderImages).toHaveBeenCalledWith(
        inputFleetId,
        inputBusId,
        inputReorderDto,
      );
    });
  });

  describe('seedBusImages', () => {
    it('should seed bus images and return statistics', async () => {
      // Arrange
      const expectedSeedResult = {
        downloadedCount: 10,
        processedCount: 8,
        updatedBusesCount: 5,
      };
      mockBusImageSeederService.seedBusImagesFromWeb.mockResolvedValue(
        expectedSeedResult,
      );

      // Act
      const actualResult = await controller.seedBusImages();

      // Assert
      expect(actualResult).toEqual(expectedSeedResult);
      expect(mockBusImageSeederService.seedBusImagesFromWeb).toHaveBeenCalled();
    });
  });

  describe('searchBuses', () => {
    const inputFleetId = '456e7890-e89b-12d3-a456-426614174001';

    it('should search buses with all filters applied', async () => {
      // Arrange
      const inputSearchDto: SearchBusDto = {
        search: 'Hyundai',
        busTypes: [BusType.CHAIR, BusType.LIMOUSINE],
        brands: ['Hyundai', 'Toyota'],
        minSeats: 20,
        maxSeats: 50,
        minPrice: 100000,
        maxPrice: 300000,
        isActive: true,
        hasImages: true,
        page: 1,
        limit: 20,
        sortBy: BusSortBy.BRAND,
        sortOrder: SortOrder.ASC,
      };
      mockBusService.searchInFleet.mockResolvedValue(mockSearchResult);

      // Act
      const actualResult = await controller.searchBuses(
        inputFleetId,
        inputSearchDto,
      );

      // Assert
      expect(actualResult).toEqual(mockSearchResult);
      expect(mockBusService.searchInFleet).toHaveBeenCalledWith(
        inputFleetId,
        inputSearchDto,
      );
    });

    it('should search buses with minimal filters', async () => {
      // Arrange
      const inputSearchDto: SearchBusDto = {
        page: 1,
        limit: 20,
        sortBy: BusSortBy.CREATED_AT,
        sortOrder: SortOrder.DESC,
      };
      mockBusService.searchInFleet.mockResolvedValue(mockSearchResult);

      // Act
      const actualResult = await controller.searchBuses(
        inputFleetId,
        inputSearchDto,
      );

      // Assert
      expect(actualResult).toEqual(mockSearchResult);
      expect(mockBusService.searchInFleet).toHaveBeenCalledWith(
        inputFleetId,
        inputSearchDto,
      );
    });

    it('should search buses by search term only', async () => {
      // Arrange
      const inputSearchDto: SearchBusDto = {
        search: '51F',
        page: 1,
        limit: 20,
        sortBy: BusSortBy.CREATED_AT,
        sortOrder: SortOrder.DESC,
      };
      mockBusService.searchInFleet.mockResolvedValue(mockSearchResult);

      // Act
      const actualResult = await controller.searchBuses(
        inputFleetId,
        inputSearchDto,
      );

      // Assert
      expect(actualResult).toEqual(mockSearchResult);
      expect(mockBusService.searchInFleet).toHaveBeenCalledWith(
        inputFleetId,
        inputSearchDto,
      );
    });

    it('should search buses by bus type filter', async () => {
      // Arrange
      const inputSearchDto: SearchBusDto = {
        busTypes: [BusType.LIMOUSINE],
        page: 1,
        limit: 20,
        sortBy: BusSortBy.CREATED_AT,
        sortOrder: SortOrder.DESC,
      };
      mockBusService.searchInFleet.mockResolvedValue(mockSearchResult);

      // Act
      const actualResult = await controller.searchBuses(
        inputFleetId,
        inputSearchDto,
      );

      // Assert
      expect(actualResult).toEqual(mockSearchResult);
      expect(mockBusService.searchInFleet).toHaveBeenCalledWith(
        inputFleetId,
        inputSearchDto,
      );
    });

    it('should search buses by seat range', async () => {
      // Arrange
      const inputSearchDto: SearchBusDto = {
        minSeats: 30,
        maxSeats: 60,
        page: 1,
        limit: 20,
        sortBy: BusSortBy.SEATS,
        sortOrder: SortOrder.ASC,
      };
      mockBusService.searchInFleet.mockResolvedValue(mockSearchResult);

      // Act
      const actualResult = await controller.searchBuses(
        inputFleetId,
        inputSearchDto,
      );

      // Assert
      expect(actualResult).toEqual(mockSearchResult);
      expect(mockBusService.searchInFleet).toHaveBeenCalledWith(
        inputFleetId,
        inputSearchDto,
      );
    });

    it('should search buses by price range', async () => {
      // Arrange
      const inputSearchDto: SearchBusDto = {
        minPrice: 100000,
        maxPrice: 200000,
        page: 1,
        limit: 20,
        sortBy: BusSortBy.TICKET_PRICE,
        sortOrder: SortOrder.ASC,
      };
      mockBusService.searchInFleet.mockResolvedValue(mockSearchResult);

      // Act
      const actualResult = await controller.searchBuses(
        inputFleetId,
        inputSearchDto,
      );

      // Assert
      expect(actualResult).toEqual(mockSearchResult);
      expect(mockBusService.searchInFleet).toHaveBeenCalledWith(
        inputFleetId,
        inputSearchDto,
      );
    });

    it('should search only active buses', async () => {
      // Arrange
      const inputSearchDto: SearchBusDto = {
        isActive: true,
        page: 1,
        limit: 20,
        sortBy: BusSortBy.CREATED_AT,
        sortOrder: SortOrder.DESC,
      };
      mockBusService.searchInFleet.mockResolvedValue(mockSearchResult);

      // Act
      const actualResult = await controller.searchBuses(
        inputFleetId,
        inputSearchDto,
      );

      // Assert
      expect(actualResult).toEqual(mockSearchResult);
      expect(mockBusService.searchInFleet).toHaveBeenCalledWith(
        inputFleetId,
        inputSearchDto,
      );
    });

    it('should search only inactive buses', async () => {
      // Arrange
      const inputSearchDto: SearchBusDto = {
        isActive: false,
        page: 1,
        limit: 20,
        sortBy: BusSortBy.CREATED_AT,
        sortOrder: SortOrder.DESC,
      };
      const inactiveBusResult: SearchBusResult = {
        buses: [],
        total: 0,
        page: 1,
        limit: 20,
        totalPages: 0,
      };
      mockBusService.searchInFleet.mockResolvedValue(inactiveBusResult);

      // Act
      const actualResult = await controller.searchBuses(
        inputFleetId,
        inputSearchDto,
      );

      // Assert
      expect(actualResult).toEqual(inactiveBusResult);
      expect(mockBusService.searchInFleet).toHaveBeenCalledWith(
        inputFleetId,
        inputSearchDto,
      );
    });

    it('should search buses with images only', async () => {
      // Arrange
      const inputSearchDto: SearchBusDto = {
        hasImages: true,
        page: 1,
        limit: 20,
        sortBy: BusSortBy.CREATED_AT,
        sortOrder: SortOrder.DESC,
      };
      mockBusService.searchInFleet.mockResolvedValue(mockSearchResult);

      // Act
      const actualResult = await controller.searchBuses(
        inputFleetId,
        inputSearchDto,
      );

      // Assert
      expect(actualResult).toEqual(mockSearchResult);
      expect(mockBusService.searchInFleet).toHaveBeenCalledWith(
        inputFleetId,
        inputSearchDto,
      );
    });

    it('should search buses without images', async () => {
      // Arrange
      const inputSearchDto: SearchBusDto = {
        hasImages: false,
        page: 1,
        limit: 20,
        sortBy: BusSortBy.CREATED_AT,
        sortOrder: SortOrder.DESC,
      };
      mockBusService.searchInFleet.mockResolvedValue(mockSearchResult);

      // Act
      const actualResult = await controller.searchBuses(
        inputFleetId,
        inputSearchDto,
      );

      // Assert
      expect(actualResult).toEqual(mockSearchResult);
      expect(mockBusService.searchInFleet).toHaveBeenCalledWith(
        inputFleetId,
        inputSearchDto,
      );
    });

    it('should handle pagination correctly', async () => {
      // Arrange
      const inputSearchDto: SearchBusDto = {
        page: 2,
        limit: 10,
        sortBy: BusSortBy.CREATED_AT,
        sortOrder: SortOrder.DESC,
      };
      const paginatedResult: SearchBusResult = {
        buses: [mockBus],
        total: 25,
        page: 2,
        limit: 10,
        totalPages: 3,
      };
      mockBusService.searchInFleet.mockResolvedValue(paginatedResult);

      // Act
      const actualResult = await controller.searchBuses(
        inputFleetId,
        inputSearchDto,
      );

      // Assert
      expect(actualResult).toEqual(paginatedResult);
      expect(actualResult.page).toBe(2);
      expect(actualResult.limit).toBe(10);
      expect(actualResult.totalPages).toBe(3);
      expect(mockBusService.searchInFleet).toHaveBeenCalledWith(
        inputFleetId,
        inputSearchDto,
      );
    });

    it('should handle empty search results', async () => {
      // Arrange
      const inputSearchDto: SearchBusDto = {
        search: 'NonExistentBus',
        page: 1,
        limit: 20,
        sortBy: BusSortBy.CREATED_AT,
        sortOrder: SortOrder.DESC,
      };
      const emptyResult: SearchBusResult = {
        buses: [],
        total: 0,
        page: 1,
        limit: 20,
        totalPages: 0,
      };
      mockBusService.searchInFleet.mockResolvedValue(emptyResult);

      // Act
      const actualResult = await controller.searchBuses(
        inputFleetId,
        inputSearchDto,
      );

      // Assert
      expect(actualResult).toEqual(emptyResult);
      expect(actualResult.buses).toHaveLength(0);
      expect(actualResult.total).toBe(0);
      expect(mockBusService.searchInFleet).toHaveBeenCalledWith(
        inputFleetId,
        inputSearchDto,
      );
    });

    it('should search buses with different sorting options', async () => {
      // Arrange - Test all sort fields
      const sortingTests = [
        { sortBy: BusSortBy.LICENSE_PLATE, sortOrder: SortOrder.ASC },
        { sortBy: BusSortBy.BRAND, sortOrder: SortOrder.DESC },
        { sortBy: BusSortBy.MODEL, sortOrder: SortOrder.ASC },
        { sortBy: BusSortBy.SEATS, sortOrder: SortOrder.DESC },
        { sortBy: BusSortBy.TICKET_PRICE, sortOrder: SortOrder.ASC },
        { sortBy: BusSortBy.UPDATED_AT, sortOrder: SortOrder.DESC },
      ];

      for (const sortTest of sortingTests) {
        const inputSearchDto: SearchBusDto = {
          page: 1,
          limit: 20,
          sortBy: sortTest.sortBy,
          sortOrder: sortTest.sortOrder,
        };
        mockBusService.searchInFleet.mockResolvedValue(mockSearchResult);

        // Act
        const actualResult = await controller.searchBuses(
          inputFleetId,
          inputSearchDto,
        );

        // Assert
        expect(actualResult).toEqual(mockSearchResult);
        expect(mockBusService.searchInFleet).toHaveBeenCalledWith(
          inputFleetId,
          inputSearchDto,
        );
      }
    });

    it('should handle multiple bus types filter', async () => {
      // Arrange
      const inputSearchDto: SearchBusDto = {
        busTypes: [BusType.CHAIR, BusType.BED, BusType.LIMOUSINE],
        page: 1,
        limit: 20,
        sortBy: BusSortBy.CREATED_AT,
        sortOrder: SortOrder.DESC,
      };
      mockBusService.searchInFleet.mockResolvedValue(mockSearchResult);

      // Act
      const actualResult = await controller.searchBuses(
        inputFleetId,
        inputSearchDto,
      );

      // Assert
      expect(actualResult).toEqual(mockSearchResult);
      expect(mockBusService.searchInFleet).toHaveBeenCalledWith(
        inputFleetId,
        inputSearchDto,
      );
    });

    it('should handle multiple brands filter', async () => {
      // Arrange
      const inputSearchDto: SearchBusDto = {
        brands: ['Hyundai', 'Toyota', 'Mercedes'],
        page: 1,
        limit: 20,
        sortBy: BusSortBy.BRAND,
        sortOrder: SortOrder.ASC,
      };
      mockBusService.searchInFleet.mockResolvedValue(mockSearchResult);

      // Act
      const actualResult = await controller.searchBuses(
        inputFleetId,
        inputSearchDto,
      );

      // Assert
      expect(actualResult).toEqual(mockSearchResult);
      expect(mockBusService.searchInFleet).toHaveBeenCalledWith(
        inputFleetId,
        inputSearchDto,
      );
    });

    it('should handle edge case with large page numbers', async () => {
      // Arrange
      const inputSearchDto: SearchBusDto = {
        page: 100,
        limit: 20,
        sortBy: BusSortBy.CREATED_AT,
        sortOrder: SortOrder.DESC,
      };
      const emptyResult: SearchBusResult = {
        buses: [],
        total: 10,
        page: 100,
        limit: 20,
        totalPages: 1,
      };
      mockBusService.searchInFleet.mockResolvedValue(emptyResult);

      // Act
      const actualResult = await controller.searchBuses(
        inputFleetId,
        inputSearchDto,
      );

      // Assert
      expect(actualResult).toEqual(emptyResult);
      expect(actualResult.buses).toHaveLength(0);
      expect(mockBusService.searchInFleet).toHaveBeenCalledWith(
        inputFleetId,
        inputSearchDto,
      );
    });

    it('should handle combined complex filters', async () => {
      // Arrange
      const inputSearchDto: SearchBusDto = {
        search: 'comfortable',
        busTypes: [BusType.LIMOUSINE],
        brands: ['Mercedes'],
        minSeats: 40,
        maxSeats: 60,
        minPrice: 200000,
        maxPrice: 500000,
        isActive: true,
        hasImages: true,
        page: 1,
        limit: 5,
        sortBy: BusSortBy.TICKET_PRICE,
        sortOrder: SortOrder.DESC,
      };
      mockBusService.searchInFleet.mockResolvedValue(mockSearchResult);

      // Act
      const actualResult = await controller.searchBuses(
        inputFleetId,
        inputSearchDto,
      );

      // Assert
      expect(actualResult).toEqual(mockSearchResult);
      expect(mockBusService.searchInFleet).toHaveBeenCalledWith(
        inputFleetId,
        inputSearchDto,
      );
    });

    // Route-based search tests
    it('should search buses by route parameters', async () => {
      // Arrange
      const inputSearchDto: SearchBusDto = {
        fromPlaceId: 24,
        toPlaceId: 27,
        departureDate: '2025-06-16',
        numTickets: 1,
        page: 1,
        limit: 20,
        sortBy: BusSortBy.CREATED_AT,
        sortOrder: SortOrder.DESC,
      };
      mockBusService.searchInFleet.mockResolvedValue(mockSearchResult);

      // Act
      const actualResult = await controller.searchBuses(
        inputFleetId,
        inputSearchDto,
      );

      // Assert
      expect(actualResult).toEqual(mockSearchResult);
      expect(mockBusService.searchInFleet).toHaveBeenCalledWith(
        inputFleetId,
        inputSearchDto,
      );
    });

    it('should search buses by departure place only', async () => {
      // Arrange
      const inputSearchDto: SearchBusDto = {
        fromPlaceId: 24,
        page: 1,
        limit: 20,
        sortBy: BusSortBy.CREATED_AT,
        sortOrder: SortOrder.DESC,
      };
      mockBusService.searchInFleet.mockResolvedValue(mockSearchResult);

      // Act
      const actualResult = await controller.searchBuses(
        inputFleetId,
        inputSearchDto,
      );

      // Assert
      expect(actualResult).toEqual(mockSearchResult);
      expect(mockBusService.searchInFleet).toHaveBeenCalledWith(
        inputFleetId,
        inputSearchDto,
      );
    });

    it('should search buses by arrival place only', async () => {
      // Arrange
      const inputSearchDto: SearchBusDto = {
        toPlaceId: 27,
        page: 1,
        limit: 20,
        sortBy: BusSortBy.CREATED_AT,
        sortOrder: SortOrder.DESC,
      };
      mockBusService.searchInFleet.mockResolvedValue(mockSearchResult);

      // Act
      const actualResult = await controller.searchBuses(
        inputFleetId,
        inputSearchDto,
      );

      // Assert
      expect(actualResult).toEqual(mockSearchResult);
      expect(mockBusService.searchInFleet).toHaveBeenCalledWith(
        inputFleetId,
        inputSearchDto,
      );
    });

    it('should search buses by departure date only', async () => {
      // Arrange
      const inputSearchDto: SearchBusDto = {
        departureDate: '2025-06-16',
        page: 1,
        limit: 20,
        sortBy: BusSortBy.CREATED_AT,
        sortOrder: SortOrder.DESC,
      };
      mockBusService.searchInFleet.mockResolvedValue(mockSearchResult);

      // Act
      const actualResult = await controller.searchBuses(
        inputFleetId,
        inputSearchDto,
      );

      // Assert
      expect(actualResult).toEqual(mockSearchResult);
      expect(mockBusService.searchInFleet).toHaveBeenCalledWith(
        inputFleetId,
        inputSearchDto,
      );
    });

    it('should search buses by number of tickets required', async () => {
      // Arrange
      const inputSearchDto: SearchBusDto = {
        numTickets: 5,
        page: 1,
        limit: 20,
        sortBy: BusSortBy.SEATS,
        sortOrder: SortOrder.DESC,
      };
      mockBusService.searchInFleet.mockResolvedValue(mockSearchResult);

      // Act
      const actualResult = await controller.searchBuses(
        inputFleetId,
        inputSearchDto,
      );

      // Assert
      expect(actualResult).toEqual(mockSearchResult);
      expect(mockBusService.searchInFleet).toHaveBeenCalledWith(
        inputFleetId,
        inputSearchDto,
      );
    });

    it('should handle route search with bus property filters combined', async () => {
      // Arrange
      const inputSearchDto: SearchBusDto = {
        fromPlaceId: 24,
        toPlaceId: 27,
        departureDate: '2025-06-16',
        numTickets: 2,
        busTypes: [BusType.CHAIR],
        minSeats: 30,
        isActive: true,
        page: 1,
        limit: 20,
        sortBy: BusSortBy.TICKET_PRICE,
        sortOrder: SortOrder.ASC,
      };
      mockBusService.searchInFleet.mockResolvedValue(mockSearchResult);

      // Act
      const actualResult = await controller.searchBuses(
        inputFleetId,
        inputSearchDto,
      );

      // Assert
      expect(actualResult).toEqual(mockSearchResult);
      expect(mockBusService.searchInFleet).toHaveBeenCalledWith(
        inputFleetId,
        inputSearchDto,
      );
    });

    it('should handle route search with large number of tickets', async () => {
      // Arrange
      const inputSearchDto: SearchBusDto = {
        fromPlaceId: 24,
        toPlaceId: 27,
        numTickets: 40,
        minSeats: 45,
        page: 1,
        limit: 20,
        sortBy: BusSortBy.SEATS,
        sortOrder: SortOrder.DESC,
      };
      mockBusService.searchInFleet.mockResolvedValue(mockSearchResult);

      // Act
      const actualResult = await controller.searchBuses(
        inputFleetId,
        inputSearchDto,
      );

      // Assert
      expect(actualResult).toEqual(mockSearchResult);
      expect(mockBusService.searchInFleet).toHaveBeenCalledWith(
        inputFleetId,
        inputSearchDto,
      );
    });

    it('should handle route search with weekend departure date', async () => {
      // Arrange
      const inputSearchDto: SearchBusDto = {
        fromPlaceId: 10,
        toPlaceId: 15,
        departureDate: '2025-06-21', // Saturday
        numTickets: 1,
        page: 1,
        limit: 20,
        sortBy: BusSortBy.CREATED_AT,
        sortOrder: SortOrder.DESC,
      };
      mockBusService.searchInFleet.mockResolvedValue(mockSearchResult);

      // Act
      const actualResult = await controller.searchBuses(
        inputFleetId,
        inputSearchDto,
      );

      // Assert
      expect(actualResult).toEqual(mockSearchResult);
      expect(mockBusService.searchInFleet).toHaveBeenCalledWith(
        inputFleetId,
        inputSearchDto,
      );
    });

    it('should handle route search with no results', async () => {
      // Arrange
      const inputSearchDto: SearchBusDto = {
        fromPlaceId: 999, // Non-existent place
        toPlaceId: 888, // Non-existent place
        departureDate: '2025-06-16',
        numTickets: 1,
        page: 1,
        limit: 20,
        sortBy: BusSortBy.CREATED_AT,
        sortOrder: SortOrder.DESC,
      };
      const emptyResult: SearchBusResult = {
        buses: [],
        total: 0,
        page: 1,
        limit: 20,
        totalPages: 0,
      };
      mockBusService.searchInFleet.mockResolvedValue(emptyResult);

      // Act
      const actualResult = await controller.searchBuses(
        inputFleetId,
        inputSearchDto,
      );

      // Assert
      expect(actualResult).toEqual(emptyResult);
      expect(actualResult.buses).toHaveLength(0);
      expect(mockBusService.searchInFleet).toHaveBeenCalledWith(
        inputFleetId,
        inputSearchDto,
      );
    });

    it('should handle all parameters in real-world scenario', async () => {
      // Arrange - Complete search with all possible parameters
      const inputSearchDto: SearchBusDto = {
        search: 'express',
        fromPlaceId: 24,
        toPlaceId: 27,
        departureDate: '2025-06-16',
        numTickets: 3,
        busTypes: [BusType.CHAIR, BusType.LIMOUSINE],
        brands: ['Hyundai', 'Toyota'],
        minSeats: 25,
        maxSeats: 60,
        minPrice: 100000,
        maxPrice: 400000,
        isActive: true,
        hasImages: true,
        page: 1,
        limit: 10,
        sortBy: BusSortBy.TICKET_PRICE,
        sortOrder: SortOrder.ASC,
      };
      mockBusService.searchInFleet.mockResolvedValue(mockSearchResult);

      // Act
      const actualResult = await controller.searchBuses(
        inputFleetId,
        inputSearchDto,
      );

      // Assert
      expect(actualResult).toEqual(mockSearchResult);
      expect(mockBusService.searchInFleet).toHaveBeenCalledWith(
        inputFleetId,
        inputSearchDto,
      );
    });
  });

  // Enhanced existing tests with more edge cases
  describe('findAll - Enhanced', () => {
    it('should return all buses in a fleet', async () => {
      // Arrange
      const inputFleetId = '456e7890-e89b-12d3-a456-426614174001';
      const expectedBuses = [mockBus];
      mockBusService.findAllByFleet.mockResolvedValue(expectedBuses);

      // Act
      const actualResult = await controller.findAll(inputFleetId);

      // Assert
      expect(actualResult).toEqual(expectedBuses);
      expect(mockBusService.findAllByFleet).toHaveBeenCalledWith(inputFleetId);
      expect(mockBusService.findAllByFleet).toHaveBeenCalledTimes(1);
    });

    it('should return empty array when no buses exist in fleet', async () => {
      // Arrange
      const inputFleetId = '456e7890-e89b-12d3-a456-426614174001';
      const expectedBuses: Bus[] = [];
      mockBusService.findAllByFleet.mockResolvedValue(expectedBuses);

      // Act
      const actualResult = await controller.findAll(inputFleetId);

      // Assert
      expect(actualResult).toEqual(expectedBuses);
      expect(actualResult).toHaveLength(0);
      expect(mockBusService.findAllByFleet).toHaveBeenCalledWith(inputFleetId);
    });

    it('should handle multiple buses in fleet', async () => {
      // Arrange
      const inputFleetId = '456e7890-e89b-12d3-a456-426614174001';
      const multipleBuses = [
        mockBus,
        { ...mockBus, id: 'bus-2', license_plate: '51F-456.78' },
        { ...mockBus, id: 'bus-3', license_plate: '51F-789.01' },
      ];
      mockBusService.findAllByFleet.mockResolvedValue(multipleBuses);

      // Act
      const actualResult = await controller.findAll(inputFleetId);

      // Assert
      expect(actualResult).toEqual(multipleBuses);
      expect(actualResult).toHaveLength(3);
      expect(mockBusService.findAllByFleet).toHaveBeenCalledWith(inputFleetId);
    });
  });

  describe('findOne - Enhanced', () => {
    it('should return a bus by id in a fleet', async () => {
      // Arrange
      const inputFleetId = '456e7890-e89b-12d3-a456-426614174001';
      const inputBusId = '123e4567-e89b-12d3-a456-426614174000';
      mockBusService.findOneInFleet.mockResolvedValue(mockBus);

      // Act
      const actualResult = await controller.findOne(inputFleetId, inputBusId);

      // Assert
      expect(actualResult).toEqual(mockBus);
      expect(mockBusService.findOneInFleet).toHaveBeenCalledWith(
        inputFleetId,
        inputBusId,
      );
      expect(mockBusService.findOneInFleet).toHaveBeenCalledTimes(1);
    });

    it('should handle bus with different bus types', async () => {
      // Arrange
      const inputFleetId = '456e7890-e89b-12d3-a456-426614174001';
      const inputBusId = '123e4567-e89b-12d3-a456-426614174000';
      const limousinesBus = { ...mockBus, bus_type: BusType.LIMOUSINE };
      mockBusService.findOneInFleet.mockResolvedValue(limousinesBus);

      // Act
      const actualResult = await controller.findOne(inputFleetId, inputBusId);

      // Assert
      expect(actualResult).toEqual(limousinesBus);
      expect(actualResult.bus_type).toBe(BusType.LIMOUSINE);
      expect(mockBusService.findOneInFleet).toHaveBeenCalledWith(
        inputFleetId,
        inputBusId,
      );
    });
  });
});
