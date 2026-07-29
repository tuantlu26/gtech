import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { AuthService } from './auth/services/auth.service';
import { AdminRole } from './auth/entities/admin.entity';

async function createFirstAdmin() {
  const app = await NestFactory.createApplicationContext(AppModule);
  const authService = app.get(AuthService);

  try {
    // Create the first super admin
    const admin = await authService.createAdmin({
      email: 'admin@sieubooking.com',
      password: 'AdminPassword123!',
      full_name: 'Super Administrator',
      role: AdminRole.SUPER_ADMIN,
    });

    console.log('✅ Super admin created successfully:');
    console.log('Email:', admin.email);
    console.log('Full Name:', admin.full_name);
    console.log('Role:', admin.role);
    console.log('');
    console.log('You can now login with:');
    console.log('Email: admin@sieubooking.com');
    console.log('Password: AdminPassword123!');
  } catch (error) {
    if (error.message.includes('Email is already registered')) {
      console.log('⚠️  Admin user already exists!');
      console.log('Email: admin@sieubooking.com');
      console.log('Try logging in with your existing credentials.');
    } else {
      console.error('❌ Error creating admin:', error.message);
    }
  } finally {
    await app.close();
  }
}

createFirstAdmin();
