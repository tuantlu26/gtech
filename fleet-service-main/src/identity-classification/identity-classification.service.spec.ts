import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ConflictException, NotFoundException } from '@nestjs/common';
import { IdentityClassificationService } from './identity-classification.service';
import {
  IdentityClassification,
  IdentityClassificationType,
  IdentityClassificationStatus,
  IdentityMethodType,
} from './entities/identity-classification.entity';

describe('IdentityClassificationService', () => {
  let service: IdentityClassificationService;
  let repository: Repository<IdentityClassification>;

  const mockRepository = {
    create: jest.fn(),
    save: jest.fn(),
    findOne: jest.fn(),
    createQueryBuilder: jest.fn(),
    remove: jest.fn(),
  };

  const mockIdentityClassification = {
    id: '123e4567-e89b-12d3-a456-426614174000',
    classification_name: 'Senior Driver',
    classification_code: 'DRV001',
    identity_group_id: '123e4567-e89b-12d3-a456-426614174001',
    type: IdentityClassificationType.EMPLOYEE,
    status: IdentityClassificationStatus.ACTIVE,
    identity_method: IdentityMethodType.CARD,
    is_active: true,
    created_at: new Date(),
    updated_at: new Date(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        IdentityClassificationService,
        {
          provide: getRepositoryToken(IdentityClassification),
          useValue: mockRepository,
        },
      ],
    }).compile();

    service = module.get<IdentityClassificationService>(
      IdentityClassificationService,
    );
    repository = module.get<Repository<IdentityClassification>>(
      getRepositoryToken(IdentityClassification),
    );
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('createIdentityClassification', () => {
    it('should create a new identity classification', async () => {
      const createDto = {
        classification_name: 'Senior Driver',
        classification_code: 'DRV001',
        identity_group_id: '123e4567-e89b-12d3-a456-426614174001',
        type: IdentityClassificationType.EMPLOYEE,
        status: IdentityClassificationStatus.ACTIVE,
        identity_method: IdentityMethodType.FINGERPRINT,
      };

      mockRepository.findOne.mockResolvedValue(null);
      mockRepository.create.mockReturnValue(mockIdentityClassification);
      mockRepository.save.mockResolvedValue(mockIdentityClassification);

      const result = await service.createIdentityClassification(createDto);

      expect(mockRepository.findOne).toHaveBeenCalledWith({
        where: { classification_code: 'DRV001', is_active: true },
      });
      expect(mockRepository.create).toHaveBeenCalledWith(createDto);
      expect(mockRepository.save).toHaveBeenCalledWith(
        mockIdentityClassification,
      );
      expect(result).toEqual(mockIdentityClassification);
    });

    it('should throw ConflictException if code already exists', async () => {
      const createDto = {
        classification_name: 'Senior Driver',
        classification_code: 'DRV001',
        identity_group_id: '123e4567-e89b-12d3-a456-426614174001',
        type: IdentityClassificationType.EMPLOYEE,
        identity_method: IdentityMethodType.QR_CODE,
      };

      mockRepository.findOne.mockResolvedValue(mockIdentityClassification);

      await expect(
        service.createIdentityClassification(createDto),
      ).rejects.toThrow(ConflictException);
    });
  });

  describe('findIdentityClassificationById', () => {
    it('should return identity classification by id', async () => {
      const id = '123e4567-e89b-12d3-a456-426614174000';

      mockRepository.findOne.mockResolvedValue(mockIdentityClassification);

      const result = await service.findIdentityClassificationById(id);

      expect(mockRepository.findOne).toHaveBeenCalledWith({
        where: { id, is_active: true },
        relations: ['identity_group'],
      });
      expect(result).toEqual(mockIdentityClassification);
    });

    it('should throw NotFoundException if not found', async () => {
      const id = '123e4567-e89b-12d3-a456-426614174000';

      mockRepository.findOne.mockResolvedValue(null);

      await expect(service.findIdentityClassificationById(id)).rejects.toThrow(
        NotFoundException,
      );
    });
  });

  describe('deleteIdentityClassification', () => {
    it('should soft delete identity classification', async () => {
      const id = '123e4567-e89b-12d3-a456-426614174000';

      mockRepository.findOne.mockResolvedValue(mockIdentityClassification);
      mockRepository.save.mockResolvedValue({
        ...mockIdentityClassification,
        is_active: false,
      });

      await service.deleteIdentityClassification(id);

      expect(mockRepository.save).toHaveBeenCalledWith({
        ...mockIdentityClassification,
        is_active: false,
      });
    });
  });
});
