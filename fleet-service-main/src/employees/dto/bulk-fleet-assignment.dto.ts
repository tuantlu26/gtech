import { ApiProperty } from '@nestjs/swagger';
import { IsArray, IsUUID, ArrayNotEmpty } from 'class-validator';

export class BulkFleetAssignmentDto {
  @ApiProperty({
    description:
      'Array of fleet IDs representing the desired final state of assignments',
    type: [String],
    example: ['fleet-id-1', 'fleet-id-2', 'fleet-id-3'],
  })
  @IsArray()
  @ArrayNotEmpty()
  @IsUUID('4', { each: true })
  fleetIds: string[];
}
