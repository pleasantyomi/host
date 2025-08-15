"use client"

import { HostNavigation } from "@/components/host/host-navigation"
import { AddListingForm } from "@/components/host/enhanced-add-listing-form"
import { RegistrationGuard } from "@/components/auth/registration-guard"
import { useRegistrationCheck } from "@/lib/hooks/useRegistrationCheck"

interface Profile {
  id: string
  listing_types: string[]
  full_name: string
  role: string
}

export default function AddListingPage() {
  const { profile } = useRegistrationCheck(true)

  return (
    <RegistrationGuard 
      requireHost={true}
      message="Please complete your host registration first to add listings."
    >
      <div className="min-h-screen bg-black">
        <HostNavigation />
        
        <div className="w-11/12 mx-auto px-4 py-8">
          {profile && profile.listing_types && (
            <AddListingForm profile={profile as Profile} />
          )}
        </div>
      </div>
    </RegistrationGuard>
  )
}
