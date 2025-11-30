import { useEffect } from 'react'
import { useSession } from 'next-auth/react'

export default function SessionSync() {
  const { data: session, status } = useSession()

  useEffect(() => {
    if (typeof window === 'undefined') return

    if (status === 'authenticated' && session?.user) {
      const token = session.accessToken || ''
      const user = {
        email: session.user.email || '',
        name: session.user.name || (session.user.email ? session.user.email.split('@')[0] : ''),
        role: 'user',
        permissions: [],
      }
      try {
        localStorage.setItem('token', token)
        localStorage.setItem('user', JSON.stringify(user))
        localStorage.setItem('userRole', user.role)
      } catch {}
    }

    if (status === 'unauthenticated') {
      try {
        localStorage.removeItem('token')
        localStorage.removeItem('user')
        localStorage.removeItem('userRole')
      } catch {}
    }
  }, [status, session])

  return null
}
