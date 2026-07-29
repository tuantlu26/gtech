import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import * as request from 'supertest';
import { AppModule } from '../src/app.module';
import { DeviceBrand } from '../src/devices/shared/enums/device-brand.enum';
import { AccessProtocol } from '../src/devices/encoding-device/entities/encoding-device.entity';

describe('Devices API (e2e)', () => {
  let app: INestApplication;
  let authToken: string;
  let createdCameraId: string;
  let createdEncodingDeviceId: string;
  let createdAreaId: string;

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    await app.init();

    // Get auth token for API calls
    const loginResponse = await request(app.getHttpServer())
      .post('/auth/sign-in')
      .send({
        email: 'admin@example.com',
        password: 'admin123',
      });

    authToken = loginResponse.body.access_token;
  });

  afterAll(async () => {
    await app.close();
  });

  describe('Device Area Management', () => {
    it('should create a device area', async () => {
      const createAreaDto = {
        area_name: 'Test Area',
        description: 'E2E Test Area',
        parent_area_id: null,
        sequence_index: 0,
      };

      const response = await request(app.getHttpServer())
        .post('/devices/areas')
        .set('Authorization', `Bearer ${authToken}`)
        .send(createAreaDto)
        .expect(201);

      expect(response.body).toMatchObject({
        area_name: 'Test Area',
        description: 'E2E Test Area',
        is_active: true,
      });

      createdAreaId = response.body.id;
    });

    it('should get all device areas', async () => {
      const response = await request(app.getHttpServer())
        .get('/devices/areas')
        .set('Authorization', `Bearer ${authToken}`)
        .expect(200);

      expect(Array.isArray(response.body)).toBe(true);
      expect(response.body.length).toBeGreaterThan(0);
    });

    it('should get device area by id', async () => {
      const response = await request(app.getHttpServer())
        .get(`/devices/areas/${createdAreaId}`)
        .set('Authorization', `Bearer ${authToken}`)
        .expect(200);

      expect(response.body.id).toBe(createdAreaId);
      expect(response.body.area_name).toBe('Test Area');
    });
  });

  describe('Encoding Device Management', () => {
    it('should create an encoding device', async () => {
      const createDeviceDto = {
        device_name: 'Test Encoding Device',
        device_address: '192.168.1.100',
        device_port: 8000,
        user_name: 'admin',
        password: 'admin123',
        brand: DeviceBrand.HIKVISION,
        access_protocol: AccessProtocol.HIKVISION_PRIVATE,
        device_area_id: createdAreaId,
      };

      const response = await request(app.getHttpServer())
        .post('/devices/encoding-devices')
        .set('Authorization', `Bearer ${authToken}`)
        .send(createDeviceDto)
        .expect(201);

      expect(response.body).toMatchObject({
        device_name: 'Test Encoding Device',
        device_address: '192.168.1.100',
        brand: DeviceBrand.HIKVISION,
        is_active: true,
      });

      createdEncodingDeviceId = response.body.id;
    });

    it('should get all encoding devices', async () => {
      const response = await request(app.getHttpServer())
        .get('/devices/encoding-devices')
        .set('Authorization', `Bearer ${authToken}`)
        .expect(200);

      expect(response.body).toHaveProperty('data');
      expect(Array.isArray(response.body.data)).toBe(true);
    });

    it('should get encoding device by id', async () => {
      const response = await request(app.getHttpServer())
        .get(`/devices/encoding-devices/${createdEncodingDeviceId}`)
        .set('Authorization', `Bearer ${authToken}`)
        .expect(200);

      expect(response.body.id).toBe(createdEncodingDeviceId);
      expect(response.body.device_name).toBe('Test Encoding Device');
    });
  });

  describe('Camera Management', () => {
    it('should create a camera', async () => {
      const createCameraDto = {
        name: 'Test Camera',
        ip: '192.168.1.200',
        port: 554,
        username: 'admin',
        password: 'admin123',
        path: '/stream',
        brand: DeviceBrand.HIKVISION,
        device_area_id: createdAreaId,
      };

      const response = await request(app.getHttpServer())
        .post('/devices/cameras')
        .set('Authorization', `Bearer ${authToken}`)
        .send(createCameraDto)
        .expect(201);

      expect(response.body).toMatchObject({
        name: 'Test Camera',
        ip: '192.168.1.200',
        brand: DeviceBrand.HIKVISION,
        is_active: true,
      });

      createdCameraId = response.body.id;
    });

    it('should get all cameras', async () => {
      const response = await request(app.getHttpServer())
        .get('/devices/cameras')
        .set('Authorization', `Bearer ${authToken}`)
        .expect(200);

      expect(response.body).toHaveProperty('data');
      expect(Array.isArray(response.body.data)).toBe(true);
    });

    it('should get camera by id', async () => {
      const response = await request(app.getHttpServer())
        .get(`/devices/cameras/${createdCameraId}`)
        .set('Authorization', `Bearer ${authToken}`)
        .expect(200);

      expect(response.body.id).toBe(createdCameraId);
      expect(response.body.name).toBe('Test Camera');
    });
  });

  describe('Camera-Encoding Device Relationships', () => {
    it('should assign encoding device to camera', async () => {
      const assignDto = {
        encoding_device_ids: [createdEncodingDeviceId],
      };

      const response = await request(app.getHttpServer())
        .post(`/devices/cameras/${createdCameraId}/encoding-devices/assign`)
        .set('Authorization', `Bearer ${authToken}`)
        .send(assignDto)
        .expect(200);

      expect(response.body.id).toBe(createdCameraId);
      expect(response.body.encoding_device).toBeDefined();
      expect(response.body.encoding_device.id).toBe(createdEncodingDeviceId);
      expect(response.body.encoding_device_id).toBe(createdEncodingDeviceId);
    });

    it('should get encoding devices for camera', async () => {
      const response = await request(app.getHttpServer())
        .get(`/devices/cameras/${createdCameraId}/encoding-devices`)
        .set('Authorization', `Bearer ${authToken}`)
        .expect(200);

      expect(Array.isArray(response.body)).toBe(true);
      expect(response.body).toHaveLength(1);
      expect(response.body[0].id).toBe(createdEncodingDeviceId);
    });

    it('should assign cameras to encoding device', async () => {
      const assignDto = {
        camera_ids: [createdCameraId],
      };

      const response = await request(app.getHttpServer())
        .post(`/devices/encoding-devices/${createdEncodingDeviceId}/cameras/assign`)
        .set('Authorization', `Bearer ${authToken}`)
        .send(assignDto)
        .expect(200);

      expect(response.body.id).toBe(createdEncodingDeviceId);
      expect(response.body.cameras).toHaveLength(1);
      expect(response.body.cameras[0].id).toBe(createdCameraId);
    });

    it('should get cameras by encoding device', async () => {
      const response = await request(app.getHttpServer())
        .get(`/devices/cameras/encoding-device/${createdEncodingDeviceId}`)
        .set('Authorization', `Bearer ${authToken}`)
        .expect(200);

      expect(Array.isArray(response.body)).toBe(true);
      expect(response.body).toHaveLength(1);
      expect(response.body[0].id).toBe(createdCameraId);
    });

    it('should not allow assigning multiple encoding devices to camera', async () => {
      // Create a second encoding device
      const secondEncodingDevice = {
        device_name: 'Second Test Encoding Device',
        device_address: '192.168.1.101',
        device_port: 8000,
        user_name: 'admin',
        password: 'password123',
        device_area_id: createdAreaId,
      };

      const createResponse = await request(app.getHttpServer())
        .post('/devices/encoding-devices')
        .set('Authorization', `Bearer ${authToken}`)
        .send(secondEncodingDevice)
        .expect(201);

      const secondEncodingDeviceId = createResponse.body.id;

      // Try to assign multiple encoding devices (should fail)
      const assignDto = {
        encoding_device_ids: [createdEncodingDeviceId, secondEncodingDeviceId],
      };

      await request(app.getHttpServer())
        .post(`/devices/cameras/${createdCameraId}/encoding-devices/assign`)
        .set('Authorization', `Bearer ${authToken}`)
        .send(assignDto)
        .expect(400);

      // Clean up
      await request(app.getHttpServer())
        .delete(`/devices/encoding-devices/${secondEncodingDeviceId}`)
        .set('Authorization', `Bearer ${authToken}`)
        .expect(204);
    });

    it('should remove encoding device from camera', async () => {
      const response = await request(app.getHttpServer())
        .post(`/devices/cameras/${createdCameraId}/encoding-devices/remove`)
        .set('Authorization', `Bearer ${authToken}`)
        .expect(200);

      expect(response.body.id).toBe(createdCameraId);
      expect(response.body.encoding_device_id).toBeNull();
    });
  });

  describe('Device Area Integration', () => {
    it('should get cameras by device area', async () => {
      const response = await request(app.getHttpServer())
        .get(`/devices/cameras/device-area/${createdAreaId}`)
        .set('Authorization', `Bearer ${authToken}`)
        .expect(200);

      expect(Array.isArray(response.body)).toBe(true);
      expect(response.body).toHaveLength(1);
      expect(response.body[0].id).toBe(createdCameraId);
    });

    it('should get area with all devices', async () => {
      const response = await request(app.getHttpServer())
        .get(`/devices/areas/${createdAreaId}/devices`)
        .set('Authorization', `Bearer ${authToken}`)
        .expect(200);

      expect(response.body).toHaveProperty('encoding_devices');
      expect(response.body).toHaveProperty('cameras');
      expect(Array.isArray(response.body.encoding_devices)).toBe(true);
      expect(Array.isArray(response.body.cameras)).toBe(true);
    });

    it('should bulk assign devices to area', async () => {
      const bulkAssignDto = {
        encoding_device_ids: [createdEncodingDeviceId],
        camera_ids: [createdCameraId],
      };

      const response = await request(app.getHttpServer())
        .post(`/devices/areas/${createdAreaId}/assign-devices`)
        .set('Authorization', `Bearer ${authToken}`)
        .send(bulkAssignDto)
        .expect(200);

      expect(response.body).toHaveProperty('encoding_devices');
      expect(response.body).toHaveProperty('cameras');
    });
  });

  describe('Error Handling', () => {
    it('should return 404 for non-existent camera', async () => {
      await request(app.getHttpServer())
        .get('/devices/cameras/non-existent-id')
        .set('Authorization', `Bearer ${authToken}`)
        .expect(404);
    });

    it('should return 404 for non-existent encoding device', async () => {
      await request(app.getHttpServer())
        .get('/devices/encoding-devices/non-existent-id')
        .set('Authorization', `Bearer ${authToken}`)
        .expect(404);
    });

    it('should return 404 for non-existent device area', async () => {
      await request(app.getHttpServer())
        .get('/devices/areas/non-existent-id')
        .set('Authorization', `Bearer ${authToken}`)
        .expect(404);
    });

    it('should return 400 for invalid camera assignment', async () => {
      const assignDto = {
        encoding_device_ids: ['invalid-uuid'],
      };

      await request(app.getHttpServer())
        .post(`/devices/cameras/${createdCameraId}/encoding-devices/assign`)
        .set('Authorization', `Bearer ${authToken}`)
        .send(assignDto)
        .expect(400);
    });
  });

  describe('Cleanup', () => {
    it('should delete created camera', async () => {
      await request(app.getHttpServer())
        .delete(`/devices/cameras/${createdCameraId}`)
        .set('Authorization', `Bearer ${authToken}`)
        .expect(200);
    });

    it('should delete created encoding device', async () => {
      await request(app.getHttpServer())
        .delete(`/devices/encoding-devices/${createdEncodingDeviceId}`)
        .set('Authorization', `Bearer ${authToken}`)
        .expect(204);
    });

    it('should delete created device area', async () => {
      await request(app.getHttpServer())
        .delete(`/devices/areas/${createdAreaId}`)
        .set('Authorization', `Bearer ${authToken}`)
        .expect(200);
    });
  });
});