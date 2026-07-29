import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import { ApiProperty } from '@nestjs/swagger';
import { User } from './user.entity';

export enum OtpRequestStatus {
  PENDING = 'pending',
  SENT = 'sent',
  FAILED = 'failed',
  VERIFIED = 'verified',
  EXPIRED = 'expired',
  DELIVERED = 'delivered',
  DELIVERY_FAILED = 'delivery_failed',
}

export enum OtpRequestType {
  SIGNUP = 'signup',
  LOGIN = 'login',
  PASSWORD_RESET = 'password_reset',
}

@Entity('otp_requests')
export class OtpRequest {
  @PrimaryGeneratedColumn()
  @ApiProperty({
    example: 1,
    description: 'The unique identifier of the OTP request',
  })
  id: number;

  @Column()
  @ApiProperty({
    example: '+84901234567',
    description: 'The phone number that received the OTP',
  })
  phone_number: string;

  @Column()
  @ApiProperty({
    example: '123456',
    description: 'The OTP code that was generated',
  })
  otp_code: string;

  @Column({
    type: 'enum',
    enum: OtpRequestType,
    default: OtpRequestType.SIGNUP,
  })
  @ApiProperty({
    example: 'signup',
    description: 'The type of OTP request',
    enum: OtpRequestType,
  })
  type: OtpRequestType;

  @Column({
    type: 'enum',
    enum: OtpRequestStatus,
    default: OtpRequestStatus.PENDING,
  })
  @ApiProperty({
    example: 'sent',
    description: 'The current status of the OTP request',
    enum: OtpRequestStatus,
  })
  status: OtpRequestStatus;

  @Column({ nullable: true })
  @ApiProperty({
    example: 'd533459ee42b2b9525ba9eabf6a8156',
    description: 'The SMS ID returned by the SMS provider',
  })
  sms_id?: string;

  @Column({ nullable: true })
  @ApiProperty({
    example: 'otp_1703123456789_abc123def',
    description: 'The request ID sent to SMS provider',
  })
  request_id?: string;

  @Column({ nullable: true })
  @ApiProperty({
    example: 'SMS sent successfully',
    description: 'Response message from SMS provider',
  })
  provider_response?: string;

  @Column({ nullable: true })
  @ApiProperty({
    example: 'eSMS API error: Invalid phone number',
    description: 'Error message if SMS sending failed',
  })
  error_message?: string;

  @Column()
  @ApiProperty({
    example: '2024-01-01T10:05:00Z',
    description: 'When the OTP code expires',
  })
  expires_at: Date;

  @Column({ nullable: true })
  @ApiProperty({
    example: '2024-01-01T10:03:00Z',
    description: 'When the OTP was verified (if applicable)',
  })
  verified_at?: Date;

  @Column({ default: false })
  @ApiProperty({
    example: true,
    description: 'Whether this was sent in sandbox/test mode',
  })
  is_sandbox: boolean;

  @Column({ nullable: true })
  @ApiProperty({
    example: 1,
    description: 'Telecom provider ID from eSMS callback',
  })
  telco_id?: number;

  @Column({ nullable: true })
  @ApiProperty({
    example: '5',
    description: 'Final SMS status from eSMS callback',
  })
  final_status?: string;

  @Column({ default: 0 })
  @ApiProperty({
    example: 1,
    description: 'Number of successful deliveries',
  })
  send_success: number;

  @Column({ default: 0 })
  @ApiProperty({
    example: 0,
    description: 'Number of failed deliveries',
  })
  send_failed: number;

  @Column({ nullable: true })
  @ApiProperty({
    example: '2024-01-01T10:01:00Z',
    description: 'When the delivery status was confirmed via callback',
  })
  delivery_confirmed_at?: Date;

  @ManyToOne(() => User, { nullable: true })
  @JoinColumn({ name: 'user_id' })
  @ApiProperty({
    description: 'The user associated with this OTP request (if exists)',
  })
  user?: User;

  @Column({ nullable: true })
  user_id?: number;

  @CreateDateColumn()
  @ApiProperty({
    example: '2024-01-01T10:00:00Z',
    description: 'When the OTP request was created',
  })
  created_at: Date;

  @UpdateDateColumn()
  @ApiProperty({
    example: '2024-01-01T10:00:00Z',
    description: 'When the OTP request was last updated',
  })
  updated_at: Date;
}
