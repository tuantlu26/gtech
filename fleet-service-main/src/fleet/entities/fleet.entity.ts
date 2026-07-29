import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  OneToMany,
} from 'typeorm';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Bus } from '../../bus/entities/bus.entity';
import { UploadedImage } from '../../shared/services/file.service';
import { EmployeeFleetAssignment } from '../../employees/entities/employee-fleet-assignment.entity';
import { FleetBankTransfer } from './fleet-bank-transfer.entity';

@Entity('fleets')
export class Fleet {
  @ApiProperty({
    description: 'The unique identifier of the fleet',
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ApiProperty({
    description: 'The name of the fleet',
    example: 'Express Fleet',
  })
  @Column()
  name: string;

  @ApiPropertyOptional({
    description: 'The description of the fleet',
    example: 'A fleet of express buses',
  })
  @Column({ nullable: true })
  description: string;

  @ApiPropertyOptional({
    description: 'Phone number of the fleet (Vietnam only, optional)',
    example: '+84901234567',
  })
  @Column({ nullable: true })
  phone_number?: string;

  @ApiPropertyOptional({
    description: 'Fleet policy in markdown format',
    example:
      '# Fleet Policy\n\n## Rules\n- No smoking\n- No pets allowed\n\n## Safety\n- Seatbelt required',
  })
  @Column({
    type: 'text',
    nullable: true,
    transformer: {
      to: (value: string) => value,
      from: (value: string) => (value ? value.replace(/\\n/g, '\n') : value),
    },
  })
  policy: string;

  @ApiPropertyOptional({
    description:
      'Array of uploaded images with different sizes. Note: Currently each fleet supports only one image, but the structure supports multiple for future compatibility.',
    type: 'array',
    items: {
      type: 'object',
      properties: {
        id: { type: 'string' },
        originalName: { type: 'string' },
        sizes: {
          type: 'object',
          properties: {
            thumbnail: { type: 'string' },
            small: { type: 'string' },
            medium: { type: 'string' },
            large: { type: 'string' },
            original: { type: 'string' },
          },
        },
        uploadedAt: { type: 'string', format: 'date-time' },
      },
    },
  })
  @Column({ type: 'jsonb', nullable: true })
  images: UploadedImage[] | null;

  @ApiProperty({
    description: 'Whether the fleet is active and available for operations',
    example: true,
    default: true,
  })
  @Column({ default: true, name: 'is_active' })
  is_active: boolean;

  @ApiProperty({
    description: 'The date when the fleet was created',
    example: '2024-03-20T10:00:00Z',
  })
  @CreateDateColumn()
  created_at: Date;

  @ApiProperty({
    description: 'The date when the fleet was last updated',
    example: '2024-03-20T10:00:00Z',
  })
  @UpdateDateColumn()
  updated_at: Date;

  @ApiProperty({
    type: () => [Bus],
    description: 'The buses that belong to this fleet',
  })
  @OneToMany(() => Bus, (bus) => bus.fleet)
  buses: Bus[];

  @OneToMany(() => EmployeeFleetAssignment, (assignment) => assignment.fleet)
  employee_assignments: EmployeeFleetAssignment[];

  @ApiProperty({
    type: () => [FleetBankTransfer],
    description: 'The bank transfer information associated with this fleet',
  })
  @OneToMany(() => FleetBankTransfer, (bankTransfer) => bankTransfer.fleet)
  bank_transfers: FleetBankTransfer[];
}
