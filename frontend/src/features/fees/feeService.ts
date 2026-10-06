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

export interface FeeDetailsResponse {
  success: boolean
  data: Fee
}

export async function getFeeById(feeId: string): Promise<Fee> {
  const response = await api.get<FeeDetailsResponse>(
    `/fees/${feeId}`,
  )

  return response.data.data
}

export interface Payment {
  id: string
  feeId: string
  amount: number | string
  paymentDate: string
  createdAt: string
}

export interface PaymentsResponse {
  success: boolean
  data: Payment[]
}

export interface CreatePaymentInput {
  feeId: string
  amount: number
  paymentDate: string
}

export interface CreatePaymentResponse {
  success: boolean
  data: Payment
}

export async function getFeePayments(
  feeId: string,
): Promise<Payment[]> {
  const response = await api.get<PaymentsResponse>(
    `/fees/${feeId}/payments`,
  )

  return response.data.data
}

export async function createFeePayment(
  payment: CreatePaymentInput,
): Promise<Payment> {
  const response = await api.post<CreatePaymentResponse>(
    '/fees/payments',
    payment,
  )

  return response.data.data
}