import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { VehicleService } from './vehicle.service';
import { Vehicle } from './entities/vehicle.entity';
import { IdentityGroup } from '../identity-classification/entities/identity-group.entity';

describe('VehicleService', () => {
  let service: VehicleService;
  let vehicleRepository: Repository<Vehicle>;
  let identityGroupRepository: Repository<IdentityGroup>;

  const mockVehicleRepository = {
    create: jest.fn(),
    save: jest.fn(),
    find: jest.fn(),
    findOne: jest.fn(),
    update: jest.fn(),
    createQueryBuilder: jest.fn(),
  };

  const mockIdentityGroupRepository = {
    findOne: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        VehicleService,
        {
          provide: getRepositoryToken(Vehicle),
          useValue: mockVehicleRepository,
        },
        {
          provide: getRepositoryToken(IdentityGroup),
          useValue: mockIdentityGroupRepository,
        },
      ],
    }).compile();

    service = module.get<VehicleService>(VehicleService);
    vehicleRepository = module.get<Repository<Vehicle>>(
      getRepositoryToken(Vehicle),
    );
    identityGroupRepository = module.get<Repository<IdentityGroup>>(
      getRepositoryToken(IdentityGroup),
    );
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
