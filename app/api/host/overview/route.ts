import { createClient } from "@/lib/supabase/server"
import { NextResponse } from "next/server"

export async function GET() {
  try {
    const supabase = await createClient()

    const {
      data: { user },
      error: userError,
    } = await supabase.auth.getUser()

    if (userError || !user) {
      return NextResponse.json({ error: "Not authenticated" }, { status: 401 })
    }

    // Get user profile and verify host role
    const { data: profile, error: profileError } = await supabase
      .from("profiles")
      .select("*")
      .eq("id", user.id)
      .single()

    if (profileError || !profile) {
      return NextResponse.json({ error: "Profile not found" }, { status: 404 })
    }

    if (profile.role !== "host") {
      return NextResponse.json({ error: "Not registered as host" }, { status: 403 })
    }

    // Check if host registration is complete
    const isRegistrationComplete = Boolean(
      profile.full_name &&
      profile.phone &&
      profile.listing_types &&
      profile.listing_types.length > 0
    )

    if (!isRegistrationComplete) {
      return NextResponse.json({ 
        error: "Host registration incomplete", 
        requiresRegistration: true 
      }, { status: 403 })
    }

    // Get host listings
    const { data: cars } = await supabase.from("cars").select("*").eq("host_id", user.id)
    const { data: services } = await supabase.from("services").select("*").eq("host_id", user.id)
    const { data: stays } = await supabase.from("stays").select("*").eq("host_id", user.id)

    // Get recent bookings for this host
    const { data: recentBookings } = await supabase
      .from("bookings")
      .select(`
        *,
        car:cars!inner(*),
        stay:stays!inner(*),
        service:services!inner(*),
        user:profiles!bookings_user_id_fkey(*)
      `)
      .or(`car.host_id.eq.${user.id},stay.host_id.eq.${user.id},service.host_id.eq.${user.id}`)
      .order("created_at", { ascending: false })
      .limit(5)

    const totalListings = (cars?.length || 0) + (services?.length || 0) + (stays?.length || 0)
    const totalBookings = recentBookings?.length || 0

    // Calculate earnings
    const totalEarnings =
      recentBookings?.reduce((sum, booking) => {
        if (booking.status === "completed") {
          return sum + (booking.total_amount || 0)
        }
        return sum
      }, 0) || 0

    return NextResponse.json({
      profile,
      stats: {
        totalListings,
        totalBookings,
        totalEarnings,
        carsCount: cars?.length || 0,
        servicesCount: services?.length || 0,
        staysCount: stays?.length || 0,
      },
      recentBookings: recentBookings || [],
      listings: {
        cars: cars || [],
        services: services || [],
        stays: stays || [],
      },
    })
  } catch (error) {
    console.error("Host overview API error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
