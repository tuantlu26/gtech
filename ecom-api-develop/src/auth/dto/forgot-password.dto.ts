import { IsString } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { IsValidPhoneNumber } from '../../shared/decorators/is-valid-phone-number.decorator';

export class ForgotPasswordDto {
  @ApiProperty({
    example: '+84901234567',
    description: 'The phone number to send password reset OTP',
  })
  @IsString()
  @IsValidPhoneNumber()
  phone_number: string;
}
