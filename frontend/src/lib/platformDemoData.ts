
import { getDemoOrganizations } from './platformDemoStore'

const read = <T,>(key: string, seed: T[]): T[] => {
  try {
    const value = localStorage.getItem(key)
    if (value) return JSON.parse(value) as T[]
    localStorage.setItem(key, JSON.stringify(seed))
  } catch {}
  return seed
}
const write = <T,>(key: string, value: T[]) =>
  localStorage.setItem(key, JSON.stringify(value))

export const getBranches = () => {
  const orgs = getDemoOrganizations()
  const seed = orgs.map((o: any, i: number) => ({
    id: `demo-branch-${i + 1}`,
    name: 'Main Branch',
    code: `BR-${String(i + 1).padStart(3, '0')}`,
    organizationId: o.id,
    createdAt: o.createdAt,
    updatedAt: o.updatedAt,
    organization: { id: o.id, name: o.name },
    _count: { users: 3, students: 2, fees: 0 },
  }))
  return read('school_demo_platform_branches_v1', seed)
}

export const getUsers = () => {
  const branches = getBranches()
  const branch = branches[0] ?? null
  const seed = [
    { id:'demo-user-001', email:'admin@demo.school', role:'SUPER_ADMIN', branchId:null, branch:null, createdAt:'2026-01-01T09:00:00Z', updatedAt:'2026-01-01T09:00:00Z' },
    { id:'demo-user-002', email:'branch.admin@demo.school', role:'BRANCH_ADMIN', branchId:branch?.id ?? null, branch, createdAt:'2026-01-02T09:00:00Z', updatedAt:'2026-01-02T09:00:00Z' },
    { id:'demo-user-003', email:'teacher@demo.school', role:'TEACHER', branchId:branch?.id ?? null, branch, createdAt:'2026-01-03T09:00:00Z', updatedAt:'2026-01-03T09:00:00Z' },
    { id:'demo-user-004', email:'student@demo.school', role:'STUDENT', branchId:branch?.id ?? null, branch, createdAt:'2026-01-04T09:00:00Z', updatedAt:'2026-01-04T09:00:00Z' },
    { id:'demo-user-005', email:'parent@demo.school', role:'PARENT', branchId:branch?.id ?? null, branch, createdAt:'2026-01-05T09:00:00Z', updatedAt:'2026-01-05T09:00:00Z' },
  ]
  return read('school_demo_platform_users_v1', seed)
}

export const getPlatformReport = () => {
  const organizations = getDemoOrganizations().map((o: any) => ({
    ...o,
    _count: { branches: getBranches().filter((b: any) => b.organizationId === o.id).length },
  }))
  const branches = getBranches()
  return {
    success: true,
    data: {
      summary: {
        organizations: organizations.length,
        branches: branches.length,
        users: getUsers().length,
      },
      organizations,
      branches,
    },
  }
}

export const getPlatformSettings = () => {
  try {
    const saved = localStorage.getItem('school_demo_platform_settings_v1')
    if (saved) return JSON.parse(saved)
  } catch {}
  return {
    id: 'demo-platform-settings',
    companyName: 'School Management System',
    supportEmail: 'support@demo.school',
    supportPhone: '+91 90000 00000',
    timezone: 'Asia/Kolkata',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  }
}
export const savePlatformSettings = (values: any) => {
  const updated = { ...getPlatformSettings(), ...values, updatedAt: new Date().toISOString() }
  localStorage.setItem('school_demo_platform_settings_v1', JSON.stringify(updated))
  return updated
}

export const getAuditEvents = () => read('school_demo_audit_events_v1', [
  { id:'audit-001', category:'Authentication', action:'Demo platform initialized', actor:'System', details:'Local demo environment created', createdAt:new Date().toISOString() },
  { id:'audit-002', category:'Organizations', action:'Local data mode enabled', actor:'System', details:'Platform pages use browser storage', createdAt:new Date().toISOString() },
])
export const addAuditEvent = (event: any) => {
  const events = getAuditEvents()
  write('school_demo_audit_events_v1', [{ id:`audit-${Date.now()}`, createdAt:new Date().toISOString(), ...event }, ...events])
}
