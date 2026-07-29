import { Test, TestingModule } from '@nestjs/testing';
import { HttpService } from '@nestjs/axios';
import { ConfigService } from '@nestjs/config';
import { HttpException, HttpStatus } from '@nestjs/common';
import { of, throwError } from 'rxjs';
import { ProxyService } from './proxy.service';

describe('ProxyService', () => {
  let service: ProxyService;
  let httpService: HttpService;
  let configService: ConfigService;

  const mockHttpService = {
    request: jest.fn(),
  };

  const mockConfigService = {
    get: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ProxyService,
        { provide: HttpService, useValue: mockHttpService },
        { provide: ConfigService, useValue: mockConfigService },
      ],
    }).compile();

    service = module.get<ProxyService>(ProxyService);
    httpService = module.get<HttpService>(HttpService);
    configService = module.get<ConfigService>(ConfigService);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('constructor', () => {
    it('should use environment variable for target URL', () => {
      expect(mockConfigService.get).toHaveBeenCalledWith('PROXY_TARGET_URL');
    });

    it('should use default URL if environment variable not set', () => {
      mockConfigService.get.mockReturnValue(null);
      const newService = new ProxyService(httpService, configService);
      expect(newService.getTargetBaseUrl()).toBe('http://localhost:3001');
    });
  });

  describe('forwardRequest', () => {
    it('should forward GET request successfully', async () => {
      const mockResponse = {
        data: { message: 'success' },
        status: 200,
        headers: { 'content-type': 'application/json' },
      };

      mockHttpService.request.mockReturnValue(of(mockResponse));

      const result = await service.forwardRequest('GET', '/test');

      expect(result).toEqual({
        data: { message: 'success' },
        status: 200,
        headers: { 'content-type': 'application/json' },
      });

      expect(mockHttpService.request).toHaveBeenCalledWith({
        method: 'get',
        url: 'http://localhost:3001/test',
        headers: {
          host: undefined,
          origin: undefined,
        },
        timeout: 30000,
      });
    });

    it('should forward POST request with body', async () => {
      const mockResponse = {
        data: { id: 1 },
        status: 201,
        headers: { 'content-type': 'application/json' },
      };

      mockHttpService.request.mockReturnValue(of(mockResponse));

      const body = { name: 'test' };
      const result = await service.forwardRequest('POST', '/create', body);

      expect(result.data).toEqual({ id: 1 });
      expect(mockHttpService.request).toHaveBeenCalledWith({
        method: 'post',
        url: 'http://localhost:3001/create',
        headers: {
          host: undefined,
          origin: undefined,
        },
        timeout: 30000,
        data: body,
      });
    });

    it('should handle query parameters', async () => {
      const mockResponse = {
        data: [],
        status: 200,
        headers: {},
      };

      mockHttpService.request.mockReturnValue(of(mockResponse));

      await service.forwardRequest(
        'GET',
        '/search',
        undefined,
        {},
        { q: 'test', limit: '10' },
      );

      expect(mockHttpService.request).toHaveBeenCalledWith({
        method: 'get',
        url: 'http://localhost:3001/search?q=test&limit=10',
        headers: {
          host: undefined,
          origin: undefined,
        },
        timeout: 30000,
      });
    });

    it('should handle server error response', async () => {
      const errorResponse = {
        response: {
          status: 500,
          data: { error: 'Internal Server Error' },
        },
      };

      mockHttpService.request.mockReturnValue(throwError(() => errorResponse));

      await expect(service.forwardRequest('GET', '/error')).rejects.toThrow(
        HttpException,
      );
    });

    it('should handle network error', async () => {
      const networkError = {
        request: {},
        message: 'Network Error',
      };

      mockHttpService.request.mockReturnValue(throwError(() => networkError));

      await expect(service.forwardRequest('GET', '/test')).rejects.toThrow(
        HttpException,
      );
    });

    it('should handle timeout error', async () => {
      const timeoutError = {
        message: 'Timeout Error',
      };

      mockHttpService.request.mockReturnValue(throwError(() => timeoutError));

      await expect(service.forwardRequest('GET', '/test')).rejects.toThrow(
        HttpException,
      );
    });
  });

  describe('getTargetBaseUrl', () => {
    it('should return the configured target URL', () => {
      expect(service.getTargetBaseUrl()).toBe('http://localhost:3001');
    });
  });
});
