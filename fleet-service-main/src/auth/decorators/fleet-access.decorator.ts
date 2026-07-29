import { SetMetadata } from '@nestjs/common';

export const FLEET_ACCESS_KEY = 'fleet-access';
export const FleetAccess = () => SetMetadata(FLEET_ACCESS_KEY, true);
