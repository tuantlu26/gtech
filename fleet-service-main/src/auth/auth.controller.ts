import {
  Body,
  Controller,
  Post,
  HttpCode,
  HttpStatus,
  Req,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBody } from '@nestjs/swagger';
import { Request } from 'express';
import { AuthService } from './auth.service';
import { SignInDto } from './models/sign-in.dto';
import { AuthResponseDto } from './models/auth-response.dto';
import { Public } from './decorators/public.decorator';

/**
 * Controller responsible for authentication endpoints
 */
@ApiTags('Authentication')
@Public()
@Controller('auth')
export class AuthController {
  constructor(private authService: AuthService) {}

  /**
   * Sign in endpoint that validates credentials and returns JWT token
   */
  @Post('sign-in')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: 'Sign in with email and password',
    description:
      'Authenticates a user with email and password credentials and returns a JWT access token along with user information.',
  })
  @ApiBody({
    type: SignInDto,
    description: 'User sign-in credentials',
  })
  @ApiResponse({
    status: 200,
    description:
      'Successful authentication - returns JWT token and user information',
    type: AuthResponseDto,
  })
  @ApiResponse({
    status: 400,
    description: 'Bad Request - Invalid request body or validation errors',
    schema: {
      type: 'object',
      properties: {
        statusCode: { type: 'number', example: 400 },
        message: {
          type: 'array',
          items: { type: 'string' },
          example: [
            'email must be an email',
            'password must be longer than or equal to 6 characters',
          ],
        },
        error: { type: 'string', example: 'Bad Request' },
      },
    },
  })
  @ApiResponse({
    status: 401,
    description: 'Unauthorized - Invalid email or password',
    schema: {
      type: 'object',
      properties: {
        statusCode: { type: 'number', example: 401 },
        message: { type: 'string', example: 'Invalid credentials' },
        error: { type: 'string', example: 'Unauthorized' },
      },
    },
  })
  async signIn(
    @Body() signInDto: SignInDto,
    @Req() request: Request,
  ): Promise<AuthResponseDto> {
    return this.authService.signIn(signInDto, request);
  }

  /**
   * Test endpoint for smoke testing
   */
  @Post('test')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: 'Test endpoint for health check',
    description:
      'A simple endpoint to verify that the authentication module is working correctly. Used for smoke testing and health checks.',
  })
  @ApiResponse({
    status: 200,
    description: 'Auth module is working correctly',
    schema: {
      type: 'object',
      properties: {
        message: {
          type: 'string',
          example: 'Auth module is working',
        },
      },
    },
  })
  async test(): Promise<{ message: string }> {
    return { message: 'Auth module is working' };
  }
}
