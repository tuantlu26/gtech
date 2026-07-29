# Fleet Service

Fleet Service quản lý thông tin về các đội xe buýt trong hệ thống Bus Station CMS.

## Tổng quan

Fleet Service là service core của hệ thống, chịu trách nhiệm quản lý:

- **Thông tin đội xe**: Tên, mô tả, số điện thoại
- **Chính sách đội xe**: Quy định và điều khoản (markdown format)
- **Hình ảnh đội xe**: Upload, resize và quản lý hình ảnh
- **Trạng thái hoạt động**: Kích hoạt/vô hiệu hóa đội xe
- **Filtering & Search**: Tìm kiếm và lọc đội xe với nhiều tiêu chí

## API Endpoints

### 🔍 Tìm kiếm và lọc đội xe

```typescript
interface FleetSearchParams {
  // Text search
  search?: string // Tìm theo tên và mô tả

  // Content filters
  hasImages?: boolean // Lọc theo có/không có hình ảnh
  hasPolicy?: boolean // Lọc theo có/không có chính sách

  // Date range filters
  createdAfter?: string // Từ ngày tạo (YYYY-MM-DD)
  createdBefore?: string // Đến ngày tạo (YYYY-MM-DD)
  updatedAfter?: string // Từ ngày cập nhật
  updatedBefore?: string // Đến ngày cập nhật

  // Bus count filters
  minBusCount?: number // Số xe tối thiểu
  maxBusCount?: number // Số xe tối đa

  // Response options
  includeBusCount?: boolean // Bao gồm số lượng xe
  includeBuses?: boolean // Bao gồm thông tin xe chi tiết
  includeInactive?: boolean // Bao gồm đội xe không hoạt động

  // Pagination
  page?: number // Trang hiện tại (mặc định: 1)
  limit?: number // Số item/trang (mặc định: 20)

  // Sorting
  sortBy?: 'name' | 'created_at' | 'updated_at' | 'bus_count'
  sortOrder?: 'ASC' | 'DESC' // Mặc định: DESC
}

// Sử dụng
const fleets = await fleetService.searchFleets({
  search: 'Express',
  hasImages: true,
  minBusCount: 5,
  page: 1,
  limit: 20,
  sortBy: 'name',
  sortOrder: 'ASC',
})
```

### 📋 CRUD Operations

```typescript
// Tạo đội xe mới
const newFleet = await fleetService.create({
  name: 'Đội xe Express',
  description: 'Đội xe chuyên tuyến đường dài',
  phone_number: '+84901234567',
  policy: '# Chính sách\n\n- Không hút thuốc\n- Không mang thú cưng',
})

// Lấy danh sách tất cả đội xe
const allFleets = await fleetService.getAll()

// Lấy thông tin đội xe theo ID
const fleet = await fleetService.getById('fleet-id-123')

// Cập nhật thông tin đội xe
const updatedFleet = await fleetService.update('fleet-id-123', {
  name: 'Tên mới',
  description: 'Mô tả mới',
})

// Vô hiệu hóa đội xe (soft delete)
await fleetService.deactivate('fleet-id-123')

// Kích hoạt lại đội xe
await fleetService.activate('fleet-id-123')
```

### 🖼 Quản lý hình ảnh

```typescript
// Upload hình ảnh cho đội xe
const imageResult = await fleetService.uploadImage('fleet-id-123', {
  file: imageFile,
  generateWebP: true, // Tạo thêm format WebP để tối ưu
})

// Kết quả trả về
interface FleetImageResult {
  id: string
  originalName: string
  sizes: {
    thumbnail: string // 150x150px
    small: string // 300x300px
    medium: string // 600x600px
    large: string // 1200x1200px
    original: string // Kích thước gốc
  }
  uploadedAt: string
}

// Lấy danh sách hình ảnh
const images = await fleetService.getImages('fleet-id-123')

// Xóa tất cả hình ảnh
await fleetService.deleteAllImages('fleet-id-123')

// Xóa hình ảnh cụ thể
await fleetService.deleteImage('fleet-id-123', 'image-id-456')

// Sắp xếp lại thứ tự hình ảnh
await fleetService.reorderImages('fleet-id-123', {
  imageIds: ['img-1', 'img-2', 'img-3'],
})
```

## Data Types

### Fleet Entity

```typescript
interface Fleet {
  id: string // UUID của đội xe
  name: string // Tên đội xe
  description?: string // Mô tả đội xe
  phone_number?: string // Số điện thoại (định dạng VN)
  policy?: string // Chính sách (markdown)
  images?: FleetImage[] // Danh sách hình ảnh
  is_active: boolean // Trạng thái hoạt động
  created_at: string // Ngày tạo (ISO string)
  updated_at: string // Ngày cập nhật (ISO string)
  buses?: Bus[] // Danh sách xe (tùy chọn)
  busCount?: number // Số lượng xe (tùy chọn)
}
```

### DTO Types

```typescript
interface CreateFleetDto {
  name: string // Bắt buộc
  description?: string
  phone_number?: string // Phải đúng format Việt Nam
  policy?: string // Markdown format
}

interface UpdateFleetDto {
  name?: string
  description?: string
  phone_number?: string
  policy?: string
}
```

## Tính năng nâng cao

### 1. 🔍 Advanced Filtering

Fleet Service cung cấp filtering system mạnh mẽ:

