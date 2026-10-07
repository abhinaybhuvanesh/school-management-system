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
  updatedAt?: string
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

export interface CreateFeeInput {
  studentId: string
  categoryId: string
  academicYearId: string
  branchId: string
  amount: number
  status: string
}

export interface CreateFeeResponse {
  success: boolean
  data: Fee
}

export async function createFee(
  fee: CreateFeeInput,
): Promise<Fee> {
  const response = await api.post<CreateFeeResponse>(
    '/fees',
    fee,
  )

  return response.data.data
}

export interface StudentLookup {
  id: string
  admissionNumber: string
  firstName: string
  lastName?: string
  className: string
  section: string
  status: string
  branchId: string
  academicYearId: string
}

export interface StudentsResponse {
  success: boolean
  data: StudentLookup[]
  pagination: {
    page: number
    limit: number
    total: number
    totalPages: number
  }
}

export async function getStudents(): Promise<StudentLookup[]> {
  const response = await api.get<StudentsResponse>('/students')
  return response.data.data
}

export interface FeeCategoriesResponse {
  success: boolean
  data: FeeCategory[]
}

export async function getFeeCategories(): Promise<FeeCategory[]> {
  const response = await api.get<FeeCategoriesResponse>(
    '/fees/categories',
  )

  return response.data.data
}

export interface Branch {
  id: string
  name: string
  code: string
  organizationId: string
  createdAt: string
  updatedAt: string
  organization: {
    id: string
    name: string
  }
}

export interface BranchesResponse {
  success: boolean
  data: Branch[]
}

export async function getBranches(): Promise<Branch[]> {
  const response = await api.get<BranchesResponse>('/branches')
  return response.data.data
}

/* =========================================================
   FEES REPORTS
   ========================================================= */

export interface CollectionReportItem {
  id: string
  feeId: string
  amount: number | string
  paymentDate: string
  createdAt: string
  updatedAt?: string
}

export interface CollectionReportResponse {
  success: boolean
  data: CollectionReportItem[]
}

export async function getCollectionReport(
  from: string,
  to: string,
): Promise<CollectionReportItem[]> {
  const response =
    await api.get<CollectionReportResponse>(
      '/fees/reports/collection',
      {
        params: {
          from,
          to,
        },
      },
    )

  return response.data.data
}

/* =========================================================
   PAID FEES REPORT
   ========================================================= */

export interface PaidFeeReportItem {
  feeId: string
  studentId: string
  totalAmount: number | string
  paidAmount: number | string
  dueAmount: number | string
}

export interface PaidFeesReportResponse {
  success: boolean
  data: PaidFeeReportItem[]
}

export async function getPaidFeesReport(): Promise<
  PaidFeeReportItem[]
> {
  const response =
    await api.get<PaidFeesReportResponse>(
      '/fees/reports/paid',
    )

  return response.data.data
}

/* =========================================================
   STUDENT FEE HISTORY
   ========================================================= */

export interface StudentFeeHistoryItem {
  id: string
  studentId: string
  categoryId: string
  academicYearId: string
  branchId: string
  amount: number | string
  status: string
  createdAt: string
  updatedAt: string
  payments: Payment[]
}

export interface StudentFeeHistoryResponse {
  success: boolean
  data: StudentFeeHistoryItem[]
}

export async function getStudentFeeHistory(
  studentId: string,
): Promise<StudentFeeHistoryItem[]> {
  const response =
    await api.get<StudentFeeHistoryResponse>(
      `/fees/reports/student/${studentId}`,
    )

  return response.data.data
}

/* =========================================================
   CLASS FEE REPORT
   ========================================================= */

export interface ClassFeeReportStudent {
  id: string
  admissionNumber: string
  firstName: string
  lastName?: string
  className: string
  section: string
}

export interface ClassFeeReportItem {
  id: string
  studentId: string
  categoryId: string
  academicYearId: string
  branchId: string
  amount: number | string
  status: string
  createdAt: string
  updatedAt: string
  student: ClassFeeReportStudent
  payments: Payment[]
}

export interface ClassFeeReportResponse {
  success: boolean
  data: ClassFeeReportItem[]
}

export async function getClassFeeReport(
  className: string,
): Promise<ClassFeeReportItem[]> {
  const response =
    await api.get<ClassFeeReportResponse>(
      `/fees/reports/class/${encodeURIComponent(className)}`,
    )

  return response.data.data
}

/* =========================================================
   PENDING FEES REPORT
   ========================================================= */

export interface PendingFeeReportItem {
  feeId: string
  studentId: string
  totalAmount: number | string
  paidAmount: number | string
  dueAmount: number | string
}

export interface PendingFeesReportResponse {
  success: boolean
  data: PendingFeeReportItem[]
}

export async function getPendingFeesReport(): Promise<
  PendingFeeReportItem[]
> {
  const response =
    await api.get<PendingFeesReportResponse>(
      '/fees/reports/pending',
    )

  return response.data.data
}

/* =========================================================
   FEES EXPORT
   ========================================================= */

export async function exportFees(): Promise<Blob> {
  const response = await api.get('/fees/export', {
    responseType: 'blob',
  })

  return response.data
}
