export interface SyncResult {
  success: boolean;
  totalAreas: number;
  syncedAreas: number;
  createdAreas: number;
  updatedAreas: number;
  deletedAreas: number;
  errorAreas: number;
  errors: SyncError[];
  syncedAt: Date;
}

export interface SyncError {
  externalId: string;
  areaName: string;
  error: string;
  operation: 'create' | 'update' | 'delete';
}
