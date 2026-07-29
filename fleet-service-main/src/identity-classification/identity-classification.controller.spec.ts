import { Test, TestingModule } from '@nestjs/testing';
import { IdentityClassificationController } from './identity-classification.controller';
import { IdentityClassificationService } from './identity-classification.service';
import { CreateIdentityClassificationDto } from './dto/create-identity-classification.dto';
import { UpdateIdentityClassificationDto } from './dto/update-identity-classification.dto';
import {
  IdentityClassificationType,
  IdentityClassificationStatus,
  IdentityMethodType,
} from './entities/identity-classification.entity';

describe('IdentityClassificationController', () => {
  let controller: IdentityClassificationController;
  let service: IdentityClassificationService;

  const mockIdentityClassificationService = {
    createIdentityClassification: jest.fn(),
    findAllIdentityClassifications: jest.fn(),
    findIdentityClassificationById: jest.fn(),
    updateIdentityClassification: jest.fn(),
    deleteIdentityClassification: jest.fn(),
    permanentDeleteIdentityClassification: jest.fn(),
    getIdentityGroups: jest.fn(),
  };

  const mockIdentityClassification = {
    id: '123e4567-e89b-12d3-a456-426614174000',
    classification_name: 'Senior Driver',
    classification_code: 'DRV001',
    identity_group: 'Drivers',
    type: IdentityClassificationType.EMPLOYEE,
    status: IdentityClassificationStatus.ACTIVE,
    card_identifier: 'CARD123456',
    qr_code: 'QR_DATA_STRING',
    fingerprint_template: null,
    face_template: null,
    description: 'Senior level driver classification',
    is_active: true,
    created_at: new Date(),
    updated_at: new Date(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [IdentityClassificationController],
      providers: [
        {
          provide: IdentityClassificationService,
          useValue: mockIdentityClassificationService,
        },
      ],
    }).compile();

    controller = module.get<IdentityClassificationController>(
      IdentityClassificationController,
    );
    service = module.get<IdentityClassificationService>(
      IdentityClassificationService,
    );
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  describe('createIdentityClassification', () => {
    it('should create a new identity classification', async () => {
      const createDto: CreateIdentityClassificationDto = {
        classification_name: 'Senior Driver',
        classification_code: 'DRV001',
        identity_group_id: '123e4567-e89b-12d3-a456-426614174001',
        type: IdentityClassificationType.EMPLOYEE,
        status: IdentityClassificationStatus.ACTIVE,
        identity_method: IdentityMethodType.CARD,
      };

      mockIdentityClassificationService.createIdentityClassification.mockResolvedValue(
        mockIdentityClassification,
      );

      const result = await controller.createIdentityClassification(createDto);

      expect(service.createIdentityClassification).toHaveBeenCalledWith(
        createDto,
      );
      expect(result).toEqual(mockIdentityClassification);
    });
  });

  describe('findAllIdentityClassifications', () => {
    it('should return paginated identity classifications', async () => {
      const queryDto = { page: 1, limit: 10 };
      const expectedResult = {
        data: [mockIdentityClassification],
        total: 1,
        page: 1,
        limit: 10,
        totalPages: 1,
      };

      mockIdentityClassificationService.findAllIdentityClassifications.mockResolvedValue(
        expectedResult,
      );

      const result = await controller.findAllIdentityClassifications(queryDto);

      expect(service.findAllIdentityClassifications).toHaveBeenCalledWith(
        queryDto,
      );
      expect(result).toEqual(expectedResult);
    });
  });

  describe('findIdentityClassificationById', () => {
    it('should return a specific identity classification', async () => {
      const id = '123e4567-e89b-12d3-a456-426614174000';

      mockIdentityClassificationService.findIdentityClassificationById.mockResolvedValue(
        mockIdentityClassification,
      );

      const result = await controller.findIdentityClassificationById(id);

      expect(service.findIdentityClassificationById).toHaveBeenCalledWith(id);
      expect(result).toEqual(mockIdentityClassification);
    });
  });

  describe('updateIdentityClassification', () => {
    it('should update an identity classification', async () => {
      const id = '123e4567-e89b-12d3-a456-426614174000';
      const updateDto: UpdateIdentityClassificationDto = {
        classification_name: 'Updated Senior Driver',
      };

      const updatedClassification = {
        ...mockIdentityClassification,
        ...updateDto,
      };

      mockIdentityClassificationService.updateIdentityClassification.mockResolvedValue(
        updatedClassification,
      );

      const result = await controller.updateIdentityClassification(
        id,
        updateDto,
      );

      expect(service.updateIdentityClassification).toHaveBeenCalledWith(
        id,
        updateDto,
      );
      expect(result).toEqual(updatedClassification);
    });
  });

  describe('deleteIdentityClassification', () => {
    it('should soft delete an identity classification', async () => {
      const id = '123e4567-e89b-12d3-a456-426614174000';

      mockIdentityClassificationService.deleteIdentityClassification.mockResolvedValue(
        undefined,
      );

      await controller.deleteIdentityClassification(id);

      expect(service.deleteIdentityClassification).toHaveBeenCalledWith(id);
    });
  });

  describe('getIdentityGroups', () => {
    it('should return list of identity groups', async () => {
      const groups = ['Drivers', 'Operators', 'Maintenance'];

      mockIdentityClassificationService.getIdentityGroups.mockResolvedValue(
        groups,
      );

      const result = await controller.getIdentityGroups();

      expect(service.getIdentityGroups).toHaveBeenCalled();
      expect(result).toEqual(groups);
    });
  });
});
