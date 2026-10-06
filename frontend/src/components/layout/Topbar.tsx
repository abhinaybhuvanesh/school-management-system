import { useNavigate } from 'react-router-dom'
import Button from '../ui/Button'
import { useAuth } from '../../features/auth/useAuth'

export default function Topbar() {
  const { user, signOut } = useAuth()
  const navigate = useNavigate()

  const handleSignOut = () => {
    signOut()
    navigate('/login', { replace: true })
  }

  return (
    <header className="flex min-h-16 items-center justify-between border-b border-slate-200 bg-white px-5 sm:px-8">
      <p className="text-sm font-medium text-slate-500">
        Saanvika Software Solutions
      </p>

      <div className="flex items-center gap-4">
        <span className="hidden text-sm text-slate-700 sm:block">
          {user?.email}
        </span>

        <Button
          variant="secondary"
          onClick={handleSignOut}
        >
          Sign out
        </Button>
      </div>
    </header>
  )
}