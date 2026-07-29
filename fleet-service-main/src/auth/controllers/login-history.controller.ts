import {
  Controller,
  Get,
  Query,
  UseGuards,
  Param,
  ParseUUIDPipe,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
} from '@nestjs/swagger';
import { JwtAuthGuard } from '../guards/jwt-auth.guard';
import { RolesGuard } from '../guards/roles.guard';
import { Roles } from '../decorators/roles.decorator';
import { CurrentUser } from '../decorators/current-user.decorator';
import { EmployeeRole } from '../../employees/entities/bus-station-employee.entity';
import { LoginHistoryService } from '../services/login-history.service';
import { LoginHistoryQueryDto } from '../dto/login-history-query.dto';
import { PaginatedLoginHistoryResponseDto } from '../dto/login-history-response.dto';

/**
 * Controller responsible for login history endpoints
 */
@ApiTags('Login History')
@ApiBearerAuth('JWT-auth')
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('auth/login-history')
export class LoginHistoryController {
  constructor(private loginHistoryService: LoginHistoryService) {}

  /**
   * Get all login history records (admin only)
   */
  @Get()
  @Roles(EmployeeRole.ADMIN)
  @ApiOperation({
    summary: 'Get all login history records',
    description:
      'Retrieves paginated login history records with optional filtering. Only accessible by administrators.',
  })
  @ApiResponse({
    status: 200,
    description: 'Login history retrieved successfully',
    type: PaginatedLoginHistoryResponseDto,
  })
  @ApiResponse({
    status: 401,
    description: 'Unauthorized - Invalid or missing token',
  })
  @ApiResponse({
    status: 403,
    description: 'Forbidden - Insufficient permissions',
  })
  async getAllLoginHistory(
    @Query() query: LoginHistoryQueryDto,
  ): Promise<PaginatedLoginHistoryResponseDto> {
    return this.loginHistoryService.getLoginHistory(query);
  }

  /**
   * Get current user's login history
   */
  @Get('my-history')
  @ApiOperation({
    summary: 'Get current user login history',
    description:
      'Retrieves the login history for the currently authenticated user.',
  })
  @ApiResponse({
    status: 200,
    description: 'User login history retrieved successfully',
    type: PaginatedLoginHistoryResponseDto,
  })
  @ApiResponse({
    status: 401,
    description: 'Unauthorized - Invalid or missing token',
  })
  async getMyLoginHistory(
    @CurrentUser('id') userId: string,
    @Query() query: Omit<LoginHistoryQueryDto, 'userId'>,
  ): Promise<PaginatedLoginHistoryResponseDto> {
    return this.loginHistoryService.getUserLoginHistory(userId, query);
  }

  /**
   * Get login history for a specific user (admin/manager only)
   */
  @Get('user/:userId')
  @Roles(EmployeeRole.ADMIN, EmployeeRole.MANAGER)
  @ApiOperation({
    summary: 'Get login history for a specific user',
    description:
      'Retrieves login history for a specified user. Only accessible by administrators and managers.',
  })
  @ApiResponse({
    status: 200,
    description: 'User login history retrieved successfully',
    type: PaginatedLoginHistoryResponseDto,
  })
  @ApiResponse({
    status: 401,
    description: 'Unauthorized - Invalid or missing token',
  })
  @ApiResponse({
    status: 403,
    description: 'Forbidden - Insufficient permissions',
  })
  @ApiResponse({
    status: 400,
    description: 'Bad Request - Invalid user ID format',
  })
  async getUserLoginHistory(
    @Param('userId', ParseUUIDPipe) userId: string,
    @Query() query: Omit<LoginHistoryQueryDto, 'userId'>,
  ): Promise<PaginatedLoginHistoryResponseDto> {
    return this.loginHistoryService.getUserLoginHistory(userId, query);
  }

  /**
   * Test endpoint for smoke testing
   */
  @Get('test')
  @Roles(EmployeeRole.ADMIN)
  @ApiOperation({
    summary: 'Test endpoint for health check',
    description:
      'A simple endpoint to verify that the login history module is working correctly.',
  })
  @ApiResponse({
    status: 200,
    description: 'Login history module is working correctly',
  })
  async test(): Promise<{ message: string }> {
    return { message: 'Login history module is working' };
  }
}
