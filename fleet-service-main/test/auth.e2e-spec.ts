import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import * as request from 'supertest';
import * as bcrypt from 'bcrypt';
import { AuthModule } from '../src/auth/auth.module';
import {
  BusStationEmployee,
  EmployeeRole,
} from '../src/employees/entities/bus-station-employee.entity';
import { ConfigModule } from '@nestjs/config';

describe('AuthController (e2e)', () => {
  let app: INestApplication;
  let employeeRepository: Repository<BusStationEmployee>;

  const mockEmployee: Partial<BusStationEmployee> = {
    id: '123e4567-e89b-12d3-a456-426614174000',
    employeeId: 'EMP001',
    fullName: 'John Doe',
    email: 'john.doe@example.com',
    passwordHash: '',
    role: EmployeeRole.OPERATOR,
    isActive: true,
  };

  beforeAll(async () => {
    const mockRepository = {
      findOne: jest.fn(),
    };

    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [
        ConfigModule.forRoot({
          isGlobal: true,
        }),
        AuthModule,
      ],
    })
      .overrideProvider(getRepositoryToken(BusStationEmployee))
      .useValue(mockRepository)
      .compile();

    app = moduleFixture.createNestApplication();
    app.useGlobalPipes(new ValidationPipe());
    employeeRepository = moduleFixture.get<Repository<BusStationEmployee>>(
      getRepositoryToken(BusStationEmployee),
    );

    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('POST /auth/sign-in', () => {
    it('should return 200 and auth response when credentials are valid', async () => {
      // Given
      const inputCredentials = {
        email: 'john.doe@example.com',
        password: 'password123',
      };
      const hashedPassword = await bcrypt.hash('password123', 10);
      const mockEmployeeWithHash = {
        ...mockEmployee,
        passwordHash: hashedPassword,
      };
      (employeeRepository.findOne as jest.Mock).mockResolvedValue(
        mockEmployeeWithHash,
      );

      // When
      const response = await request(app.getHttpServer())
        .post('/auth/sign-in')
        .send(inputCredentials)
        .expect(200);

      // Then
      expect(response.body).toHaveProperty('accessToken');
      expect(response.body).toHaveProperty('user');
      expect(response.body.user).toEqual({
        id: mockEmployee.id,
        email: mockEmployee.email,
        fullName: mockEmployee.fullName,
        role: mockEmployee.role,
        employeeId: mockEmployee.employeeId,
      });
    });

    it('should return 401 when credentials are invalid', async () => {
      // Given
      const inputCredentials = {
        email: 'john.doe@example.com',
        password: 'wrongpassword',
      };
      (employeeRepository.findOne as jest.Mock).mockResolvedValue(null);

      // When & Then
      await request(app.getHttpServer())
        .post('/auth/sign-in')
        .send(inputCredentials)
        .expect(401);
    });

    it('should return 400 when email is invalid', async () => {
      // Given
      const inputCredentials = {
        email: 'invalid-email',
        password: 'password123',
      };

      // When & Then
      await request(app.getHttpServer())
        .post('/auth/sign-in')
        .send(inputCredentials)
        .expect(400);
    });

    it('should return 400 when password is too short', async () => {
      // Given
      const inputCredentials = {
        email: 'john.doe@example.com',
        password: '123',
      };

      // When & Then
      await request(app.getHttpServer())
        .post('/auth/sign-in')
        .send(inputCredentials)
        .expect(400);
    });
  });

  describe('POST /auth/test', () => {
    it('should return 200 and test message', async () => {
      // When
      const response = await request(app.getHttpServer())
        .post('/auth/test')
        .expect(200);

      // Then
      expect(response.body).toEqual({ message: 'Auth module is working' });
    });
  });
});
