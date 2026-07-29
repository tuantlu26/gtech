import {
  Injectable,
  NotFoundException,
  BadRequestException,
  ConflictException,
  Logger,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { FoodCourtTable } from '../entities/food-court-table.entity';
import { FoodOrder } from '../entities/food-order.entity';
import { CreateFoodCourtTableDto } from '../dto/create-food-court-table.dto';
import { UpdateFoodCourtTableDto } from '../dto/update-food-court-table.dto';

export interface TableStatistics {
  total: number;
  active: number;
  inactive: number;
  recentlyCreated: number;
  activePercentage: number;
}

export interface TableWithLinkQr extends FoodCourtTable {
  link_qr: string;
}

export interface PaginatedTablesResponse {
  tables: TableWithLinkQr[];
  total: number;
  page: number;
  limit: number;
  pages: number;
}

/**
 * Service for admin-level food court table management operations
 */
@Injectable()
export class FoodCourtTableAdminService {
  private readonly logger = new Logger(FoodCourtTableAdminService.name);

  constructor(
    @InjectRepository(FoodCourtTable)
    private readonly tableRepository: Repository<FoodCourtTable>,
    @InjectRepository(FoodOrder)
    private readonly orderRepository: Repository<FoodOrder>,
  ) {}

  /**
   * Add link_qr field to table
   */
  private addLinkQrToTable(table: FoodCourtTable): TableWithLinkQr {
    const baseUrl = process.env.APP_BASE_URL || 'http://localhost:3000';
    return {
      ...table,
      link_qr: `${baseUrl}/merchants?qr=${table.qr_code}`,
    };
  }

  /**
   * Get all tables with pagination and filtering
   */
  async getAllTables(
    page = 1,
    limit = 10,
    isActive?: boolean,
    search?: string,
  ): Promise<PaginatedTablesResponse> {
    const query = this.tableRepository.createQueryBuilder('table');

    // Apply filters
    if (isActive !== undefined) {
      query.andWhere('table.is_active = :isActive', { isActive });
    }

    if (search) {
      query.andWhere(
        '(table.table_number ILIKE :search OR table.qr_code ILIKE :search)',
        { search: `%${search}%` },
      );
    }

    // Add pagination
    const offset = (page - 1) * limit;
    query.skip(offset).take(limit);

    // Order by creation date (newest first)
    query.orderBy('table.created_at', 'DESC');

    const [tables, total] = await query.getManyAndCount();
    const pages = Math.ceil(total / limit);

    // Add link_qr to each table
    const tablesWithLinkQr = tables.map((table) =>
      this.addLinkQrToTable(table),
    );

    this.logger.log(
      `Retrieved ${tablesWithLinkQr.length} tables (page ${page}/${pages})`,
    );

    return {
      tables: tablesWithLinkQr,
      total,
      page,
      limit,
      pages,
    };
  }

  /**
   * Get table by ID
   */
  async getTableById(id: string): Promise<TableWithLinkQr> {
    const table = await this.tableRepository.findOne({
      where: { id },
      relations: ['food_orders'],
    });

    if (!table) {
      throw new NotFoundException('Table not found');
    }

    return this.addLinkQrToTable(table);
  }

  /**
   * Create a new table
   */
  async createTable(
    createTableDto: CreateFoodCourtTableDto,
  ): Promise<TableWithLinkQr> {
    // Check if table number already exists
    const existingTableByNumber = await this.tableRepository.findOne({
      where: { table_number: createTableDto.table_number },
    });

    if (existingTableByNumber) {
      throw new ConflictException('Table number already exists');
    }

    // Check if QR code already exists
    const existingTableByQr = await this.tableRepository.findOne({
      where: { qr_code: createTableDto.qr_code },
    });

    if (existingTableByQr) {
      throw new ConflictException('QR code already exists');
    }

    const table = this.tableRepository.create(createTableDto);
    const savedTable = await this.tableRepository.save(table);

    this.logger.log(
      `Created table: ${savedTable.table_number} (ID: ${savedTable.id})`,
    );

    return this.addLinkQrToTable(savedTable);
  }

  /**
   * Update table information
   */
  async updateTable(
    id: string,
    updateTableDto: UpdateFoodCourtTableDto,
  ): Promise<TableWithLinkQr> {
    const table = await this.tableRepository.findOne({
      where: { id },
      relations: ['food_orders'],
    });

    if (!table) {
      throw new NotFoundException('Table not found');
    }

    // Check for conflicts if updating table number
    if (
      updateTableDto.table_number &&
      updateTableDto.table_number !== table.table_number
    ) {
      const existingTableByNumber = await this.tableRepository.findOne({
        where: { table_number: updateTableDto.table_number },
      });

      if (existingTableByNumber && existingTableByNumber.id !== id) {
        throw new ConflictException('Table number already exists');
      }
    }

    // Check for conflicts if updating QR code
    if (updateTableDto.qr_code && updateTableDto.qr_code !== table.qr_code) {
      const existingTableByQr = await this.tableRepository.findOne({
        where: { qr_code: updateTableDto.qr_code },
      });

      if (existingTableByQr && existingTableByQr.id !== id) {
        throw new ConflictException('QR code already exists');
      }
    }

    // Update table
    await this.tableRepository.update(id, updateTableDto);
    const updatedTable = await this.tableRepository.findOne({
      where: { id },
      relations: ['food_orders'],
    });

    this.logger.log(`Updated table: ${updatedTable.table_number} (ID: ${id})`);

    return this.addLinkQrToTable(updatedTable);
  }

  /**
   * Delete a table
   */
  async deleteTable(id: string): Promise<void> {
    const table = await this.tableRepository.findOne({
      where: { id },
    });

    if (!table) {
      throw new NotFoundException('Table not found');
    }

    // Check if table has any orders
    const orderCount = await this.orderRepository.count({
      where: { food_court_table_id: id },
    });

    if (orderCount > 0) {
      throw new BadRequestException(
        'Cannot delete table as it has existing orders. Please deactivate the table instead.',
      );
    }

    await this.tableRepository.remove(table);

    this.logger.log(`Deleted table: ${table.table_number} (ID: ${id})`);
  }

  /**
   * Toggle table active status
   */
  async toggleTableStatus(
    id: string,
    isActive: boolean,
  ): Promise<TableWithLinkQr> {
    const table = await this.tableRepository.findOne({
      where: { id },
      relations: ['food_orders'],
    });

    if (!table) {
      throw new NotFoundException('Table not found');
    }

    table.is_active = isActive;
    const updatedTable = await this.tableRepository.save(table);

    this.logger.log(
      `${isActive ? 'Activated' : 'Deactivated'} table: ${table.table_number} (ID: ${id})`,
    );

    return this.addLinkQrToTable(updatedTable);
  }

  /**
   * Get table statistics
   */
  async getTableStatistics(): Promise<TableStatistics> {
    const sevenDaysAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);

    const [total, active, recentlyCreated] = await Promise.all([
      this.tableRepository.count(),
      this.tableRepository.count({ where: { is_active: true } }),
      this.tableRepository
        .createQueryBuilder('table')
        .where('table.created_at >= :date', { date: sevenDaysAgo })
        .getCount(),
    ]);

    const inactive = total - active;
    const activePercentage = total > 0 ? Math.round((active / total) * 100) : 0;

    const statistics = {
      total,
      active,
      inactive,
      recentlyCreated,
      activePercentage,
    };

    this.logger.log(
      `Generated table statistics: ${JSON.stringify(statistics)}`,
    );

    return statistics;
  }
}
