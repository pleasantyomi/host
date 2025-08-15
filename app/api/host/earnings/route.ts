import { NextResponse } from "next/server"
import { verifyHostRegistration } from "@/lib/auth/hostAuth"
import { createClient } from "@/lib/supabase/server"

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url)
    const period = searchParams.get("period") || "all" // all, month, week

    // Verify host registration
    const { user, profile, isRegistered, error: authError, status } = await verifyHostRegistration()
    
    if (!isRegistered) {
      return NextResponse.json({ error: authError }, { status: status || 403 })
    }

    const supabase = await createClient()

    let dateFilter = ""
    const now = new Date()

    switch (period) {
      case "week":
        const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000)
        dateFilter = weekAgo.toISOString()
        break
      case "month":
        const monthAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000)
        dateFilter = monthAgo.toISOString()
        break
      default:
        dateFilter = ""
    }

    let query = supabase
      .from("bookings")
      .select(`
        *,
        car:cars!inner(*),
        experience:experiences!inner(*),
        service:services!inner(*)
      `)
      .or(`car.host_id.eq.${user.id},experience.host_id.eq.${user.id},service.host_id.eq.${user.id}`)
      .eq("status", "completed")

    if (dateFilter) {
      query = query.gte("created_at", dateFilter)
    }

    const { data: completedBookings, error } = await query

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 })
    }

    const totalEarnings = completedBookings?.reduce((sum, booking) => sum + (booking.total_amount || 0), 0) || 0

    const earningsByType = {
      cars:
        completedBookings?.filter((b) => b.booking_type === "car").reduce((sum, b) => sum + (b.total_amount || 0), 0) ||
        0,
      services:
        completedBookings
          ?.filter((b) => b.booking_type === "service")
          .reduce((sum, b) => sum + (b.total_amount || 0), 0) || 0,
      experiences:
        completedBookings
          ?.filter((b) => b.booking_type === "experience")
          .reduce((sum, b) => sum + (b.total_amount || 0), 0) || 0,
    }

    return NextResponse.json({
      totalEarnings,
      earningsByType,
      completedBookings: completedBookings?.length || 0,
      period,
      bookings: completedBookings || [],
    })
  } catch (error) {
    console.error("Host earnings API error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
