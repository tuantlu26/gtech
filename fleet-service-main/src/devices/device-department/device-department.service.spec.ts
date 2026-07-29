import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { DeviceDepartmentService } from './device-department.service';
import { DeviceDepartment } from './entities/device-department.entity';
import { CreateDeviceDepartmentDto } from './dto/create-device-department.dto';
import { NotFoundException, BadRequestException } from '@nestjs/common';

describe('DeviceDepartmentService', () => {
  let service: DeviceDepartmentService;

  const mockRepository = {
    create: jest.fn(),
    save: jest.fn(),
    find: jest.fn(),
    findOne: jest.fn(),
    findByIds: jest.fn(),
    createQueryBuilder: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        DeviceDepartmentService,
        {
          provide: getRepositoryToken(DeviceDepartment),
          useValue: mockRepository,
        },
      ],
    }).compile();

    service = module.get<DeviceDepartmentService>(DeviceDepartmentService);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('create', () => {
    it('should create a new department', async () => {
      const createDto: CreateDeviceDepartmentDto = {
        department_name: 'IT Operations',
        description: 'IT department',
      };

      const mockDepartment = {
        id: '1',
        ...createDto,
        hierarchy_path: [],
        created_at: new Date(),
        updated_at: new Date(),
      };

      mockRepository.findOne.mockResolvedValue(null);
      mockRepository.create.mockReturnValue(mockDepartment);
      mockRepository.save.mockResolvedValue(mockDepartment);

      const result = await service.create(createDto);

      expect(mockRepository.findOne).toHaveBeenCalled();
      expect(mockRepository.create).toHaveBeenCalledWith({
        ...createDto,
        hierarchy_path: [],
      });
      expect(mockRepository.save).toHaveBeenCalledWith(mockDepartment);
      expect(result).toEqual(mockDepartment);
    });

    it('should throw BadRequestException if department name already exists', async () => {
      const createDto: CreateDeviceDepartmentDto = {
        department_name: 'IT Operations',
      };

      const existingDepartment = {
        id: '1',
        department_name: 'IT Operations',
      };

      mockRepository.findOne.mockResolvedValue(existingDepartment);

      await expect(service.create(createDto)).rejects.toThrow(
        BadRequestException,
      );
    });
  });

  describe('findOne', () => {
    it('should return a department', async () => {
      const mockDepartment = {
        id: '1',
        department_name: 'IT Operations',
        is_active: true,
      };

      mockRepository.findOne.mockResolvedValue(mockDepartment);

      const result = await service.findOne('1');

      expect(mockRepository.findOne).toHaveBeenCalledWith({
        where: { id: '1', is_active: true },
        relations: ['parent', 'children'],
      });
      expect(result).toEqual(mockDepartment);
    });

    it('should throw NotFoundException if department not found', async () => {
      mockRepository.findOne.mockResolvedValue(null);

      await expect(service.findOne('1')).rejects.toThrow(NotFoundException);
    });
  });

  describe('remove', () => {
    it('should soft delete a department', async () => {
      const mockDepartment = {
        id: '1',
        department_name: 'IT Operations',
        is_active: true,
        employees: [],
      };

      mockRepository.findOne.mockResolvedValue(mockDepartment);
      mockRepository.find.mockResolvedValue([]);
      mockRepository.save.mockResolvedValue({
        ...mockDepartment,
        is_active: false,
      });

      await service.remove('1');

      expect(mockRepository.save).toHaveBeenCalledWith({
        ...mockDepartment,
        is_active: false,
      });
    });

    it('should throw BadRequestException if department has children', async () => {
      const mockDepartment = {
        id: '1',
        department_name: 'IT Operations',
        is_active: true,
        employees: [],
      };

      const mockChildren = [{ id: '2', department_name: 'Child Dept' }];

      mockRepository.findOne.mockResolvedValue(mockDepartment);
      mockRepository.find.mockResolvedValue(mockChildren);

      await expect(service.remove('1')).rejects.toThrow(BadRequestException);
    });

    it('should throw BadRequestException if department has employees', async () => {
      const mockDepartment = {
        id: '1',
        department_name: 'IT Operations',
        is_active: true,
        employees: [{ id: '1', fullName: 'John Doe' }],
      };

      mockRepository.findOne.mockResolvedValue(mockDepartment);
      mockRepository.find.mockResolvedValue([]);

      await expect(service.remove('1')).rejects.toThrow(BadRequestException);
    });
  });
});
