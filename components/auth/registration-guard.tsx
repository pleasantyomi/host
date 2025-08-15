"use client"

import { useEffect, Suspense } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { useRegistrationCheck } from '@/lib/hooks/useRegistrationCheck'
import CarrrsLoader from '@/components/layout/loader'

interface RegistrationGuardProps {
  children: React.ReactNode
  requireHost?: boolean
  redirectPath?: string
  message?: string
}

function RegistrationGuardContent({ 
  children, 
  requireHost = false, 
  redirectPath = '/register',
  message = 'Please complete your registration to continue.'
}: RegistrationGuardProps) {
  const router = useRouter()
  const searchParams = useSearchParams()
  const { profile, loading, error, isRegistrationComplete, requiresRegistration } = useRegistrationCheck(requireHost)

  useEffect(() => {
    if (loading || !profile) return

    // Only redirect if we're not already on the redirect path to prevent loops
    if (window.location.pathname === redirectPath) return

    // If user needs to become a host but isn't one
    if (requiresRegistration) {
      const params = new URLSearchParams()
      params.set('error', 'You need to register as a host to access this feature.')
      router.push(`${redirectPath}?${params.toString()}`)
      return
    }

    // If user registration is incomplete
    if (!isRegistrationComplete) {
      const params = new URLSearchParams()
      params.set('error', message)
      router.push(`${redirectPath}?${params.toString()}`)
      return
    }
  }, [loading, profile, isRegistrationComplete, requiresRegistration, router, redirectPath, message])

  if (loading) {
    return <CarrrsLoader />
  }

  if (error) {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center">
        <div className="text-red-500">Error: {error}</div>
      </div>
    )
  }

  if (!profile || requiresRegistration || !isRegistrationComplete) {
    return <CarrrsLoader />
  }

  return <>{children}</>
}

export function RegistrationGuard(props: RegistrationGuardProps) {
  return (
    <Suspense fallback={<CarrrsLoader />}>
      <RegistrationGuardContent {...props} />
    </Suspense>
  )
}
