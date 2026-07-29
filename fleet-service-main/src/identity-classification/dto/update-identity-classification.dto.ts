import { PartialType } from '@nestjs/swagger';
import { CreateIdentityClassificationDto } from './create-identity-classification.dto';

export class UpdateIdentityClassificationDto extends PartialType(
  CreateIdentityClassificationDto,
) {}
