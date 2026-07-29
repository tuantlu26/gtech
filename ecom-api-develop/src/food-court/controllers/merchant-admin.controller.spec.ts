import { Test, TestingModule } from '@nestjs/testing';
import { MerchantAdminController } from './merchant-admin.controller';
import { MerchantAdminService } from '../services/merchant-admin.service';

describe('MerchantAdminController', () => {
  let controller: MerchantAdminController;
  let service: MerchantAdminService;

  const mockMerchantAdminService = {
    getAllMerchants: jest.fn(),
    getMerchantById: jest.fn(),
    createMerchant: jest.fn(),
    updateMerchant: jest.fn(),
    deleteMerchant: jest.fn(),
    toggleMerchantStatus: jest.fn(),
    getMerchantStatistics: jest.fn(),
    uploadCoverImage: jest.fn(),
    deleteCoverImage: jest.fn(),
    uploadLogoImage: jest.fn(),
    deleteLogoImage: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [MerchantAdminController],
      providers: [
        {
          provide: MerchantAdminService,
          useValue: mockMerchantAdminService,
        },
      ],
    }).compile();

    controller = module.get<MerchantAdminController>(MerchantAdminController);
    service = module.get<MerchantAdminService>(MerchantAdminService);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  describe('getAllMerchants', () => {
    it('should return paginated merchants', async () => {
      const expectedResult = {
        merchants: [],
        total: 0,
        page: 1,
        limit: 10,
        pages: 0,
      };

      mockMerchantAdminService.getAllMerchants.mockResolvedValue(
        expectedResult,
      );

      const result = await controller.getAllMerchants({});

      expect(result).toEqual(expectedResult);
      expect(service.getAllMerchants).toHaveBeenCalledWith({});
    });
  });

  describe('getMerchantById', () => {
    it('should return a merchant by id', async () => {
      const merchantId = 'test-merchant-id';
      const expectedMerchant = { id: merchantId, name: 'Test Merchant' };

      mockMerchantAdminService.getMerchantById.mockResolvedValue(
        expectedMerchant,
      );

      const result = await controller.getMerchantById(merchantId);

      expect(result).toEqual(expectedMerchant);
      expect(service.getMerchantById).toHaveBeenCalledWith(merchantId);
    });
  });

  describe('testAdminAccess', () => {
    it('should return test access confirmation', () => {
      const result = controller.testAdminAccess();

      expect(result).toHaveProperty('message');
      expect(result).toHaveProperty('timestamp');
      expect(result.message).toBe('Merchant management admin access confirmed');
    });
  });

  describe('Image Management', () => {
    const merchantId = '123e4567-e89b-12d3-a456-426614174000';
    const mockFile = {
      fieldname: 'file',
      originalname: 'test-image.jpg',
      encoding: '7bit',
      mimetype: 'image/jpeg',
      size: 1024000,
      buffer: Buffer.from('test-image-data'),
    } as Express.Multer.File;

    const mockUploadedImage = {
      id: 'image-123',
      originalName: 'test-image.jpg',
      sizes: {
        thumbnail: 'https://example.com/thumbnail.jpg',
        small: 'https://example.com/small.jpg',
        medium: 'https://example.com/medium.jpg',
        large: 'https://example.com/large.jpg',
        original: 'https://example.com/original.jpg',
      },
      uploadedAt: new Date(),
    };

    describe('uploadCoverImage', () => {
      it('should upload a cover image for a merchant', async () => {
        mockMerchantAdminService.uploadCoverImage.mockResolvedValue(
          mockUploadedImage,
        );

        const result = await controller.uploadCoverImage(
          merchantId,
          mockFile,
          true,
        );

        expect(result).toEqual(mockUploadedImage);
        expect(mockMerchantAdminService.uploadCoverImage).toHaveBeenCalledWith(
          merchantId,
          mockFile,
          { generateWebP: true },
        );
      });
    });

    describe('deleteCoverImage', () => {
      it('should delete cover image for a merchant', async () => {
        mockMerchantAdminService.deleteCoverImage.mockResolvedValue(undefined);

        await controller.deleteCoverImage(merchantId);

        expect(mockMerchantAdminService.deleteCoverImage).toHaveBeenCalledWith(
          merchantId,
        );
      });
    });

    describe('uploadLogoImage', () => {
      it('should upload a logo image for a merchant', async () => {
        mockMerchantAdminService.uploadLogoImage.mockResolvedValue(
          mockUploadedImage,
        );

        const result = await controller.uploadLogoImage(
          merchantId,
          mockFile,
          true,
        );

        expect(result).toEqual(mockUploadedImage);
        expect(mockMerchantAdminService.uploadLogoImage).toHaveBeenCalledWith(
          merchantId,
          mockFile,
          { generateWebP: true },
        );
      });
    });

    describe('deleteLogoImage', () => {
      it('should delete logo image for a merchant', async () => {
        mockMerchantAdminService.deleteLogoImage.mockResolvedValue(undefined);

        await controller.deleteLogoImage(merchantId);

        expect(mockMerchantAdminService.deleteLogoImage).toHaveBeenCalledWith(
          merchantId,
        );
      });
    });
  });
});
