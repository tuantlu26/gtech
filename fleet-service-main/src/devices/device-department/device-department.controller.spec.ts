import { Test, TestingModule } from '@nestjs/testing';
import { DeviceDepartmentController } from './device-department.controller';
import { DeviceDepartmentService } from './device-department.service';
import { CreateDeviceDepartmentDto } from './dto/create-device-department.dto';
import { UpdateDeviceDepartmentDto } from './dto/update-device-department.dto';
import { DeviceDepartmentQueryDto } from './dto/device-department-query.dto';

describe('DeviceDepartmentController', () => {
  let controller: DeviceDepartmentController;
  let service: DeviceDepartmentService;

  const mockService = {
    create: jest.fn(),
    findAll: jest.fn(),
    findOne: jest.fn(),
    update: jest.fn(),
    remove: jest.fn(),
    getHierarchy: jest.fn(),
    findChildren: jest.fn(),
    getTreeStructure: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [DeviceDepartmentController],
      providers: [
        {
          provide: DeviceDepartmentService,
          useValue: mockService,
        },
      ],
    }).compile();

    controller = module.get<DeviceDepartmentController>(
      DeviceDepartmentController,
    );
    service = module.get<DeviceDepartmentService>(DeviceDepartmentService);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  describe('create', () => {
    it('should create a department', async () => {
      const createDto: CreateDeviceDepartmentDto = {
        department_name: 'IT Operations',
        description: 'IT department',
      };

      const expectedResult = {
        id: '1',
        ...createDto,
        hierarchy_path: [],
        created_at: new Date(),
        updated_at: new Date(),
      };

      mockService.create.mockResolvedValue(expectedResult);

      const result = await controller.create(createDto);

      expect(service.create).toHaveBeenCalledWith(createDto);
      expect(result).toEqual(expectedResult);
    });
  });

  describe('findAll', () => {
    it('should return all departments', async () => {
      const queryDto: DeviceDepartmentQueryDto = {
        is_active: true,
      };

      const expectedResult = [
        {
          id: '1',
          department_name: 'IT Operations',
          is_active: true,
        },
      ];

      mockService.findAll.mockResolvedValue(expectedResult);

      const result = await controller.findAll(queryDto);

      expect(service.findAll).toHaveBeenCalledWith(queryDto);
      expect(result).toEqual(expectedResult);
    });
  });

  describe('findOne', () => {
    it('should return a department', async () => {
      const expectedResult = {
        id: '1',
        department_name: 'IT Operations',
        is_active: true,
      };

      mockService.findOne.mockResolvedValue(expectedResult);

      const result = await controller.findOne('1', false);

      expect(service.findOne).toHaveBeenCalledWith('1', false);
      expect(result).toEqual(expectedResult);
    });
  });

  describe('update', () => {
    it('should update a department', async () => {
      const updateDto: UpdateDeviceDepartmentDto = {
        department_name: 'Updated IT Operations',
      };

      const expectedResult = {
        id: '1',
        department_name: 'Updated IT Operations',
        is_active: true,
      };

      mockService.update.mockResolvedValue(expectedResult);

      const result = await controller.update('1', updateDto);

      expect(service.update).toHaveBeenCalledWith('1', updateDto);
      expect(result).toEqual(expectedResult);
    });
  });

  describe('remove', () => {
    it('should remove a department', async () => {
      mockService.remove.mockResolvedValue(undefined);

      await controller.remove('1');

      expect(service.remove).toHaveBeenCalledWith('1');
    });
  });

  describe('getHierarchy', () => {
    it('should return department hierarchy', async () => {
      const expectedResult = [
        { id: '1', department_name: 'Root Dept' },
        { id: '2', department_name: 'Child Dept' },
      ];

      mockService.getHierarchy.mockResolvedValue(expectedResult);

      const result = await controller.getHierarchy('2');

      expect(service.getHierarchy).toHaveBeenCalledWith('2');
      expect(result).toEqual(expectedResult);
    });
  });

  describe('getChildren', () => {
    it('should return child departments', async () => {
      const expectedResult = [
        { id: '2', department_name: 'Child Dept 1' },
        { id: '3', department_name: 'Child Dept 2' },
      ];

      mockService.findChildren.mockResolvedValue(expectedResult);

      const result = await controller.getChildren('1');

      expect(service.findChildren).toHaveBeenCalledWith('1');
      expect(result).toEqual(expectedResult);
    });
  });

  describe('getTreeStructure', () => {
    it('should return tree structure', async () => {
      const expectedResult = [
        {
          id: '1',
          department_name: 'Root Dept',
          children: [{ id: '2', department_name: 'Child Dept' }],
        },
      ];

      mockService.getTreeStructure.mockResolvedValue(expectedResult);

      const result = await controller.getTreeStructure();

      expect(service.getTreeStructure).toHaveBeenCalled();
      expect(result).toEqual(expectedResult);
    });
  });
});
