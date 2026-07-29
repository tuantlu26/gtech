import { ApiProperty } from '@nestjs/swagger';
import { IsOptional, IsObject, IsString, IsEmail } from 'class-validator';

export class UpdateUserMetadataDto {
  @ApiProperty({
    example: 'Nguyen Van A',
    description: 'Full name of the user',
    required: false,
  })
  @IsOptional()
  @IsString()
  full_name?: string;

  @ApiProperty({
    example: 'user@example.com',
    description: 'Email address of the user',
    required: false,
  })
  @IsOptional()
  @IsEmail()
  email?: string;

  @ApiProperty({
    description: 'User metadata - can store any unstructured data',
    example: {
      preferences: {
        language: 'vi',
        theme: 'dark',
        notifications: {
          email: true,
          sms: false,
        },
      },
      customFields: {
        companyName: 'ABC Corp',
        referralCode: 'REF123',
        tags: ['vip', 'frequent-traveler'],
      },
      userSettings: {
        autoLogin: true,
        defaultPaymentMethod: 'credit_card',
      },
    },
    required: false,
  })
  @IsOptional()
  @IsObject()
  metadata?: Record<string, any>;
}
