import { generateDepartmentId } from '@/lib/utils/id-generator'

export interface Department {
  id: string
  name: string
  parentId?: string | null
  children?: Array<Department>
}

class DepartmentStore {
  private departments: Array<Department> = [
    {
      id: '1',
      name: 'Bến xe Yên Sở',
      parentId: 'parent_id_00000001',
      children: [
        {
          id: 'dept_00000001',
          name: 'Ban Giám đốc',
        },
        {
          id: 'dept_00000002',
          name: 'Phòng Nhân sự',
        },
        {
          id: 'dept_00000003',
          name: 'Phòng Kỹ thuật',
          children: [
            {
              id: 'dept_00000004',
              name: 'Tổ Bảo trì',
              parentId: 'dept_00000003',
            },
            {
              id: 'dept_00000005',
              name: 'Tổ Vận hành',
              parentId: 'dept_00000003',
            },
          ],
        },
        {
          id: 'dept_00000006',
          name: 'Phòng Tài chính',
        },
      ],
    },
  ]

  getAllDepartments(): Array<Department> {
    return this.departments
  }

  getFlatDepartments(): Array<Department> {
    const flatDepartments: Array<Department> = []
    const flatten = (departments: Array<Department>) => {
      departments.forEach((department) => {
        flatDepartments.push(department)
        if (department.children) {
          flatten(department.children)
        }
      })
    }
    flatten(this.departments)
    return flatDepartments
  }

  findDepartmentById(id: string): Department | null {
    const findInDepartments = (
      departments: Array<Department>,
    ): Department | null => {
      for (const department of departments) {
        if (department.id === id) return department
        if (department.children) {
          const found = findInDepartments(department.children)
          if (found) return found
        }
      }
      return null
    }
    return findInDepartments(this.departments)
  }

  addDepartment(data: { name: string; parentId?: string | null }): Department {
    const newDepartment: Department = {
      id: generateDepartmentId(),
      name: data.name,
      parentId: data.parentId,
    }

    if (data.parentId) {
      const parent = this.findDepartmentById(data.parentId)
      if (parent) {
        if (!parent.children) parent.children = []
        parent.children.push(newDepartment)
      } else {
        this.departments.push(newDepartment)
      }
    } else {
      this.departments.push(newDepartment)
    }

    return newDepartment
  }

  updateDepartment(
    id: string,
    data: { name?: string; parentId?: string | null },
  ): boolean {
    const department = this.findDepartmentById(id)
    if (!department) return false

    if (data.name) department.name = data.name
    if (data.parentId !== undefined) {
      // TODO: Handle parent change
      department.parentId = data.parentId
    }

    return true
  }

  deleteDepartment(id: string): boolean {
    const deleteFromDepartments = (departments: Array<Department>): boolean => {
      const index = departments.findIndex((d) => d.id === id)
      if (index !== -1) {
        departments.splice(index, 1)
        return true
      }

      for (const department of departments) {
        if (department.children) {
          const deleted = deleteFromDepartments(department.children)
          if (deleted) return true
        }
      }

      return false
    }

    return deleteFromDepartments(this.departments)
  }
}

export const departmentStore = new DepartmentStore()
