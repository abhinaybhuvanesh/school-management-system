
import { api } from '../../lib/axios'
import type { Student } from '../../types/student'
import type { StudentFormData } from '../../components/students/AddStudentForm'

interface StudentResponse {
  success: boolean
  data: Student
}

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

export async function createStudent(
  student: StudentFormData,
): Promise<Student> {
  const response = await api.post<StudentResponse>(
    '/students',
    student,
  )

  return response.data.data
}

export async function getStudents(): Promise<StudentsResponse> {
  const response = await api.get<StudentsResponse>('/students')

  return response.data
}

export async function updateStudent(
  studentId: string,
  student: Partial<StudentFormData>,
): Promise<Student> {
  const response = await api.put<StudentResponse>(
    `/students/${studentId}`,
    student,
  )

  return response.data.data
}
export async function deactivateStudent(
  studentId: string,
): Promise<Student> {
  const response = await api.delete<StudentResponse>(
    `/students/${studentId}`,
  )

  return response.data.data
}

export async function activateStudent(
  studentId: string,
): Promise<Student> {
  return updateStudent(studentId, { status: 'ACTIVE' })
}
