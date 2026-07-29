export interface HikvisionAreaResponse {
  AreaInfoList: {
    AreaInfo: HikvisionAreaInfo[];
  };
}

export interface HikvisionAreaInfo {
  '@_version': string;
  id: string;
  AreaID: string;
  AreaGUID: string;
  AreaName: string;
  AreaType: string;
  ParentAreaID: string;
  ParentAreaGUID: string;
  HierarchyID: string;
  HierarchyName: string;
  Description?: string;
  SequenceIndex?: number;
}

export interface HikvisionDeviceInfo {
  DeviceInfo: {
    deviceName: string;
    deviceID: string;
    model: string;
    serialNumber: string;
    macAddress: string;
    firmwareVersion: string;
    firmwareReleasedDate: string;
    hardwareVersion: string;
  };
}
