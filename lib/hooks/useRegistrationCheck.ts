import { useState, useEffect, useCallback } from 'react'
import { useRouter } from 'next/navigation'

interface Profile {
  id: string
  full_name?: string
  phone?: string
  role: string
  listing_types?: string[]
  created_at: string
  updated_at: string
}

interface RegistrationCheckResult {
  profile: Profile | null
  loading: boolean
  error: string | null
  isRegistrationComplete: boolean
  requiresRegistration: boolean
}

export function useRegistrationCheck(requireHost = false): RegistrationCheckResult {
  const [profile, setProfile] = useState<Profile | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const router = useRouter()

  const checkProfile = useCallback(async () => {
    try {
      const response = await fetch("/api/auth/profile")
      const data = await response.json()

      if (!response.ok) {
        if (response.status === 401) {
          // Only redirect to login if we're not already on an auth page
          if (!window.location.pathname.startsWith('/auth')) {
            router.push("/auth/login")
          }
          return
        }
        throw new Error(data.error || "Failed to fetch profile")
      }

      setProfile(data.profile)
    } catch (err) {
      setError(
        typeof err === "object" && err !== null && "message" in err
          ? (err as { message: string }).message
          : "An unexpected error occurred"
      )
    } finally {
      setLoading(false)
    }
  }, [router])

  useEffect(() => {
    checkProfile()
  }, [checkProfile])

  const isRegistrationComplete = profile ? 
    Boolean(
      profile.full_name && 
      profile.phone && 
      profile.role && 
      (profile.role !== 'host' || (profile.listing_types && profile.listing_types.length > 0))
    ) : false

  const requiresRegistration = requireHost && profile?.role !== 'host'

  return {
    profile,
    loading,
    error,
    isRegistrationComplete,
    requiresRegistration
  }
}
