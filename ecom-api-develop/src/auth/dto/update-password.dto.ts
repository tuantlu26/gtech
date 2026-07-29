import { IsString, MinLength, IsNotEmpty } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class UpdatePasswordDto {
  @ApiProperty({
    example: 'MyCurrentPassword123!',
    description: 'The current password for verification',
  })
  @IsString()
  @IsNotEmpty()
  current_password: string;

  @ApiProperty({
    example: 'MyNewSecurePassword123!',
    description: 'The new password to set (minimum 8 characters)',
    minLength: 8,
  })
  @IsString()
  @MinLength(8)
  new_password: string;
}
