"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Checkbox } from "@/components/ui/checkbox"
import { Car, Home, Wrench, Upload, X, Loader2, CheckCircle, Plus, Trash2 } from "lucide-react"
import { CldUploadWidget } from "next-cloudinary"

interface Profile {
  id: string
  listing_types: string[]
  full_name: string
}

interface AddListingFormProps {
  profile: Profile
}

export function AddListingForm({ profile }: AddListingFormProps) {
  const router = useRouter()
  const [selectedType, setSelectedType] = useState(profile.listing_types[0] || "cars")
  const [accommodationType, setAccommodationType] = useState("apartment")
  const [images, setImages] = useState<string[]>([])
  const [features, setFeatures] = useState<string[]>([])
  const [pending, setPending] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState(false)
  const [submissionId, setSubmissionId] = useState<string | null>(null)
  const [roomTypes, setRoomTypes] = useState<Array<{
    id: string
    type: string
    quantity: number
    price: number
    description?: string
    images: string[]
  }>>([])

  const handleImageUpload = (result: any) => {
    if (result.event === "success") {
      setImages(prev => [...prev, result.info.secure_url].slice(0, 5))
    }
  }

  const removeImage = (index: number) => {
    setImages(prev => prev.filter((_, i) => i !== index))
  }

  const handleFeatureChange = (feature: string, checked: boolean) => {
    if (checked) {
      setFeatures(prev => [...prev, feature])
    } else {
      setFeatures(prev => prev.filter(f => f !== feature))
    }
  }

  // Auto-add first room type when switching to hotel
  useEffect(() => {
    if (selectedType === 'stays' && accommodationType === 'hotel' && roomTypes.length === 0) {
      addRoomType()
    }
  }, [accommodationType, selectedType])

  const addRoomType = () => {
    const newRoomType = {
      id: `room_${Date.now()}`,
      type: '',
      quantity: 1,
      price: 0,
      description: '',
      images: []
    }
    setRoomTypes(prev => [...prev, newRoomType])
  }

  const removeRoomType = (id: string) => {
    setRoomTypes(prev => prev.filter(room => room.id !== id))
  }

  const updateRoomType = (id: string, field: string, value: any) => {
    setRoomTypes(prev => prev.map(room => 
      room.id === id ? { ...room, [field]: value } : room
    ))
  }

  const handleRoomImageUpload = (roomId: string, result: any) => {
    if (result.event === "success") {
      setRoomTypes(prev => prev.map(room => 
        room.id === roomId 
          ? { ...room, images: [...room.images, result.info.secure_url].slice(0, 3) } // Limit 3 images per room type
          : room
      ))
    }
  }

  const removeRoomImage = (roomId: string, imageIndex: number) => {
    setRoomTypes(prev => prev.map(room => 
      room.id === roomId 
        ? { ...room, images: room.images.filter((_, i) => i !== imageIndex) }
        : room
    ))
  }

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    
    // Prevent double submission
    if (pending || submissionId) {
      console.log('Submission already in progress or completed:', { pending, submissionId })
      return
    }
    
    // Generate unique submission ID
    const currentSubmissionId = `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`
    setSubmissionId(currentSubmissionId)
    setPending(true)
    setError(null)

    console.log('Starting form submission with ID:', currentSubmissionId)

    const formData = new FormData(e.currentTarget)
    const data = Object.fromEntries(formData.entries())

    if (images.length === 0) {
      setError("Please upload at least one image")
      setPending(false)
      setSubmissionId(null)
      return
    }

    // Validate room types for hotels
    if (selectedType === 'stays' && accommodationType === 'hotel' && roomTypes.length === 0) {
      setError("Please add at least one room type for the hotel")
      setPending(false)
      setSubmissionId(null)
      return
    }

    // Validate room type data for hotels
    if (selectedType === 'stays' && accommodationType === 'hotel') {
      const invalidRoomType = roomTypes.find(room => 
        !room.type || room.quantity <= 0 || room.price <= 0 || room.images.length === 0
      )
      if (invalidRoomType) {
        setError("Please complete all room type information (type, quantity, price, and at least one image)")
        setPending(false)
        setSubmissionId(null)
        return
      }
    }

    try {
      // Handle driver checkbox for cars
      const withDriver = selectedType === 'cars' ? 
        (document.getElementById('with_driver') as HTMLInputElement)?.checked || false : 
        false

      // Handle amenities for stays
      const amenities = selectedType === 'stays' ? 
        (() => {
          try {
            const checkedAmenities = document.querySelectorAll('input[name="amenities"]:checked')
            return Array.from(checkedAmenities).map(checkbox => (checkbox as HTMLInputElement).value)
          } catch (error) {
            console.warn('Error getting amenities:', error)
            return []
          }
        })() : []

      const listingData = {
        ...data,
        type: selectedType,
        images,
        features: selectedType === 'cars' ? features : [],
        amenities: selectedType === 'stays' ? amenities : [],
        with_driver: withDriver, // Add driver option for cars
        accommodation_type: selectedType === 'stays' ? accommodationType : undefined,
        room_types: selectedType === 'stays' && accommodationType === 'hotel' ? roomTypes : undefined,
        submission_id: currentSubmissionId, // Add submission tracking
      }

      console.log('Submitting listing data:', listingData)

      const response = await fetch(`/api/host/listings`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(listingData),
      })

      if (!response.ok) {
        const errorData = await response.json()
        throw new Error(errorData.error || "Failed to create listing")
      }

      const result = await response.json()
      console.log('Listing created successfully:', result)

      setSuccess(true)
      
      // Disable form to prevent further submissions
      const formElement = e.currentTarget
      if (formElement) {
        const inputs = formElement.querySelectorAll('input, select, textarea, button')
        inputs.forEach(input => {
          (input as HTMLInputElement).disabled = true
        })
      }
      
      setTimeout(() => {
        router.push("/listings")
      }, 2000)
    } catch (err) {
      console.error('Form submission error:', err)
      setError(err instanceof Error ? err.message : "An error occurred")
      setPending(false)
      setSubmissionId(null) // Reset on error to allow retry
    }
  }

  const carFeatures = [
    "Air Conditioning", "GPS Navigation", "Bluetooth", "USB Charging",
    "Backup Camera", "Leather Seats", "Sunroof", "All-Wheel Drive",
    "Heated Seats", "Premium Sound", "Keyless Entry", "Auto Transmission"
  ]

  return (
    <div className="max-w-4xl mx-auto">
      <Card className="bg-card border-border">
        <CardHeader>
          <CardTitle className="text-2xl">Add New Listing</CardTitle>
          <p className="text-muted-foreground">
            Create a new listing to start earning with Carrrs
          </p>
        </CardHeader>
        <CardContent>
          <Tabs value={selectedType} onValueChange={setSelectedType}>
            <TabsList className="bg-secondary mb-8 grid w-full grid-cols-3">
              {profile.listing_types.includes('cars') && (
                <TabsTrigger value="cars" className="flex items-center">
                  <Car className="h-4 w-4 mr-2" />
                  Cars
                </TabsTrigger>
              )}
              {profile.listing_types.includes('stays') && (
                <TabsTrigger value="stays" className="flex items-center">
                  <Home className="h-4 w-4 mr-2" />
                  Stays
                </TabsTrigger>
              )}
              {profile.listing_types.includes('services') && (
                <TabsTrigger value="services" className="flex items-center">
                  <Wrench className="h-4 w-4 mr-2" />
                  Services
                </TabsTrigger>
              )}
            </TabsList>

            <form onSubmit={handleSubmit} className="space-y-6">
              {error && (
                <div className="bg-destructive/10 border border-destructive/50 text-destructive px-4 py-3 rounded-lg">
                  {error}
                </div>
              )}

              {success && (
                <div className="bg-green-500/10 border border-green-500/50 text-green-400 px-4 py-3 rounded-lg flex items-center">
                  <CheckCircle className="h-5 w-5 mr-2" />
                  Listing created successfully! Redirecting...
                </div>
              )}

              {/* Image Upload Section */}
              <div className="space-y-4">
                <Label>Images * (Max 5)</Label>
                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
                  {images.map((url, index) => (
                    <div key={index} className="relative group">
                      <img
                        src={url}
                        alt={`Upload ${index + 1}`}
                        className="w-full h-32 object-cover rounded-lg border border-border"
                      />
                      <button
                        type="button"
                        onClick={() => removeImage(index)}
                        className="absolute -top-2 -right-2 bg-destructive text-destructive-foreground rounded-full p-1 opacity-0 group-hover:opacity-100 transition-opacity"
                      >
                        <X className="h-4 w-4" />
                      </button>
                    </div>
                  ))}
                  {images.length < 5 && (
                    <CldUploadWidget
                      uploadPreset="carrrs_uploads"
                      onSuccess={handleImageUpload}
                    >
                      {({ open }) => (
                        <button
                          type="button"
                          onClick={() => open()}
                          className="w-full h-32 border-2 border-dashed border-border rounded-lg flex flex-col items-center justify-center hover:border-primary/50 transition-colors"
                        >
                          <Upload className="h-8 w-8 text-muted-foreground mb-2" />
                          <span className="text-sm text-muted-foreground">Upload Image</span>
                        </button>
                      )}
                    </CldUploadWidget>
                  )}
                </div>
              </div>

              {/* Car Listing Form */}
              {selectedType === 'cars' && (
                <TabsContent value="cars" className="space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-2">
                      <Label htmlFor="title">Car Title *</Label>
                      <Input
                        id="title"
                        name="title"
                        placeholder="e.g., 2020 Toyota Camry"
                        required
                        className="bg-background border-border rounded-full"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="price_per_day">Price per Day (₦) *</Label>
                      <Input
                        id="price_per_day"
                        name="price_per_day"
                        type="number"
                        placeholder="15000"
                        required
                        className="bg-background border-border rounded-full"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <div className="space-y-2">
                      <Label htmlFor="brand">Brand *</Label>
                      <Input
                        id="brand"
                        name="brand"
                        placeholder="Toyota"
                        required
                        className="bg-background border-border rounded-full"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="model">Model *</Label>
                      <Input
                        id="model"
                        name="model"
                        placeholder="Camry"
                        required
                        className="bg-background border-border rounded-full"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="year">Year *</Label>
                      <Input
                        id="year"
                        name="year"
                        type="number"
                        placeholder="2020"
                        required
                        className="bg-background border-border rounded-full"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <div className="space-y-2">
                      <Label htmlFor="seats">Number of Seats *</Label>
                      <Select name="seats" required>
                        <SelectTrigger className="bg-background border-border rounded-full">
                          <SelectValue placeholder="Select seats" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="2">2 Seats</SelectItem>
                          <SelectItem value="4">4 Seats</SelectItem>
                          <SelectItem value="5">5 Seats</SelectItem>
                          <SelectItem value="7">7 Seats</SelectItem>
                          <SelectItem value="8">8+ Seats</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="transmission">Transmission *</Label>
                      <Select name="transmission" required>
                        <SelectTrigger className="bg-background border-border rounded-full">
                          <SelectValue placeholder="Select transmission" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="automatic">Automatic</SelectItem>
                          <SelectItem value="manual">Manual</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="fuel_type">Fuel Type *</Label>
                      <Select name="fuel_type" required>
                        <SelectTrigger className="bg-background border-border rounded-full">
                          <SelectValue placeholder="Select fuel type" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="petrol">Petrol</SelectItem>
                          <SelectItem value="diesel">Diesel</SelectItem>
                          <SelectItem value="electric">Electric</SelectItem>
                          <SelectItem value="hybrid">Hybrid</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-2">
                      <Label htmlFor="location">Full Location/Address *</Label>
                      <Input
                        id="location"
                        name="location"
                        placeholder="e.g., Ikeja, Lagos, Nigeria"
                        required
                        className="bg-background border-border rounded-full"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="state">State *</Label>
                      <Input
                        id="state"
                        name="state"
                        placeholder="e.g., Lagos"
                        required
                        className="bg-background border-border rounded-full"
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label>Driver Options</Label>
                    <div className="flex items-center space-x-4 pt-2">
                      <div className="flex items-center space-x-2">
                        <Checkbox
                          id="with_driver"
                          name="with_driver"
                          onCheckedChange={(checked) => {
                            const checkbox = document.getElementById('with_driver') as HTMLInputElement
                            if (checkbox) checkbox.checked = checked as boolean
                          }}
                        />
                        <Label htmlFor="with_driver" className="text-sm cursor-pointer">
                          Car comes with driver
                        </Label>
                      </div>
                    </div>
                  </div>

                  <div className="space-y-4">
                    <Label>Features</Label>
                    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
                      {carFeatures.map((feature) => (
                        <div key={feature} className="flex items-center space-x-2">
                          <Checkbox
                            id={feature}
                            checked={features.includes(feature)}
                            onCheckedChange={(checked) => handleFeatureChange(feature, checked as boolean)}
                          />
                          <Label htmlFor={feature} className="text-sm cursor-pointer">
                            {feature}
                          </Label>
                        </div>
                      ))}
                    </div>
                  </div>
                </TabsContent>
              )}

              {/* Stay Listing Form */}
              {selectedType === 'stays' && (
                <TabsContent value="stays" className="space-y-6">
                  {/* Accommodation Type Selection */}
                  <div className="space-y-2">
                    <Label htmlFor="accommodation_type">Accommodation Type *</Label>
                    <Select 
                      name="accommodation_type" 
                      required 
                      value={accommodationType}
                      onValueChange={setAccommodationType}
                    >
                      <SelectTrigger className="bg-background border-border rounded-full">
                        <SelectValue placeholder="Select accommodation type" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="apartment">Apartment</SelectItem>
                        <SelectItem value="hotel">Hotel</SelectItem>
                        <SelectItem value="villa">Villa</SelectItem>
                        <SelectItem value="guest_house">Guest House</SelectItem>
                        <SelectItem value="hostel">Hostel</SelectItem>
                        <SelectItem value="resort">Resort</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  {/* Basic Information */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-2">
                      <Label htmlFor="title">
                        {accommodationType === 'hotel' ? 'Hotel Name *' : 'Property Title *'}
                      </Label>
                      <Input
                        id="title"
                        name="title"
                        placeholder={accommodationType === 'hotel' ? 
                          "e.g., Grand Lagos Hotel" : 
                          "e.g., Cozy 2BR Apartment in VI"
                        }
                        required
                        className="bg-background border-border rounded-full"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="price_per_night">Price per Night (₦) *</Label>
                      <Input
                        id="price_per_night"
                        name="price_per_night"
                        type="number"
                        placeholder="25000"
                        required
                        className="bg-background border-border rounded-full"
                      />
                    </div>
                  </div>

                  {/* Hotel-specific fields */}
                  {accommodationType === 'hotel' && (
                    <>
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                        <div className="space-y-2">
                          <Label htmlFor="star_rating">Star Rating</Label>
                          <Select name="star_rating">
                            <SelectTrigger className="bg-background border-border rounded-full">
                              <SelectValue placeholder="Select rating" />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="1">1 Star</SelectItem>
                              <SelectItem value="2">2 Stars</SelectItem>
                              <SelectItem value="3">3 Stars</SelectItem>
                              <SelectItem value="4">4 Stars</SelectItem>
                              <SelectItem value="5">5 Stars</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>
                        
                        {/* Room Types Manager for Hotels */}
                        <div className="col-span-2 space-y-4">
                          <div className="flex justify-between items-center">
                            <Label>Room Types & Pricing *</Label>
                            <Button
                              type="button"
                              variant="outline"
                              size="sm"
                              onClick={addRoomType}
                              className="rounded-full"
                            >
                              <Plus className="h-4 w-4 mr-2" />
                              Add Room Type
                            </Button>
                          </div>
                          
                          {roomTypes.length === 0 && (
                            <div className="text-center py-8 border-2 border-dashed border-border rounded-lg">
                              <p className="text-muted-foreground">No room types added yet</p>
                              <p className="text-sm text-muted-foreground mt-1">Click "Add Room Type" to start</p>
                            </div>
                          )}
                          
                          {roomTypes.map((roomType, index) => (
                            <Card key={roomType.id} className="bg-secondary/20">
                              <CardContent className="p-4">
                                <div className="flex justify-between items-start mb-4">
                                  <h4 className="font-medium">Room Type {index + 1}</h4>
                                  <Button
                                    type="button"
                                    variant="destructive"
                                    size="sm"
                                    onClick={() => removeRoomType(roomType.id)}
                                    className="rounded-full"
                                  >
                                    <Trash2 className="h-4 w-4" />
                                  </Button>
                                </div>
                                
                                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                  <div className="space-y-2">
                                    <Label>Room Type *</Label>
                                    <Select 
                                      value={roomType.type} 
                                      onValueChange={(value) => updateRoomType(roomType.id, 'type', value)}
                                    >
                                      <SelectTrigger className="bg-background border-border rounded-full">
                                        <SelectValue placeholder="Select room type" />
                                      </SelectTrigger>
                                      <SelectContent>
                                        <SelectItem value="standard">Standard Room</SelectItem>
                                        <SelectItem value="superior">Superior Room</SelectItem>
                                        <SelectItem value="deluxe">Deluxe Room</SelectItem>
                                        <SelectItem value="premium">Premium Room</SelectItem>
                                        <SelectItem value="luxury">Luxury Room</SelectItem>
                                        <SelectItem value="studio">Studio</SelectItem>
                                        <SelectItem value="junior_suite">Junior Suite</SelectItem>
                                        <SelectItem value="suite">Suite</SelectItem>
                                        <SelectItem value="executive_suite">Executive Suite</SelectItem>
                                        <SelectItem value="business_suite">Business Suite</SelectItem>
                                        <SelectItem value="business_executive">Business Executive</SelectItem>
                                        <SelectItem value="signature">Signature Room</SelectItem>
                                        <SelectItem value="platinum">Platinum Room</SelectItem>
                                        <SelectItem value="royal">Royal Suite</SelectItem>
                                        <SelectItem value="presidential">Presidential Suite</SelectItem>
                                        <SelectItem value="penthouse">Penthouse Suite</SelectItem>
                                        <SelectItem value="honeymoon_suite">Honeymoon Suite</SelectItem>
                                        <SelectItem value="family_room">Family Room</SelectItem>
                                        <SelectItem value="connecting_rooms">Connecting Rooms</SelectItem>
                                        <SelectItem value="accessible_room">Accessible Room</SelectItem>
                                        <SelectItem value="club_room">Club Room</SelectItem>
                                        <SelectItem value="cabana">Cabana</SelectItem>
                                        <SelectItem value="villa">Villa</SelectItem>
                                        <SelectItem value="cottage">Cottage</SelectItem>
                                        <SelectItem value="bungalow">Bungalow</SelectItem>
                                        <SelectItem value="loft">Loft</SelectItem>
                                        <SelectItem value="apartment">Hotel Apartment</SelectItem>
                                        <SelectItem value="residence">Hotel Residence</SelectItem>
                                        <SelectItem value="extended_stay">Extended Stay Room</SelectItem>
                                      </SelectContent>
                                    </Select>
                                  </div>
                                  
                                  <div className="space-y-2">
                                    <Label>Number of Rooms *</Label>
                                    <Input
                                      type="number"
                                      min="1"
                                      placeholder="5"
                                      value={roomType.quantity}
                                      onChange={(e) => updateRoomType(roomType.id, 'quantity', parseInt(e.target.value) || 1)}
                                      className="bg-background border-border rounded-full"
                                    />
                                  </div>
                                  
                                  <div className="space-y-2">
                                    <Label>Price per Night (₦) *</Label>
                                    <Input
                                      type="number"
                                      min="0"
                                      placeholder="25000"
                                      value={roomType.price}
                                      onChange={(e) => updateRoomType(roomType.id, 'price', parseInt(e.target.value) || 0)}
                                      className="bg-background border-border rounded-full"
                                    />
                                  </div>
                                </div>
                                
                                <div className="mt-4">
                                  <Label>Room Description (Optional)</Label>
                                  <Textarea
                                    placeholder="Describe this room type features, amenities, etc."
                                    value={roomType.description || ''}
                                    onChange={(e) => updateRoomType(roomType.id, 'description', e.target.value)}
                                    className="bg-background border-border rounded-lg mt-2"
                                    rows={2}
                                  />
                                </div>
                                
                                {/* Room Type Images */}
                                <div className="mt-4">
                                  <Label>Room Images (Up to 3)</Label>
                                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-2">
                                    {roomType.images.map((image, imgIndex) => (
                                      <div key={imgIndex} className="relative group">
                                        <img
                                          src={image}
                                          alt={`Room ${roomType.type} ${imgIndex + 1}`}
                                          className="w-full h-24 object-cover rounded-lg border border-border"
                                        />
                                        <Button
                                          type="button"
                                          variant="destructive"
                                          size="sm"
                                          className="absolute top-1 right-1 h-6 w-6 p-0 rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
                                          onClick={() => removeRoomImage(roomType.id, imgIndex)}
                                        >
                                          <X className="h-3 w-3" />
                                        </Button>
                                      </div>
                                    ))}
                                    
                                    {roomType.images.length < 3 && (
                                      <CldUploadWidget
                                        uploadPreset="carrrs_uploads"
                                        onSuccess={(result) => handleRoomImageUpload(roomType.id, result)}
                                      >
                                        {({ open }) => (
                                          <button
                                            type="button"
                                            onClick={() => open()}
                                            className="w-full h-24 border-2 border-dashed border-border rounded-lg flex flex-col items-center justify-center hover:border-primary transition-colors"
                                          >
                                            <Upload className="h-6 w-6 text-muted-foreground mb-1" />
                                            <span className="text-xs text-muted-foreground">Add Image</span>
                                          </button>
                                        )}
                                      </CldUploadWidget>
                                    )}
                                  </div>
                                </div>
                              </CardContent>
                            </Card>
                          ))}
                        </div>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div className="space-y-2">
                          <Label htmlFor="check_in_time">Check-in Time</Label>
                          <Input
                            id="check_in_time"
                            name="check_in_time"
                            type="time"
                            defaultValue="14:00"
                            className="bg-background border-border rounded-full"
                          />
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor="check_out_time">Check-out Time</Label>
                          <Input
                            id="check_out_time"
                            name="check_out_time"
                            type="time"
                            defaultValue="11:00"
                            className="bg-background border-border rounded-full"
                          />
                        </div>
                      </div>
                    </>
                  )}

                  {/* Common accommodation details */}
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    {accommodationType !== 'hotel' && (
                      <div className="space-y-2">
                        <Label htmlFor="bedrooms">Bedrooms *</Label>
                        <Select name="bedrooms" required>
                          <SelectTrigger className="bg-background border-border rounded-full">
                            <SelectValue placeholder="Select bedrooms" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="1">1 Bedroom</SelectItem>
                            <SelectItem value="2">2 Bedrooms</SelectItem>
                            <SelectItem value="3">3 Bedrooms</SelectItem>
                            <SelectItem value="4">4+ Bedrooms</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                    )}
                    <div className="space-y-2">
                      <Label htmlFor="bathrooms">Bathrooms *</Label>
                      <Select name="bathrooms" required>
                        <SelectTrigger className="bg-background border-border rounded-full">
                          <SelectValue placeholder="Select bathrooms" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="1">1 Bathroom</SelectItem>
                          <SelectItem value="2">2 Bathrooms</SelectItem>
                          <SelectItem value="3">3+ Bathrooms</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="max_guests">Max Guests *</Label>
                      <Select name="max_guests" required>
                        <SelectTrigger className="bg-background border-border rounded-full">
                          <SelectValue placeholder="Select max guests" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="1">1 Guest</SelectItem>
                          <SelectItem value="2">2 Guests</SelectItem>
                          <SelectItem value="4">4 Guests</SelectItem>
                          <SelectItem value="6">6 Guests</SelectItem>
                          <SelectItem value="8">8+ Guests</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    {accommodationType === 'hotel' && (
                      <div className="space-y-2">
                        <Label htmlFor="room_size_sqm">Room Size (sqm)</Label>
                        <Input
                          id="room_size_sqm"
                          name="room_size_sqm"
                          type="number"
                          placeholder="35"
                          className="bg-background border-border rounded-full"
                        />
                      </div>
                    )}
                  </div>

                  {/* Location fields for stays */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-2">
                      <Label htmlFor="location">Full Location/Address *</Label>
                      <Input
                        id="location"
                        name="location"
                        placeholder="e.g., Victoria Island, Lagos, Nigeria"
                        required
                        className="bg-background border-border rounded-full"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="state">State *</Label>
                      <Input
                        id="state"
                        name="state"
                        placeholder="e.g., Lagos"
                        required
                        className="bg-background border-border rounded-full"
                      />
                    </div>
                  </div>

                  {/* Amenities */}
                  <div className="space-y-4">
                    <Label>
                      {accommodationType === 'hotel' ? 'Hotel Amenities' : 'Property Features'}
                    </Label>
                    <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                      {accommodationType === 'hotel' ? [
                        'Swimming Pool', 'Gym/Fitness Center', 'Spa & Wellness', 'Restaurant', 
                        'Bar/Lounge', 'Room Service', 'Concierge', 'Business Center',
                        'Conference Rooms', 'Parking', 'Airport Shuttle', 'WiFi'
                      ] : [
                        'WiFi', 'Air Conditioning', 'Kitchen', 'Washing Machine',
                        'Parking', 'Balcony', 'Garden', 'Security',
                        'Generator', 'Swimming Pool', 'Gym Access', 'Pet Friendly'
                      ].map((amenity) => (
                        <div key={amenity} className="flex items-center space-x-2">
                          <Checkbox
                            id={`amenity_${amenity.toLowerCase().replace(/[^a-z0-9]/g, '_')}`}
                            name="amenities"
                            value={amenity}
                            onCheckedChange={(checked) => {
                              const checkbox = document.getElementById(`amenity_${amenity.toLowerCase().replace(/[^a-z0-9]/g, '_')}`) as HTMLInputElement
                              if (checkbox) checkbox.checked = checked as boolean
                            }}
                          />
                          <Label
                            htmlFor={`amenity_${amenity.toLowerCase().replace(/[^a-z0-9]/g, '_')}`}
                            className="text-sm font-normal cursor-pointer"
                          >
                            {amenity}
                          </Label>
                        </div>
                      ))}
                    </div>
                  </div>
                </TabsContent>
              )}

              {/* Service Listing Form */}
              {selectedType === 'services' && (
                <TabsContent value="services" className="space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-2">
                      <Label htmlFor="title">Service Title *</Label>
                      <Input
                        id="title"
                        name="title"
                        placeholder="e.g., Professional Car Detailing"
                        required
                        className="bg-background border-border rounded-full"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="price">Price (₦) *</Label>
                      <Input
                        id="price"
                        name="price"
                        type="number"
                        placeholder="15000"
                        required
                        className="bg-background border-border rounded-full"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-2">
                      <Label htmlFor="category">Category *</Label>
                      <Select name="category" required>
                        <SelectTrigger className="bg-background border-border rounded-full">
                          <SelectValue placeholder="Select category" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="automotive">Automotive</SelectItem>
                          <SelectItem value="cleaning">Cleaning</SelectItem>
                          <SelectItem value="maintenance">Maintenance</SelectItem>
                          <SelectItem value="transport">Transport</SelectItem>
                          <SelectItem value="other">Other</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="duration">Duration (hours) *</Label>
                      <Input
                        id="duration"
                        name="duration"
                        type="number"
                        step="0.5"
                        placeholder="2"
                        required
                        className="bg-background border-border rounded-full"
                      />
                    </div>
                  </div>

                  {/* Location fields for services */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-2">
                      <Label htmlFor="location">Full Location/Address *</Label>
                      <Input
                        id="location"
                        name="location"
                        placeholder="e.g., Ikeja, Lagos, Nigeria"
                        required
                        className="bg-background border-border rounded-full"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="state">State *</Label>
                      <Input
                        id="state"
                        name="state"
                        placeholder="e.g., Lagos"
                        required
                        className="bg-background border-border rounded-full"
                      />
                    </div>
                  </div>
                </TabsContent>
              )}

              {/* Common Fields */}
              <div className="space-y-2">
                <Label htmlFor="description">Description *</Label>
                <Textarea
                  id="description"
                  name="description"
                  placeholder="Describe your listing in detail..."
                  required
                  className="bg-background border-border min-h-[120px]"
                />
              </div>

              <Button
                type="submit"
                disabled={pending}
                className="w-full bg-primary hover:bg-primary/90 text-primary-foreground rounded-full"
                size="lg"
              >
                {pending ? (
                  <>
                    <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                    Creating Listing...
                  </>
                ) : (
                  "Create Listing"
                )}
              </Button>
            </form>
          </Tabs>
        </CardContent>
      </Card>
    </div>
  )
}
