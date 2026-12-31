import type {
  Teacher, CreateTeacherInput, UpdateTeacherInput, TeacherStatus,
} from '../types/teacher'
import {
  readCollection, writeCollection, makeId,
  DEMO_BRANCH_ID, TEACHERS_KEY,
} from '../lib/localDemoStore'

export interface TeacherListParams {
  page?: number
  limit?: number
  search?: string
  status?: 'ALL' | TeacherStatus
  specialization?: string
  branchId?: string
  sortBy?: 'createdAt' | 'firstName' | 'lastName' | 'employeeCode'
  sortOrder?: 'asc' | 'desc'
}

export interface TeacherListResponse {
  success: boolean
  data: Teacher[]
  pagination: {
    page: number
    limit: number
    total: number
    totalPages: number
  }
}

export interface TeacherResponse {
  success: boolean
  data: Teacher
}

export interface TeacherStatusInput {
  status: TeacherStatus
}

const seedTeachers: Teacher[] = [
  ['TCH-001', 'Rahul', 'Sharma', 'rahul.sharma@school.local', 'Mathematics'],
  ['TCH-002', 'Priya', 'Reddy', 'priya.reddy@school.local', 'English'],
  ['TCH-003', 'Kiran', 'Kumar', 'kiran.kumar@school.local', 'Science'],
  ['TCH-004', 'Meera', 'Nair', 'meera.nair@school.local', 'Social Studies'],
  ['TCH-005', 'Suresh', 'Rao', 'suresh.rao@school.local', 'Computer Science'],
  ['TCH-006', 'Divya', 'Patel', 'divya.patel@school.local', 'Telugu'],
  ['TCH-007', 'Arun', 'Verma', 'arun.verma@school.local', 'Physical Education'],
  ['TCH-008', 'Sneha', 'Iyer', 'sneha.iyer@school.local', 'Biology'],
].map(([employeeCode, firstName, lastName, email, specialization], index) => ({
  id: `demo-teacher-${index + 1}`,
  employeeCode,
  firstName,
  lastName,
  email,
  specialization,
  phone: `98765432${String(30 + index)}`,
  status: index === 7 ? 'INACTIVE' as TeacherStatus : 'ACTIVE' as TeacherStatus,
  branchId: DEMO_BRANCH_ID,
  createdAt: '2026-06-01T09:00:00.000Z',
  updatedAt: '2026-06-01T09:00:00.000Z',
}))

function allTeachers(): Teacher[] {
  return readCollection(TEACHERS_KEY, seedTeachers)
}

function saveTeachers(data: Teacher[]): void {
  writeCollection(TEACHERS_KEY, data)
}

export async function getTeachers(
  params: TeacherListParams = {},
): Promise<TeacherListResponse> {
  let data = [...allTeachers()]

  if (params.search?.trim()) {
    const term = params.search.toLowerCase()
    data = data.filter(teacher =>
      `${teacher.firstName} ${teacher.lastName} ${teacher.employeeCode} ${teacher.email}`
        .toLowerCase().includes(term)
    )
  }

  if (params.status && params.status !== 'ALL') {
    data = data.filter(teacher => teacher.status === params.status)
  }

  if (params.specialization) {
    data = data.filter(teacher => teacher.specialization === params.specialization)
  }

  const sortBy = params.sortBy ?? 'firstName'
  const direction = params.sortOrder === 'desc' ? -1 : 1
  data.sort((a, b) =>
    String(a[sortBy] ?? '').localeCompare(String(b[sortBy] ?? '')) * direction
  )

  const total = data.length
  const limit = Math.max(1, params.limit ?? 10)
  const page = Math.max(1, params.page ?? 1)
  const start = (page - 1) * limit

  return {
    success: true,
    data: data.slice(start, start + limit),
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.max(1, Math.ceil(total / limit)),
    },
  }
}

export async function getTeacherById(id: string): Promise<Teacher> {
  const teacher = allTeachers().find(item => item.id === id)
  if (!teacher) throw new Error('Teacher not found')
  return teacher
}

export async function createTeacher(input: CreateTeacherInput): Promise<Teacher> {
  const teachers = allTeachers()
  const now = new Date().toISOString()
  const teacher: Teacher = {
    ...input,
    id: makeId(),
    status: 'ACTIVE',
    branchId: DEMO_BRANCH_ID,
    createdAt: now,
    updatedAt: now,
  }
  teachers.unshift(teacher)
  saveTeachers(teachers)
  return teacher
}

export async function updateTeacher(
  id: string,
  input: UpdateTeacherInput,
): Promise<Teacher> {
  const teachers = allTeachers()
  const index = teachers.findIndex(item => item.id === id)
  if (index === -1) throw new Error('Teacher not found')

  teachers[index] = {
    ...teachers[index],
    ...input,
    updatedAt: new Date().toISOString(),
  }
  saveTeachers(teachers)
  return teachers[index]
}

export async function updateTeacherStatus(
  id: string,
  input: TeacherStatusInput,
): Promise<Teacher> {
  return updateTeacher(id, { } as UpdateTeacherInput).then(async teacher => {
    const teachers = allTeachers()
    const index = teachers.findIndex(item => item.id === id)
    teachers[index] = {
      ...teacher,
      status: input.status,
      updatedAt: new Date().toISOString(),
    }
    saveTeachers(teachers)
    return teachers[index]
  })
}
