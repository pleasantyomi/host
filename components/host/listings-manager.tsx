"use client"

import { useState } from "react"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Car, Briefcase, Star, Plus, Edit, Eye, MoreHorizontal } from "lucide-react"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import Link from "next/link"

interface ListingsManagerProps {
  cars: any[]
  services: any[]
  stays: any[]
}

export function ListingsManager({ cars, services, stays }: ListingsManagerProps) {
  const [selectedTab, setSelectedTab] = useState("cars")

  const ListingCard = ({ item, type }: { item: any; type: string }) => (
    <Card className="bg-card border-border">
      <CardContent className="p-4">
        <div className="flex items-start space-x-4">
          <img
            src={item.images?.[0] || "/placeholder.svg"}
            alt={item.title}
            className="w-20 h-20 object-cover rounded-lg"
          />
          <div className="flex-1 min-w-0">
            <div className="flex items-start justify-between">
              <div>
                <h3 className="font-semibold truncate">{item.title}</h3>
                <p className="text-sm text-muted-foreground line-clamp-2">{item.description}</p>
              </div>
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" size="sm">
                    <MoreHorizontal className="h-4 w-4" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  <DropdownMenuItem>
                    <Eye className="h-4 w-4 mr-2" />
                    View
                  </DropdownMenuItem>
                  <DropdownMenuItem>
                    <Edit className="h-4 w-4 mr-2" />
                    Edit
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
            <div className="flex items-center justify-between mt-3">
              <div className="flex items-center space-x-2">
                <span className="font-medium">
                  ₦{(item.price_per_day || item.price || item.total_price)?.toLocaleString()}
                  {type === "cars" && "/day"}
                </span>
                <Badge
                  className={
                    item.is_available
                      ? "bg-green-500/20 text-green-400 border-green-500/50"
                      : "bg-red-500/20 text-red-400 border-red-500/50"
                  }
                >
                  {item.is_available ? "Active" : "Inactive"}
                </Badge>
              </div>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  )

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div className="flex items-center space-x-4">
          <span className="text-sm text-muted-foreground">
            Total: {cars.length + services.length + stays.length} listings
          </span>
        </div>
        <Button asChild className="bg-primary hover:bg-primary/90 rounded-full">
          <Link href="/add-listing">
            <Plus className="h-4 w-4 mr-2" />
            Add New Listing
          </Link>
        </Button>
      </div>

      <Tabs value={selectedTab} onValueChange={setSelectedTab}>
        <TabsList className="bg-secondary">
          <TabsTrigger value="cars" className="flex items-center">
            <Car className="h-4 w-4 mr-2" />
            Cars ({cars.length})
          </TabsTrigger>
          <TabsTrigger value="services" className="flex items-center">
            <Briefcase className="h-4 w-4 mr-2" />
            Services ({services.length})
          </TabsTrigger>
          <TabsTrigger value="stays" className="flex items-center">
            <Star className="h-4 w-4 mr-2" />
            Stays ({stays.length})
          </TabsTrigger>
        </TabsList>

        <TabsContent value="cars" className="space-y-4">
          {cars.length === 0 ? (
            <Card className="bg-card border-border">
              <CardContent className="text-center py-8">
                <Car className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                <h3 className="text-lg font-semibold mb-2">No cars listed</h3>
                <p className="text-muted-foreground mb-4">Add your first car to start earning</p>
                <Button asChild className="bg-primary hover:bg-primary/90 rounded-full">
                  <Link href="/add-listing">Add Car</Link>
                </Button>
              </CardContent>
            </Card>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {cars.map((car) => (
                <ListingCard key={`cars-${car.id}`} item={car} type="cars" />
              ))}
            </div>
          )}
        </TabsContent>

        <TabsContent value="services" className="space-y-4">
          {services.length === 0 ? (
            <Card className="bg-card border-border">
              <CardContent className="text-center py-8">
                <Briefcase className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                <h3 className="text-lg font-semibold mb-2">No services listed</h3>
                <p className="text-muted-foreground mb-4">Add your first service to start earning</p>
                <Button asChild className="bg-primary hover:bg-primary/90 rounded-full">
                  <Link href="/add-listing">Add Service</Link>
                </Button>
              </CardContent>
            </Card>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {services.map((service) => (
                <ListingCard key={`services-${service.id}`} item={service} type="services" />
              ))}
            </div>
          )}
        </TabsContent>

        <TabsContent value="stays" className="space-y-4">
          {stays.length === 0 ? (
            <Card className="bg-card border-border">
              <CardContent className="text-center py-8">
                <Star className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                <h3 className="text-lg font-semibold mb-2">No stays listed</h3>
                <p className="text-muted-foreground mb-4">Create your first stay listing</p>
                <Button asChild className="bg-primary hover:bg-primary/90 rounded-full">
                  <Link href="/add-listing">Add Stay</Link>
                </Button>
              </CardContent>
            </Card>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {stays.map((stay) => (
                <ListingCard key={`stays-${stay.id}`} item={stay} type="stays" />
              ))}
            </div>
          )}
        </TabsContent>
      </Tabs>
    </div>
  )
}
