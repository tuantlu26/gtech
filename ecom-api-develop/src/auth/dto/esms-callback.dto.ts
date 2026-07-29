import { IsString, IsOptional, IsNumberString } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class EsmsCallbackDto {
  @ApiProperty({
    example: 'dc712784-9c5f-4c69-b9a8-ea69d56adc9a87',
    description: 'SMS ID returned by eSMS',
  })
  @IsString()
  SMSID: string;

  @ApiProperty({
    example: '2',
    description: 'Number of failed SMS messages',
  })
  @IsNumberString()
  SendFailed: string;

  @ApiProperty({
    example: '5',
    description:
      'SMS status: 1=Pending approval, 2=Waiting to send, 4=Rejected, 5=Sent completed, 7=Sent waiting for report',
  })
  @IsNumberString()
  SendStatus: string;

  @ApiProperty({
    example: '0',
    description: 'Number of successful SMS messages',
  })
  @IsNumberString()
  SendSuccess: string;

  @ApiProperty({
    example: '0.0000',
    description: 'Total price for the SMS batch',
  })
  @IsNumberString()
  TotalPrice: string;

  @ApiProperty({
    example: '2',
    description: 'Total number of recipients',
  })
  @IsNumberString()
  TotalReceiver: string;

  @ApiProperty({
    example: '2',
    description: 'Total number of SMS messages sent',
  })
  @IsNumberString()
  TotalSent: string;

  @ApiProperty({
    example: 'otp_1703123456789_abc123def',
    description: 'Request ID from the original SMS request',
    required: false,
  })
  @IsOptional()
  @IsString()
  RequestId?: string;

  @ApiProperty({
    example: '2',
    description:
      'Message type: 1=Advertisement, 2=Customer care, 23=Viber, 24=Zalo priority, 25=Zalo normal',
  })
  @IsNumberString()
  TypeId: string;

  @ApiProperty({
    example: '1',
    description:
      'Telecom provider: 1=Viettel, 2=Mobi, 3=Vina, 4=Vietnammobile, 5=Gtel, 6=Itel, 7=Reddi',
    required: false,
  })
  @IsOptional()
  @IsNumberString()
  telcoid?: string;

  @ApiProperty({
    example: '0901888484',
    description: 'Phone number of the recipient',
    required: false,
  })
  @IsOptional()
  @IsString()
  phonenumber?: string;

  @ApiProperty({
    example: '',
    description: 'Switch SMS ID (if applicable)',
    required: false,
  })
  @IsOptional()
  @IsString()
  switchsmsid?: string;
}
