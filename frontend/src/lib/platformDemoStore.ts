
export type DemoRequestStatus = 'PENDING' | 'APPROVED' | 'REJECTED';

export interface DemoInstitutionRequest {
  id: string;
  institutionName: string;
  institutionType?: string;
  contactPerson: string;
  email: string;
  phone?: string;
  address?: string;
  createdAt: string;
  reviewedAt?: string | null;
  status: DemoRequestStatus;
  rejectionReason?: string;
}

const KEY = 'school_demo_institution_requests_v1';

export function getInstitutionRequests(): DemoInstitutionRequest[] {
  try {
    return JSON.parse(localStorage.getItem(KEY) || '[]');
  } catch {
    return [];
  }
}

export function saveInstitutionRequests(items: DemoInstitutionRequest[]) {
  localStorage.setItem(KEY, JSON.stringify(items));
}

export function getDemoOrganizations() {
  return getInstitutionRequests()
    .filter(item => item.status === 'APPROVED')
    .map(item => ({
      id: item.id,
      name: item.institutionName,
      createdAt: item.createdAt,
      updatedAt: item.reviewedAt || item.createdAt,
      _count: { branches: 0 },
    }));
}
