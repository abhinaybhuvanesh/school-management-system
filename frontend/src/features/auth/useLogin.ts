
import { useMutation } from '@tanstack/react-query'
import { useNavigate } from 'react-router-dom'
import { login } from './authService'
import { useAuth } from './useAuth'
import { getRoleHome } from './roleRedirect'

export function useLogin() {
  const { signIn } = useAuth()
  const navigate = useNavigate()

  return useMutation({
    mutationFn: login,
    onSuccess: (data) => {
      signIn(data.token, data.user)
      navigate(getRoleHome(data.user.role), { replace: true })
    },
  })
}
