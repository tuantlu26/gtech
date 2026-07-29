import { createFileRoute } from '@tanstack/react-router'
import { LoginForm } from '@/components/LoginForm'
import { redirectIfAuthenticated } from '@/lib/auth-guards'

export const Route = createFileRoute('/login')({
  beforeLoad: () => {
    // If user is already authenticated, redirect to fleets
    redirectIfAuthenticated()
  },
  component: LoginPage,
})

function LoginPage() {
  return <LoginForm />
}
