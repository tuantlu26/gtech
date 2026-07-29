import { DeviceBrand } from '../../shared/enums/device-brand.enum';
import { SyncResult } from '../../shared/interfaces/sync-result.interface';

export interface GenericAreaData {
  areaName: string;
  description?: string;
  parentAreaId?: string;
  sequenceIndex?: number;
  streamingServerId?: string;
}

export interface DeviceConnectionConfig {
  deviceId: string;
  deviceAddress: string;
  devicePort: number;
  username: string;
  password: string;
  protocol?: string;
  timeout?: number;
}

export interface DeviceConnector {
  readonly brand: DeviceBrand;

  // Connection management
  testConnection(config: DeviceConnectionConfig): Promise<boolean>;

  // Area synchronization
  syncAreas(config: DeviceConnectionConfig): Promise<SyncResult>;

  // Area operations (if device supports creating areas via API)
  createArea?(
    config: DeviceConnectionConfig,
    areaData: GenericAreaData,
  ): Promise<string>;
  updateArea?(
    config: DeviceConnectionConfig,
    externalId: string,
    areaData: GenericAreaData,
  ): Promise<boolean>;
  deleteArea?(
    config: DeviceConnectionConfig,
    externalId: string,
  ): Promise<boolean>;

  // Device information
  getDeviceInfo(config: DeviceConnectionConfig): Promise<DeviceInfo>;
}

export interface DeviceInfo {
  brand: DeviceBrand;
  model: string;
  firmware: string;
  serialNumber: string;
  capabilities: DeviceCapabilities;
}

export interface DeviceCapabilities {
  supportsAreaCreation: boolean;
  supportsAreaModification: boolean;
  supportsAreaDeletion: boolean;
  supportsHierarchy: boolean;
  maxAreaDepth?: number;
  maxAreasPerDevice?: number;
}
