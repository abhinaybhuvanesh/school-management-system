import { makeId, readCollection, writeCollection } from '../../lib/localDemoStore'
import type {
  AcademicYear, AcademicYearListParams, AcademicYearListResponse,
  AcademicYearResponse, CreateAcademicYearInput, UpdateAcademicYearInput,
  AcademicYearActivationInput,
} from './types'

const KEY = 'school_demo_academic_years_v1'
const ORG = '33333333-3333-4333-8333-333333333333'
const all = () => readCollection<AcademicYear>(KEY, [])
const save = (items: AcademicYear[]) => writeCollection(KEY, items)

export async function getAcademicYears(params: AcademicYearListParams = {}): Promise<AcademicYearListResponse> {
  const items = all().filter(x => !params.organizationId || x.organizationId === params.organizationId)
  const page = params.page ?? 1, limit = params.limit ?? 10
  return { success: true, data: items.slice((page - 1) * limit, page * limit), meta: { total: items.length, page, limit, totalPages: Math.ceil(items.length / limit), hasNextPage: page * limit < items.length } }
}

export async function getAcademicYearById(id: string, organizationId?: string): Promise<AcademicYear> {
  const item = all().find(x => x.id === id && (!organizationId || x.organizationId === organizationId))
  if (!item) throw new Error('Academic year not found')
  return item
}

export async function createAcademicYear(input: CreateAcademicYearInput): Promise<AcademicYearResponse> {
  if (input.endDate <= input.startDate) throw new Error('End date must be later than start date.')
  const items = all()
  const item: AcademicYear = { id: makeId(), organizationId: input.organizationId || ORG, name: input.name.trim(), startDate: input.startDate, endDate: input.endDate, isActive: items.length === 0, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() }
  save([...items, item])
  return { success: true, data: item }
}

export async function updateAcademicYear(id: string, input: UpdateAcademicYearInput, organizationId?: string): Promise<AcademicYearResponse> {
  const items = all(), index = items.findIndex(x => x.id === id && (!organizationId || x.organizationId === organizationId))
  if (index < 0) throw new Error('Academic year not found')
  const updated = { ...items[index], ...input, updatedAt: new Date().toISOString() }
  if (updated.endDate <= updated.startDate) throw new Error('End date must be later than start date.')
  items[index] = updated
  save(items)
  return { success: true, data: updated }
}

export async function updateAcademicYearActivation(id: string, input: AcademicYearActivationInput, organizationId?: string): Promise<AcademicYearResponse> {
  const items = all(), index = items.findIndex(x => x.id === id && (!organizationId || x.organizationId === organizationId))
  if (index < 0) throw new Error('Academic year not found')
  items[index] = { ...items[index], isActive: input.isActive, updatedAt: new Date().toISOString() }
  save(items)
  return { success: true, data: items[index] }
}
