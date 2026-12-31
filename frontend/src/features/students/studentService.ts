import type { Student } from '../../types/student'
import type { StudentFormData } from '../../components/students/AddStudentForm'
import {
  readCollection, writeCollection, makeId,
  DEMO_BRANCH_ID, DEMO_ACADEMIC_YEAR_ID, STUDENTS_KEY,
} from '../../lib/localDemoStore'

interface StudentsResponse {
  success: boolean
  data: Student[]
  pagination: {
    page: number
    limit: number
    total: number
    totalPages: number
  }
}

const seedStudents: Student[] = [
  ['Aarav', 'Sharma', 'ADM-2026-001', '5', 'A', '9876543210'],
  ['Ananya', 'Reddy', 'ADM-2026-002', '6', 'B', '9876543211'],
  ['Vihaan', 'Kumar', 'ADM-2026-003', '4', 'A', '9876543212'],
  ['Diya', 'Patel', 'ADM-2026-004', '7', 'A', '9876543213'],
  ['Arjun', 'Rao', 'ADM-2026-005', '8', 'B', '9876543214'],
  ['Ishita', 'Verma', 'ADM-2026-006', '3', 'A', '9876543215'],
  ['Advait', 'Reddy', 'ADM-2026-007', '9', 'B', '9876543216'],
  ['Saanvi', 'Nair', 'ADM-2026-008', '2', 'A', '9876543217'],
  ['Reyansh', 'Gupta', 'ADM-2026-009', '10', 'A', '9876543218'],
  ['Myra', 'Iyer', 'ADM-2026-010', '1', 'B', '9876543219'],
  ['Kabir', 'Singh', 'ADM-2026-011', '5', 'B', '9876543220'],
  ['Aadhya', 'Das', 'ADM-2026-012', '6', 'A', '9876543221'],
].map(([firstName, lastName, admissionNumber, className, section, phone], index) => ({
  id: `demo-student-${index + 1}`,
  firstName,
  lastName,
  admissionNumber,
  className,
  section,
  status: index === 10 ? 'INACTIVE' : 'ACTIVE',
  branchId: DEMO_BRANCH_ID,
  academicYearId: DEMO_ACADEMIC_YEAR_ID,
  admissionDate: '2026-06-01',
  gender: index % 2 === 0 ? 'Male' : 'Female',
  guardians: [{
    name: `${lastName} Parent`,
    relationship: 'Parent',
    phone,
  }],
}))

function allStudents(): Student[] {
  return readCollection(STUDENTS_KEY, seedStudents)
}

export async function getStudents(): Promise<StudentsResponse> {
  const data = allStudents()
  return {
    success: true,
    data,
    pagination: {
      page: 1,
      limit: data.length,
      total: data.length,
      totalPages: 1,
    },
  }
}

export async function createStudent(input: StudentFormData): Promise<Student> {
  const students = allStudents()
  const student = {
    ...input,
    id: makeId(),
    admissionNumber: `ADM-${new Date().getFullYear()}-${String(students.length + 1).padStart(3, '0')}`,
    branchId: DEMO_BRANCH_ID,
    academicYearId: DEMO_ACADEMIC_YEAR_ID,
  } as Student

  students.unshift(student)
  writeCollection(STUDENTS_KEY, students)
  return student
}

export async function updateStudent(
  studentId: string,
  input: Partial<StudentFormData>,
): Promise<Student> {
  const students = allStudents()
  const index = students.findIndex(student => student.id === studentId)
  if (index === -1) throw new Error('Student not found')

  students[index] = { ...students[index], ...input }
  writeCollection(STUDENTS_KEY, students)
  return students[index]
}

export async function deactivateStudent(studentId: string): Promise<Student> {
  return updateStudent(studentId, { status: 'INACTIVE' })
}

export async function activateStudent(studentId: string): Promise<Student> {
  return updateStudent(studentId, { status: 'ACTIVE' })
}
