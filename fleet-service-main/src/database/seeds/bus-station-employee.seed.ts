import { DataSource } from 'typeorm';
import {
  BusStationEmployee,
  EmployeeRole,
} from '../../employees/entities/bus-station-employee.entity';
import * as bcrypt from 'bcrypt';

export class BusStationEmployeeSeeder {
  public static async run(dataSource: DataSource): Promise<void> {
    const repository = dataSource.getRepository(BusStationEmployee);

    // Check if employees already exist
    const existingEmployees = await repository.count();
    if (existingEmployees > 0) {
      console.log('Bus station employees already exist. Skipping seed.');
      return;
    }

    const employeesData = [
      {
        employeeId: 'EMP001',
        fullName: 'Admin User',
        email: 'admin@example.com',
        password: 'Admin123!',
        role: EmployeeRole.ADMIN,
        isActive: true,
      },
      {
        employeeId: 'EMP002',
        fullName: 'Manager One',
        email: 'manager1@example.com',
        password: 'Manager123!',
        role: EmployeeRole.MANAGER,
        isActive: true,
      },
      {
        employeeId: 'EMP003',
        fullName: 'Manager Two',
        email: 'manager2@example.com',
        password: 'Manager123!',
        role: EmployeeRole.MANAGER,
        isActive: true,
      },
      {
        employeeId: 'EMP004',
        fullName: 'Manager Three',
        email: 'manager3@example.com',
        password: 'Manager123!',
        role: EmployeeRole.MANAGER,
        isActive: true,
      },
      {
        employeeId: 'EMP005',
        fullName: 'Operator One',
        email: 'operator1@example.com',
        password: 'Operator123!',
        role: EmployeeRole.OPERATOR,
        isActive: true,
      },
      {
        employeeId: 'EMP006',
        fullName: 'Operator Two',
        email: 'operator2@example.com',
        password: 'Operator123!',
        role: EmployeeRole.OPERATOR,
        isActive: true,
      },
      {
        employeeId: 'EMP007',
        fullName: 'Operator Three',
        email: 'operator3@example.com',
        password: 'Operator123!',
        role: EmployeeRole.OPERATOR,
        isActive: true,
      },
      {
        employeeId: 'EMP008',
        fullName: 'Operator Four',
        email: 'operator4@example.com',
        password: 'Operator123!',
        role: EmployeeRole.OPERATOR,
        isActive: true,
      },
      {
        employeeId: 'EMP009',
        fullName: 'Operator Five',
        email: 'operator5@example.com',
        password: 'Operator123!',
        role: EmployeeRole.OPERATOR,
        isActive: true,
      },
      {
        employeeId: 'EMP010',
        fullName: 'Operator Six',
        email: 'operator6@example.com',
        password: 'Operator123!',
        role: EmployeeRole.OPERATOR,
        isActive: false,
      },
    ];

    const saltRounds = 10;
    const employees: Partial<BusStationEmployee>[] = [];

    for (const employeeData of employeesData) {
      const passwordHash = await bcrypt.hash(employeeData.password, saltRounds);

      employees.push({
        employeeId: employeeData.employeeId,
        fullName: employeeData.fullName,
        email: employeeData.email,
        passwordHash,
        role: employeeData.role,
        isActive: employeeData.isActive,
      });
    }

    await repository.save(employees);
    console.log(`✓ Seeded ${employees.length} bus station employees`);
  }
}
