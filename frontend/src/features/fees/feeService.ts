import { makeId, readCollection, writeCollection, STUDENTS_KEY, DEMO_BRANCH_ID, DEMO_ACADEMIC_YEAR_ID } from '../../lib/localDemoStore'

export interface FeeStudent { id:string; admissionNumber:string; firstName:string; lastName?:string; className:string; section:string }
export interface FeeCategory { id:string; name:string }
export interface AcademicYear { id:string; name:string; startDate:string; endDate:string }
export interface Fee { id:string; studentId:string; categoryId:string; academicYearId:string; branchId:string; amount:number|string; status:string; createdAt?:string; updatedAt?:string; student:FeeStudent; category:FeeCategory; academicYear:AcademicYear }
export interface FeesResponse { success:boolean; data:Fee[] }
export type PaymentMethod = 'UPI'|'BANK_TRANSFER'|'CASH'|'CARD'|'CHEQUE'|'RAZORPAY'
export interface Payment { id:string; feeId:string; amount:number|string; paymentDate:string; method:PaymentMethod; referenceNumber?:string|null; razorpayPaymentId?:string|null; createdAt:string; updatedAt?:string }
export interface PaymentsResponse { success:boolean; data:Payment[] }
export interface CreatePaymentInput { feeId:string; amount:number; paymentDate:string; method:PaymentMethod; referenceNumber?:string }
export interface CreatePaymentResponse { success:boolean; data:Payment }
export interface CreateFeeInput { studentId:string; categoryId:string; academicYearId:string; branchId:string; amount:number; status:string }
export interface CreateFeeResponse { success:boolean; data:Fee }
export interface StudentLookup extends FeeStudent { status:string; branchId:string; academicYearId:string }
export interface StudentsResponse { success:boolean; data:StudentLookup[]; pagination:{page:number;limit:number;total:number;totalPages:number} }
export interface FeeCategoriesResponse { success:boolean; data:FeeCategory[] }
export interface Branch { id:string; name:string; code:string; organizationId:string; createdAt:string; updatedAt:string; organization:{id:string;name:string} }
export interface BranchesResponse { success:boolean; data:Branch[] }
export interface CollectionReportItem { id:string; feeId:string; amount:number|string; paymentDate:string; createdAt:string; updatedAt?:string }
export interface CollectionReportResponse { success:boolean; data:CollectionReportItem[] }
export interface PaidFeeReportItem { feeId:string; studentId:string; totalAmount:number|string; paidAmount:number|string; dueAmount:number|string }
export interface PaidFeesReportResponse { success:boolean; data:PaidFeeReportItem[] }
export interface StudentFeeHistoryItem { id:string; studentId:string; categoryId:string; academicYearId:string; branchId:string; amount:number|string; status:string; createdAt:string; updatedAt:string; payments:Payment[] }
export interface StudentFeeHistoryResponse { success:boolean; data:StudentFeeHistoryItem[] }
export interface ClassFeeReportStudent extends FeeStudent {}
export interface ClassFeeReportItem extends StudentFeeHistoryItem { student:ClassFeeReportStudent }
export interface ClassFeeReportResponse { success:boolean; data:ClassFeeReportItem[] }
export interface PendingFeeReportItem extends PaidFeeReportItem {}
export interface PendingFeesReportResponse { success:boolean; data:PendingFeeReportItem[] }

const FEES='school_demo_fees_v1'
const PAYMENTS='school_demo_fee_payments_v1'
const CATEGORIES='school_demo_fee_categories_v1'
const YEARS='school_demo_academic_years_v1'
const allFees=()=>readCollection<Fee>(FEES,[])
const allPayments=()=>readCollection<Payment>(PAYMENTS,[])
const saveFees=(v:Fee[])=>writeCollection(FEES,v)
const savePayments=(v:Payment[])=>writeCollection(PAYMENTS,v)
const categories=()=>readCollection<FeeCategory>(CATEGORIES,[{id:'demo-category-tuition',name:'Tuition Fee'},{id:'demo-category-transport',name:'Transport Fee'},{id:'demo-category-exam',name:'Examination Fee'},{id:'demo-category-library',name:'Library Fee'}])
const years=():AcademicYear[]=>readCollection<AcademicYear>(YEARS,[{id:DEMO_ACADEMIC_YEAR_ID,name:'2026-2027',startDate:'2026-06-01',endDate:'2027-03-31'}])
const students=():StudentLookup[]=>readCollection<any>(STUDENTS_KEY,[]).map((s:any)=>({...s,branchId:s.branchId||DEMO_BRANCH_ID,academicYearId:s.academicYearId||DEMO_ACADEMIC_YEAR_ID,status:s.status||'ACTIVE'}))
const number=(v:number|string|undefined)=>Number(v||0)
function enrich(f:Fee):Fee {const s=students().find(x=>x.id===f.studentId);const c=categories().find(x=>x.id===f.categoryId);const y=years().find(x=>x.id===f.academicYearId);return {...f,student:s||{id:f.studentId,admissionNumber:'',firstName:'Unknown student',className:'',section:''},category:c||{id:f.categoryId,name:'Fee'},academicYear:y||{id:f.academicYearId,name:'Academic Year',startDate:'',endDate:''}}}
function history(f:Fee):StudentFeeHistoryItem{return {...f,createdAt:f.createdAt||new Date().toISOString(),updatedAt:f.updatedAt||f.createdAt||new Date().toISOString(),payments:allPayments().filter(p=>p.feeId===f.id)}}
function paid(f:Fee):PaidFeeReportItem {const paidAmount=allPayments().filter(p=>p.feeId===f.id).reduce((n,p)=>n+number(p.amount),0);return {feeId:f.id,studentId:f.studentId,totalAmount:f.amount,paidAmount,dueAmount:Math.max(0,number(f.amount)-paidAmount)}}

