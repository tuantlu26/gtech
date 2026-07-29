import { Test, TestingModule } from '@nestjs/testing';
import { HttpException, HttpStatus } from '@nestjs/common';
import { ProxyController } from './proxy.controller';
import { ProxyService } from './proxy.service';

describe('ProxyController', () => {
  let controller: ProxyController;
  let proxyService: ProxyService;

  const mockProxyService = {
    forwardRequest: jest.fn(),
    getTargetBaseUrl: jest.fn(),
  };

  const mockRequest = {
    method: 'GET',
    url: '/proxy/test',
    body: {},
    headers: { 'content-type': 'application/json' },
    query: { page: '1' },
  };

  const mockResponse = {
    set: jest.fn(),
    status: jest.fn().mockReturnThis(),
    json: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [ProxyController],
      providers: [{ provide: ProxyService, useValue: mockProxyService }],
    }).compile();

    controller = module.get<ProxyController>(ProxyController);
    proxyService = module.get<ProxyService>(ProxyService);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('proxyRequest', () => {
    it('should forward request successfully', async () => {
      const proxyResult = {
        data: { message: 'success' },
        status: 200,
        headers: { 'content-type': 'application/json' },
      };

      mockProxyService.forwardRequest.mockResolvedValue(proxyResult);

      await controller.proxyRequest(mockRequest as any, mockResponse as any);

      expect(mockProxyService.forwardRequest).toHaveBeenCalledWith(
        'GET',
        '/test',
        {},
        { 'content-type': 'application/json' },
        { page: '1' },
      );

      expect(mockResponse.set).toHaveBeenCalledWith(
        'content-type',
        'application/json',
      );
      expect(mockResponse.set).toHaveBeenCalledWith(
        'Access-Control-Allow-Origin',
        '*',
      );
      expect(mockResponse.status).toHaveBeenCalledWith(200);
      expect(mockResponse.json).toHaveBeenCalledWith({ message: 'success' });
    });

    it('should handle HttpException', async () => {
      const httpException = new HttpException(
        'Bad Request',
        HttpStatus.BAD_REQUEST,
      );
      mockProxyService.forwardRequest.mockRejectedValue(httpException);

      await controller.proxyRequest(mockRequest as any, mockResponse as any);

      expect(mockResponse.status).toHaveBeenCalledWith(HttpStatus.BAD_REQUEST);
      expect(mockResponse.json).toHaveBeenCalledWith('Bad Request');
    });

    it('should handle generic errors', async () => {
      const genericError = new Error('Something went wrong');
      mockProxyService.forwardRequest.mockRejectedValue(genericError);

      await controller.proxyRequest(mockRequest as any, mockResponse as any);

      expect(mockResponse.status).toHaveBeenCalledWith(
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
      expect(mockResponse.json).toHaveBeenCalledWith({
        message: 'Internal proxy error',
        error: 'Something went wrong',
      });
    });

    it('should remove proxy prefix from URL', async () => {
      const proxyResult = {
        data: {},
        status: 200,
        headers: {},
      };

      mockProxyService.forwardRequest.mockResolvedValue(proxyResult);

      await controller.proxyRequest(mockRequest as any, mockResponse as any);

      expect(mockProxyService.forwardRequest).toHaveBeenCalledWith(
        'GET',
        '/test',
        {},
        expect.any(Object),
        expect.any(Object),
      );
    });
  });

  describe('healthCheck', () => {
    it('should return health status', async () => {
      mockProxyService.getTargetBaseUrl.mockReturnValue(
        'http://localhost:3001',
      );

      await controller.healthCheck(mockResponse as any);

      expect(mockResponse.json).toHaveBeenCalledWith({
        message: 'Proxy service is healthy',
        targetUrl: 'http://localhost:3001',
        timestamp: expect.any(String),
      });
    });
  });
});
