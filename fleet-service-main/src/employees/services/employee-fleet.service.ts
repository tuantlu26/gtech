import {
  Injectable,
  NotFoundException,
  ConflictException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { EmployeeFleetAssignment } from '../entities/employee-fleet-assignment.entity';
import { BusStationEmployee } from '../entities/bus-station-employee.entity';
import { Fleet } from '../../fleet/entities/fleet.entity';
import { FleetBankTransfer } from '../../fleet/entities/fleet-bank-transfer.entity';

@Injectable()
export class EmployeeFleetService {
  constructor(
    @InjectRepository(EmployeeFleetAssignment)
    private readonly assignmentRepository: Repository<EmployeeFleetAssignment>,
    @InjectRepository(BusStationEmployee)
    private readonly employeeRepository: Repository<BusStationEmployee>,
    @InjectRepository(Fleet)
    private readonly fleetRepository: Repository<Fleet>,
    @InjectRepository(FleetBankTransfer)
    private readonly fleetBankTransferRepository: Repository<FleetBankTransfer>,
  ) {}

  async assignEmployeeToFleet(
    employeeId: string,
    fleetId: string,
  ): Promise<EmployeeFleetAssignment> {
    // Validate employee exists
    const employee = await this.employeeRepository.findOne({
      where: { id: employeeId },
    });
    if (!employee) {
      throw new NotFoundException(`Employee with ID ${employeeId} not found`);
    }

    // Validate fleet exists
    const fleet = await this.fleetRepository.findOne({
      where: { id: fleetId },
    });
    if (!fleet) {
      throw new NotFoundException(`Fleet with ID ${fleetId} not found`);
    }

    // Check existing assignment
    const existingAssignment = await this.assignmentRepository.findOne({
      where: { employee_id: employeeId, fleet_id: fleetId },
    });

    if (existingAssignment?.is_active) {
      throw new ConflictException('Employee is already assigned to this fleet');
    }

    // Reactivate if exists but inactive
    if (existingAssignment && !existingAssignment.is_active) {
      existingAssignment.is_active = true;
      return this.assignmentRepository.save(existingAssignment);
    }

    // Create new assignment
    const assignment = this.assignmentRepository.create({
      employee_id: employeeId,
      fleet_id: fleetId,
      is_active: true,
    });

    return this.assignmentRepository.save(assignment);
  }

  async removeEmployeeFromFleet(
    employeeId: string,
    fleetId: string,
  ): Promise<void> {
    const assignment = await this.assignmentRepository.findOne({
      where: { employee_id: employeeId, fleet_id: fleetId, is_active: true },
    });

    if (!assignment) {
      throw new NotFoundException('Fleet assignment not found');
    }

    assignment.is_active = false;
    await this.assignmentRepository.save(assignment);
  }

  async toggleBulkFleetAssignments(
    employeeId: string,
    fleetIds: string[],
  ): Promise<{
    assigned: string[];
    unassigned: string[];
    validFleets: Fleet[];
  }> {
    // Validate employee exists
    const employee = await this.employeeRepository.findOne({
      where: { id: employeeId },
    });
    if (!employee) {
      throw new NotFoundException(`Employee with ID ${employeeId} not found`);
    }

    // Validate all fleets exist
    const validFleets = await this.fleetRepository
      .createQueryBuilder('fleet')
      .where('fleet.id IN (:...fleetIds)', { fleetIds })
      .getMany();
    const validFleetIds = validFleets.map((fleet) => fleet.id);
    const invalidFleetIds = fleetIds.filter(
      (id) => !validFleetIds.includes(id),
    );

    if (invalidFleetIds.length > 0) {
      throw new NotFoundException(
        `Fleet(s) with ID(s) ${invalidFleetIds.join(', ')} not found`,
      );
    }

    // Get ALL current assignments for this employee (not just the ones in fleetIds)
    const allCurrentAssignments = await this.assignmentRepository
      .createQueryBuilder('assignment')
      .where('assignment.employee_id = :employeeId', { employeeId })
      .andWhere('assignment.is_active = true')
      .getMany();

    const currentlyAssignedFleetIds = allCurrentAssignments.map(
      (assignment) => assignment.fleet_id,
    );

    const assigned: string[] = [];
    const unassigned: string[] = [];

    // 1. Assign fleets that are in fleetIds but not currently assigned
    for (const fleetId of fleetIds) {
      if (!currentlyAssignedFleetIds.includes(fleetId)) {
        // Check if there's an inactive assignment to reactivate
        const inactiveAssignment = await this.assignmentRepository.findOne({
          where: {
            employee_id: employeeId,
            fleet_id: fleetId,
            is_active: false,
          },
        });

        if (inactiveAssignment) {
          // Reactivate existing assignment
          inactiveAssignment.is_active = true;
          await this.assignmentRepository.save(inactiveAssignment);
        } else {
          // Create new assignment
          const newAssignment = this.assignmentRepository.create({
            employee_id: employeeId,
            fleet_id: fleetId,
            is_active: true,
          });
          await this.assignmentRepository.save(newAssignment);
        }
        assigned.push(fleetId);
      }
      // If already assigned and in fleetIds, keep it (no action needed)
    }

    // 2. Unassign fleets that are currently assigned but not in fleetIds
    for (const assignment of allCurrentAssignments) {
      if (!fleetIds.includes(assignment.fleet_id)) {
        assignment.is_active = false;
        await this.assignmentRepository.save(assignment);
        unassigned.push(assignment.fleet_id);
      }
    }

    return {
      assigned,
      unassigned,
      validFleets,
    };
  }

  async getEmployeeFleets(employeeId: string): Promise<Fleet[]> {
    const assignments = await this.assignmentRepository.find({
      where: { employee_id: employeeId, is_active: true },
      relations: ['fleet', 'fleet.bank_transfers'],
    });

    return assignments.map((assignment) => assignment.fleet);
  }

  async getEmployeeFleetIds(employeeId: string): Promise<string[]> {
    const assignments = await this.assignmentRepository.find({
      where: { employee_id: employeeId, is_active: true },
      select: ['fleet_id'],
    });

    return assignments.map((assignment) => assignment.fleet_id);
  }

  async canEmployeeAccessFleet(
    employeeId: string,
    fleetId: string,
  ): Promise<boolean> {
    const assignment = await this.assignmentRepository.findOne({
      where: { employee_id: employeeId, fleet_id: fleetId, is_active: true },
    });

    return !!assignment;
  }

  /**
   * Get all bank transfers from fleets assigned to an employee
   */
  async getEmployeeBankTransfers(
    employeeId: string,
  ): Promise<FleetBankTransfer[]> {
    // First, verify the employee exists
    const employee = await this.employeeRepository.findOne({
      where: { id: employeeId },
    });
    if (!employee) {
      throw new NotFoundException(`Employee with ID ${employeeId} not found`);
    }

    // Get all active fleet assignments for this employee
    const assignments = await this.assignmentRepository.find({
      where: { employee_id: employeeId, is_active: true },
      select: ['fleet_id'],
    });

    if (assignments.length === 0) {
      return [];
    }

    const fleetIds = assignments.map((assignment) => assignment.fleet_id);

    // Get all bank transfers for the assigned fleets
    const bankTransfers = await this.fleetBankTransferRepository
      .createQueryBuilder('bankTransfer')
      .leftJoinAndSelect('bankTransfer.fleet', 'fleet')
      .where('bankTransfer.fleet_id IN (:...fleetIds)', { fleetIds })
      .orderBy('bankTransfer.fleet_id', 'ASC')
      .addOrderBy('bankTransfer.created_at', 'DESC')
      .getMany();

    return bankTransfers;
  }

  /**
   * Get employees based on user role:
   * - Admin/Manager: Returns all employees
   * - Retailer: Returns all retailers in shared fleets (including current user)
   */
  async getEmployeesByRole(
    currentUserId: string,
    userRole: string,
  ): Promise<BusStationEmployee[]> {
    // First, verify the current user exists
    const currentUser = await this.employeeRepository.findOne({
      where: { id: currentUserId },
    });
    if (!currentUser) {
      throw new NotFoundException(
        `Employee with ID ${currentUserId} not found`,
      );
    }

    // If user is admin or manager, return all employees
    if (userRole === 'admin' || userRole === 'manager') {
      return this.employeeRepository
        .createQueryBuilder('employee')
        .select([
          'employee.id',
          'employee.fullName',
          'employee.email',
          'employee.phoneNumber',
          'employee.role',
          'employee.createdAt',
          'employee.updatedAt',
        ])
        .where('employee.isActive = :isActive', { isActive: true })
        .orderBy('employee.fullName', 'ASC')
        .getMany();
    }

    // If user is retailer, return all retailers in shared fleets (including current user)
    if (userRole === 'retailer') {
      const currentUserFleetIds = await this.getEmployeeFleetIds(currentUserId);

      if (currentUserFleetIds.length === 0) {
        // If current user has no fleet assignments, return only themselves
        return [currentUser];
      }

      // Find all retailers assigned to the same fleets (including current user)
      return this.employeeRepository
        .createQueryBuilder('employee')
        .innerJoin('employee.fleet_assignments', 'assignment')
        .where('assignment.is_active = :isActive', { isActive: true })
        .andWhere('assignment.fleet_id IN (:...fleetIds)', {
          fleetIds: currentUserFleetIds,
        })
        .andWhere('employee.role = :role', { role: 'retailer' })
        .andWhere('employee.isActive = :isActive', { isActive: true })
        .select([
          'employee.id',
          'employee.fullName',
          'employee.email',
          'employee.phoneNumber',
          'employee.role',
          'employee.createdAt',
          'employee.updatedAt',
        ])
        .distinct(true)
        .orderBy('employee.fullName', 'ASC')
        .getMany();
    }

    // For any other role, return empty array
    return [];
  }

  /**
   * Get all other retailers that belong to the same fleets as the current user
   * @deprecated Use getEmployeesByRole instead for role-based logic
   */
  async getRetailersBySharedFleets(
    currentUserId: string,
  ): Promise<BusStationEmployee[]> {
    // First, verify the current user exists
    const currentUser = await this.employeeRepository.findOne({
      where: { id: currentUserId },
    });
    if (!currentUser) {
      throw new NotFoundException(
        `Employee with ID ${currentUserId} not found`,
      );
    }

    // Get all active fleet assignments for the current user
    const currentUserFleetIds = await this.getEmployeeFleetIds(currentUserId);

    if (currentUserFleetIds.length === 0) {
      return [];
    }

    // Find all other retailers assigned to the same fleets
    const otherRetailers = await this.employeeRepository
      .createQueryBuilder('employee')
      .innerJoin('employee.fleet_assignments', 'assignment')
      .where('assignment.is_active = :isActive', { isActive: true })
      .andWhere('assignment.fleet_id IN (:...fleetIds)', {
        fleetIds: currentUserFleetIds,
      })
      .andWhere('employee.id != :currentUserId', { currentUserId })
      .andWhere('employee.role = :role', { role: 'retailer' })
      .select([
        'employee.id',
        'employee.fullName',
        'employee.email',
        'employee.phoneNumber',
        'employee.role',
        'employee.createdAt',
        'employee.updatedAt',
      ])
      .distinct(true)
      .getMany();

    return otherRetailers;
  }
}
