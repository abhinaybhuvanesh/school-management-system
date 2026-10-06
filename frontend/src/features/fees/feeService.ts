import { api } from '../../lib/axios'

export interface Fee {
  id: string
  studentId: string
  categoryId: string
  academicYearId: string
  branchId: string
  amount: number
  status: string
  createdAt: string
  updatedAt: string
}

export interface FeesResponse {
  success: boolean
  data: Fee[]
}

export async function getFees(): Promise<Fee[]> {
  const response = await api.get<FeesResponse>('/fees')
  return response.data.data
}