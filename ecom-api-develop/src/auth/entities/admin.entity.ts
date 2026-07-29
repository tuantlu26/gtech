import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
} from 'typeorm';
import { ApiProperty } from '@nestjs/swagger';

export enum AdminRole {
  SUPER_ADMIN = 'super_admin',
  ADMIN = 'admin',
  MODERATOR = 'moderator',
}

@Entity('admins')
export class Admin {
  @PrimaryGeneratedColumn()
  @ApiProperty({
    example: 1,
    description: 'The unique identifier of the admin',
  })
  id: number;

  @Column({ unique: true })
  @ApiProperty({
    example: 'admin@example.com',
    description: 'The email address of the admin (unique)',
  })
  email: string;

  @Column()
  @ApiProperty({
    example: 'hashedpassword123',
    description: 'The hashed password of the admin',
  })
  password: string;

  @Column()
  @ApiProperty({
    example: 'John Doe',
    description: 'The full name of the admin',
  })
  full_name: string;

  @Column({
    type: 'enum',
    enum: AdminRole,
    default: AdminRole.ADMIN,
  })
  @ApiProperty({
    example: AdminRole.ADMIN,
    description: 'The role of the admin',
    enum: AdminRole,
  })
  role: AdminRole;

  @Column({ default: true })
  @ApiProperty({
    example: true,
    description: 'Whether the admin account is active',
  })
  is_active: boolean;

  @Column({ nullable: true })
  @ApiProperty({
    example: '2024-01-01T00:00:00Z',
    description: 'Last login timestamp',
  })
  last_login_at?: Date;

  @CreateDateColumn()
  @ApiProperty({
    example: '2024-01-01T00:00:00Z',
    description: 'When the admin was created',
  })
  created_at: Date;

  @UpdateDateColumn()
  @ApiProperty({
    example: '2024-01-01T00:00:00Z',
    description: 'When the admin was last updated',
  })
  updated_at: Date;
}
