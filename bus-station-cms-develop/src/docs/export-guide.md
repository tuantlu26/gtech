# Universal Export Guide

## Mục đích

Hướng dẫn sử dụng hệ thống export Excel universal cho tất cả các route trong parking system sử dụng logic từ `export-universal.ts`.

## Cấu trúc Export System

### 1. Interfaces chính

```typescript
// Header được extract từ table columns
export interface ExportHeader {
  label: string
  key: string
  render?: (value: any, row: any, index?: number) => string
}

// Filter info cho filename generation
export interface FilterInfo {
  [key: string]: any
}

// Thông tin report header
export interface ExportReportInfo {
  title?: string
  dateRange?: {
    fromDate?: string
    toDate?: string
  }
  exportedAt?: string
}
```

### 2. Constants quan trọng

```typescript
// Columns bị bỏ qua khi export
const SKIP_COLUMNS = ['select', 'actions', 'action']

// Mapping column IDs sang tiếng Việt
const COLUMN_LABEL_MAPPING = {
  // Common fields
  select: 'STT',
  id: 'ID',
  code: 'Mã',
  name: 'Tên',
  status: 'Trạng thái',
  createdUtc: 'Ngày tạo',
  updatedUtc: 'Cập nhật lần cuối',

  // Entry/Exit Vehicle fields
  plateNumber: 'Biển số',
  device: 'Tên định danh',
  accessKey: 'Nhóm định danh',
  customerGroup: 'Nhóm khách hàng',
  amount: 'Số tiền',
  exited: 'Trạng thái',
  // ... và nhiều fields khác
}

// Mapping column IDs sang data path
const COLUMN_DATA_PATH_MAPPING = {
  select: '__index__', // STT -> sử dụng index
  device: 'accessKey.name', // Tên định danh -> nested path
  customerGroup: 'customer.group.name', // Nhóm khách hàng -> nested path
  total: '__calculated_total__', // Tổng tiền -> sẽ được tính toán
  // ... và nhiều mappings khác
}
```

## Các Function chính

### 1. extractExportHeadersFromColumns()

**Mục đích**: Tự động extract headers từ table columns và convert sang ExportHeader format

**Tính năng đặc biệt**:

- Extract text từ JSX header functions
- Auto mapping sang tiếng Việt
- Xử lý đặc biệt cho Revenue Summary payment columns (tạo 4 subcols)
- Tạo render functions từ cell definitions

```typescript
const headers = extractExportHeadersFromColumns(tableColumns)
```

### 2. generateFilenameFromFilters()

**Mục đích**: Tạo filename từ filters và baseName

**Logic**:

- baseName mapping sang tiếng Việt + date range
- Format date: DD_MM_YYYY HH_MM_SS
- Format: `Tên tiếng Việt từ DD_MM_YYYY HH_MM_SS đến DD_MM_YYYY HH_MM_SS.xlsx`

```typescript
const filename = generateFilenameFromFilters('xe_vao_bai_xe_dang_gui', filters)
// Output: Xe đang gửi từ 30_06_2025 12_24_56 đến 10_07_2025 12_24_56.xlsx
```

### 3. transformDataToCSV()

**Mục đích**: Transform data thành CSV format với đầy đủ logic xử lý

**Tính năng**:

- Xử lý nested object paths
- Special value handling (STT, trạng thái, payment methods)
- Date formatting (dd/MM/yyyy HH:mm:ss)
- Currency formatting
- Revenue Summary payment subcols

### 4. downloadExcelFile()

**Mục đích**: Download file Excel thực sự (.xlsx) sử dụng thư viện xlsx

**Cấu trúc file Excel**:

- **Row 1**: Title với date range
- **Row 2**: Ngày xuất báo cáo
- **Row 3**: Empty row
- **Row 4**: Headers
- **Row 5+**: Data rows

## Cách sử dụng

### 1. Import functions

```typescript
import {
  extractExportHeadersFromColumns,
  generateFilenameFromFilters,
  transformDataToCSV,
  downloadExcelFile,
  type ExportReportInfo,
} from '@/utils/export-universal'
```

### 2. Cách implement Export

