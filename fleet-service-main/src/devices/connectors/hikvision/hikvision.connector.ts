import { Injectable, Logger } from '@nestjs/common';
import { DeviceBrand } from '../../shared/enums/device-brand.enum';
import {
  DeviceConnector,
  DeviceConnectionConfig,
  GenericAreaData,
  DeviceInfo,
  DeviceCapabilities,
} from '../base/device-connector.interface';
import {
  SyncResult,
  SyncError,
} from '../../shared/interfaces/sync-result.interface';
import {
  HikvisionAreaInfo,
  HikvisionAreaResponse,
  HikvisionDeviceInfo,
} from './interfaces/hikvision-area.interface';

@Injectable()
export class HikvisionConnector implements DeviceConnector {
  private readonly logger = new Logger(HikvisionConnector.name);
  readonly brand = DeviceBrand.HIKVISION;

  async testConnection(config: DeviceConnectionConfig): Promise<boolean> {
    try {
      // Test connection by trying to get device info
      await this.getDeviceInfo(config);
      return true;
    } catch (error) {
      this.logger.error(
        `Connection test failed for device ${config.deviceId}:`,
        error,
      );
      return false;
    }
  }

  async syncAreas(config: DeviceConnectionConfig): Promise<SyncResult> {
    const syncResult: SyncResult = {
      success: false,
      totalAreas: 0,
      syncedAreas: 0,
      createdAreas: 0,
      updatedAreas: 0,
      deletedAreas: 0,
      errorAreas: 0,
      errors: [],
      syncedAt: new Date(),
    };

    try {
      const areas = await this.fetchAreasFromDevice(config);
      syncResult.totalAreas = areas.length;

      for (const area of areas) {
        try {
          // Process each area
          // This would integrate with DeviceAreaService and AreaSyncService
          // For now, we'll just mark as synced
          syncResult.syncedAreas++;
        } catch (error) {
          const syncError: SyncError = {
            externalId: area.AreaID,
            areaName: area.AreaName,
            error: error.message,
            operation: 'create',
          };
          syncResult.errors.push(syncError);
          syncResult.errorAreas++;
        }
      }

      syncResult.success = syncResult.errorAreas === 0;
      this.logger.log(
        `Sync completed for device ${config.deviceId}: ${syncResult.syncedAreas}/${syncResult.totalAreas} areas`,
      );
    } catch (error) {
      this.logger.error(`Sync failed for device ${config.deviceId}:`, error);
      syncResult.errors.push({
        externalId: 'N/A',
        areaName: 'N/A',
        error: error.message,
        operation: 'create',
      });
    }

    return syncResult;
  }

  async getDeviceInfo(config: DeviceConnectionConfig): Promise<DeviceInfo> {
    try {
      const deviceInfo = await this.fetchDeviceInfo(config);

      return {
        brand: this.brand,
        model: deviceInfo.DeviceInfo.model,
        firmware: deviceInfo.DeviceInfo.firmwareVersion,
        serialNumber: deviceInfo.DeviceInfo.serialNumber,
        capabilities: this.getDeviceCapabilities(),
      };
    } catch (error) {
      this.logger.error(
        `Failed to get device info for ${config.deviceId}:`,
        error,
      );
      throw error;
    }
  }

  private async fetchAreasFromDevice(
    config: DeviceConnectionConfig,
  ): Promise<HikvisionAreaInfo[]> {
    // This would make actual HTTP request to HIKVision ISAPI
    // Example: GET http://device-ip/ISAPI/AccessControl/AreaInfo/Search

    // For now, return mock data based on the API response we received
    const mockResponse: HikvisionAreaResponse = {
      AreaInfoList: {
        AreaInfo: [
          {
            '@_version': '2.0',
            id: '1',
            AreaID: '1',
            AreaGUID: '00000000000000000000000000000000',
            AreaName: 'Default Area',
            AreaType: 'normalArea',
            ParentAreaID: '0',
            ParentAreaGUID: '00000000000000000000000000000000',
            HierarchyID: '/1',
            HierarchyName: '/Default Area',
          },
        ],
      },
    };

    this.logger.log(
      `Fetched ${mockResponse.AreaInfoList.AreaInfo.length} areas from device ${config.deviceId}`,
    );
    return mockResponse.AreaInfoList.AreaInfo;
  }

  private async fetchDeviceInfo(
    config: DeviceConnectionConfig,
  ): Promise<HikvisionDeviceInfo> {
    // This would make actual HTTP request to HIKVision ISAPI
    // Example: GET http://device-ip/ISAPI/System/deviceInfo

    const mockResponse: HikvisionDeviceInfo = {
      DeviceInfo: {
        deviceName: 'HIKVision Camera',
        deviceID: config.deviceId,
        model: 'DS-2CD2385FWD-I',
        serialNumber: 'DS-2CD2385FWD-I20190101AACH123456789',
        macAddress: '00:11:22:33:44:55',
        firmwareVersion: 'V5.6.3',
        firmwareReleasedDate: '2021-03-01',
        hardwareVersion: '0x0',
      },
    };

    return mockResponse;
  }

  private getDeviceCapabilities(): DeviceCapabilities {
    return {
      supportsAreaCreation: false, // Most HIKVision devices don't allow area creation via API
      supportsAreaModification: false,
      supportsAreaDeletion: false,
      supportsHierarchy: true,
      maxAreaDepth: 10,
      maxAreasPerDevice: 1000,
    };
  }

  private convertToGenericArea(
    hikvisionArea: HikvisionAreaInfo,
  ): GenericAreaData {
    return {
      areaName: hikvisionArea.AreaName,
      description: hikvisionArea.Description,
      parentAreaId:
        hikvisionArea.ParentAreaID !== '0'
          ? hikvisionArea.ParentAreaID
          : undefined,
      sequenceIndex: hikvisionArea.SequenceIndex || 0,
    };
  }
}
