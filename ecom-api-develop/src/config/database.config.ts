import { TypeOrmModuleOptions } from '@nestjs/typeorm';
import { ConfigService } from '@nestjs/config';

export const getDatabaseConfig = (
  configService: ConfigService,
): TypeOrmModuleOptions => {
  const databaseUrl = configService.get<string>('DATABASE_URL');
  const isProduction =
    configService.get<string>('NODE_ENV', 'development') === 'production';
  const dbSslExplicitlyEnabled =
    configService.get<string>('DB_SSL', 'false').toLowerCase() === 'true';

  const commonOptions = {
    entities: [__dirname + '/../**/*.entity{.ts,.js}'],
    synchronize: true,
    logging: false,
  };

  if (databaseUrl) {
    return {
      type: 'postgres',
      url: databaseUrl,
      ...commonOptions,
      ssl: true, // For Neon.tech and other SSL-requiring services using a connection URL.
    };
  } else {
    return {
      type: 'postgres',
      host: configService.get<string>('DB_HOST', 'localhost'),
      port: configService.get<number>('DB_PORT', 5432),
      username: configService.get<string>('DB_USERNAME', 'postgres'),
      password: configService.get<string>('DB_PASSWORD', 'postgres'),
      database: configService.get<string>('DB_DATABASE', 'sieu_booking'),
      ...commonOptions,
      ssl: dbSslExplicitlyEnabled, // SSL is enabled if DB_SSL is explicitly set to 'true', defaults to false.
    };
  }
};
