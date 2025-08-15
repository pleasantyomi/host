"use client"

import { useState, useEffect } from "react"
import { HostNavigation } from "@/components/host/host-navigation"
import { HostOverview } from "@/components/host/host-overview"
import { EarningsCard } from "@/components/host/earnings-card"
import { RecentBookings } from "@/components/host/recent-bookings"
import { ListingsOverview } from "@/components/host/listings-overview"
import { RegistrationGuard } from "@/components/auth/registration-guard"
import { IncompleteRegistrationBanner } from "@/components/auth/incomplete-registration-banner"
import { useRegistrationCheck } from "@/lib/hooks/useRegistrationCheck"
import CarrrsLoader from "@/components/layout/loader"

type HostDashboardData = {
  stats: {
    totalListings: number
    totalBookings: number
  }
  recentBookings: any[]
  listings: {
    cars: any[]
    services: any[]
    stays: any[]
  }
}

export default function HostDashboardPage() {
  const [data, setData] = useState<HostDashboardData | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const { profile, isRegistrationComplete, loading: authLoading } = useRegistrationCheck(false) // Changed to false

  useEffect(() => {
    const fetchHostData = async () => {
      try {
        const response = await fetch("/api/host/overview")
        const result = await response.json()

        if (!response.ok) {
          // Don't throw error if user is not a complete host yet
          if (response.status === 403) {
            setData(null)
            return
          }
          throw new Error(result.error || "Failed to fetch host data")
        }

        setData(result)
      } catch (err) {
        setError(
          typeof err === "object" && err !== null && "message" in err
            ? String((err as { message?: unknown }).message)
            : "An unknown error occurred"
        )
      } finally {
        setLoading(false)
      }
    }

    if (profile) {
      if (profile.role === 'host' && isRegistrationComplete) {
        fetchHostData()
      } else {
        setLoading(false)
      }
    }
  }, [profile, isRegistrationComplete])

  // Show loader while checking authentication
  if (authLoading) {
    return <CarrrsLoader />
  }

  // Redirect to login if not authenticated
  if (!profile) {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center">
        <div className="text-center">
          <p className="mb-4">Please log in to access the dashboard</p>
          <a href="/auth/login" className="text-blue-400 hover:underline">Go to Login</a>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-black">
      <HostNavigation />

      <div className="w-11/12 mx-auto px-4 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold mb-2">Host Dashboard</h1>
          <p className="text-muted-foreground">Manage your listings and track your earnings</p>
        </div>

        {/* Show banner if user needs to become a host or complete registration */}
        {profile.role !== 'host' && (
          <IncompleteRegistrationBanner 
            show={true}
            message="Register as a host to start earning with your cars and services"
            redirectPath="/register"
          />
        )}

        {profile.role === 'host' && !isRegistrationComplete && (
          <IncompleteRegistrationBanner 
            show={true}
            message="Complete your host registration to unlock all dashboard features"
            redirectPath="/register"
          />
        )}

        {loading && <CarrrsLoader />}
        
        {error && (
          <div className="text-red-500 text-center py-8">Error: {error}</div>
        )}

        {/* Show limited content if not a complete host */}
        {(!data && profile.role !== 'host') && (
          <div className="text-center py-12">
            <h2 className="text-xl font-semibold mb-4">Welcome to Carrrs!</h2>
            <p className="text-muted-foreground mb-6">Register as a host to start managing your listings and earnings.</p>
          </div>
        )}

        {(!data && profile.role === 'host' && !isRegistrationComplete) && (
          <div className="text-center py-12">
            <h2 className="text-xl font-semibold mb-4">Almost there!</h2>
            <p className="text-muted-foreground mb-6">Complete your host registration to access your dashboard.</p>
          </div>
        )}

        {data && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Main Content */}
            <div className="lg:col-span-2 space-y-8">
              <HostOverview totalListings={data.stats.totalListings} totalBookings={data.stats.totalBookings} />
              <RecentBookings bookings={data.recentBookings || []} />
            </div>

            {/* Sidebar */}
            <div className="space-y-6">
              <EarningsCard bookings={data.recentBookings || []} />
              <ListingsOverview
                cars={data.listings.cars || []}
                services={data.listings.services || []}
                stays={data.listings.stays || []}
              />
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