```typescript
// Tìm đội xe có hình ảnh và chính sách, tạo trong 30 ngày qua
const recentCompleteFleets = await fleetService.searchFleets({
  hasImages: true,
  hasPolicy: true,
  createdAfter: '2024-11-01',
  sortBy: 'created_at',
  sortOrder: 'DESC',
})

// Tìm đội xe lớn (>= 10 xe) có thể hoạt động
const largeActiveFleets = await fleetService.searchFleets({
  minBusCount: 10,
  includeInactive: false,
  includeBusCount: true,
  sortBy: 'bus_count',
  sortOrder: 'DESC',
})
```

### 2. 📊 Pagination Response

Khi sử dụng filters, API trả về paginated response:

```typescript
interface PaginatedFleetResponse {
  fleets: Fleet[] // Danh sách đội xe
  total: number // Tổng số đội xe phù hợp
  page: number // Trang hiện tại
  limit: number // Số item/trang
  totalPages: number // Tổng số trang
}
```

### 3. 🖼 Image Processing

Hệ thống tự động xử lý hình ảnh:

- **Auto Resize**: Tạo 5 kích thước khác nhau
- **Format Optimization**: Hỗ trợ WebP cho browsers hiện đại
- **File Validation**: Chỉ chấp nhận JPEG, PNG, WebP
- **Size Limit**: Tối đa 10MB per file
- **Cloud Storage**: Lưu trữ trên CDN để tải nhanh

### 4. 🔄 Soft Delete

Đội xe không bị xóa vĩnh viễn mà chỉ deactivate:

```typescript
// Vô hiệu hóa - xe và lịch trình vẫn tồn tại
await fleetService.deactivate('fleet-id')

// Kích hoạt lại khi cần
await fleetService.activate('fleet-id')

// Query bao gồm cả inactive fleets (admin only)
const allFleets = await fleetService.searchFleets({
  includeInactive: true,
})
```

## Integration với React

### Sử dụng với React Query

```typescript
// Custom hook
export const useFleets = (params?: FleetSearchParams) => {
  return useQuery({
    queryKey: ['fleets', params],
    queryFn: () => fleetService.searchFleets(params),
    staleTime: 5 * 60 * 1000,  // 5 minutes
  });
};

// Trong component
function FleetManagement() {
  const { data: fleets, isLoading, error } = useFleets({
    hasImages: true,
    sortBy: 'name'
  });

  if (isLoading) return <Loading />;
  if (error) return <Error message={error.message} />;

  return (
    <div>
      {fleets?.fleets.map(fleet => (
        <FleetCard key={fleet.id} fleet={fleet} />
      ))}
    </div>
  );
}
```

### Form Integration

```typescript
// Tạo/chỉnh sửa đội xe với form validation
const FleetForm = ({ fleet, onSuccess }: Props) => {
  const form = useForm<CreateFleetDto>({
    defaultValues: fleet || {
      name: '',
      description: '',
      phone_number: '',
      policy: ''
    }
  });

  const mutation = useMutation({
    mutationFn: (data: CreateFleetDto) =>
      fleet ? fleetService.update(fleet.id, data) : fleetService.create(data),
    onSuccess: () => {
      toast.success('Lưu thành công!');
      onSuccess?.();
    }
  });

  return (
    <form onSubmit={form.handleSubmit(mutation.mutate)}>
      {/* Form fields */}
    </form>
  );
};
```

## Error Handling

Fleet Service xử lý các lỗi phổ biến:

```typescript
try {
  const fleet = await fleetService.create(data)
} catch (error) {
  if (error.message.includes('name')) {
    // Tên đội xe đã tồn tại
  } else if (error.message.includes('phone')) {
    // Số điện thoại không hợp lệ
  } else if (error.message.includes('không có quyền')) {
    // Không có quyền truy cập
  }
}
```

## Performance Tips

### 1. Selective Data Loading

```typescript
// Chỉ load data cần thiết
const fleets = await fleetService.searchFleets({
  includeBuses: false, // Không load chi tiết xe
  includeBusCount: true, // Chỉ load số lượng xe
  limit: 10, // Limit số lượng
})
```

### 2. Image Optimization

```typescript
// Sử dụng kích thước phù hợp
<img
  src={fleet.images[0]?.sizes.small}    // 300px cho thumbnail
  alt={fleet.name}
  loading="lazy"
/>
```

### 3. Caching Strategy

```typescript
// Cache danh sách đội xe
const { data: fleets } = useQuery({
  queryKey: ['fleets', 'basic'],
  queryFn: () => fleetService.getAll(),
  staleTime: 10 * 60 * 1000, // 10 minutes
  cacheTime: 30 * 60 * 1000, // 30 minutes
})
```

## Security & Validation

- **Authentication**: Tất cả endpoints yêu cầu JWT token
- **Authorization**: Role-based permissions (admin, manager, operator)
- **Input Validation**: Validate phone numbers, file types, etc.
- **File Security**: Virus scanning, file type validation
- **Rate Limiting**: Prevent abuse của image upload

## Related Services

Fleet Service có mối quan hệ chặt chẽ với:

- **[Fleet Buses Service](./FLEET_BUSES_SERVICE.md)**: Quản lý xe trong đội
- **[Bus Schedules Service](./BUS_SCHEDULES_SERVICE.md)**: Lịch trình của xe
- **[Auth Service](./AUTH_SERVICE.md)**: Xác thực và phân quyền
