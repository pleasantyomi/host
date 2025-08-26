"use client"

import type React from "react"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Checkbox } from "@/components/ui/checkbox"
import { Loader2, Car, CheckCircle, Home, Wrench } from "lucide-react"
import { toast } from "sonner"
import Image from "next/image"

interface Profile {
  id: string
  email: string
  full_name?: string
  phone?: string
}

interface HostRegistrationFormProps {
  profile: Profile | null
}

function SubmitButton({ pending }: { pending: boolean }) {
  return (
    <Button
      type="submit"
      disabled={pending}
      className="w-full bg-primary hover:bg-primary/90 text-primary-foreground rounded-full glow-on-hover"
    >
      {pending ? (
        <>
          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
          Becoming a Host...
        </>
      ) : (
        <>
          <Car className="mr-2 h-4 w-4" />
          Become a Host
        </>
      )}
    </Button>
  )
}

export function HostRegistrationForm({ profile }: HostRegistrationFormProps) {
  const router = useRouter()
  const [pending, setPending] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState(false)
  const [listingTypes, setListingTypes] = useState<string[]>([])

  const handleListingTypeChange = (type: string, checked: boolean) => {
    if (checked) {
      setListingTypes(prev => [...prev, type])
    } else {
      setListingTypes(prev => prev.filter(t => t !== type))
    }
  }

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setPending(true)
    setError(null)
    setSuccess(false)

    if (!e.currentTarget) {
      setError("Form submission error. Please try again.")
      setPending(false)
      return
    }

    const formData = new FormData(e.currentTarget)
    const full_name = formData.get("full_name") as string
    const phone = formData.get("phone") as string
    const business_name = formData.get("business_name") as string
    const description = formData.get("description") as string

    if (!full_name || !phone || !description) {
      toast.error("Missing required fields", {
        description: "Please fill in all required fields"
      })
      setError("Please fill in all required fields")
      setPending(false)
      return
    }

    if (listingTypes.length === 0) {
      toast.error("No listing type selected", {
        description: "Please select at least one listing type"
      })
      setError("Please select at least one listing type")
      setPending(false)
      return
    }

    try {
      const response = await fetch("/api/host/register", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ 
          full_name, 
          phone, 
          business_name, 
          description,
          listing_types: listingTypes
        }),
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || "Failed to register as host")
      }

      // Show success toast
      toast.success("Welcome to Carrrs! You're now a host.", {
        description: "You'll receive a welcome email shortly. Redirecting to your dashboard..."
      })

      setSuccess(true)
      setTimeout(() => {
        router.push("/")
      }, 2000)
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : "An unexpected error occurred"
      toast.error("Registration failed", {
        description: errorMessage
      })
      setError(errorMessage)
    } finally {
      setPending(false)
    }
  }

  return (
    <Card className="bg-card border-border">
      <CardHeader className="text-center">
          <Image
            src="/logo/carrs.png"
            alt="Logo"
            width="200"
            height="75"
            className="block mx-auto"
          />
        <CardTitle className="text-2xl">Join as a Host</CardTitle>
        <p className="text-muted-foreground">Share your cars and services to start earning with Carrrs</p>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-6">
          {error && (
            <div className="bg-destructive/10 border border-destructive/50 text-destructive px-4 py-3 rounded-lg">
              {error}
            </div>
          )}

          {success && (
            <div className="bg-green-500/10 border border-green-500/50 text-green-400 px-4 py-3 rounded-lg flex items-center">
              <CheckCircle className="h-5 w-5 mr-2" />
              Welcome to Carrrs! You're now a host. Redirecting...
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <Label htmlFor="full_name">Full Name *</Label>
              <Input
                id="full_name"
                name="full_name"
                defaultValue={profile?.full_name || ""}
                required
                className="bg-background border-border rounded-full"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="phone">Phone Number *</Label>
              <Input
                id="phone"
                name="phone"
                type="tel"
                defaultValue={profile?.phone || ""}
                required
                className="bg-background border-border rounded-full"
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="business_name">Business Name (Optional)</Label>
            <Input
              id="business_name"
              name="business_name"
              placeholder="Your business or company name"
              className="bg-background border-border rounded-full"
            />
          </div>

          <div className="space-y-4">
            <Label>What would you like to list? *</Label>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="flex items-center space-x-3 p-4 border border-border rounded-lg hover:border-primary/50 transition-colors">
                <Checkbox 
                  id="cars"
                  checked={listingTypes.includes('cars')}
                  onCheckedChange={(checked) => handleListingTypeChange('cars', checked as boolean)}
                />
                <div className="flex items-center space-x-2">
                  <Car className="h-5 w-5 text-primary" />
                  <div>
                    <Label htmlFor="cars" className="font-medium cursor-pointer">Cars</Label>
                    <p className="text-xs text-muted-foreground">Rent out your vehicles</p>
                  </div>
                </div>
              </div>

              <div className="flex items-center space-x-3 p-4 border border-border rounded-lg hover:border-primary/50 transition-colors">
                <Checkbox 
                  id="stays"
                  checked={listingTypes.includes('stays')}
                  onCheckedChange={(checked) => handleListingTypeChange('stays', checked as boolean)}
                />
                <div className="flex items-center space-x-2">
                  <Home className="h-5 w-5 text-primary" />
                  <div>
                    <Label htmlFor="stays" className="font-medium cursor-pointer">Stays</Label>
                    <p className="text-xs text-muted-foreground">Short-term rentals</p>
                  </div>
                </div>
              </div>

              <div className="flex items-center space-x-3 p-4 border border-border rounded-lg hover:border-primary/50 transition-colors">
                <Checkbox 
                  id="services"
                  checked={listingTypes.includes('services')}
                  onCheckedChange={(checked) => handleListingTypeChange('services', checked as boolean)}
                />
                <div className="flex items-center space-x-2">
                  <Wrench className="h-5 w-5 text-primary" />
                  <div>
                    <Label htmlFor="services" className="font-medium cursor-pointer">Services</Label>
                    <p className="text-xs text-muted-foreground">Professional services</p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="description">Tell us about yourself *</Label>
            <Textarea
              id="description"
              name="description"
              placeholder="Describe your experience, what you offer, and why customers should choose you..."
              required
              className="bg-background border-border min-h-[100px]"
            />
          </div>

          <div className="bg-blue-500/10 border border-blue-500/20 rounded-lg p-4">
            <h4 className="font-medium text-blue-400 mb-2">What happens next?</h4>
            <ul className="text-sm text-muted-foreground space-y-1">
              <li>• Your host application will be reviewed</li>
              <li>• You'll be able to create your first listing</li>
              <li>• Start earning from bookings immediately</li>
            </ul>
          </div>

          <SubmitButton pending={pending} />
        </form>
      </CardContent>
    </Card>
  )
}
