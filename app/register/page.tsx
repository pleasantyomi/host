"use client"

import { useState, useEffect, Suspense } from "react"
import { useRouter, useSearchParams } from "next/navigation"
import { HostRegistrationForm } from "@/components/host/host-registration-form"
import CarrrsLoader from "@/components/layout/loader"

interface Profile {
  id: string
  email: string
  full_name?: string
  phone?: string
  role: string
  listing_types?: string[]
}

function HostRegisterContent() {
  const [profile, setProfile] = useState<Profile | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const router = useRouter()
  const searchParams = useSearchParams()
  const errorMessage = searchParams.get('error')

  useEffect(() => {
    const checkAuth = async () => {
      try {
        const response = await fetch("/api/auth/profile")
        const data = await response.json()

        if (!response.ok) {
          if (response.status === 401) {
            router.push("/auth/login")
            return
          }
          throw new Error(data.error || "Failed to fetch profile")
        }

        const profile = data.profile
        
        // Check if user is a host with complete registration
        if (profile?.role === "host") {
          const isRegistrationComplete = Boolean(
            profile.full_name &&
            profile.phone &&
            profile.listing_types &&
            profile.listing_types.length > 0
          )
          
          // Only redirect if registration is complete
          if (isRegistrationComplete) {
            router.push("/")
            return
          }
        }

        setProfile(profile)
      } catch (err) {
        setError(
          typeof err === "object" && err !== null && "message" in err
            ? (err as { message: string }).message
            : "An unexpected error occurred"
        )
      } finally {
        setLoading(false)
      }
    }

    checkAuth()
  }, [router])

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

  return (
    <div className="min-h-screen bg-black">
      <div className="container mx-auto px-4 py-8">
        <div className="max-w-2xl mx-auto">
          <div className="text-center mb-8">
            {profile?.role === "host" ? (
              <>
                <h1 className="text-3xl font-bold mb-2">Complete Your Host Registration</h1>
                <p className="text-muted-foreground">
                  Finish setting up your host profile to start managing your listings
                </p>
              </>
            ) : (
              <>
                <h1 className="text-3xl font-bold mb-2">Become a Host</h1>
                <p className="text-muted-foreground">
                  Start earning by sharing your cars and services with the Carrrs community
                </p>
              </>
            )}
          </div>

          {errorMessage && (
            <div className="mb-6 p-4 bg-red-500/10 border border-red-500/20 rounded-lg">
              <p className="text-red-400 text-sm">{errorMessage}</p>
            </div>
          )}

          <HostRegistrationForm profile={profile} />
        </div>
      </div>
    </div>
  )
}

export default function HostRegisterPage() {
  return (
    <Suspense fallback={<CarrrsLoader />}>
      <HostRegisterContent />
    </Suspense>
  )
}
