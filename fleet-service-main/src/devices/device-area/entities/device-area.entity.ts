import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  OneToMany,
  JoinColumn,
  Index,
} from 'typeorm';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

@Entity('device_areas')
@Index(['parent_area_id'])
export class DeviceArea {
  @ApiProperty({ description: 'Unique identifier of the device area' })
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ApiProperty({
    description: 'Area name (1-64 characters, no special chars /\\."?*<>|)',
    example: 'Driver Section',
  })
  @Column({
    name: 'area_name',
    type: 'varchar',
    length: 64,
  })
  area_name: string;

  @ApiPropertyOptional({
    description: 'Area description',
    example: 'Camera area covering the driver seat',
  })
  @Column({ type: 'text', nullable: true })
  description?: string;

  @ApiPropertyOptional({ description: 'Parent area ID for hierarchy' })
  @Column({ name: 'parent_area_id', nullable: true })
  parent_area_id?: string;

  @ApiProperty({
    description: 'Hierarchy path as array for efficient queries',
    example: ['root-area-id', 'parent-area-id', 'current-area-id'],
  })
  @Column({ name: 'hierarchy_path', type: 'varchar', array: true, default: [] })
  hierarchy_path: string[];

  @ApiProperty({
    description: 'Sequence index for ordering areas',
    example: 1,
  })
  @Column({ name: 'sequence_index', default: 0 })
  sequence_index: number;

  @ApiProperty({
    description: 'Whether the area is active',
    default: true,
  })
  @Column({ name: 'is_active', default: true })
  is_active: boolean;

  @ApiProperty({ description: 'Creation timestamp' })
  @CreateDateColumn({ name: 'created_at' })
  created_at: Date;

  @ApiProperty({ description: 'Last update timestamp' })
  @UpdateDateColumn({ name: 'updated_at' })
  updated_at: Date;

  // Relationships
  @ManyToOne(() => DeviceArea, (area) => area.children)
  @JoinColumn({ name: 'parent_area_id' })
  parent?: DeviceArea;

  @OneToMany(() => DeviceArea, (area) => area.parent)
  children: DeviceArea[];

  @ApiPropertyOptional({
    description: 'Cameras located in this device area',
  })
  @OneToMany('Camera', 'device_area')
  cameras?: any[];
}
