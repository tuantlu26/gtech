import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  Delete,
  Put,
  HttpStatus,
  HttpCode,
  ParseUUIDPipe,
  UseGuards,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiParam,
  ApiBearerAuth,
} from '@nestjs/swagger';
import { Auth } from '../../auth/decorators/auth.decorator';
import { Roles } from '../../auth/decorators/roles.decorator';
import { RolesGuard } from '../../auth/guards/roles.guard';
import { EmployeeRole } from '../../employees/entities/bus-station-employee.entity';
import { IdentityGroupService } from '../services/identity-group.service';
import { CreateIdentityGroupDto } from '../dto/create-identity-group.dto';
import { UpdateIdentityGroupDto } from '../dto/update-identity-group.dto';
import { IdentityGroup } from '../entities/identity-group.entity';

@ApiTags('Identity Groups')
@ApiBearerAuth()
@Auth()
@Controller({
  path: 'identity-groups',
  version: '1',
})
export class IdentityGroupController {
  constructor(private readonly identityGroupService: IdentityGroupService) {}

  /**
   * Creates a new identity group
   */
  @Post()
  @UseGuards(RolesGuard)
  @Roles(EmployeeRole.ADMIN, EmployeeRole.MANAGER)
  @ApiOperation({ summary: 'Create a new identity group' })
  @ApiResponse({
    status: HttpStatus.CREATED,
    description: 'Identity group created successfully',
    type: IdentityGroup,
  })
  @ApiResponse({
    status: HttpStatus.CONFLICT,
    description: 'Group name already exists',
  })
  @ApiResponse({
    status: HttpStatus.BAD_REQUEST,
    description: 'Invalid input data',
  })
  async createIdentityGroup(
    @Body() createDto: CreateIdentityGroupDto,
  ): Promise<IdentityGroup> {
    return this.identityGroupService.createIdentityGroup(createDto);
  }

  /**
   * Retrieves all identity groups
   */
  @Get()
  @ApiOperation({ summary: 'Get all identity groups' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Identity groups retrieved successfully',
    type: [IdentityGroup],
  })
  async findAllIdentityGroups(): Promise<IdentityGroup[]> {
    return this.identityGroupService.findAllIdentityGroups();
  }

  /**
   * Retrieves a specific identity group by ID
   */
  @Get(':id')
  @ApiOperation({ summary: 'Get identity group by ID' })
  @ApiParam({
    name: 'id',
    description: 'Identity group UUID',
    type: 'string',
    format: 'uuid',
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Identity group retrieved successfully',
    type: IdentityGroup,
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'Identity group not found',
  })
  async findIdentityGroupById(
    @Param('id', ParseUUIDPipe) id: string,
  ): Promise<IdentityGroup> {
    return this.identityGroupService.findIdentityGroupById(id);
  }

  /**
   * Updates an existing identity group
   */
  @Put(':id')
  @UseGuards(RolesGuard)
  @Roles(EmployeeRole.ADMIN, EmployeeRole.MANAGER)
  @ApiOperation({ summary: 'Update identity group' })
  @ApiParam({
    name: 'id',
    description: 'Identity group UUID',
    type: 'string',
    format: 'uuid',
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Identity group updated successfully',
    type: IdentityGroup,
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'Identity group not found',
  })
  @ApiResponse({
    status: HttpStatus.CONFLICT,
    description: 'Group name already exists',
  })
  async updateIdentityGroup(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() updateDto: UpdateIdentityGroupDto,
  ): Promise<IdentityGroup> {
    return this.identityGroupService.updateIdentityGroup(id, updateDto);
  }

  /**
   * Soft deletes an identity group
   */
  @Delete(':id')
  @UseGuards(RolesGuard)
  @Roles(EmployeeRole.ADMIN, EmployeeRole.MANAGER)
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Delete identity group (soft delete)' })
  @ApiParam({
    name: 'id',
    description: 'Identity group UUID',
    type: 'string',
    format: 'uuid',
  })
  @ApiResponse({
    status: HttpStatus.NO_CONTENT,
    description: 'Identity group deleted successfully',
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'Identity group not found',
  })
  async deleteIdentityGroup(
    @Param('id', ParseUUIDPipe) id: string,
  ): Promise<void> {
    return this.identityGroupService.deleteIdentityGroup(id);
  }

  /**
   * Permanently deletes an identity group
   */
  @Delete(':id/permanent')
  @UseGuards(RolesGuard)
  @Roles(EmployeeRole.ADMIN)
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({
    summary: 'Permanently delete identity group (hard delete)',
  })
  @ApiParam({
    name: 'id',
    description: 'Identity group UUID',
    type: 'string',
    format: 'uuid',
  })
  @ApiResponse({
    status: HttpStatus.NO_CONTENT,
    description: 'Identity group permanently deleted',
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'Identity group not found',
  })
  @ApiResponse({
    status: HttpStatus.CONFLICT,
    description: 'Cannot delete group with associated classifications',
  })
  async permanentDeleteIdentityGroup(
    @Param('id', ParseUUIDPipe) id: string,
  ): Promise<void> {
    return this.identityGroupService.permanentDeleteIdentityGroup(id);
  }

  /**
   * Admin test endpoint for smoke testing
   */
  @Get('admin/test')
  @ApiOperation({ summary: 'Test endpoint for smoke testing' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Returns test message to verify the controller is working',
    schema: {
      type: 'object',
      properties: {
        message: {
          type: 'string',
          example: 'Identity Groups module is working',
        },
        timestamp: {
          type: 'string',
          example: '2024-01-01T12:00:00.000Z',
        },
        service: { type: 'string', example: 'fleet-service' },
        endpoints: { type: 'array', items: { type: 'string' } },
      },
    },
  })
  adminTest(): {
    message: string;
    timestamp: string;
    service: string;
    endpoints: string[];
  } {
    return {
      message: 'Identity Groups module is working',
      timestamp: new Date().toISOString(),
      service: 'fleet-service',
      endpoints: [
        'GET /v1/identity-groups',
        'GET /v1/identity-groups/:id',
        'POST /v1/identity-groups',
        'PUT /v1/identity-groups/:id',
        'DELETE /v1/identity-groups/:id',
        'DELETE /v1/identity-groups/:id/permanent',
      ],
    };
  }
}
