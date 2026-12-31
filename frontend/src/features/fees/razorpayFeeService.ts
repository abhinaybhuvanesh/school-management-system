import { api } from '../../lib/axios'

export interface MyOutstandingFee {
  feeId: string
  student: {
    id: string
    admissionNumber: string
    firstName: string
    lastName: string
  }
  category: {
    id: string
    name: string
  }
  academicYear: {
    id: string
    name: string
  }
  totalAmount: string
  paidAmount: string
  balance: string
  status: string
}

interface MyOutstandingFeesResponse {
  success: boolean
  data: MyOutstandingFee[]
}

export interface RazorpayOrder {
  orderId: string
  amount: number
  currency: string
  keyId: string
  feeId: string
}

interface RazorpayOrderResponse {
  success: boolean
  data: RazorpayOrder
}

export interface VerifyRazorpayPaymentInput {
  razorpay_order_id: string
  razorpay_payment_id: string
  razorpay_signature: string
}

export interface VerifyRazorpayPaymentResult {
  verified: boolean
  fee: {
    id: string
    status: string
  }
}

interface VerifyRazorpayPaymentResponse {
  success: boolean
  data: VerifyRazorpayPaymentResult
}

export async function getMyOutstandingFees(): Promise<MyOutstandingFee[]> {
  const response = await api.get<MyOutstandingFeesResponse>('/fees/my')
  return response.data.data
}

export async function createRazorpayOrder(
  feeId: string,
  amount: number,
): Promise<RazorpayOrder> {
  const response = await api.post<RazorpayOrderResponse>(
    '/fees/payments/razorpay/orders',
    {
      feeId,
      amount,
    },
  )

  return response.data.data
}

export async function verifyRazorpayPayment(
  input: VerifyRazorpayPaymentInput,
): Promise<VerifyRazorpayPaymentResult> {
  const response = await api.post<VerifyRazorpayPaymentResponse>(
    '/fees/payments/razorpay/verify',
    input,
  )

  return response.data.data
}