import { IsString } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { IsValidPhoneNumber } from '../../shared/decorators/is-valid-phone-number.decorator';

export class SignupDto {
  @ApiProperty({
    example: '+84901234567',
    description: 'The phone number to register with',
  })
  @IsString()
  @IsValidPhoneNumber()
  phone_number: string;
}
