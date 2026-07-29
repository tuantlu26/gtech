import {
  IdentityGroupType,
  VehicleType,
  PlateComparisonLevel,
  ComparisonMethod,
  AutoRecognitionTiming,
} from '../../identity-classification/entities/identity-group.entity';

/**
 * Sample identity groups based on Vietnamese parking system configuration
 */
export const identityGroupSampleData = [
  {
    code: 'CAR_MONTHLY',
    group_name: 'Xe Ô Tô Tháng',
    description: 'Thẻ xe ô tô theo tháng - Monthly car parking pass',
    type: IdentityGroupType.MONTHLY,
    vehicle_type: VehicleType.CAR,
    plate_comparison_level: PlateComparisonLevel.EXACT,
    comparison_method: ComparisonMethod.COMPARE_ALL,
    auto_recognition_timing: [
      AutoRecognitionTiming.WHEN_ENTERING,
      AutoRecognitionTiming.WHEN_EXITING,
    ],
    is_active: true,
  },
  {
    code: 'MOTO_MONTHLY',
    group_name: 'Xe Máy Tháng',
    description: 'Thẻ xe máy theo tháng - Monthly motorcycle parking pass',
    type: IdentityGroupType.MONTHLY,
    vehicle_type: VehicleType.MOTORCYCLE,
    plate_comparison_level: PlateComparisonLevel.APPROXIMATE,
    comparison_method: ComparisonMethod.ENTRY_PLATE_ONLY,
    auto_recognition_timing: [AutoRecognitionTiming.WHEN_ENTERING],
    is_active: true,
  },
  {
    code: 'CAR_DAILY',
    group_name: 'Xe Ô Tô Ngày',
    description: 'Thẻ xe ô tô theo ngày - Daily car parking pass',
    type: IdentityGroupType.DAILY,
    vehicle_type: VehicleType.CAR,
    plate_comparison_level: PlateComparisonLevel.EXACT,
    comparison_method: ComparisonMethod.VEHICLE_PLATE_ONLY,
    auto_recognition_timing: [
      AutoRecognitionTiming.WHEN_ENTERING,
      AutoRecognitionTiming.WHEN_EXITING,
    ],
    is_active: true,
  },
  {
    code: 'MOTO_DAILY',
    group_name: 'Xe Máy Ngày',
    description: 'Thẻ xe máy theo ngày - Daily motorcycle parking pass',
    type: IdentityGroupType.DAILY,
    vehicle_type: VehicleType.MOTORCYCLE,
    plate_comparison_level: PlateComparisonLevel.APPROXIMATE,
    comparison_method: ComparisonMethod.ENTRY_PLATE_ONLY,
    auto_recognition_timing: [AutoRecognitionTiming.WHEN_ENTERING],
    is_active: true,
  },
  {
    code: 'BICYCLE_DAILY',
    group_name: 'Xe Đạp Ngày',
    description: 'Thẻ xe đạp theo ngày - Daily bicycle parking pass',
    type: IdentityGroupType.DAILY,
    vehicle_type: VehicleType.BICYCLE,
    plate_comparison_level: PlateComparisonLevel.NOT_QUITE_RIGHT,
    comparison_method: ComparisonMethod.ENTRY_PLATE_ONLY,
    auto_recognition_timing: [AutoRecognitionTiming.WHEN_ENTERING],
    is_active: true,
  },
  {
    code: 'VIP_CAR',
    group_name: 'Xe VIP',
    description: 'Thẻ xe VIP - VIP vehicle parking pass',
    type: IdentityGroupType.VIP,
    vehicle_type: VehicleType.CAR,
    plate_comparison_level: PlateComparisonLevel.EXACT,
    comparison_method: ComparisonMethod.COMPARE_ALL,
    auto_recognition_timing: [
      AutoRecognitionTiming.WHEN_ENTERING,
      AutoRecognitionTiming.WHEN_EXITING,
    ],
    is_active: true,
  },
];

/**
 * API request examples for creating identity groups
 */
export const createIdentityGroupExamples = {
  monthly_car: {
    code: 'CAR_MONTHLY_001',
    group_name: 'Xe Ô Tô Tháng VIP',
    description: 'Thẻ xe ô tô VIP theo tháng với quyền truy cập đầy đủ',
    type: IdentityGroupType.MONTHLY,
    vehicle_type: VehicleType.CAR,
    plate_comparison_level: PlateComparisonLevel.EXACT,
    comparison_method: ComparisonMethod.COMPARE_ALL,
    auto_recognition_timing: [
      AutoRecognitionTiming.WHEN_ENTERING,
      AutoRecognitionTiming.WHEN_EXITING,
    ],
    is_active: true,
  },
  daily_motorcycle: {
    code: 'MOTO_DAILY_001',
    group_name: 'Xe Máy Khách',
    description: 'Thẻ xe máy cho khách hàng theo ngày',
    type: IdentityGroupType.DAILY,
    vehicle_type: VehicleType.MOTORCYCLE,
    plate_comparison_level: PlateComparisonLevel.APPROXIMATE,
    comparison_method: ComparisonMethod.ENTRY_PLATE_ONLY,
    auto_recognition_timing: [AutoRecognitionTiming.WHEN_ENTERING],
    is_active: true,
  },
};