```typescript
// Trong component
const handleExport = useCallback(async () => {
  try {
    // 1. Extract headers từ table columns
    const exportHeaders = extractExportHeadersFromColumns(columns)

    // 2. Generate filename từ filters
    const filename = generateFilenameFromFilters('quan_ly_xe', filters)

    // 3. Fetch data từ API (tất cả pages)
    const allData = await fetchAllData(filters)

    // 4. Transform data thành CSV format
    const csvData = transformDataToCSV(allData, exportHeaders)

    // 5. Tạo report info
    const reportInfo: ExportReportInfo = {
      title: 'Báo cáo quản lý xe',
      dateRange: {
        fromDate: filters.fromDate,
        toDate: filters.toDate,
      },
      exportedAt: new Date().toISOString(),
    }

    // 6. Download file
    downloadExcelFile(csvData, exportHeaders, filename, reportInfo)

    alert('✅ Xuất Excel thành công!')
  } catch (error) {
    console.error('Export error:', error)
    alert('❌ Có lỗi xảy ra khi xuất Excel')
  }
}, [columns, filters])
```

### 3. Ví dụ hoàn chỉnh cho Entry/Exit Vehicles

```typescript
const handleExportEntryVehicles = useCallback(async () => {
  try {
    // Extract headers từ table columns
    const exportHeaders = extractExportHeadersFromColumns(entryVehicleColumns)

    // Generate filename
    const filename = generateFilenameFromFilters('xe_vao_bai', {
      keyword: filters.searchTerm,
      deviceId: filters.selectedDevice,
      vehicleType: filters.vehicleType,
      fromDate: filters.fromDate,
      toDate: filters.toDate,
    })

    // Fetch all data
    const allData = await fetchAllEntryVehicles(filters)

    // Transform to CSV
    const csvData = transformDataToCSV(allData, exportHeaders)

    // Report info
    const reportInfo: ExportReportInfo = {
      title: 'Báo cáo xe vào bãi',
      dateRange: {
        fromDate: filters.fromDate,
        toDate: filters.toDate,
      },
      exportedAt: new Date().toISOString(),
    }

    // Download
    downloadExcelFile(csvData, exportHeaders, filename, reportInfo)

    alert('✅ Xuất Excel thành công!')
  } catch (error) {
    console.error('Export error:', error)
    alert('❌ Có lỗi xảy ra khi xuất Excel')
  }
}, [entryVehicleColumns, filters])
```

### 4. Xử lý đặc biệt cho Revenue Summary

Revenue Summary có payment columns phức tạp sẽ được tự động expand thành 4 subcols:

```typescript
// Column 'prePayment' sẽ tạo ra 4 subcols:
// - Tiền mặt (Trả trước)
// - QR Vimo (Trả trước)
// - Thẻ NH (Trả trước)
// - EPASS (Trả trước)

// Column 'exitPayment' sẽ tạo ra 4 subcols:
// - Tiền mặt (Thu tại bốt)
// - QR Vimo (Thu tại bốt)
// - Thẻ NH (Thu tại bốt)
// - EPASS (Thu tại bốt)
```

## Tính năng nâng cao

### 1. Auto Header Detection

- Tự động extract text từ JSX header functions
- Fallback sang COLUMN_LABEL_MAPPING nếu không extract được
- Xử lý các JSX structure phức tạp

### 2. Nested Object Path Handling

- Hỗ trợ nested paths như `customer.group.name`
- Xử lý null/undefined values
- Special values như `__index__`, `__calculated_total__`

### 3. Smart Data Formatting

- **Date fields**: dd/MM/yyyy HH:mm:ss
- **Currency fields**: formatCurrency() với auto-detect
- **Status fields**: Boolean -> 'Đã ra'/'Vào'
- **Payment methods**: Mapping codes sang tiếng Việt
- **Revenue Summary**: formatRevenueCurrency() (0 -> "0", khác 0 -> formatted)

### 4. Vietnamese Filename Generation

- Mapping baseName sang tiếng Việt đầy đủ
- Hiển thị khoảng thời gian với format dễ đọc
- Filename có dấu câu và khoảng trắng tự nhiên
- Không giới hạn độ dài filename

