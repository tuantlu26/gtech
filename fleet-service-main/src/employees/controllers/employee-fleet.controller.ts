import {
  Controller,
  Get,
  Post,
  Delete,
  Param,
  Body,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
} from '@nestjs/swagger';
import { Auth } from '../../auth/decorators/auth.decorator';
import { CurrentUser } from '../../auth/decorators/current-user.decorator';
import { EmployeeFleetService } from '../services/employee-fleet.service';
import { BulkFleetAssignmentDto } from '../dto/bulk-fleet-assignment.dto';
import { FleetBankTransfer } from '../../fleet/entities/fleet-bank-transfer.entity';

@ApiTags('Employee Fleet Management')
@ApiBearerAuth()
@Auth()
@Controller({
  path: 'employees/fleet-assignments',
  version: '1',
})
export class EmployeeFleetController {
  constructor(private readonly employeeFleetService: EmployeeFleetService) {}

  @Post(':employeeId/fleets/bulk-toggle')
  @ApiOperation({
    summary: 'Sync employee fleet assignments',
    description:
      'Synchronize employee fleet assignments. The fleetIds array represents the desired final state. Employee will be assigned to fleets in the array and unassigned from fleets not in the array.',
  })
  @ApiResponse({
    status: 200,
    description: 'Employee fleet assignments successfully synchronized',
    schema: {
      type: 'object',
      properties: {
        assigned: {
          type: 'array',
          items: { type: 'string' },
          description: 'Fleet IDs that were newly assigned to employee',
        },
        unassigned: {
          type: 'array',
          items: { type: 'string' },
          description: 'Fleet IDs that were unassigned from employee',
        },
        validFleets: {
          type: 'array',
          description: 'Details of valid fleets that were processed',
        },
      },
    },
  })
  @ApiResponse({
    status: 404,
    description: 'Employee not found or some fleets not found',
  })
  async toggleBulkFleetAssignments(
    @Param('employeeId') employeeId: string,
    @Body() bulkFleetAssignmentDto: BulkFleetAssignmentDto,
  ) {
    return this.employeeFleetService.toggleBulkFleetAssignments(
      employeeId,
      bulkFleetAssignmentDto.fleetIds,
    );
  }

  @Post(':employeeId/fleets/:fleetId')
  @ApiOperation({ summary: 'Assign employee to fleet' })
  @ApiResponse({
    status: 201,
    description: 'Employee successfully assigned to fleet',
  })
  @ApiResponse({ status: 404, description: 'Employee or fleet not found' })
  @ApiResponse({
    status: 409,
    description: 'Employee already assigned to fleet',
  })
  async assignFleet(
    @Param('employeeId') employeeId: string,
    @Param('fleetId') fleetId: string,
  ) {
    return this.employeeFleetService.assignEmployeeToFleet(employeeId, fleetId);
  }

  @Delete(':employeeId/fleets/:fleetId')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Remove employee from fleet' })
  @ApiResponse({
    status: 204,
    description: 'Employee successfully removed from fleet',
  })
  @ApiResponse({ status: 404, description: 'Fleet assignment not found' })
  async removeFleet(
    @Param('employeeId') employeeId: string,
    @Param('fleetId') fleetId: string,
  ): Promise<void> {
    return this.employeeFleetService.removeEmployeeFromFleet(
      employeeId,
      fleetId,
    );
  }

  @Get(':employeeId/fleets')
  @ApiOperation({ summary: 'Get employee fleet assignments' })
  @ApiResponse({
    status: 200,
    description: 'List of fleets assigned to employee',
  })
  async getEmployeeFleets(@Param('employeeId') employeeId: string) {
    return this.employeeFleetService.getEmployeeFleets(employeeId);
  }

  @Get('my/bank-transfers')
  @ApiOperation({
    summary: 'Get all bank transfers from my assigned fleets',
    description:
      'Returns all bank transfer information from fleets the current user is assigned to',
  })
  @ApiResponse({
    status: 200,
    description: 'List of bank transfers from assigned fleets',
    type: [FleetBankTransfer],
    schema: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          id: { type: 'string' },
          bank_name: { type: 'string' },
          account_name: { type: 'string' },
          account_number: { type: 'string' },
          notes: { type: 'string' },
          fleet_id: { type: 'string' },
          created_at: { type: 'string', format: 'date-time' },
          updated_at: { type: 'string', format: 'date-time' },
          fleet: {
            type: 'object',
            properties: {
              id: { type: 'string' },
              name: { type: 'string' },
              description: { type: 'string' },
            },
          },
        },
      },
    },
  })
  @ApiResponse({
    status: 404,
    description: 'Current user not found as employee',
  })
  async getMyFleetBankTransfers(@CurrentUser('id') userId: string) {
    return this.employeeFleetService.getEmployeeBankTransfers(userId);
  }

  @Get('my/retailers')
  @ApiOperation({
    summary: 'Get employees based on user role',
    description:
      'Returns employees based on current user role: ' +
      'Admin/Manager: Returns all employees. ' +
      'Retailer: Returns all retailers assigned to the same fleets (including current user).',
  })
  @ApiResponse({
    status: 200,
    description: 'List of employees based on user role',
    schema: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          id: { type: 'string', description: 'Employee ID' },
          fullName: { type: 'string', description: 'Employee full name' },
          email: { type: 'string', description: 'Employee email' },
          phone: { type: 'string', description: 'Employee phone number' },
          role: { type: 'string', description: 'Employee role' },
          created_at: { type: 'string', format: 'date-time' },
          updated_at: { type: 'string', format: 'date-time' },
        },
      },
    },
  })
  @ApiResponse({
    status: 404,
    description: 'Current user not found as employee',
  })
  async getMyFleetRetailers(
    @CurrentUser('id') userId: string,
    @CurrentUser('role') userRole: string,
  ) {
    return this.employeeFleetService.getEmployeesByRole(userId, userRole);
  }

  @Get('admin/test')
  @ApiOperation({
    summary: 'Test endpoint for employee fleet module',
    description: 'Smoke test to verify the employee fleet module is working',
  })
  @ApiResponse({
    status: 200,
    description: 'Test successful',
    schema: {
      type: 'object',
      properties: {
        message: { type: 'string' },
        timestamp: { type: 'string' },
        module: { type: 'string' },
      },
    },
  })
  test() {
    return {
      message: 'Employee Fleet module is working!',
      timestamp: new Date().toISOString(),
      module: 'employee-fleet',
    };
  }
}
