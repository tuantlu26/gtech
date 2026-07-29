import { DataSource } from 'typeorm';
import { Place } from '../../places/entities/place.entity';

export class PlaceSeeder {
  public static async run(dataSource: DataSource): Promise<void> {
    const repository = dataSource.getRepository(Place);

    // Check if places already exist
    const existingPlaces = await repository.count();
    if (existingPlaces > 0) {
      console.log('Places already exist. Skipping seed.');
      return;
    }

    const placesData = [
      {
        name: 'Ben Xe Mien Dong',
        province: 'Ho Chi Minh City',
        district: 'Binh Thanh',
        ward: 'Ward 28',
        address: '292 Dinh Bo Linh, Ward 28, Binh Thanh District',
        latitude: 10.8023,
        longitude: 106.7144,
        isActive: true,
      },
      {
        name: 'Ben Xe Mien Tay',
        province: 'Ho Chi Minh City',
        district: 'Binh Chanh',
        ward: 'An Lac A',
        address: 'Kinh Duong Vuong, An Lac A Ward, Binh Chanh District',
        latitude: 10.7383,
        longitude: 106.6181,
        isActive: true,
      },
      {
        name: 'Ben Xe My Dinh',
        province: 'Hanoi',
        district: 'Nam Tu Liem',
        ward: 'My Dinh',
        address: 'My Dinh, Nam Tu Liem District',
        latitude: 21.0285,
        longitude: 105.7774,
        isActive: true,
      },
      {
        name: 'Ben Xe Gia Lam',
        province: 'Hanoi',
        district: 'Gia Lam',
        ward: 'Yen Vien',
        address: 'Yen Vien, Gia Lam District',
        latitude: 21.0644,
        longitude: 105.9144,
        isActive: true,
      },
      {
        name: 'Ben Xe Da Nang',
        province: 'Da Nang',
        district: 'Hai Chau',
        ward: 'Hai Chau 1',
        address: '201 Ton Duc Thang, Hai Chau 1 Ward',
        latitude: 16.0544,
        longitude: 108.2022,
        isActive: true,
      },
      {
        name: 'Ben Xe Can Tho',
        province: 'Can Tho',
        district: 'Ninh Kieu',
        ward: 'An Hoa',
        address: 'Nguyen Trai, An Hoa Ward',
        latitude: 10.0452,
        longitude: 105.7469,
        isActive: true,
      },
      {
        name: 'Ben Xe Nha Trang',
        province: 'Khanh Hoa',
        district: 'Nha Trang',
        ward: 'Vinh Hai',
        address: '23 Thang 10, Vinh Hai Ward',
        latitude: 12.2585,
        longitude: 109.0526,
        isActive: true,
      },
      {
        name: 'Ben Xe Vung Tau',
        province: 'Ba Ria - Vung Tau',
        district: 'Vung Tau',
        ward: 'Ward 1',
        address: '52 Nam Ky Khoi Nghia, Ward 1',
        latitude: 10.3459,
        longitude: 107.084,
        isActive: true,
      },
      {
        name: 'Ben Xe Hue',
        province: 'Thua Thien Hue',
        district: 'Hue',
        ward: 'Phu Hoi',
        address: 'An Duong Vuong, Phu Hoi Ward',
        latitude: 16.4637,
        longitude: 107.5909,
        isActive: true,
      },
      {
        name: 'Ben Xe Bien Hoa',
        province: 'Dong Nai',
        district: 'Bien Hoa',
        ward: 'Thanh Binh',
        address: 'Vo Thi Sau, Thanh Binh Ward',
        latitude: 10.9433,
        longitude: 106.823,
        isActive: true,
      },
    ];

    await repository.save(placesData);
    console.log(`✓ Seeded ${placesData.length} places`);
  }
}