### 5. True Excel File Generation

- **File format**: Excel (.xlsx) thực sự sử dụng thư viện `xlsx`
- **Compatibility**: Hoạt động hoàn hảo trên Windows Excel, Mac Excel, Google Sheets
- **Formatting**: Hỗ trợ đầy đủ tính năng Excel (merged cells, formatting, formulas)
- **Encoding**: Unicode tự động, không cần UTF-8 BOM
- **Performance**: Tối ưu cho file lớn

## Troubleshooting

### 1. Headers không đúng

**Nguyên nhân**: JSX header function không extract được text

**Giải pháp**:

- Kiểm tra COLUMN_LABEL_MAPPING có mapping đúng không
- Thêm mapping mới nếu cần
- Kiểm tra column.id có đúng không

### 2. Data không hiển thị

**Nguyên nhân**: Data path không đúng

**Giải pháp**:

- Kiểm tra COLUMN_DATA_PATH_MAPPING
- Thêm mapping mới cho column ID
- Kiểm tra API response structure

### 3. Filename không đúng format

**Nguyên nhân**: BaseName không có mapping hoặc date format sai

**Giải pháp**:

- Kiểm tra baseNameMapping có mapping cho baseName không
- Thêm mapping mới nếu cần
- Kiểm tra filters.fromDate và filters.toDate có đúng format không

### 4. Date format sai

**Nguyên nhân**: Date không đúng format hoặc timezone

**Giải pháp**:

- Kiểm tra formatDateWithTime() function
- Đảm bảo date string hợp lệ
- Xử lý timezone nếu cần

### 5. Currency không format đúng

**Nguyên nhân**: Column không được detect là currency

**Giải pháp**:

- Kiểm tra shouldFormatAsCurrency() function
- Thêm pattern mới vào currencyColumns array
- Kiểm tra column ID naming

### 6. File không mở được trên Excel

**Nguyên nhân**: File bị corrupt hoặc thư viện xlsx có vấn đề

**Giải pháp**:

- Kiểm tra thư viện xlsx đã cài đặt: `npm install xlsx`
- Kiểm tra dữ liệu đầu vào có null/undefined không
- Thử giảm kích thước data test

## Lưu ý quan trọng

1. **Columns**: Sử dụng đúng columns từ table component
2. **Data**: Đảm bảo fetch tất cả data (không chỉ current page)
3. **Filters**: Transform filters phù hợp với API
4. **Headers**: System tự động extract và mapping
5. **Filename**: Tự động generate từ filters
6. **Performance**: Với data lớn, cân nhắc pagination hoặc streaming
7. **Dependencies**: Cần cài đặt thư viện xlsx: `npm install xlsx`
8. **Compatibility**: File Excel (.xlsx) thực sự, hoạt động tốt trên mọi platform

## Mở rộng

### Thêm mapping mới

```typescript
// Trong COLUMN_LABEL_MAPPING
newColumnId: 'Tên tiếng Việt',

// Trong COLUMN_DATA_PATH_MAPPING (nếu cần)
newColumnId: 'nested.path.to.value',
```

### Xử lý format mới

```typescript
// Trong transformDataToCSV, thêm logic mới:
if (header.label === 'Tên field mới') {
  // Custom formatting logic
  value = customFormat(value)
}
```

### Thêm baseName mapping

```typescript
// Trong generateFilenameFromFilters
const baseNameMapping = {
  new_base_name: 'Tên tiếng Việt',
  // ...
}
```

### Tùy chỉnh Excel styling

```typescript
// Có thể mở rộng downloadExcelFile để support styling
const worksheet = XLSX.utils.aoa_to_sheet(rows)

// Thêm styling cho header
const headerRange = XLSX.utils.decode_range(worksheet['!ref'] || '')
for (let col = headerRange.s.c; col <= headerRange.e.c; col++) {
  const cellAddress = XLSX.utils.encode_cell({ r: 3, c: col }) // Row 4 (0-indexed)
  if (worksheet[cellAddress]) {
    worksheet[cellAddress].s = {
      font: { bold: true },
      fill: { fgColor: { rgb: 'FFFF00' } },
    }
  }
}
```
