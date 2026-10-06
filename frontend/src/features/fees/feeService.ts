import { api } from '../../lib/axios'

export interface FeeStudent {
  id: string
  admissionNumber: string
  firstName: string
  lastName?: string
  className: string
  section: string
}

export interface FeeCategory {
  id: string
  name: string
}

export interface AcademicYear {
  id: string
  name: string
  startDate: string
  endDate: string
}

export interface Fee {
  id: string
  studentId: string
  categoryId: string
  academicYearId: string
  branchId: string
  amount: number | string
  status: string
  createdAt?: string
  updatedAt?: string

  student: FeeStudent
  category: FeeCategory
  academicYear: AcademicYear
}

export interface FeesResponse {
  success: boolean
  data: Fee[]
}

export async function getFees(): Promise<Fee[]> {
  const response = await api.get<FeesResponse>('/fees')
  return response.data.data
}