export async function getFees():Promise<Fee[]>{return allFees().map(enrich)}
export async function getFeeById(feeId:string):Promise<Fee>{const f=allFees().find(x=>x.id===feeId);if(!f)throw new Error('Fee record not found');return enrich(f)}
export async function getFeePayments(feeId:string):Promise<Payment[]>{return allPayments().filter(x=>x.feeId===feeId)}
export async function createFeePayment(payment:CreatePaymentInput):Promise<Payment>{if(!allFees().some(f=>f.id===payment.feeId))throw new Error('Fee record not found');if(payment.amount<=0)throw new Error('Payment amount must be greater than zero');const now=new Date().toISOString();const item:Payment={...payment,id:makeId(),referenceNumber:payment.referenceNumber?.trim()||null,createdAt:now};savePayments([...allPayments(),item]);return item}
export async function createFee(fee:CreateFeeInput):Promise<Fee>{if(fee.amount<=0)throw new Error('Fee amount must be greater than zero');const now=new Date().toISOString();const item:Fee={...fee,id:makeId(),createdAt:now,updatedAt:now,student:{} as FeeStudent,category:{} as FeeCategory,academicYear:{} as AcademicYear};saveFees([...allFees(),item]);return enrich(item)}
export async function getStudents():Promise<StudentLookup[]>{return students()}
export async function getFeeCategories():Promise<FeeCategory[]>{return categories()}
export async function createFeeCategory(name:string):Promise<FeeCategory>{
  const normalized=name.trim()
  if(!normalized) throw new Error('Enter a category name.')
  const list=categories()
  if(list.some(x=>x.name.toLowerCase()===normalized.toLowerCase())) throw new Error('This category already exists.')
  const item={id:makeId(),name:normalized}
  writeCollection(CATEGORIES,[...list,item])
  return item
}
export async function getBranches():Promise<Branch[]>{return [{id:DEMO_BRANCH_ID,name:'Main Branch',code:'MAIN',organizationId:'33333333-3333-4333-8333-333333333333',createdAt:new Date().toISOString(),updatedAt:new Date().toISOString(),organization:{id:'33333333-3333-4333-8333-333333333333',name:'Demo School Organization'}}]}
export async function getCollectionReport(from:string,to:string):Promise<CollectionReportItem[]>{return allPayments().filter(p=>p.paymentDate.slice(0,10)>=from.slice(0,10)&&p.paymentDate.slice(0,10)<=to.slice(0,10)).map(p=>({...p,createdAt:p.createdAt}))}
export async function getPaidFeesReport():Promise<PaidFeeReportItem[]>{return allFees().map(paid)}
export async function getStudentFeeHistory(studentId:string):Promise<StudentFeeHistoryItem[]>{return allFees().filter(f=>f.studentId===studentId).map(history)}
export async function getClassFeeReport(className:string):Promise<ClassFeeReportItem[]>{return allFees().filter(f=>students().find(s=>s.id===f.studentId)?.className===className).map(f=>({...history(f),student:students().find(s=>s.id===f.studentId)!})).filter(x=>!!x.student)}
export async function getPendingFeesReport():Promise<PendingFeeReportItem[]>{return (await getPaidFeesReport()).filter(x=>number(x.dueAmount)>0)}
export async function exportFees():Promise<Blob>{const rows=[['Student','Admission Number','Class','Category','Academic Year','Amount','Paid','Due','Status'],...allFees().map(f=>{const e=enrich(f),r=paid(f);return [`${e.student.firstName} ${e.student.lastName||''}`,e.student.admissionNumber,e.student.className,e.category.name,e.academicYear.name,String(f.amount),String(r.paidAmount),String(r.dueAmount),f.status]})];return new Blob([rows.map(r=>r.map(v=>`"${String(v??'').replace(/"/g,'""')}"`).join(',')).join('\n')],{type:'text/csv'})}
export async function getAllStudents():Promise<StudentLookup[]>{return students()}
