import { Test, TestingModule } from '@nestjs/testing';
import { AuthController } from './auth.controller';
import { AuthService } from './auth.service';
import { SignInDto } from './models/sign-in.dto';
import { AuthResponseDto } from './models/auth-response.dto';
import { EmployeeRole } from '../employees/entities/bus-station-employee.entity';

describe('AuthController', () => {
  let controller: AuthController;
  let mockAuthService: jest.Mocked<AuthService>;

  const mockAuthResponse: AuthResponseDto = {
    accessToken: 'jwt.token.here',
    user: {
      id: '123e4567-e89b-12d3-a456-426614174000',
      email: 'john.doe@example.com',
      fullName: 'John Doe',
      role: EmployeeRole.OPERATOR,
      employeeId: 'EMP001',
    },
  };

  beforeEach(async () => {
    const mockService = {
      signIn: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      controllers: [AuthController],
      providers: [
        {
          provide: AuthService,
          useValue: mockService,
        },
      ],
    }).compile();

    controller = module.get<AuthController>(AuthController);
    mockAuthService = module.get(AuthService);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('signIn', () => {
    it('should return auth response when credentials are valid', async () => {
      // Arrange
      const inputSignInDto: SignInDto = {
        email: 'john.doe@example.com',
        password: 'password123',
      };
      mockAuthService.signIn.mockResolvedValue(mockAuthResponse);

      // Act
      const actualResult = await controller.signIn(inputSignInDto);

      // Assert
      expect(actualResult).toEqual(mockAuthResponse);
      expect(mockAuthService.signIn).toHaveBeenCalledWith(inputSignInDto);
    });
  });

  describe('test', () => {
    it('should return test message', async () => {
      // Act
      const actualResult = await controller.test();

      // Assert
      expect(actualResult).toEqual({ message: 'Auth module is working' });
    });
  });
});
