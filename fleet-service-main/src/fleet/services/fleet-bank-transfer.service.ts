import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { FleetBankTransfer } from '../entities/fleet-bank-transfer.entity';
import { Fleet } from '../entities/fleet.entity';
import { CreateFleetBankTransferDto } from '../dto/create-fleet-bank-transfer.dto';
import { UpdateFleetBankTransferDto } from '../dto/update-fleet-bank-transfer.dto';

@Injectable()
export class FleetBankTransferService {
  constructor(
    @InjectRepository(FleetBankTransfer)
    private readonly fleetBankTransferRepository: Repository<FleetBankTransfer>,
    @InjectRepository(Fleet)
    private readonly fleetRepository: Repository<Fleet>,
  ) {}

  async create(
    fleetId: string,
    createFleetBankTransferDto: CreateFleetBankTransferDto,
  ): Promise<FleetBankTransfer> {
    // Verify fleet exists
    const fleet = await this.fleetRepository.findOne({
      where: { id: fleetId },
    });

    if (!fleet) {
      throw new NotFoundException(`Fleet with ID ${fleetId} not found`);
    }

    // Check for duplicate account number within the same fleet
    const existingBankTransfer = await this.fleetBankTransferRepository.findOne(
      {
        where: {
          fleet_id: fleetId,
          account_number: createFleetBankTransferDto.account_number,
        },
      },
    );

    if (existingBankTransfer) {
      throw new BadRequestException(
        `Bank transfer with account number ${createFleetBankTransferDto.account_number} already exists for this fleet`,
      );
    }

    const fleetBankTransfer = this.fleetBankTransferRepository.create({
      ...createFleetBankTransferDto,
      fleet_id: fleetId,
    });

    return this.fleetBankTransferRepository.save(fleetBankTransfer);
  }

  async findAllByFleet(fleetId: string): Promise<FleetBankTransfer[]> {
    // Verify fleet exists
    const fleet = await this.fleetRepository.findOne({
      where: { id: fleetId },
    });

    if (!fleet) {
      throw new NotFoundException(`Fleet with ID ${fleetId} not found`);
    }

    return this.fleetBankTransferRepository.find({
      where: { fleet_id: fleetId },
      order: { created_at: 'DESC' },
    });
  }

  async findOne(fleetId: string, id: string): Promise<FleetBankTransfer> {
    const fleetBankTransfer = await this.fleetBankTransferRepository.findOne({
      where: { id, fleet_id: fleetId },
      relations: ['fleet'],
    });

    if (!fleetBankTransfer) {
      throw new NotFoundException(
        `Bank transfer information with ID ${id} not found for fleet ${fleetId}`,
      );
    }

    return fleetBankTransfer;
  }

  async update(
    fleetId: string,
    id: string,
    updateFleetBankTransferDto: UpdateFleetBankTransferDto,
  ): Promise<FleetBankTransfer> {
    const fleetBankTransfer = await this.findOne(fleetId, id);

    // Check for duplicate account number if it's being updated
    if (
      updateFleetBankTransferDto.account_number &&
      updateFleetBankTransferDto.account_number !==
        fleetBankTransfer.account_number
    ) {
      const existingBankTransfer =
        await this.fleetBankTransferRepository.findOne({
          where: {
            fleet_id: fleetId,
            account_number: updateFleetBankTransferDto.account_number,
          },
        });

      if (existingBankTransfer && existingBankTransfer.id !== id) {
        throw new BadRequestException(
          `Bank transfer with account number ${updateFleetBankTransferDto.account_number} already exists for this fleet`,
        );
      }
    }

    Object.assign(fleetBankTransfer, updateFleetBankTransferDto);
    return this.fleetBankTransferRepository.save(fleetBankTransfer);
  }

  async remove(fleetId: string, id: string): Promise<void> {
    const fleetBankTransfer = await this.findOne(fleetId, id);
    await this.fleetBankTransferRepository.remove(fleetBankTransfer);
  }

  async findActiveByFleet(fleetId: string): Promise<FleetBankTransfer[]> {
    return this.fleetBankTransferRepository.find({
      where: { fleet_id: fleetId },
      order: { created_at: 'DESC' },
    });
  }
}
