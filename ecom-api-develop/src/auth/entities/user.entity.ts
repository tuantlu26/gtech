import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
} from 'typeorm';
import { ApiProperty } from '@nestjs/swagger';
import { UploadedImage } from '../../shared/services/file.service';

@Entity('users')
export class User {
  @PrimaryGeneratedColumn()
  @ApiProperty({ example: 1, description: 'The unique identifier of the user' })
  id: number;

  @Column({ unique: true })
  @ApiProperty({
    example: '+84901234567',
    description: 'The phone number of the user (unique)',
  })
  phone_number: string;

  @Column({ nullable: true })
  @ApiProperty({
    example: 'hashedpassword123',
    description: 'The hashed password of the user',
  })
  password?: string;

  @Column({ nullable: true })
  @ApiProperty({
    example: 'Nguyen Van A',
    description: 'The full name of the user',
  })
  full_name?: string;

  @Column({ nullable: true })
  @ApiProperty({
    example: 'user@example.com',
    description: 'The email address of the user',
  })
  email?: string;

  @Column({ default: false })
  @ApiProperty({
    example: true,
    description: 'Whether the phone number has been verified',
  })
  is_phone_verified: boolean;

  @Column({ nullable: true })
  @ApiProperty({
    example: '123456',
    description: 'The current OTP code for verification',
  })
  otp_code?: string;

  @Column({ nullable: true })
  @ApiProperty({
    example: '2024-01-01T10:00:00Z',
    description: 'When the OTP code expires',
  })
  otp_expires_at?: Date;

  @Column({ default: true })
  @ApiProperty({
    example: true,
    description: 'Whether the user account is active',
  })
  is_active: boolean;

  @Column({ type: 'json', nullable: true })
  @ApiProperty({
    description: 'User avatar with multiple sizes',
    example: {
      id: '550e8400-e29b-41d4-a716-446655440000',
      originalName: 'avatar.jpg',
      sizes: {
        thumbnail: 'https://cdn.example.com/avatars/user123/thumbnail.jpg',
        small: 'https://cdn.example.com/avatars/user123/small.jpg',
        medium: 'https://cdn.example.com/avatars/user123/medium.jpg',
        large: 'https://cdn.example.com/avatars/user123/large.jpg',
        original: 'https://cdn.example.com/avatars/user123/original.jpg',
      },
      uploadedAt: '2024-01-01T00:00:00Z',
    },
    required: false,
  })
  avatar?: UploadedImage;

  @Column({ type: 'json', nullable: true })
  @ApiProperty({
    description: 'User metadata - can store any unstructured data',
    example: {
      preferences: {
        language: 'vi',
        theme: 'dark',
      },
      customFields: {
        companyName: 'ABC Corp',
        referralCode: 'REF123',
      },
    },
    required: false,
  })
  metadata?: Record<string, any>;

  @CreateDateColumn()
  @ApiProperty({
    example: '2024-01-01T00:00:00Z',
    description: 'When the user was created',
  })
  created_at: Date;

  @UpdateDateColumn()
  @ApiProperty({
    example: '2024-01-01T00:00:00Z',
    description: 'When the user was last updated',
  })
  updated_at: Date;
}
