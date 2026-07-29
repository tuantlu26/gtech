import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { IdentityClassificationController } from './identity-classification.controller';
import { IdentityClassificationService } from './identity-classification.service';
import { IdentityClassification } from './entities/identity-classification.entity';
import { IdentityGroup } from './entities/identity-group.entity';
import { IdentityGroupController } from './controllers/identity-group.controller';
import { IdentityGroupService } from './services/identity-group.service';

@Module({
  imports: [TypeOrmModule.forFeature([IdentityClassification, IdentityGroup])],
  controllers: [IdentityClassificationController, IdentityGroupController],
  providers: [IdentityClassificationService, IdentityGroupService],
  exports: [IdentityClassificationService, IdentityGroupService],
})
export class IdentityClassificationModule {}
