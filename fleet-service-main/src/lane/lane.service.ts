import {
  Injectable,
  NotFoundException,
  ConflictException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Lane } from './entities/lane.entity';
import { CreateLaneDto } from './dto/create-lane.dto';
import { UpdateLaneDto } from './dto/update-lane.dto';
import { LaneQueryDto } from './dto/lane-query.dto';

@Injectable()
export class LaneService {
  constructor(
    @InjectRepository(Lane)
    private readonly laneRepository: Repository<Lane>,
  ) {}

  async createLane(createLaneDto: CreateLaneDto): Promise<Lane> {
    // Check if code already exists
    const existingLane = await this.laneRepository.findOne({
      where: { code: createLaneDto.code },
    });

    if (existingLane) {
      throw new ConflictException('Lane with this code already exists');
    }

    const lane = this.laneRepository.create(createLaneDto);
    return await this.laneRepository.save(lane);
  }

  async findAllLanes(queryDto: LaneQueryDto): Promise<{
    lanes: Lane[];
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  }> {
    const { search, type, isActive, limit = 10, page = 1 } = queryDto;
    const skip = (page - 1) * limit;

    const queryBuilder = this.laneRepository.createQueryBuilder('lane');

    if (search) {
      queryBuilder.andWhere(
        '(lane.name ILIKE :search OR lane.code ILIKE :search)',
        { search: `%${search}%` },
      );
    }

    if (type) {
      queryBuilder.andWhere('lane.type = :type', { type });
    }

    if (isActive !== undefined) {
      queryBuilder.andWhere('lane.isActive = :isActive', { isActive });
    }

    queryBuilder.orderBy('lane.createdAt', 'DESC').skip(skip).take(limit);

    const [lanes, total] = await queryBuilder.getManyAndCount();

    return {
      lanes,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };
  }

  async findLaneById(id: string): Promise<Lane> {
    const lane = await this.laneRepository.findOne({
      where: { id },
    });

    if (!lane) {
      throw new NotFoundException('Lane not found');
    }

    return lane;
  }

  async updateLane(id: string, updateLaneDto: UpdateLaneDto): Promise<Lane> {
    const lane = await this.findLaneById(id);

    // Check if code is being updated and doesn't conflict
    if (updateLaneDto.code && updateLaneDto.code !== lane.code) {
      const existingLane = await this.laneRepository.findOne({
        where: { code: updateLaneDto.code },
      });

      if (existingLane) {
        throw new ConflictException('Lane with this code already exists');
      }
    }

    Object.assign(lane, updateLaneDto);
    return await this.laneRepository.save(lane);
  }

  async deleteLane(id: string): Promise<void> {
    const lane = await this.findLaneById(id);
    await this.laneRepository.remove(lane);
  }

  async toggleLaneStatus(id: string): Promise<Lane> {
    const lane = await this.findLaneById(id);
    lane.isActive = !lane.isActive;
    return await this.laneRepository.save(lane);
  }
}
