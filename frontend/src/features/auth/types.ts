export type Role =
  | 'SUPER_ADMIN'
  | 'BRANCH_ADMIN'
  | 'TEACHER'
  | 'STUDENT'
  | 'PARENT'

export interface User {
  id: string
  email: string
  role: Role
}

export interface LoginResponse {
  token: string
  user: User
}