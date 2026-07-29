import { Injectable, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, ILike } from 'typeorm';
import * as fs from 'fs';
import * as path from 'path';
import { PlaceDto } from './dto/place.dto';
import { Place } from './entities/place.entity';

@Injectable()
export class PlacesService {
  private readonly logger = new Logger(PlacesService.name);

  constructor(
    @InjectRepository(Place)
    private readonly placeRepository: Repository<Place>,
  ) {}

  // async onModuleInit(): Promise<void> {
  //   await this.seedInitialData();
  // }

  private async loadPlacesFromFile(): Promise<PlaceDto[]> {
    try {
      const filePath = path.join(__dirname, '..', 'data', 'places.json');
      this.logger.log(`Attempting to load places data from: ${filePath}`);
      if (fs.existsSync(filePath)) {
        const fileContent = await fs.promises.readFile(filePath, 'utf-8');
        const placesFromFile = JSON.parse(fileContent) as PlaceDto[];
        this.logger.log(
          `Successfully loaded ${placesFromFile.length} places from file.`,
        );
        return placesFromFile;
      } else {
        this.logger.warn(
          `Places data file not found at ${filePath}. No data will be loaded from file.`,
        );
        return [];
      }
    } catch (error) {
      this.logger.error(
        `Failed to load or parse places data from file. Stack: ${error.stack}`,
      );
      return [];
    }
  }

  private async seedInitialData(): Promise<void> {
    const count = await this.placeRepository.count();
    if (count === 0) {
      this.logger.log(
        'No places found in the database. Seeding initial data...',
      );
      const placesToSeed = await this.loadPlacesFromFile();
      if (placesToSeed.length > 0) {
        try {
          // TypeORM's save can take an array of entities
          await this.placeRepository.save(placesToSeed);
          this.logger.log(
            `Successfully seeded ${placesToSeed.length} places into the database.`,
          );
        } catch (error) {
          this.logger.error(
            `Error seeding places into the database. Stack: ${error.stack}`,
          );
        }
      } else {
        this.logger.warn(
          'No places data loaded from file, so database seeding was skipped.',
        );
      }
    } else {
      this.logger.log('Database already contains places data. Skipping seed.');
    }
  }

  async findAll(): Promise<PlaceDto[]> {
    return this.placeRepository.find();
  }

  async search(term: string): Promise<PlaceDto[]> {
    const lowercasedTerm = term.toLowerCase();
    return this.placeRepository.find({
      where: [
        { name: ILike(`%${lowercasedTerm}%`) },
        { tags: ILike(`%${lowercasedTerm}%`) },
      ],
    });
  }

  async seedData(): Promise<{ message: string; count: number }> {
    this.logger.log('Manual seedData operation initiated.');

    const currentPlaceCount = await this.placeRepository.count();
    if (currentPlaceCount > 0) {
      this.logger.log(
        `Places table already contains ${currentPlaceCount} records. Seeding aborted.`,
      );
      return {
        message: 'Places table already contains data. Seeding aborted.',
        count: 0,
      };
    }

    this.logger.log('Places table is empty. Proceeding with seeding...');
    const placesToSeed = await this.loadPlacesFromFile();
    let seededCount = 0;

    if (placesToSeed.length === 0) {
      this.logger.warn('No data found in places.json to seed. Aborting.');
      return {
        message: 'No data found in places.json to seed.',
        count: 0,
      };
    }

    try {
      await this.placeRepository.save(placesToSeed);
      seededCount = placesToSeed.length;
      this.logger.log(
        `Successfully seeded ${seededCount} places into the empty table.`,
      );
      return {
        message: 'Places data seeded successfully into empty table.',
        count: seededCount,
      };
    } catch (error) {
      this.logger.error(
        `Error during manual seedData operation. Stack: ${error.stack}`,
      );
      return {
        message: 'Failed to seed places data.',
        count: 0,
      };
    }
  }
}
