import { Test, TestingModule } from '@nestjs/testing';
import { JwtService } from '@nestjs/jwt';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { UnauthorizedException } from '@nestjs/common';
import * as bcrypt from 'bcrypt';
import { AuthService } from './auth.service';
import {
  BusStationEmployee,
  EmployeeRole,
} from '../employees/entities/bus-station-employee.entity';
import { SignInDto } from './models/sign-in.dto';

jest.mock('bcrypt');

describe('AuthService', () => {
  let service: AuthService;
  let mockEmployeeRepository: jest.Mocked<Repository<BusStationEmployee>>;
  let mockJwtService: jest.Mocked<JwtService>;

  const mockEmployee: BusStationEmployee = {
    id: '123e4567-e89b-12d3-a456-426614174000',
    employeeId: 'EMP001',
    fullName: 'John Doe',
    email: 'john.doe@example.com',
    passwordHash: '$2b$10$hashedPassword',
    role: EmployeeRole.OPERATOR,
    isActive: true,
    createdAt: new Date(),
    updatedAt: new Date(),
    fleet_assignments: [],
  };

  beforeEach(async () => {
    const mockRepository = {
      findOne: jest.fn(),
    };

    const mockJwt = {
      sign: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AuthService,
        {
          provide: getRepositoryToken(BusStationEmployee),
          useValue: mockRepository,
        },
        {
          provide: JwtService,
          useValue: mockJwt,
        },
      ],
    }).compile();

    service = module.get<AuthService>(AuthService);
    mockEmployeeRepository = module.get(getRepositoryToken(BusStationEmployee));
    mockJwtService = module.get(JwtService);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('validateUser', () => {
    it('should return user when credentials are valid', async () => {
      // Arrange
      const inputEmail = 'john.doe@example.com';
      const inputPassword = 'password123';
      mockEmployeeRepository.findOne.mockResolvedValue(mockEmployee);
      (bcrypt.compare as jest.Mock).mockResolvedValue(true);

      // Act
      const actualResult = await service.validateUser(
        inputEmail,
        inputPassword,
      );

      // Assert
      expect(actualResult).toEqual(mockEmployee);
      expect(mockEmployeeRepository.findOne).toHaveBeenCalledWith({
        where: { email: inputEmail, isActive: true },
      });
    });

    it('should return null when user is not found', async () => {
      // Arrange
      const inputEmail = 'notfound@example.com';
      const inputPassword = 'password123';
      mockEmployeeRepository.findOne.mockResolvedValue(null);

      // Act
      const actualResult = await service.validateUser(
        inputEmail,
        inputPassword,
      );

      // Assert
      expect(actualResult).toBeNull();
    });

    it('should return null when password is incorrect', async () => {
      // Arrange
      const inputEmail = 'john.doe@example.com';
      const inputPassword = 'wrongpassword';
      mockEmployeeRepository.findOne.mockResolvedValue(mockEmployee);
      (bcrypt.compare as jest.Mock).mockResolvedValue(false);

      // Act
      const actualResult = await service.validateUser(
        inputEmail,
        inputPassword,
      );

      // Assert
      expect(actualResult).toBeNull();
    });
  });

  describe('signIn', () => {
    it('should return auth response when credentials are valid', async () => {
      // Arrange
      const inputSignInDto: SignInDto = {
        email: 'john.doe@example.com',
        password: 'password123',
      };
      const expectedToken = 'jwt.token.here';
      mockEmployeeRepository.findOne.mockResolvedValue(mockEmployee);
      (bcrypt.compare as jest.Mock).mockResolvedValue(true);
      mockJwtService.sign.mockReturnValue(expectedToken);

      // Act
      const actualResult = await service.signIn(inputSignInDto);

      // Assert
      expect(actualResult).toEqual({
        accessToken: expectedToken,
        user: {
          id: mockEmployee.id,
          email: mockEmployee.email,
          fullName: mockEmployee.fullName,
          role: mockEmployee.role,
          employeeId: mockEmployee.employeeId,
        },
      });
    });

    it('should throw UnauthorizedException when credentials are invalid', async () => {
      // Arrange
      const inputSignInDto: SignInDto = {
        email: 'john.doe@example.com',
        password: 'wrongpassword',
      };
      mockEmployeeRepository.findOne.mockResolvedValue(null);

      // Act & Assert
      await expect(service.signIn(inputSignInDto)).rejects.toThrow(
        UnauthorizedException,
      );
    });
  });
});
