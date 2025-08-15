"use client"

import type React from "react"

import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Car, Briefcase, Star, Upload } from "lucide-react"

export function AddListingForm() {
  const [selectedType, setSelectedType] = useState("car")
  const [images, setImages] = useState<File[]>([])

  const handleImageUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(event.target.files || [])
    setImages((prev) => [...prev, ...files].slice(0, 5)) // Max 5 images
  }

  return (
    <div className="max-w-4xl mx-auto">
      <Tabs value={selectedType} onValueChange={setSelectedType}>
        <TabsList className="bg-secondary mb-8">
          <TabsTrigger value="car" className="flex items-center">
            <Car className="h-4 w-4 mr-2" />
            Car
          </TabsTrigger>
          <TabsTrigger value="service" className="flex items-center">
            <Briefcase className="h-4 w-4 mr-2" />
            Service
          </TabsTrigger>
          <TabsTrigger value="experience" className="flex items-center">
            <Star className="h-4 w-4 mr-2" />
            Experience
          </TabsTrigger>
        </TabsList>

        <TabsContent value="car">
          <Card className="bg-card border-border">
            <CardHeader>
              <CardTitle>Add New Car</CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <Label htmlFor="car_title">Car Title *</Label>
                  <Input
                    id="car_title"
                    name="title"
                    placeholder="e.g., Tesla Model 3"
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
                    placeholder="85000"
                    required
                    className="bg-background border-border rounded-full"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="brand">Brand *</Label>
                  <Input
                    id="brand"
                    name="brand"
                    placeholder="Tesla"
                    required
                    className="bg-background border-border rounded-full"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="model">Model *</Label>
                  <Input
                    id="model"
                    name="model"
                    placeholder="Model 3"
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
                    placeholder="2023"
                    required
                    className="bg-background border-border rounded-full"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="seats">Number of Seats *</Label>
                  <Select name="seats">
                    <SelectTrigger className="bg-background border-border rounded-full">
                      <SelectValue placeholder="Select seats" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="2">2 seats</SelectItem>
                      <SelectItem value="4">4 seats</SelectItem>
                      <SelectItem value="5">5 seats</SelectItem>
                      <SelectItem value="7">7 seats</SelectItem>
                      <SelectItem value="8">8+ seats</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="transmission">Transmission *</Label>
                  <Select name="transmission">
                    <SelectTrigger className="bg-background border-border rounded-full">
                      <SelectValue placeholder="Select transmission" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="manual">Manual</SelectItem>
                      <SelectItem value="automatic">Automatic</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="fuel_type">Fuel Type *</Label>
                  <Select name="fuel_type">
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

              <div className="space-y-2">
                <Label htmlFor="location">Location *</Label>
                <Input
                  id="location"
                  name="location"
                  placeholder="Lagos Island"
                  required
                  className="bg-background border-border rounded-full"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="description">Description *</Label>
                <Textarea
                  id="description"
                  name="description"
                  placeholder="Describe your car, its features, and what makes it special..."
                  required
                  className="bg-background border-border min-h-[100px]"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="images">Images (Max 5) *</Label>
                <Input
                  id="images"
                  type="file"
                  multiple
                  accept="image/*"
                  onChange={handleImageUpload}
                  className="bg-background border-border"
                />
                {images.length > 0 && (
                  <p className="text-sm text-muted-foreground">{images.length} image(s) selected</p>
                )}
              </div>

              <Button className="w-full bg-primary hover:bg-primary/90 rounded-full">
                <Upload className="h-4 w-4 mr-2" />
                Create Car Listing
              </Button>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="service">
          <Card className="bg-card border-border">
            <CardHeader>
              <CardTitle>Add New Service</CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <Label htmlFor="service_title">Service Title *</Label>
                  <Input
                    id="service_title"
                    name="title"
                    placeholder="e.g., Hotel Booking"
                    required
                    className="bg-background border-border rounded-full"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="service_price">Price (₦) *</Label>
                  <Input
                    id="service_price"
                    name="price"
                    type="number"
                    placeholder="15000"
                    required
                    className="bg-background border-border rounded-full"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="service_type">Service Type *</Label>
                  <Select name="service_type">
                    <SelectTrigger className="bg-background border-border rounded-full">
                      <SelectValue placeholder="Select service type" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="hotel">Hotel Booking</SelectItem>
                      <SelectItem value="catering">Catering Services</SelectItem>
                      <SelectItem value="souvenirs">Souvenirs</SelectItem>
                      <SelectItem value="tent_decorations">Tent Decorations</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="service_location">Location *</Label>
                  <Input
                    id="service_location"
                    name="location"
                    placeholder="Lagos"
                    required
                    className="bg-background border-border rounded-full"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="service_description">Description *</Label>
                <Textarea
                  id="service_description"
                  name="description"
                  placeholder="Describe your service, what's included, and what makes it special..."
                  required
                  className="bg-background border-border min-h-[100px]"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="service_images">Images (Max 5) *</Label>
                <Input
                  id="service_images"
                  type="file"
                  multiple
                  accept="image/*"
                  onChange={handleImageUpload}
                  className="bg-background border-border"
                />
              </div>

              <Button className="w-full bg-primary hover:bg-primary/90 rounded-full">
                <Upload className="h-4 w-4 mr-2" />
                Create Service Listing
              </Button>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="experience">
          <Card className="bg-card border-border">
            <CardHeader>
              <CardTitle>Add New Experience</CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <Label htmlFor="experience_title">Experience Title *</Label>
                  <Input
                    id="experience_title"
                    name="title"
                    placeholder="e.g., Lagos Island Tour + Lunch"
                    required
                    className="bg-background border-border rounded-full"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="total_price">Total Price (₦) *</Label>
                  <Input
                    id="total_price"
                    name="total_price"
                    type="number"
                    placeholder="250000"
                    required
                    className="bg-background border-border rounded-full"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="duration_hours">Duration (Hours) *</Label>
                  <Input
                    id="duration_hours"
                    name="duration_hours"
                    type="number"
                    placeholder="6"
                    required
                    className="bg-background border-border rounded-full"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="max_participants">Max Participants *</Label>
                  <Input
                    id="max_participants"
                    name="max_participants"
                    type="number"
                    placeholder="4"
                    required
                    className="bg-background border-border rounded-full"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="experience_location">Location *</Label>
                <Input
                  id="experience_location"
                  name="location"
                  placeholder="Lagos Island"
                  required
                  className="bg-background border-border rounded-full"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="experience_description">Description *</Label>
                <Textarea
                  id="experience_description"
                  name="description"
                  placeholder="Describe your experience package, what's included, and what makes it special..."
                  required
                  className="bg-background border-border min-h-[100px]"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="experience_images">Images (Max 5) *</Label>
                <Input
                  id="experience_images"
                  type="file"
                  multiple
                  accept="image/*"
                  onChange={handleImageUpload}
                  className="bg-background border-border"
                />
              </div>

              <Button className="w-full bg-primary hover:bg-primary/90 rounded-full">
                <Upload className="h-4 w-4 mr-2" />
                Create Experience Listing
              </Button>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}
