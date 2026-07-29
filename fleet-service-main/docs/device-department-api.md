# Device Department API

## Overview

The Device Department API provides a complete CRUD interface for managing hierarchical department structures within the fleet service. Departments are organized in a tree structure where each department can have a parent and multiple children, and employees can be assigned to departments.

## Features

### 🏗️ Tree Structure
- **Hierarchical Organization**: Departments can be nested with parent-child relationships
- **Hierarchy Path**: Efficient querying using pre-computed hierarchy paths
- **Tree Operations**: Get hierarchy, children, and full tree structure

### 👥 Employee Assignment
- **Department Assignment**: Employees can be assigned to departments
- **Relationship Management**: Many-to-One relationship between employees and departments
- **Assignment Validation**: Prevents deletion of departments with assigned employees

### 🔍 Advanced Querying
- **Search by Name**: Full-text search on department names
- **Filter by Status**: Active/inactive department filtering
- **Parent Filtering**: Get departments by parent ID
- **Employee Inclusion**: Optionally include employee data in responses

### ✅ Data Validation
- **Unique Names**: Department names must be unique within the same hierarchical level
- **Input Validation**: Comprehensive validation for all input fields
- **Business Rules**: Prevents deletion of departments with children or employees

## API Endpoints

### Base URL: `/devices/departments`

### 1. Create Department
```http
POST /devices/departments
```

**Request Body:**
```json
{
  "department_name": "IT Operations",
  "description": "Responsible for IT infrastructure and device management",
  "parent_department_id": "123e4567-e89b-12d3-a456-426614174000",
  "sequence_index": 1
}
```

**Response:**
```json
{
  "id": "456e7890-e89b-12d3-a456-426614174001",
  "department_name": "IT Operations",
  "description": "Responsible for IT infrastructure and device management",
  "parent_department_id": "123e4567-e89b-12d3-a456-426614174000",
  "hierarchy_path": ["root-id", "parent-id"],
  "sequence_index": 1,
  "is_active": true,
  "created_at": "2024-01-15T10:30:00Z",
  "updated_at": "2024-01-15T10:30:00Z"
}
```

### 2. Get All Departments
```http
GET /devices/departments?is_active=true&search=IT&include_employees=false
```

**Query Parameters:**
- `parent_department_id` (optional): Filter by parent department
- `is_active` (optional, default: true): Filter by active status
- `search` (optional): Search by department name
- `include_employees` (optional, default: false): Include employee data

**Response:**
```json
[
  {
    "id": "456e7890-e89b-12d3-a456-426614174001",
    "department_name": "IT Operations",
    "description": "Responsible for IT infrastructure and device management",
    "sequence_index": 1,
    "is_active": true,
    "children": [...],
    "employees": [...] // Only if include_employees=true
  }
]
```

### 3. Get Tree Structure
```http
GET /devices/departments/tree
```

Returns the complete department hierarchy as a tree structure.

### 4. Get Department by ID
```http
GET /devices/departments/:id?include_employees=false
```

### 5. Get Department Hierarchy
```http
GET /devices/departments/:id/hierarchy
```

Returns the full hierarchy path from root to the specified department.

### 6. Get Child Departments
```http
GET /devices/departments/:id/children
```

Returns all direct children of the specified department.

### 7. Update Department
```http
PATCH /devices/departments/:id
```

**Request Body:**
```json
{
  "department_name": "Updated IT Operations",
  "description": "Updated description",
  "sequence_index": 2
}
```

### 8. Delete Department
```http
DELETE /devices/departments/:id
```

**Note:** Soft deletion - sets `is_active` to false. Cannot delete departments with children or assigned employees.

## Database Schema

### DeviceDepartment Entity

```sql
CREATE TABLE device_departments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  department_name VARCHAR(100) NOT NULL,
  description TEXT,
  parent_department_id UUID REFERENCES device_departments(id),
  hierarchy_path VARCHAR[] DEFAULT '{}',
  sequence_index INTEGER DEFAULT 0,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_device_departments_parent ON device_departments(parent_department_id);
```

### Employee Relationship

```sql
ALTER TABLE bus_station_employees
ADD COLUMN department_id UUID REFERENCES device_departments(id);
```

## Business Rules

### 1. Name Uniqueness
- Department names must be unique within the same hierarchical level
- Sibling departments cannot have the same name
- Departments at different levels can have the same name

### 2. Hierarchy Management
- Hierarchy paths are automatically maintained
- Moving departments updates all child hierarchy paths
- Maximum depth is not enforced but recommended to stay under 10 levels

### 3. Deletion Rules
- Cannot delete departments with child departments
- Cannot delete departments with assigned employees
- Deletion is soft (sets `is_active` to false)
- Deleted departments are excluded from all queries by default

### 4. Employee Assignment
- Employees can be assigned to at most one department
- Department assignment is optional
- Unassigning employees requires updating their `department_id` to null

## Error Handling

### Common Error Responses

**400 Bad Request - Duplicate Name:**
```json
{
  "statusCode": 400,
  "message": "Department name 'IT Operations' already exists at this level",
  "error": "Bad Request"
}
```

**400 Bad Request - Cannot Delete:**
```json
{
  "statusCode": 400,
  "message": "Cannot delete department with children. Delete children first or move them to another parent.",
  "error": "Bad Request"
}
```

**404 Not Found:**
```json
{
  "statusCode": 404,
  "message": "Device department with ID 123e4567-e89b-12d3-a456-426614174000 not found",
  "error": "Not Found"
}
```

## Usage Examples

### Creating a Department Hierarchy

1. **Create Root Department:**
```bash
curl -X POST /devices/departments \
  -H "Content-Type: application/json" \
  -d '{"department_name": "Operations"}'
```

2. **Create Child Department:**
```bash
curl -X POST /devices/departments \
  -H "Content-Type: application/json" \
  -d '{
    "department_name": "IT Operations",
    "parent_department_id": "root-department-id"
  }'
```

3. **Get Tree Structure:**
```bash
curl /devices/departments/tree
```

### Assigning Employees

Employees are assigned through the employee management API by setting their `department_id` field.

## Authentication

All endpoints require JWT authentication. Include the authorization header:

```http
Authorization: Bearer <your-jwt-token>
```

## Testing

The API includes comprehensive unit tests for both the service and controller layers:

- **Service Tests**: `device-department.service.spec.ts`
- **Controller Tests**: `device-department.controller.spec.ts`

Run tests with:
```bash
npm run test
```

## Related Modules

- **Employee Module**: For employee-department assignments
- **Device Area Module**: Similar hierarchical structure for device areas
- **Auth Module**: Provides JWT authentication

## Performance Considerations

- **Hierarchy Path**: Pre-computed paths enable efficient hierarchy queries
- **Indexing**: Parent department ID is indexed for fast child lookups
- **Lazy Loading**: Employee data is only loaded when explicitly requested
- **Caching**: Consider implementing Redis caching for frequently accessed department trees