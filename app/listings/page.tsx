"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { HostNavigation } from "@/components/host/host-navigation"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Car, Home, Wrench, Plus, Edit, Eye, Trash2, MapPin, Calendar } from "lucide-react"
import CarrrsLoader from "@/components/layout/loader"
import Link from "next/link"

interface Listing {
  id: string
  title: string
  description: string
  location: string
  images: string[]
  status: string
  type: string
  created_at: string
  // Type-specific fields
  price_per_day?: number
  price_per_night?: number
  price?: number
  brand?: string
  model?: string
  year?: number
  bedrooms?: number
  bathrooms?: number
  category?: string
}

interface Profile {
  listing_types: string[]
}

export default function HostListingsPage() {
  const [listings, setListings] = useState<Listing[]>([])
  const [profile, setProfile] = useState<Profile | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [selectedType, setSelectedType] = useState<string>("all")
  const router = useRouter()

  useEffect(() => {
    const fetchData = async () => {
      try {
        // Fetch profile to get listing types
        const profileResponse = await fetch("/api/auth/profile")
        const profileResult = await profileResponse.json()

        if (!profileResponse.ok) {
          if (profileResponse.status === 401) {
            router.push("/auth/login")
            return
          }
          throw new Error(profileResult.error || "Failed to fetch profile")
        }

        if (profileResult.profile.role !== "host") {
          router.push("/register")
          return
        }

        setProfile(profileResult.profile)

        // Fetch listings
        const listingsResponse = await fetch("/api/host/listings")
        const listingsResult = await listingsResponse.json()

        if (!listingsResponse.ok) {
          throw new Error(listingsResult.error || "Failed to fetch listings")
        }

        // Deduplicate listings by creating a Map with unique keys
        const uniqueListings = Array.from(
          new Map(
            (listingsResult.listings || []).map((listing: Listing) => 
              [`${listing.type}-${listing.id}`, listing]
            )
          ).values()
        ) as Listing[]

        setListings(uniqueListings)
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

    fetchData()
  }, [router])

  const handleDelete = async (listingId: string, type: string) => {
    if (!confirm("Are you sure you want to delete this listing?")) return

    try {
      const response = await fetch(`/api/host/listings/${listingId}?type=${type}`, {
        method: "DELETE",
      })

      if (response.ok) {
        setListings(prev => prev.filter(listing => listing.id !== listingId))
      } else {
        const result = await response.json()
        alert(result.error || "Failed to delete listing")
      }
    } catch (error) {
      alert("Failed to delete listing")
    }
  }

  const filteredListings = selectedType === "all" 
    ? listings 
    : listings.filter(listing => listing.type === selectedType)

  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'cars': return <Car className="h-4 w-4" />
      case 'stays': return <Home className="h-4 w-4" />
      case 'services': return <Wrench className="h-4 w-4" />
      default: return null
    }
  }

  const getPrice = (listing: Listing) => {
    if (listing.price_per_day) return `₦${listing.price_per_day.toLocaleString()}/day`
    if (listing.price_per_night) return `₦${listing.price_per_night.toLocaleString()}/night`
    if (listing.price) return `₦${listing.price.toLocaleString()}`
    return "Price not set"
  }

  const getTypeDetails = (listing: Listing) => {
    switch (listing.type) {
      case 'cars':
        return `${listing.year} ${listing.brand} ${listing.model}`
      case 'stays':
        return `${listing.bedrooms}BR, ${listing.bathrooms}BA`
      case 'services':
        return listing.category
      default:
        return ""
    }
  }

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
      <HostNavigation />
      
      <div className="w-11/12 mx-auto px-4 py-8">
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-3xl font-bold mb-2">My Listings</h1>
            <p className="text-muted-foreground">
              Manage your {listings.length} listing{listings.length !== 1 ? 's' : ''}
            </p>
          </div>
          <Link href="/add-listing">
            <Button className="bg-primary hover:bg-primary/90 text-primary-foreground rounded-full">
              <Plus className="h-4 w-4 mr-2" />
              Add Listing
            </Button>
          </Link>
        </div>

        <Tabs value={selectedType} onValueChange={setSelectedType} className="mb-6">
          <TabsList className="bg-secondary">
            <TabsTrigger value="all">All Listings</TabsTrigger>
            {profile?.listing_types?.includes('cars') && (
              <TabsTrigger value="cars" className="flex items-center">
                <Car className="h-4 w-4 mr-2" />
                Cars
              </TabsTrigger>
            )}
            {profile?.listing_types?.includes('stays') && (
              <TabsTrigger value="stays" className="flex items-center">
                <Home className="h-4 w-4 mr-2" />
                Stays
              </TabsTrigger>
            )}
            {profile?.listing_types?.includes('services') && (
              <TabsTrigger value="services" className="flex items-center">
                <Wrench className="h-4 w-4 mr-2" />
                Services
              </TabsTrigger>
            )}
          </TabsList>
        </Tabs>

        {filteredListings.length === 0 ? (
          <Card className="bg-card border-border">
            <CardContent className="flex flex-col items-center justify-center py-12">
              <div className="text-muted-foreground mb-4">
                {selectedType === "all" ? "No listings yet" : `No ${selectedType} listings yet`}
              </div>
              <Link href="/add-listing">
                <Button className="bg-primary hover:bg-primary/90 text-primary-foreground rounded-full">
                  <Plus className="h-4 w-4 mr-2" />
                  Create Your First Listing
                </Button>
              </Link>
            </CardContent>
          </Card>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredListings.map((listing) => (
              <Card key={`${listing.type}-${listing.id}`} className="bg-card border-border overflow-hidden">
                <div className="relative">
                  {listing.images?.[0] ? (
                    <img
                      src={listing.images[0]}
                      alt={listing.title}
                      className="w-full h-48 object-cover"
                    />
                  ) : (
                    <div className="w-full h-48 bg-muted flex items-center justify-center">
                      {getTypeIcon(listing.type)}
                    </div>
                  )}
                  <Badge 
                    className="absolute top-3 left-3 bg-black/80 text-white"
                    variant="secondary"
                  >
                    {listing.type}
                  </Badge>
                  <Badge 
                    className={`absolute top-3 right-3 ${
                      listing.status === 'active' 
                        ? 'bg-green-500/80 text-white' 
                        : 'bg-gray-500/80 text-white'
                    }`}
                    variant="secondary"
                  >
                    {listing.status}
                  </Badge>
                </div>
                
                <CardContent className="p-4">
                  <h3 className="font-semibold text-lg mb-2 line-clamp-1">
                    {listing.title}
                  </h3>
                  
                  <div className="text-sm text-muted-foreground mb-2">
                    {getTypeDetails(listing)}
                  </div>

                  <div className="flex items-center text-sm text-muted-foreground mb-3">
                    <MapPin className="h-4 w-4 mr-1" />
                    <span className="line-clamp-1">{listing.location}</span>
                  </div>

                  <div className="flex items-center text-sm text-muted-foreground mb-4">
                    <Calendar className="h-4 w-4 mr-1" />
                    <span>Created {new Date(listing.created_at).toLocaleDateString()}</span>
                  </div>

                  <div className="font-semibold text-lg text-primary mb-4">
                    {getPrice(listing)}
                  </div>

                  <div className="flex gap-2">
                    <Button 
                      variant="outline" 
                      size="sm" 
                      className="flex-1 rounded-full"
                      onClick={() => router.push(`/${listing.type}/${listing.id}`)}
                    >
                      <Eye className="h-4 w-4 mr-1" />
                      View
                    </Button>
                    <Button 
                      variant="outline" 
                      size="sm" 
                      className="flex-1 rounded-full"
                      onClick={() => router.push(`/host/listings/${listing.id}/edit`)}
                    >
                      <Edit className="h-4 w-4 mr-1" />
                      Edit
                    </Button>
                    <Button 
                      variant="destructive" 
                      size="sm" 
                      className="rounded-full"
                      onClick={() => handleDelete(listing.id, listing.type)}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
