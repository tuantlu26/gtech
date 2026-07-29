import { IsString, IsNotEmpty } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { IsValidPhoneNumber } from '../../shared/decorators/is-valid-phone-number.decorator';

export class SigninDto {
  @ApiProperty({
    example: '+84901234567',
    description: 'The phone number to sign in with',
  })
  @IsString()
  @IsValidPhoneNumber()
  phone_number: string;

  @ApiProperty({
    example: 'MySecurePassword123!',
    description: 'The password to sign in with',
  })
  @IsString()
  @IsNotEmpty()
  password: string;
}
