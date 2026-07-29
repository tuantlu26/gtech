import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import {
  DeviceAreaSync,
  SyncStatus,
} from '../entities/device-area-sync.entity';

@Injectable()
export class AreaSyncService {
  constructor(
    @InjectRepository(DeviceAreaSync)
    private readonly syncRepository: Repository<DeviceAreaSync>,
  ) {}

  async createSync(data: {
    device_area_id: string;
    device_id: string;
    external_id: string;
    external_guid?: string;
    external_data?: Record<string, any>;
  }): Promise<DeviceAreaSync> {
    const sync = this.syncRepository.create({
      ...data,
      sync_status: SyncStatus.PENDING,
    });

    return this.syncRepository.save(sync);
  }

  async updateSyncStatus(
    id: string,
    status: SyncStatus,
    syncError?: string,
  ): Promise<DeviceAreaSync> {
    const sync = await this.syncRepository.findOne({ where: { id } });

    if (!sync) {
      throw new NotFoundException(`Sync record with ID ${id} not found`);
    }

    sync.sync_status = status;
    sync.last_sync_at = new Date();

    if (status === SyncStatus.ERROR && syncError) {
      sync.sync_error = syncError;
    } else if (status === SyncStatus.SYNCED) {
      sync.sync_error = null;
    }

    return this.syncRepository.save(sync);
  }

  async getSyncStatus(deviceId: string): Promise<DeviceAreaSync[]> {
    return this.syncRepository.find({
      where: { device_id: deviceId },
      order: { created_at: 'DESC' },
    });
  }

  async getSyncByExternalId(
    externalId: string,
    deviceId: string,
  ): Promise<DeviceAreaSync | null> {
    return this.syncRepository.findOne({
      where: { external_id: externalId, device_id: deviceId },
    });
  }

  async retrySyncErrors(deviceId: string): Promise<{ retried: number }> {
    const errorSyncs = await this.syncRepository.find({
      where: { device_id: deviceId, sync_status: SyncStatus.ERROR },
    });

    for (const sync of errorSyncs) {
      sync.sync_status = SyncStatus.PENDING;
      sync.sync_error = null;
      await this.syncRepository.save(sync);
    }

    return { retried: errorSyncs.length };
  }

  async deleteSync(id: string): Promise<void> {
    const result = await this.syncRepository.delete(id);

    if (result.affected === 0) {
      throw new NotFoundException(`Sync record with ID ${id} not found`);
    }
  }

  async getSyncsByAreaId(areaId: string): Promise<DeviceAreaSync[]> {
    return this.syncRepository.find({
      where: { device_area_id: areaId },
      order: { created_at: 'DESC' },
    });
  }
}
