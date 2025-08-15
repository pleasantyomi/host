import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { DollarSign, TrendingUp } from "lucide-react"

interface Booking {
  total_amount: number
  status: string
  created_at: string
}

interface EarningsCardProps {
  bookings: Booking[]
}

export function EarningsCard({ bookings }: EarningsCardProps) {
  const totalEarnings = bookings
    .filter((booking) => booking.status === "completed")
    .reduce((sum, booking) => sum + booking.total_amount, 0)

  const thisMonthEarnings = bookings
    .filter((booking) => {
      const bookingDate = new Date(booking.created_at)
      const now = new Date()
      return (
        bookingDate.getMonth() === now.getMonth() &&
        bookingDate.getFullYear() === now.getFullYear() &&
        booking.status === "completed"
      )
    })
    .reduce((sum, booking) => sum + booking.total_amount, 0)

  return (
    <Card className="bg-card border-border">
      <CardHeader>
        <CardTitle className="flex items-center">
          <DollarSign className="h-5 w-5 mr-2" />
          Earnings
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div>
          <p className="text-sm text-muted-foreground">Total Earnings</p>
          <p className="text-2xl font-bold">₦{totalEarnings.toLocaleString()}</p>
        </div>

        <div>
          <p className="text-sm text-muted-foreground">This Month</p>
          <p className="text-xl font-semibold">₦{thisMonthEarnings.toLocaleString()}</p>
        </div>

        <div className="flex items-center text-sm text-green-400">
          <TrendingUp className="h-4 w-4 mr-1" />
          <span>Ready for payout</span>
        </div>
      </CardContent>
    </Card>
  )
}
