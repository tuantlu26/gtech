import { IsString, IsNotEmpty } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { IsValidPhoneNumber } from '../../shared/decorators/is-valid-phone-number.decorator';

export class VerifyResetOtpDto {
  @ApiProperty({
    example: '+84901234567',
    description: 'The phone number to verify for password reset',
  })
  @IsString()
  @IsValidPhoneNumber()
  phone_number: string;

  @ApiProperty({
    example: '123456',
    description: 'The 6-digit OTP code received via SMS',
  })
  @IsString()
  @IsNotEmpty()
  otp_code: string;
}
