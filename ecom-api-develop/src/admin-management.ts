import * as bcrypt from 'bcrypt';
import { AdminRole } from './auth/entities/admin.entity';

/**
 * Admin Management Utilities
 *
 * Use these functions to manage admin users when the application is running.
 * You can import and use these in your controllers or services.
 */

export interface CreateAdminData {
  email: string;
  password: string;
  full_name: string;
  role?: AdminRole;
}

export interface AdminLoginData {
  email: string;
  password: string;
}

/**
 * Hash a password for admin user creation
 */
export async function hashAdminPassword(password: string): Promise<string> {
  const saltRounds = 12;
  return bcrypt.hash(password, saltRounds);
}

/**
 * Verify admin password during login
 */
export async function verifyAdminPassword(
  plainPassword: string,
  hashedPassword: string,
): Promise<boolean> {
  return bcrypt.compare(plainPassword, hashedPassword);
}

/**
 * Create admin data with hashed password
 */
export async function prepareAdminData(data: CreateAdminData) {
  const hashedPassword = await hashAdminPassword(data.password);

  return {
    email: data.email,
    password: hashedPassword,
    full_name: data.full_name,
    role: data.role || AdminRole.ADMIN,
    is_active: true,
    last_login_at: null,
  };
}

/**
 * Default super admin data for initial setup
 */
export const DEFAULT_SUPER_ADMIN: CreateAdminData = {
  email: 'admin@sieubooking.com',
  password: 'AdminPassword123!',
  full_name: 'Super Administrator',
  role: AdminRole.SUPER_ADMIN,
};

/**
 * Console helper for admin management
 */
export class AdminConsoleHelper {
  static async createAdminSQL(data: CreateAdminData): Promise<string> {
    const preparedData = await prepareAdminData(data);

    return `
INSERT INTO admins (email, password, full_name, role, is_active, created_at, updated_at)
VALUES (
  '${preparedData.email}',
  '${preparedData.password}',
  '${preparedData.full_name}',
  '${preparedData.role}',
  ${preparedData.is_active},
  NOW(),
  NOW()
)
ON CONFLICT (email)
DO UPDATE SET
  password = EXCLUDED.password,
  full_name = EXCLUDED.full_name,
  role = EXCLUDED.role,
  updated_at = NOW();
    `.trim();
  }

  static async printDefaultAdminSetup(): Promise<void> {
    console.log('=== Admin User Setup ===');
    console.log('');
    console.log(
      '1. First, ensure your database is running and the application can connect.',
    );
    console.log(
      '2. The admin table will be created automatically when you start the application.',
    );
    console.log('3. Use the following SQL to create the first admin user:');
    console.log('');

    const sql = await this.createAdminSQL(DEFAULT_SUPER_ADMIN);
    console.log(sql);

    console.log('');
    console.log('4. After creating the admin, you can login with:');
    console.log(`   Email: ${DEFAULT_SUPER_ADMIN.email}`);
    console.log(`   Password: ${DEFAULT_SUPER_ADMIN.password}`);
    console.log('');
    console.log('5. API Endpoints:');
    console.log('   POST /api/v1/auth/admin/login - Admin login');
    console.log('   GET /api/v1/auth/admin/profile - Get admin profile');
    console.log(
      '   POST /api/v1/auth/admin/create - Create new admin (Super Admin only)',
    );
    console.log('');
    console.log('6. Example login request:');
    console.log(
      `   curl -X POST http://localhost:3000/api/v1/auth/admin/login \\`,
    );
    console.log(`        -H "Content-Type: application/json" \\`);
    console.log(
      `        -d '{"email":"${DEFAULT_SUPER_ADMIN.email}","password":"${DEFAULT_SUPER_ADMIN.password}"}'`,
    );
  }
}

// Run the helper if this file is executed directly
if (require.main === module) {
  AdminConsoleHelper.printDefaultAdminSetup();
}
