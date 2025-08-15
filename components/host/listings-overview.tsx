import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Car, Briefcase, Star, Plus } from "lucide-react"
import Link from "next/link"

interface ListingsOverviewProps {
  cars: any[]
  services: any[]
  stays: any[]
}

export function ListingsOverview({ cars, services, stays }: ListingsOverviewProps) {
  const totalListings = cars.length + services.length + stays.length

  return (
    <Card className="bg-card border-border">
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle>My Listings</CardTitle>
        <Button asChild size="sm" className="bg-primary hover:bg-primary/90 rounded-full">
          <Link href="/add-listing">
            <Plus className="h-4 w-4 mr-2" />
            Add New
          </Link>
        </Button>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid grid-cols-3 gap-4 text-center">
          <div>
            <Car className="h-6 w-6 text-primary mx-auto mb-2" />
            <p className="text-2xl font-bold">{cars.length}</p>
            <p className="text-xs text-muted-foreground">Cars</p>
          </div>
          <div>
            <Briefcase className="h-6 w-6 text-primary mx-auto mb-2" />
            <p className="text-2xl font-bold">{services.length}</p>
            <p className="text-xs text-muted-foreground">Services</p>
          </div>
          <div>
            <Star className="h-6 w-6 text-primary mx-auto mb-2" />
            <p className="text-2xl font-bold">{stays.length}</p>
            <p className="text-xs text-muted-foreground">Stays</p>
          </div>
        </div>

        {totalListings === 0 ? (
          <div className="text-center py-4">
            <p className="text-muted-foreground text-sm mb-3">No listings yet</p>
            <Button asChild size="sm" className="bg-primary hover:bg-primary/90 rounded-full">
              <Link href="/add-listing">Create Your First Listing</Link>
            </Button>
          </div>
        ) : (
          <Button asChild variant="outline" className="w-full border-border rounded-full bg-transparent">
            <Link href="/listings">Manage All Listings</Link>
          </Button>
        )}
      </CardContent>
    </Card>
  )
}
