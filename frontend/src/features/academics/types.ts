export interface AcademicYear {
  id: string
  organizationId: string
  name: string
  startDate: string
  endDate: string
  isActive: boolean
  createdAt: string
  updatedAt: string
}

export interface PaginationMeta {
  total: number
  page: number
  limit: number
  totalPages: number
  hasNextPage: boolean
}

export interface AcademicYearOverlapWarning {
  type: 'ACADEMIC_YEAR_OVERLAP'
  message: string
  academicYearId: string
  academicYearName: string
}

export interface AcademicYearListResponse {
  success: boolean
  data: AcademicYear[]
  meta: PaginationMeta
}

export interface AcademicYearResponse {
  success: boolean
  message?: string
  data: AcademicYear
  warnings?: AcademicYearOverlapWarning[]
}

export interface AcademicYearListParams {
  page?: number
  limit?: number
  organizationId?: string
}

export interface CreateAcademicYearInput {
  name: string
  startDate: string
  endDate: string
  organizationId?: string
}

export interface UpdateAcademicYearInput {
  name?: string
  startDate?: string
  endDate?: string
}

export interface AcademicYearActivationInput {
  isActive: boolean
}