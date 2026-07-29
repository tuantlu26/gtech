import { applyDecorators, UseGuards } from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiSecurity,
  ApiUnauthorizedResponse,
} from '@nestjs/swagger';
import { JwtAuthGuard } from '../guards/jwt-auth.guard';
import { JwtOrApiKeyGuard } from '../guards/jwt-or-api-key.guard';

export function Auth() {
  return applyDecorators(
    UseGuards(JwtAuthGuard),
    ApiBearerAuth('JWT-auth'),
    ApiUnauthorizedResponse({
      description: 'Unauthorized. Valid JWT token required.',
    }),
  );
}

export function AuthWithApiKey() {
  return applyDecorators(
    UseGuards(JwtOrApiKeyGuard),
    ApiBearerAuth('JWT-auth'),
    ApiSecurity('api-key'),
    ApiUnauthorizedResponse({
      description: 'Unauthorized. Provide either a valid JWT token or API key.',
    }),
  );
}
