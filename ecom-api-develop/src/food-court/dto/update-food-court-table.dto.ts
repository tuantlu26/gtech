import { PartialType } from '@nestjs/mapped-types';
import { CreateFoodCourtTableDto } from './create-food-court-table.dto';

export class UpdateFoodCourtTableDto extends PartialType(
  CreateFoodCourtTableDto,
) {}
